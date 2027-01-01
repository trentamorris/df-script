import { isValidNumber, toValidNumber } from "./number";
import { stripChars, findRegex } from "./string";
import { unboxPrimitiveObj } from "./object";
import { createUTCDate, toValidDate } from "./date";
import {
    MS_PER_NANOSECOND,
    MS_PER_MICROSECOND,
    MS_PER_MILLISECOND,
    MS_PER_SECOND,
    MS_PER_MINUTE,
    MS_PER_HOUR,
    MS_PER_DAY,
    MS_PER_WEEK
} from "../constants";
import type { DurationInterval, ParseDurationStringOptions, ToDurationOptions } from "./types";
import {
    DURATION_SEGMENT_REGEX,
    DURATION_INVALID_SYNTAX_REGEX
} from "../constants";

const _CALENDAR_DURATION_UNITS: Readonly<Record<string, readonly ["month" | "day", number]>> = Object.freeze({
    mo: ["month", 1],
    q: ["month", 3],
    y: ["month", 12],
    d: ["day", 1],
    w: ["day", 7]
});

export const FIXED_DURATION_UNITS: Readonly<Record<string, number>> = Object.freeze({
    ns: MS_PER_NANOSECOND,
    us: MS_PER_MICROSECOND,
    ms: MS_PER_MILLISECOND,
    s: MS_PER_SECOND,
    m: MS_PER_MINUTE,
    h: MS_PER_HOUR,
    d: MS_PER_DAY,
    w: MS_PER_WEEK,
    i: 1
});


function _getFactor(unit: string): number {
    const factor = FIXED_DURATION_UNITS[unit];
    if (factor === undefined) throw new Error(`Unknown unit: "${unit}"`);
    return factor;
}

export function parseDurationInterval(str: string): DurationInterval {
    const trimmed = stripChars(str);
    if (!trimmed) throw new Error(`Invalid duration: "${str}"`);

    const isNeg = trimmed[0] === "-";
    const sign = isNeg ? -1 : 1;
    const body = (isNeg || trimmed[0] === "+") ? stripChars(trimmed.slice(1)) ?? "" : trimmed;
    if (!body || findRegex(body, DURATION_INVALID_SYNTAX_REGEX) !== null) {
        throw new Error(`Invalid duration: "${str}"`);
    }

    DURATION_SEGMENT_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    let months = 0;
    let days = 0;
    let totalMs = 0;
    let indexUnits = 0;
    let hasCalendar = false;
    let hasIndex = false;
    let hasTemporal = false;
    let matchCount = 0;
    let hasUnitless = false;
    let lastIndex = 0;

    while ((match = DURATION_SEGMENT_REGEX.exec(body)) !== null) {
        matchCount++;
        const numStr = match[1];
        const unitRaw = match[2];
        if (!unitRaw) hasUnitless = true;

        const val = parseFloat(numStr) * sign;
        const normUnit = unitRaw ?? "ms";

        lastIndex = DURATION_SEGMENT_REGEX.lastIndex;

        if (normUnit === "i") {
            hasIndex = true;
            indexUnits += val;
            continue;
        }

        const cal = _CALENDAR_DURATION_UNITS[normUnit];
        if (cal) {
            hasCalendar = true;
            hasTemporal = true;
            if (cal[0] === "month") months += val * cal[1];
            else days += val * cal[1];
            continue;
        }

        const factor = _getFactor(normUnit);
        hasTemporal = true;
        totalMs += val * factor;
    }

    if (matchCount === 0 || lastIndex !== body.length || (hasUnitless && matchCount > 1)) {
        throw new Error(`Invalid duration: "${str}"`);
    }

    if (hasIndex && hasTemporal) {
        throw new Error(`Cannot mix 'i' and temporal units: "${str}"`);
    }

    return {
        months,
        days,
        ms: totalMs,
        indexUnits,
        isCalendar: hasCalendar,
        isIndex: hasIndex
    };
}

export function addCalendarDuration(d: unknown, interval: DurationInterval | string, step = 1): Date {
    const valid = toValidDate(d);
    if (!valid) throw new Error(`Invalid date: ${d}`);

    const parsed: DurationInterval = typeof interval === "string" ? parseDurationInterval(interval) : interval;
    const res = new Date(valid.getTime());
    const totalMonths = parsed.months * step;
    if (totalMonths) {
        const currentYear = res.getUTCFullYear();
        const currentMonth = res.getUTCMonth();
        const currentDay = res.getUTCDate();
        const targetTotalMonths = currentYear * 12 + currentMonth + totalMonths;
        const targetYear = Math.floor(targetTotalMonths / 12);
        const targetMonth = ((targetTotalMonths % 12) + 12) % 12;
        const maxDays = createUTCDate(targetYear, targetMonth + 1, 0).getUTCDate();
        res.setUTCFullYear(targetYear, targetMonth, Math.min(currentDay, maxDays));
    }
    const totalDays = parsed.days * step;
    if (totalDays) {
        res.setUTCDate(res.getUTCDate() + totalDays);
    }
    const totalMs = parsed.ms * step;
    if (totalMs) {
        res.setTime(res.getTime() + totalMs);
    }
    return res;
}

export function parseDurationString(str: string, options: ParseDurationStringOptions = {}): number {
    const toFactor = _getFactor(options.to ?? "ms");

    const interval = parseDurationInterval(str);
    if (interval.months !== 0) {
        throw new Error(`Calendar duration needs anchor date: "${str}"`);
    }

    const total = interval.isIndex ? interval.indexUnits : (interval.ms + (interval.days * MS_PER_DAY));
    const out = total / toFactor;
    return out === 0 ? 0 : out;
}

export function toDuration(v?: unknown, options: ToDurationOptions = {}): number {
    const { to = "ms", fallback } = options;
    if (v == null) return fallback ?? NaN;
    const val = unboxPrimitiveObj(v);
    if (typeof val === "boolean") return NaN;

    if (typeof val === "string") {
        try {
            const parsed = parseDurationString(val, { to });
            return isValidNumber(parsed) ? parsed : NaN;
        } catch {
            return NaN;
        }
    }

    const num = toValidNumber(val);
    if (num === null) return NaN;

    const toFactor = _getFactor(to);

    const converted = num / toFactor;
    return converted === 0 ? 0 : converted;
}