import type { TimeUnit, DatetimeTimeUnit, StrftimeOptions, IsBusinessDayOptions, DayOffsetOptions, UtcOffsetOptions, ReplaceDateOptions } from "../../types";
import { DataTypeRegistry } from "../../datatypes";
import { DatetimeType, Int32, BooleanDataType } from "../../datatypes/dataTypes";
import { InvalidArgumentError } from "../../exceptions";
import type { ColumnExpr } from "../columnExpr";
import { ExprBase } from "../exprBase";
import type { DeriveOptions, NumericArg } from "../types";
import {
    toValidDate,
    toEpoch,
    strftime,
    offsetDay,
    getTimeZoneOffset,
    isBusinessDay,
    replaceDateComponents
} from "../../utils";
import {
    MS_PER_DAY,
    MS_PER_SECOND,
    US_PER_MS,
    NS_PER_MS
} from "../../constants";

/**
 * @namespace $df.col.dt
 * @syntax $df.col(<column_name>).dt.{symbol}(...)
 */
export class DateTimeExprNamespace {
    _expr: ColumnExpr<unknown>;

    constructor(expr: ColumnExpr<unknown>) {
        this._expr = expr;
    }

    /** Returns the column's schema timezone from a prior convertTimeZone call, or null. */
    _colTz(): string | null {
        const ct = this._expr._castType;
        return (ct instanceof DatetimeType) ? ct.timeZone : null;
    }

    /** Returns the column's schema time unit from a prior castTimeUnit call, or null. */
    _colTu(): DatetimeTimeUnit | null {
        const ct = this._expr._castType;
        return (ct instanceof DatetimeType) ? ct.timeUnit : null;
    }

    _deriveDate(fn: (d: Date) => unknown, options: DeriveOptions) {
        return this._expr._deriveUnary((v: unknown) => {
            const d = toValidDate(v);
            return d ? fn(d) : null;
        }, options);
    }


    /**
     * Casts the schema time unit of a Datetime column (`"ms"`, `"us"`, `"ns"`).
     * This is a metadata-only operation — underlying millisecond Date timestamps are preserved.
     * @param unit Target time unit: `"ms"` (milliseconds), `"us"` (microseconds), or `"ns"` (nanoseconds).
     * @example
     * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
     * df.withColumns($df.col("ts").dt.castTimeUnit("us").alias("ts_us"));
     */
    castTimeUnit(unit: DatetimeTimeUnit): ColumnExpr<Date> {
        return this._expr.cast(new DatetimeType(unit, this._colTz()));
    }

    /**
     * Extracts the 1-indexed century component (e.g. 21 for 2026) from a Datetime column.
     * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
     * @example
     * const df = $df.dataFrame({ d: ["2026-05-20"] });
     * df.withColumns($df.col("d").dt.century().alias("century"));
     */
    century(timeZone?: string): ColumnExpr<number> {
        return this.year(timeZone).sub(1).floorDiv(100).add(1);
    }

    /**
     * Converts a Datetime column to a different IANA timezone.
     * Preserves the exact UTC epoch instant while changing the timezone label, affecting
     * how local wall-clock component extractors (`hour()`, `day()`, etc.) and `strftime` interpret values.
     * Requires the column to already be timezone-aware; use `replace({ timeZone })`
     * to assign a timezone to a naive column first.
     * @note [Timezone Compatibility]: Converting across named timezones relies on native `Intl.DateTimeFormat`
     * IANA database resolution. Unrecognized timezones safely fallback to `"UTC"`.
     * @param timeZone Target IANA timezone identifier (e.g. `"UTC"`, `"America/New_York"`, `"Europe/London"`).
     * @example
     * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
     * df.withColumns($df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").alias("ts_ny"));
     */
    convertTimeZone(timeZone: string): ColumnExpr<Date> {
        const colTz = this._colTz();
        if (this._expr._castType instanceof DatetimeType && colTz === null) {
            throw new InvalidArgumentError("convertTimeZone requires a timezone; use .dt.replace({ timeZone }) first.");
        }
        return this._expr.cast(new DatetimeType(this._colTu() ?? "ms", timeZone));
    }

        /**
         * Extracts the Date object component from a Datetime column, truncating time to 00:00:00.000 UTC.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
         * df.withColumns($df.col("ts").dt.date().alias("date_only"));
         */
        date(): ColumnExpr < Date > {
            return this.replace({ hour: 0, minute: 0, second: 0, ms: 0 });
        }

        /**
         * Extracts the calendar day component (1-31) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.day().alias("day"));
         */
        day(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%d", timeZone }).cast(Int32);
        }

        /**
         * Extracts the total number of days in the month (28-31) for each Datetime value.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.daysInMonth().alias("dim"));
         */
        daysInMonth(timeZone ?: string): ColumnExpr < number > {
            return this.monthEnd().dt.day(timeZone);
        }

        /**
         * Extracts the local hour component (0-23) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
         * df.withColumns($df.col("ts").dt.hour().alias("hr"));
         */
        hour(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%H", timeZone }).cast(Int32);
        }

        /**
         * Evaluates whether each Datetime value falls on a business day.
         * Supports custom weekend day definitions and holiday arrays or timestamp sets.
         * @param options Business day rules and custom holiday configuration options.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.isBusinessDay().alias("is_bday"));
         */
        isBusinessDay(options: IsBusinessDayOptions = {}): ColumnExpr < boolean > {
            return this._deriveDate((d) => isBusinessDay(d, options), { outputType: DataTypeRegistry.Boolean });
        }

        /**
         * Checks if the calendar year of a Datetime value is a leap year (366 days).
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.isLeapYear().alias("leap"));
         */
        isLeapYear(timeZone ?: string): ColumnExpr < boolean > {
            const y = this.year(timeZone);
            return y.mod(4).eq(0).and(y.mod(100).eq(0).not()).or(y.mod(400).eq(0)).cast(BooleanDataType);
        }


        /**
         * Extracts the ISO 8601 week-numbering year from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.isoYear().alias("iso_yr"));
         */
        isoYear(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%G", timeZone }).cast(Int32);
        }

        /**
         * Extracts the microsecond component (0-999,000) scaled from Datetime millisecond precision.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
         * df.withColumns($df.col("ts").dt.microsecond().alias("us"));
         */
        microsecond(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%f", timeZone }).cast(Int32);
        }

        /**
         * Extracts the 1-indexed millennium component index (e.g. 3 for the year 2026) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.millennium().alias("mil"));
         */
        millennium(timeZone ?: string): ColumnExpr < number > {
            return this.year(timeZone).sub(1).floorDiv(1000).add(1);
        }

        /**
         * Extracts the millisecond component (0-999) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
         * df.withColumns($df.col("ts").dt.millisecond().alias("ms"));
         */
        millisecond(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%ms", timeZone }).cast(Int32);
        }

        /**
         * Extracts the minute component (0-59) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:30:45.123Z"] });
         * df.withColumns($df.col("ts").dt.minute().alias("min"));
         */
        minute(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%M", timeZone }).cast(Int32);
        }

        /**
         * Extracts the calendar month component (1-12) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.month().alias("m"));
         */
        month(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%m", timeZone }).cast(Int32);
        }

        /**
         * Returns a Datetime column shifted to the last calendar day of the month at 00:00:00.000 UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.monthEnd().alias("m_end"));
         */
        monthEnd(): ColumnExpr < Date > {
            return this.replace({ day: -1, hour: 0, minute: 0, second: 0, ms: 0 });
        }

        /**
         * Returns a Datetime column shifted to the first calendar day of the month at 00:00:00.000 UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.monthStart().alias("m_start"));
         */
        monthStart(): ColumnExpr < Date > {
            return this.replace({ day: 1, hour: 0, minute: 0, second: 0, ms: 0 });
        }

        /**
         * Extracts the nanosecond component (0-999,000,000) scaled from Datetime millisecond precision.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
         * df.withColumns($df.col("ts").dt.nanosecond().alias("ns"));
         */
        nanosecond(timeZone ?: string): ColumnExpr < number > {
            return this.microsecond(timeZone).mul(1000);
        }

        /**
         * Offsets a Datetime column by N calendar days (numeric constant, column reference, or expression).
         * Reuses $df.duration({ days: n }) and expression addition math under the hood.
         * @param n Number of calendar days to offset (positive or negative).
         * @param options Day offset configuration options.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.offsetDay(5).alias("later"));
         */
        offsetDay(n: NumericArg, options: DayOffsetOptions = {}): ColumnExpr < Date > {
            return this._expr._deriveBinary(n, (v: unknown, nVal: unknown) => {
                const d = toValidDate(v);
                if (!d || nVal == null) return null;
                const daysToAdd = offsetDay(d, nVal as number, options);
                return new Date(d.getTime() + daysToAdd * MS_PER_DAY);
            }, { outputType: DataTypeRegistry.Datetime });
        }

        /**
         * Extracts the day of the year (1-366) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.ordinalDay().alias("doy"));
         */
        ordinalDay(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%j", timeZone }).cast(Int32);
        }

        /**
         * Extracts the calendar quarter of the year (1-4) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.quarter().alias("qtr"));
         */
        quarter(timeZone ?: string): ColumnExpr < number > {
            return this.month(timeZone).div(3).ceil();
        }

        /**
         * Replaces specific date and time components (`year`, `month`, `day`, `hour`, `minute`, `second`, `ms`, `timeZone`) of a Datetime column.
         * Unspecified components are preserved from the original value.
         * When `timeZone` is provided in options, components are interpreted in that timezone.
         * Note: `month` is 1-indexed (1 = January, 12 = December); `day` is 1-indexed (1-31).
         * @param options Object specifying which components to replace.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
         * df.withColumns($df.col("ts").dt.replace({ year: 2030, month: 1, day: 1 }).alias("replaced"));
         */
        replace(options: ReplaceDateOptions): ColumnExpr < Date > {
            return this._deriveDate((d) => replaceDateComponents(d, options), { outputType: DataTypeRegistry.Datetime });
        }

        /**
         * Extracts the second component (0-59) from a Datetime column.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:30:45.123Z"] });
         * df.withColumns($df.col("ts").dt.second().alias("sec"));
         */
        second(): ColumnExpr < number > {
            return this.strftime({ format: "%S", timeZone: "UTC" }).cast(Int32);
        }

        /**
         * Formats Datetime values into custom formatted strings using strftime directive pattern tokens.
         * Automatically applies the column's assigned timezone unless explicitly overridden in options.
         * @note [Timezone Compatibility]: Timezone-aware formatting relies on native `Intl.DateTimeFormat`
         * timezone resolution. If an invalid or unsupported IANA timezone is provided, formatting safely defaults to `"UTC"`.
         * @param options Formatting configuration object with `format`, optional `timeZone`, and optional `locale`.
         * @example
         * // Basic date formatting
         * const df = $df.dataFrame({ d: ["2026-05-20"] }, { d: $df.Datetime });
         * df.withColumns($df.col("d").dt.strftime({ format: "%Y/%m/%d" }).alias("formatted"));
         * @example
         * // Timezone-aware formatting
         * const df = $df.dataFrame({ d: ["2026-05-20T12:00:00Z"] }, { d: $df.Datetime });
         * df.withColumns($df.col("d").dt.strftime({ format: "%Y-%m-%d %H:%M", timeZone: "America/New_York" }).alias("ny"));
         * @example
         * // Locale-specific month/weekday names
         * const df = $df.dataFrame({ d: ["2026-05-20T12:00:00Z"] }, { d: $df.Datetime });
         * df.withColumns($df.col("d").dt.strftime({ format: "%A, %B %d", timeZone: "UTC", locale: "fr-FR" }).alias("fr"));
         * @example
         * // Composite specifiers (%F for %Y-%m-%d, %T for %H:%M:%S)
         * const df = $df.dataFrame({ d: ["2026-05-20T12:00:00Z"] }, { d: $df.Datetime });
         * df.withColumns($df.col("d").dt.strftime({ format: "%F %T", timeZone: "UTC" }).alias("iso"));
         * @example
         * // Null values safely propagate as null
         * const dfWithNulls = $df.dataFrame({ d: [new Date("2026-05-20T00:00:00Z"), null] });
         * dfWithNulls.select($df.col("d").dt.strftime({ format: "%Y-%m-%d", timeZone: "UTC" }));
         */
        strftime(options: StrftimeOptions): ColumnExpr < string > {
            const colTz = this._colTz();
            const resolvedOptions = (colTz && !options.timeZone)
                ? { ...options, timeZone: colTz }
                : options;
            return this._deriveDate((d) => strftime(d, resolvedOptions), { outputType: DataTypeRegistry.Utf8 });
        }

        /**
         * Extracts the time component formatted string (`"HH:MM:SS.mmm"`) from a Datetime column.
         * @example
         * const df = $df.dataFrame({ ts: ["2026-05-20T10:00:00.123Z"] });
         * df.withColumns($df.col("ts").dt.time().alias("time"));
         */
        time(): ColumnExpr < string > {
            return this.strftime({ format: "%H:%M:%S.%ms", timeZone: "UTC" });
        }

        /**
         * Returns the epoch duration timestamp offset in the specified time resolution unit.
         * @param unit Time resolution unit (`"ms"`, `"us"`, `"ns"`, `"s"`). Defaults to `"ms"`.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.timestamp("s").alias("ts"));
         */
        timestamp(unit: TimeUnit = "ms"): ColumnExpr < number > {
            return this._deriveDate((d) => toEpoch(d, unit), { outputType: "infer" });
        }

        /**
         * Converts a Duration value (in milliseconds) to total days count.
         * @example
         * const df = $df.dataFrame({ a: [1] });
         * df.withColumns($df.duration({ days: 2 }).dt.totalDays().alias("days"));
         */
        totalDays(): ColumnExpr < number > {
            return this.totalHours().div(24);
        }

        /**
         * Converts a Duration value (in milliseconds) to total hours count.
         * @example
         * const df = $df.dataFrame({ a: [1] });
         * df.withColumns($df.duration({ days: 2 }).dt.totalHours().alias("hrs"));
         */
        totalHours(): ColumnExpr < number > {
            return this.totalMinutes().div(60);
        }

        /**
         * Converts Duration to microsecond count.
         * @example
         * const df = $df.dataFrame({ a: [1] });
         * df.withColumns($df.duration({ days: 2 }).dt.totalMicroseconds().alias("us"));
         */
        totalMicroseconds(): ColumnExpr < number > {
            return this.totalMilliseconds().mul(US_PER_MS);
        }

        /**
         * Converts Duration to millisecond count.
         * @example
         * const df = $df.dataFrame({ a: [1] });
         * df.withColumns($df.duration({ days: 2 }).dt.totalMilliseconds().alias("ms"));
         */
        totalMilliseconds(): ColumnExpr < number > {
            return this._expr;
        }

        /**
         * Converts Duration to floating point minutes.
         * @example
         * const df = $df.dataFrame({ a: [1] });
         * df.withColumns($df.duration({ days: 2 }).dt.totalMinutes().alias("mins"));
         */
        totalMinutes(): ColumnExpr < number > {
            return this.totalSeconds().div(60);
        }

        /**
         * Converts Duration to nanosecond count.
         * @example
         * const df = $df.dataFrame({ a: [1] });
         * df.withColumns($df.duration({ days: 2 }).dt.totalNanoseconds().alias("ns"));
         */
        totalNanoseconds(): ColumnExpr < number > {
            return this.totalMilliseconds().mul(NS_PER_MS);
        }

        /**
         * Converts Duration to floating point seconds.
         * @example
         * const df = $df.dataFrame({ a: [1] });
         * df.withColumns($df.duration({ days: 2 }).dt.totalSeconds().alias("secs"));
         */
        totalSeconds(): ColumnExpr < number > {
            return this.totalMilliseconds().div(MS_PER_SECOND);
        }

        /**
         * Returns the UTC offset of a timezone for a given Datetime value.
         * Supports returning the total offset, the standard (base) offset, or just the
         * daylight saving time component, in multiple output formats.
         * @param timeZone Optional IANA timezone identifier. Defaults to the system local timezone.
         * @param options Output configuration: `type` selects which offset component to return
         *   (`"total"` | `"base"` | `"daylightSavingTime"`), and `format` controls the
         *   output unit (`"milliseconds"` | `"minutes"` | `"hours"` | `"iso"` | `"basic"`).
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.utcOffset("America/New_York").alias("offset"));
         */
        utcOffset(timeZone ?: string, options: UtcOffsetOptions = {}): ColumnExpr < number | string > {
            return this._deriveDate((d) => getTimeZoneOffset(d, timeZone, options), { outputType: "infer" });
        }

        /**
         * Extracts the ISO 8601 week number (1-53) from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to the column timezone or UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.week().alias("week"));
         */
        week(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%V", timeZone }).cast(Int32);
        }

        /**
         * Extracts weekday component (1=Monday, 7=Sunday).
         * @param timeZone Optional IANA timezone identifier. Defaults to UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.weekday().alias("wd"));
         */
        weekday(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%u", timeZone }).cast(Int32);
        }

        /**
         * Extracts the year component from a Datetime column.
         * @param timeZone Optional IANA timezone identifier. Defaults to UTC.
         * @example
         * const df = $df.dataFrame({ d: ["2026-05-20"] });
         * df.withColumns($df.col("d").dt.year().alias("yr"));
         */
        year(timeZone ?: string): ColumnExpr < number > {
            return this.strftime({ format: "%Y", timeZone }).cast(Int32);
        }
    }

export class TemporalExpr extends ExprBase {
    /**
     * @ignore
     * Datetime namespace accessor for date, time, and duration operations.
     * @namespace $df.col
     * @syntax $df.col(<column_name>).dt
     * @example
     * const df = $df.dataFrame({ date: ["2026-05-20T10:00:00.123Z"] });
     * df.select($df.col("date").dt.year());
     */
    get dt(): DateTimeExprNamespace {
        return new DateTimeExprNamespace(this as unknown as ColumnExpr<unknown>);
    }
}
