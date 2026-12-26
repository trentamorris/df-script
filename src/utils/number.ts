/** @internalfile */
import { isValidDateObj, unboxPrimitiveObj } from "./object";
import type { NumericValue } from "../types";
import type {
    NumericValidationOptions,
    ParseNumberOptions,
    NumericFormatOptions,
    FloatOptions,
    IntOptions,
    IsValidBigIntOptions,
    ToValidBigIntOptions,
    DecimalOptions
} from "./types";
import {
    INT8_MIN,
    INT8_MAX,
    UINT8_MIN,
    UINT8_MAX,
    INT16_MIN,
    INT16_MAX,
    UINT16_MIN,
    UINT16_MAX,
    INT32_MIN,
    INT32_MAX,
    UINT32_MIN,
    UINT32_MAX,
    INT64_MIN,
    INT64_MAX,
    UINT64_MIN,
    UINT64_MAX,
    SAFE_BIGINT_MIN,
    SAFE_BIGINT_MAX
} from "../constants";
import {
    STRICT_SCIENTIFIC_REGEX,
    NON_BASE10_INJECTION_REGEX,
    WHITESPACE_UNDERSCORE_REGEX,
    EXPONENT_INDICATOR_REGEX,
    LEADING_SIGN_REGEX,
    ALL_DOTS_REGEX,
    ALL_COMMAS_REGEX
} from "../patterns";

export function isValidNumber(
    v: unknown,
    options?: NumericValidationOptions
): v is number {
    if (typeof v !== "number") return false;

    if (Number.isNaN(v)) {
        return options?.allowNaN ?? options?.allowNonFiniteNumbers ?? false;
    }

    if (!Number.isFinite(v)) {
        return options?.allowNonFiniteNumbers ?? false;
    }

    return true;
}


function _hasValidThousandsGroups(parts: string[]): boolean {
    const leadLength = parts[0].replace(LEADING_SIGN_REGEX, "").length;
    if (leadLength > 3 || (parts.length > 1 && leadLength === 0)) return false;

    for (let i = 1; i < parts.length; i++) {
        if (parts[i].length !== 3) return false;
    }
    return true;
}

function _cleanNumericString(str: string, strict: boolean): string | null {
    if (NON_BASE10_INJECTION_REGEX.test(str)) return null;

    let clean = str.trim();
    if (clean === "") return null;

    if (clean.startsWith("(") && clean.endsWith(")")) {
        clean = "-" + clean.slice(1, -1).trim();
    }

    const lastChar = clean[clean.length - 1];
    if ((lastChar === "-" || lastChar === "+") && clean.length > 1) {
        clean = lastChar + clean.slice(0, -1).trim();
    }

    if (!strict) {
        clean = clean.replace(WHITESPACE_UNDERSCORE_REGEX, "");
    }

    const hasDot = clean.includes(".");
    const hasComma = clean.includes(",");
    if (!hasDot && !hasComma) return clean;

    if (hasDot && hasComma) {
        const lastDot = clean.lastIndexOf(".");
        const lastComma = clean.lastIndexOf(",");
        const isCommaDecimal = lastComma > lastDot;
        const thousandsChar = isCommaDecimal ? "." : ",";
        const decimalIdx = isCommaDecimal ? lastComma : lastDot;

        if (!_hasValidThousandsGroups(clean.slice(0, decimalIdx).split(thousandsChar))) {
            return null;
        }

        return isCommaDecimal
            ? clean.replace(ALL_DOTS_REGEX, "").replace(ALL_COMMAS_REGEX, ".")
            : clean.replace(ALL_COMMAS_REGEX, "");
    }

    const sep = hasComma ? "," : ".";
    const parts = clean.split(sep);
    const isThousands =
        parts.length > 2 ||
        (hasComma && parts.length === 2 && parts[1].length === 3 && !EXPONENT_INDICATOR_REGEX.test(parts[1]));

    if (!isThousands) {
        return hasComma ? clean.replace(ALL_COMMAS_REGEX, ".") : clean;
    }

    if (!_hasValidThousandsGroups(parts)) return null;
    return clean.replace(hasComma ? ALL_COMMAS_REGEX : ALL_DOTS_REGEX, "");
}

export function toValidNumber(
    v: unknown,
    {
        allowNonFiniteNumbers = false,
        strictNumericString = false,
        floatScientific = true
    }: ParseNumberOptions = {}
): number | null {
    if (v == null || typeof v === "symbol") return null;

    v = unboxPrimitiveObj(v);

    switch (typeof v) {
        case "number":
            return isValidNumber(v, { allowNonFiniteNumbers }) ? v : null;
        case "boolean":
            return v ? 1 : 0;
        case "bigint": {
            const n = Number(v);
            return isValidNumber(n, { allowNonFiniteNumbers }) ? n : null;
        }
        case "object": {
            if (isValidDateObj(v)) {
                const t = v.getTime();
                return isValidNumber(t, { allowNonFiniteNumbers }) ? t : null;
            }
            return null;
        }
        case "string": {
            const clean = _cleanNumericString(v, strictNumericString);
            if (clean === null) return null;

            if (allowNonFiniteNumbers) {
                const lower = clean.toLowerCase();
                if (lower === "nan" || lower === "-nan" || lower === "+nan") return NaN;
                if (lower === "infinity" || lower === "+infinity") return Infinity;
                if (lower === "-infinity") return -Infinity;
            }

            const hasExponent = EXPONENT_INDICATOR_REGEX.test(clean);
            if (hasExponent && !floatScientific) return null;
            if (!STRICT_SCIENTIFIC_REGEX.test(clean)) return null;

            const parsed = Number(clean);
            return isValidNumber(parsed, { allowNonFiniteNumbers }) ? parsed : null;
        }
        default:
            return null;
    }
}

export function formatNumber({
    locale = "en-US",
    accountingNegatives = false,
    fallback = "NaN",
    formatNonFinite = false,
    ...intlOpts
}: NumericFormatOptions = {}): (value: unknown) => string {
    intlOpts.useGrouping ??= false;
    if (intlOpts.maximumFractionDigits === undefined && intlOpts.maximumSignificantDigits === undefined) {
        intlOpts.maximumFractionDigits = 20;
    }

    const formatter = new Intl.NumberFormat(locale, intlOpts);
    const fmt = (n: number | bigint) =>
        accountingNegatives && n < 0 ? `(${formatter.format(-n)})` : formatter.format(n);

    return (value: unknown): string => {
        if (typeof value === "bigint") return fmt(value);

        const num = toValidNumber(value, { allowNonFiniteNumbers: true });
        if (num === null || Number.isNaN(num)) return fallback;

        if (!Number.isFinite(num)) {
            if (formatNonFinite) return fallback;
            return accountingNegatives && num === -Infinity
                ? `(${formatter.format(Infinity)})`
                : String(num);
        }

        return fmt(num);
    };
}

export function isValidFloat(
    v: unknown,
    { floatPrecision, allowNonFiniteNumbers = false }: FloatOptions = {}
): v is number {
    if (!isValidNumber(v, { allowNonFiniteNumbers })) return false;
    if (floatPrecision === "Float32") {
        return isValidNumber(Math.fround(v), { allowNonFiniteNumbers });
    }
    return true;
}

export function toValidFloat(
    v: unknown,
    {
        floatPrecision = "Float64",
        allowNonFiniteNumbers = true,
        floatScientific = true,
        strictNumericString = false
    }: FloatOptions = {}
): number | null {
    let num = toValidNumber(v, { allowNonFiniteNumbers, floatScientific, strictNumericString });

    if (num === null) return null;

    if (floatPrecision === "Float32") {
        num = Math.fround(num);
    }

    if (!isValidNumber(num, { allowNonFiniteNumbers })) {
        return null;
    }

    return num;
}

export const INT_RANGES = {
    Int8: { min: INT8_MIN, max: INT8_MAX },
    Int16: { min: INT16_MIN, max: INT16_MAX },
    Int32: { min: INT32_MIN, max: INT32_MAX },
    UInt8: { min: UINT8_MIN, max: UINT8_MAX },
    UInt16: { min: UINT16_MIN, max: UINT16_MAX },
    UInt32: { min: UINT32_MIN, max: UINT32_MAX }
} as const;

function _resolveRangeLimits<T extends number | bigint>(
    range: string | { min: T; max: T } | undefined,
    predefined: Record<string, { min: T; max: T }>,
    expectedType: "number" | "bigint"
): { min: T; max: T } | null {
    if (!range) return null;
    const limits = typeof range === "string" ? predefined[range] : range;
    return limits && typeof limits.min === expectedType && typeof limits.max === expectedType ? limits : null;
}

export function isValidInt(
    v: unknown,
    {
        range = "Int32"
    }: IntOptions = {}
): v is number {
    if (!isValidNumber(v) || !Number.isInteger(v)) return false;
    const limits = _resolveRangeLimits(range, INT_RANGES, "number");
    return limits != null && v >= limits.min && v <= limits.max;
}

export function toValidInt(
    v: unknown,
    {
        range = "Int32",
        coerce = "truncate"
    }: IntOptions = {}
): number | null {
    let num = toValidNumber(v);
    if (num === null) return null;

    switch (coerce) {
        case "round": num = Math.round(num); break;
        case "floor": num = Math.floor(num); break;
        case "ceil": num = Math.ceil(num); break;
        case "truncate": num = Math.trunc(num); break;
    }

    const limits = _resolveRangeLimits(range, INT_RANGES, "number");
    return limits != null ? clamp(num, { min: limits.min, max: limits.max }) : null;
}

export const BIGINT_RANGES = {
    Int64: { min: INT64_MIN, max: INT64_MAX },
    UInt64: { min: UINT64_MIN, max: UINT64_MAX }
} as const;

export const SAFE_BIGINT_RANGE = {
    range: {
        min: SAFE_BIGINT_MIN,
        max: SAFE_BIGINT_MAX
    }
} as const;

export function isValidBigInt(
    v: unknown,
    { range = "Int64" }: IsValidBigIntOptions = {}
): v is bigint {
    const unboxed = unboxPrimitiveObj(v);
    if (typeof unboxed !== "bigint") return false;

    const limits = _resolveRangeLimits(range, BIGINT_RANGES, "bigint");
    return limits != null && unboxed >= limits.min && unboxed <= limits.max;
}

export function toValidBigInt(
    v: unknown,
    { range = "Int64", truncate = false }: ToValidBigIntOptions = {}
): bigint | null {
    if (v == null || typeof v === "symbol") return null;
    v = unboxPrimitiveObj(v);

    let bigintVal: bigint | null = null;

    if (typeof v === "bigint") {
        bigintVal = v;
    } else if (typeof v === "string") {
        const clean = _cleanNumericString(v, false);
        if (clean === null || !STRICT_SCIENTIFIC_REGEX.test(clean)) return null;

        const [mantissaRaw, expStr] = clean.split(EXPONENT_INDICATOR_REGEX);
        const exp = expStr !== undefined ? parseInt(expStr, 10) : 0;
        if (Number.isNaN(exp) || Math.abs(exp) > 100_000) return null;

        let mantissaStr = mantissaRaw;
        const isNegative = mantissaStr.startsWith("-");
        if (isNegative || mantissaStr.startsWith("+")) {
            mantissaStr = mantissaStr.slice(1);
        }

        const dotIdx = mantissaStr.indexOf(".");
        const decPlaces = dotIdx !== -1 ? mantissaStr.length - dotIdx - 1 : 0;
        const baseIntStr = (dotIdx !== -1
            ? mantissaStr.slice(0, dotIdx) + mantissaStr.slice(dotIdx + 1)
            : mantissaStr) || "0";

        let baseBI: bigint;
        try {
            baseBI = BigInt(baseIntStr);
        } catch {
            return null;
        }

        const shift = exp - decPlaces;
        const signed = isNegative ? -baseBI : baseBI;
        if (baseBI === 0n) {
            bigintVal = 0n;
        } else if (shift >= 0) {
            bigintVal = signed * (10n ** BigInt(shift));
        } else {
            const divisor = 10n ** BigInt(-shift);
            if (!truncate && baseBI % divisor !== 0n) return null;
            bigintVal = signed / divisor;
        }
    } else {
        const num = toValidNumber(v);
        if (num === null) return null;
        if (!truncate && !Number.isInteger(num)) return null;
        bigintVal = BigInt(Math.trunc(num));
    }

    const limits = _resolveRangeLimits(range, BIGINT_RANGES, "bigint");
    if (!limits || bigintVal < limits.min || bigintVal > limits.max) return null;
    return bigintVal;
}

function _getDecimalMaxVal(precision: number, scale: number): number | null {
    const integerDigits = precision - scale;
    if (integerDigits < 0 || scale < 0) return null;
    if (integerDigits > 15) {
        return Number.MAX_SAFE_INTEGER;
    }

    const safeScale = clamp(scale, { min: 0, max: 16 });
    const maxVal = 10 ** integerDigits - 10 ** -safeScale;
    return maxVal > 0 ? maxVal : null;
}

export function roundToScale(v: number, scale: number): number {
    if (!Number.isFinite(v)) return v;
    const str = v.toString();
    if (!str.includes("e")) {
        const res = Number(`${Math.round(Number(`${str}e${scale}`))}e${-scale}`);
        if (!Number.isNaN(res)) return res;
    }
    const factor = 10 ** scale;
    return Math.round(v * factor) / factor;
}

export function toValidDecimal(
    v: unknown,
    { precision, scale }: DecimalOptions = {}
): number | null {
    let n = toValidNumber(v);
    if (n === null) return null;

    if (scale !== undefined) {
        n = roundToScale(n, scale);
    }

    if (precision !== undefined) {
        const scaleVal = scale ?? 0;
        const maxVal = _getDecimalMaxVal(precision, scaleVal);
        if (maxVal !== null) {
            n = clamp(n, { min: -maxVal, max: maxVal });
        }
    }

    return n;
}

export function clamp<T extends number | bigint>(
    val: T,
    options?: { min?: T | null; max?: T | null; safe?: boolean }
): T {
    if (!options) return val;
    const { min = null, max = null, safe = true } = options;

    if (min !== null && max !== null && min > max) return min as T;
    if (safe && typeof val === "number" && Number.isNaN(val)) return min ?? max ?? val;
    if (min !== null && val < (min as T)) return min as T;
    if (max !== null && val > (max as T)) return max as T;
    return val;
}

export function mulberry32(seed: number): () => number {
    let s = seed | 0;
    return function (): number {
        let t = s = (s + 0x6D2B79F5) | 0;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}


export function computeExponentialWeights(length: number, alpha: number): number[] {
    const weights = new Array<number>(length);
    const decay = 1 - alpha;
    let w = 1;
    for (let k = length - 1; k >= 0; k--) {
        weights[k] = w;
        w *= decay;
    }
    return weights;
}


export function computeHalfLifeDecay(delta: number, halfLife: number): number {
    return Math.exp((-Math.LN2 * Math.max(0, delta)) / halfLife);
}

/**
 * Safely divides two numeric values (`number` or `bigint`), returning `null` on division by `0` or `0n`.
 */
export function safeDiv(v: NumericValue, r: NumericValue): NumericValue | null {
    if (r === 0 || r === 0n) return null;
    if (typeof v === "bigint" && typeof r === "bigint") return v / r;
    return Number(v) / Number(r);
}