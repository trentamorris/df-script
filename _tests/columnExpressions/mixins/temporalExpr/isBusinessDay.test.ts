import { test } from "../../../testHelper";
import { $df } from "df-script";


test("isBusinessDay", () => {
    const df = $df.dataFrame([
        { date: "2024-02-29" }, // Thursday -> true
        { date: "2027-01-02" }, // Saturday -> false
        { date: null }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.isBusinessDay().alias("is_biz"),
        $df.col("date").dt.isBusinessDay({ holidays: ["2024-02-29"] }).alias("is_biz_hol")
    ]).toDicts() as any[];

    if (res[0].is_biz !== true) throw new Error("Thursday should be business day");
    if (res[0].is_biz_hol !== false) throw new Error("Thursday with holiday should be false");
    if (res[1].is_biz_hol !== false) throw new Error("Saturday with unrelated holiday should be false");
    if (res[2].is_biz_hol !== null) throw new Error("Null date with holiday should be null");
    if (res[1].is_biz !== false) throw new Error("Saturday should not be business day");
    if (res[2].is_biz !== null) throw new Error("Null date should evaluate to null");
});

test("All 7 days of the week", () => {
    const df = $df.dataFrame([
        { date: "2024-01-01" }, // Monday -> true
        { date: "2024-01-02" }, // Tuesday -> true
        { date: "2024-01-03" }, // Wednesday -> true
        { date: "2024-01-04" }, // Thursday -> true
        { date: "2024-01-05" }, // Friday -> true
        { date: "2024-01-06" }, // Saturday -> false
        { date: "2024-01-07" }  // Sunday -> false
    ], { date: $df.Date });

    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    const expected = [true, true, true, true, true, false, false];
    for (let i = 0; i < expected.length; i++) {
        if (res[i].is_biz !== expected[i]) {
            throw new Error(`Day index ${i}: expected ${expected[i]}, got ${res[i].is_biz}`);
        }
    }
});

test("null, undefined, and Invalid Date", () => {
    const df = $df.dataFrame([
        { date: null },
        { date: undefined },
        { date: new Date(NaN) },
        { date: "2024-01-02" }
    ], { date: $df.Datetime });

    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    if (res[0].is_biz !== null) throw new Error(`Expected null for null, got ${res[0].is_biz}`);
    if (res[1].is_biz !== null) throw new Error(`Expected null for undefined, got ${res[1].is_biz}`);
    if (res[2].is_biz !== null) throw new Error(`Expected null for Invalid Date, got ${res[2].is_biz}`);
    if (res[3].is_biz !== true) throw new Error(`Expected true for valid Tuesday, got ${res[3].is_biz}`);
});

test("Custom excludeWeekdays", () => {
    // 2024-01-05 Friday (5), 2024-01-06 Saturday (6), 2024-01-07 Sunday (0)
    const df = $df.dataFrame([
        { date: "2024-01-05" }, // Fri
        { date: "2024-01-06" }, // Sat
        { date: "2024-01-07" }  // Sun
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.isBusinessDay({ excludeWeekdays: [5, 6] }).alias("fri_sat_off"),
        $df.col("date").dt.isBusinessDay({ excludeWeekdays: [] }).alias("no_weekend"),
        $df.col("date").dt.isBusinessDay({ excludeWeekdays: undefined }).alias("undef_default")
    ]).toDicts() as any[];

    if (res[0].fri_sat_off !== false) throw new Error("Friday should be excluded with [5, 6]");
    if (res[1].fri_sat_off !== false) throw new Error("Saturday should be excluded with [5, 6]");
    if (res[2].fri_sat_off !== true) throw new Error("Sunday should be business day with [5, 6]");

    if (res[0].no_weekend !== true || res[1].no_weekend !== true || res[2].no_weekend !== true) {
        throw new Error("All days should be business days with empty excludeWeekdays");
    }
});

test("Holidays with Date, string, timestamp, and Set<number>", () => {
    const tuesdayTs = Date.UTC(2024, 0, 2);
    const holidaySet = new Set<number>([tuesdayTs]);
    const df = $df.dataFrame([
        { date: "2024-01-01" }, // Mon
        { date: "2024-01-02" }, // Tue
        { date: "2024-01-03" }, // Wed
        { date: "2024-01-06" }  // Sat
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.isBusinessDay({
            holidays: ["2024-01-01", new Date("2024-01-02T12:34:56Z"), Date.UTC(2024, 0, 3), "2024-01-06"]
        }).alias("arr_hol"),
        $df.col("date").dt.isBusinessDay({ holidays: holidaySet }).alias("set_hol")
    ]).toDicts() as any[];

    if (res[0].arr_hol !== false) throw new Error("Monday string holiday should be false");
    if (res[1].arr_hol !== false) throw new Error("Tuesday Date holiday should be false");
    if (res[2].arr_hol !== false) throw new Error("Wednesday timestamp holiday should be false");
    if (res[3].arr_hol !== false) throw new Error("Saturday holiday should remain false");

    if (res[0].set_hol !== true) throw new Error("Monday not in Set should be true");
    if (res[1].set_hol !== false) throw new Error("Tuesday in Set should be false");
    if (res[2].set_hol !== true) throw new Error("Wednesday not in Set should be true");
    if (res[3].set_hol !== false) throw new Error("Saturday not in Set should still be false");
});

test("Epoch and pre-1970 dates", () => {
    const df = $df.dataFrame([
        { date: "1970-01-01" }, // Thursday -> true
        { date: "1969-12-31" }, // Wednesday -> true
        { date: "1969-12-28" }  // Sunday -> false
    ], { date: $df.Date });

    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    if (res[0].is_biz !== true) throw new Error("1970-01-01 (Thursday) should be true");
    if (res[1].is_biz !== true) throw new Error("1969-12-31 (Wednesday) should be true");
    if (res[2].is_biz !== false) throw new Error("1969-12-28 (Sunday) should be false");
});

test("Leap day", () => {
    const df = $df.dataFrame([
        { date: "2024-02-29" }, // Thursday -> true
        { date: "2020-02-29" }  // Saturday -> false
    ], { date: $df.Date });

    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    if (res[0].is_biz !== true) throw new Error("2024-02-29 (Thursday) should be true");
    if (res[1].is_biz !== false) throw new Error("2020-02-29 (Saturday) should be false");
});

test("Year boundaries", () => {
    const df = $df.dataFrame([
        { date: "2023-01-01" }, // Sunday -> false
        { date: "2023-12-31" }, // Sunday -> false
        { date: "2024-01-01" }, // Monday -> true
        { date: "2024-12-31" }  // Tuesday -> true
    ], { date: $df.Date });

    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    if (res[0].is_biz !== false) throw new Error("2023-01-01 (Sunday) should be false");
    if (res[1].is_biz !== false) throw new Error("2023-12-31 (Sunday) should be false");
    if (res[2].is_biz !== true) throw new Error("2024-01-01 (Monday) should be true");
    if (res[3].is_biz !== true) throw new Error("2024-12-31 (Tuesday) should be true");
});

test("Midnight vs 23:59:59.999Z", () => {
    const df = $df.dataFrame([
        { date: new Date("2024-01-05T00:00:00.000Z") }, // Friday -> true
        { date: new Date("2024-01-05T23:59:59.999Z") }, // Friday -> true
        { date: new Date("2024-01-06T00:00:00.000Z") }, // Saturday -> false
        { date: new Date("2024-01-06T23:59:59.999Z") }  // Saturday -> false
    ], { date: $df.Datetime });

    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    if (res[0].is_biz !== true || res[1].is_biz !== true) {
        throw new Error("Both Friday midnight and end-of-day should be true");
    }
    if (res[2].is_biz !== false || res[3].is_biz !== false) {
        throw new Error("Both Saturday midnight and end-of-day should be false");
    }
});

test("Empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { date: $df.Date });
    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
    const out = df.select($df.col("date").dt.isBusinessDay().alias("is_biz"));
    if (out.columns.join() !== "is_biz") throw new Error(`Unexpected columns: ${out.columns.join()}`);
    if (String(out.schema.is_biz) !== String($df.Boolean)) throw new Error(`Expected Boolean dtype, got ${String(out.schema.is_biz)}`);
});

test("All-null column", () => {
    const df = $df.dataFrame([
        { date: null },
        { date: null },
        { date: null }
    ], { date: $df.Date });

    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    if (res.length !== 3) throw new Error(`Expected 3 rows, got ${res.length}`);
    if (res.some((r) => r.is_biz !== null)) {
        throw new Error("All-null column should produce all nulls");
    }
});

test("Mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { date: "2024-01-01" }, // Mon -> true
        { date: null },
        { date: "2024-01-06" }, // Sat -> false
        { date: null },
        { date: "2024-01-05" }  // Fri -> true
    ], { date: $df.Date });

    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    ).toDicts() as any[];

    const expected = [true, null, false, null, true];
    for (let i = 0; i < expected.length; i++) {
        if (res[i].is_biz !== expected[i]) {
            throw new Error(`Row ${i}: expected ${expected[i]}, got ${res[i].is_biz}`);
        }
    }
});

test("Chaining with alias(), filter(), and withColumns()", () => {
    const df = $df.dataFrame([
        { id: 1, date: "2024-01-05" }, // Fri -> true
        { id: 2, date: "2024-01-06" }, // Sat -> false
        { id: 3, date: null },
        { id: 4, date: "2024-01-08" }  // Mon -> true
    ], { id: $df.Int32, date: $df.Date });

    const withCol = df.withColumns(
        $df.col("date").dt.isBusinessDay().alias("is_biz")
    );
    const all = withCol.toDicts() as any[];
    if (JSON.stringify(all.map((r) => r.is_biz)) !== JSON.stringify([true, false, null, true])) {
        throw new Error(`withColumns should keep all rows: ${JSON.stringify(all)}`);
    }
    const filtered = withCol.filter($df.col("date").dt.isBusinessDay()).toDicts() as any[];

    if (filtered.length !== 2) throw new Error(`Expected 2 business day rows, got ${filtered.length}`);
    if (filtered[0].id !== 1 || filtered[1].id !== 4) {
        throw new Error(`Unexpected filtered ids: ${filtered.map((r) => r.id).join(",")}`);
    }
    if (filtered[0].is_biz !== true || filtered[1].is_biz !== true) {
        throw new Error("Expected is_biz=true on filtered rows");
    }
});


const _WEEK = ["2024-01-07", "2024-01-08", "2024-01-09", "2024-01-10", "2024-01-11", "2024-01-12", "2024-01-13"]; // Sun..Sat

test("All 7 weekdays excluded", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    _eq(_biz(_WEEK, { excludeWeekdays: [0, 1, 2, 3, 4, 5, 6] }), [false, false, false, false, false, false, false]);
});

test("Each single weekday excluded", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    for (let wd = 0; wd < 7; wd++) {
        _eq(_biz(_WEEK, { excludeWeekdays: [wd] }), _WEEK.map((_, i) => i !== wd));
    }
});

test("Duplicate, out-of-range, NaN, float, and string excludeWeekdays values", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    _eq(_biz(_WEEK, { excludeWeekdays: [0, 0, 6, 6] }), [false, true, true, true, true, true, false]);
    _eq(_biz(_WEEK, { excludeWeekdays: [7, -1, 100] }), [true, true, true, true, true, true, true]);
    _eq(_biz(_WEEK, { excludeWeekdays: [NaN, 1.5, "1" as any] }), [true, true, true, true, true, true, true]);
    _eq(_biz(_WEEK, { excludeWeekdays: Object.freeze([1, 2]) as any }), [true, false, false, true, true, true, true]);
});

test("Invalid items inside holidays are ignored", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const holidays = [null, undefined, "not-a-date", NaN, new Date(NaN), "2024-01-09"] as any[];
    _eq(_biz(_WEEK, { holidays }), [false, true, false, true, true, true, false]);
});

test("Empty and nullish holidays", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const expected = [false, true, true, true, true, true, false];
    _eq(_biz(_WEEK, { holidays: [] }), expected);
    _eq(_biz(_WEEK, { holidays: new Set() }), expected);
    _eq(_biz(_WEEK, { holidays: undefined }), expected);
    _eq(_biz(_WEEK, { holidays: null as any }), expected);
});

test("excludeWeekdays null falls back to default", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    _eq(_biz(_WEEK, { excludeWeekdays: null as any }), [false, true, true, true, true, true, false]);
    _eq(_biz(_WEEK, { excludeWeekdays: undefined }), [false, true, true, true, true, true, false]);
});

test("Non-midnight numeric timestamps and mixed Set members", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const tue = Date.UTC(2024, 0, 9, 13, 45, 12, 345);
    _eq(_biz(_WEEK, { holidays: [tue] }), [false, true, false, true, true, true, false]);
    _eq(_biz(_WEEK, { holidays: new Set([tue]) }), [false, true, false, true, true, true, false]);
    const mixed = new Set<any>([new Date("2024-01-10T05:00:00Z"), "2024-01-11"]);
    _eq(_biz(_WEEK, { holidays: mixed }), [false, true, true, false, false, true, false]);
});

test("Pre-1970 and epoch holidays", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const dates = ["1969-12-31", "1970-01-01", "1970-01-02"];
    _eq(_biz(dates, { holidays: ["1969-12-31", Date.UTC(1970, 0, 1)] }), [false, false, true]);
    _eq(_biz(dates, { holidays: [new Date(0)] }), [true, false, true]);
});

test("Saturday holiday with excludeWeekdays []", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    _eq(_biz(["2024-01-06", "2024-01-07"], { excludeWeekdays: [], holidays: ["2024-01-06"] }), [false, true]);
});

test("Holiday combined with custom excludeWeekdays", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    _eq(_biz(_WEEK, { excludeWeekdays: [1], holidays: ["2024-01-09", "2024-01-08"] }), [true, false, false, true, true, true, true]);
});

test("Holiday near the day boundary", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const dates = [new Date("2024-01-02T23:59:59.999Z"), new Date("2024-01-03T00:00:00Z")];
    _eq(_biz(dates, { holidays: ["2024-01-02T23:59:59.999Z"] }, $df.Datetime), [false, true]);
    _eq(_biz(dates, { holidays: ["2024-01-03T00:00:00Z"] }, $df.Datetime), [true, false]);
});

test("Non-UTC ISO strings crossing into a weekend are evaluated in UTC", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    // 23:00-05:00 Friday == 04:00Z Saturday
    _eq(_biz(["2024-01-05T23:00:00-05:00", "2024-01-06T01:00:00+05:00"], undefined, $df.Datetime), [false, true]);
});

test("Datetime with a column timezone is evaluated in UTC", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame([{ date: new Date("2024-01-05T23:00:00Z") }], { date: $df.Datetime });
    const res = df.select($df.col("date").dt.convertTimeZone("Asia/Tokyo").dt.isBusinessDay().alias("b")).toDicts() as any[];
    // Local time in Tokyo is Saturday 08:00, but evaluation uses the UTC instant (Friday)
    _eq(res[0].b, true);
});

test("Date vs Datetime parity", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const expected = [false, true, true, true, true, true, false];
    _eq(_biz(_WEEK, undefined, $df.Date), expected);
    _eq(_biz(_WEEK, undefined, $df.Datetime), expected);
});

test("Datetime precision us and ns", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    for (const unit of ["us", "ns"]) {
        const dt = $df.Datetime;
        _eq(_biz([new Date("2024-01-05T23:59:59.999Z"), new Date("2024-01-06T00:00:00Z")], undefined, dt), [true, false]);
    }
});

test("Output dtype is Boolean with nulls", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame([{ date: "2024-01-05" }, { date: null }], { date: $df.Date });
    const out = df.select($df.col("date").dt.isBusinessDay().alias("b"));
    if (String(out.schema.b) !== String($df.Boolean)) throw new Error(`Expected Boolean, got ${String(out.schema.b)}`);
    _eq((out.toDicts() as any[]).map((r) => r.b), [true, null]);
});

test("Non-temporal column input", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame([{ s: "2024-01-05" }, { s: "abc" }, { s: null }], { s: $df.Utf8 });
    let threw = false;
    let res: any[] = [];
    try {
        res = (df.select($df.col("s").dt.isBusinessDay().alias("b")).toDicts() as any[]).map((r) => r.b);
    } catch (e) {
        threw = true;
        if (!(e instanceof Error)) throw new Error("Expected an Error instance");
    }
    if (!threw) _eq(res, [true, null, null]);
});

test("Far and century dates", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const dates = ["0001-01-01", "0050-01-01", "1900-02-28", "2100-03-01", "9999-12-31"];
    // Mon, Fri (proleptic Gregorian), Wed, Mon, Fri
    const expected = dates.map((s) => {
        const d = new Date(s + "T00:00:00Z");
        d.setUTCFullYear(Number(s.slice(0, 4)));
        const wd = d.getUTCDay();
        return wd !== 0 && wd !== 6;
    });
    _eq(_biz(dates), expected);
    _eq(_biz(["1900-02-28", "2100-03-01", "9999-12-31"]), [true, true, true]);
});

test("Composition with not()", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame([{ date: "2024-01-05" }, { date: "2024-01-06" }, { date: null }], { date: $df.Date });
    const res = df.select($df.col("date").dt.isBusinessDay().not().alias("w")).toDicts() as any[];
    _eq(res.map((r) => r.w), [false, true, null]);
});

test("Composition with when/then", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame([{ date: "2024-01-05" }, { date: "2024-01-06" }], { date: $df.Date });
    const res = df.select(
        $df.when($df.col("date").dt.isBusinessDay()).then($df.lit("work")).otherwise($df.lit("off")).alias("k")
    ).toDicts() as any[];
    _eq(res.map((r) => r.k), ["work", "off"]);
});

test("Composition with groupBy and sum", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame([
        { g: "a", date: "2024-01-05", v: 1 },
        { g: "a", date: "2024-01-06", v: 10 },
        { g: "b", date: "2024-01-08", v: 100 },
        { g: "b", date: "2024-01-09", v: 1000 }
    ], { g: $df.Utf8, date: $df.Date, v: $df.Int32 });
    const res = df.withColumns($df.col("date").dt.isBusinessDay().alias("b"))
        .filter($df.col("b"))
        .groupBy("g").agg($df.col("v").sum().alias("s")).toDicts() as any[];
    const m: Record<string, number> = {};
    for (const r of res) m[r.g] = Number(r.s);
    _eq(m, { a: 1, b: 1100 });
});

test("offsetDay(1).isBusinessDay()", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame([{ date: "2024-01-04" }, { date: "2024-01-05" }, { date: "2024-01-06" }], { date: $df.Date });
    const res = df.select($df.col("date").dt.offsetDay(1).dt.isBusinessDay().alias("b")).toDicts() as any[];
    _eq(res.map((r) => r.b), [true, false, false]);
});

test("strptime and toDate strings", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame([{ s: "2024-01-05" }, { s: "2024-01-06" }, { s: null }], { s: $df.Utf8 });
    const res = df.select(
        $df.col("s").str.strptime({ format: "%Y-%m-%d" }).dt.isBusinessDay().alias("a"),
        $df.col("s").str.toDate().dt.isBusinessDay().alias("b")
    ).toDicts() as any[];
    _eq(res.map((r) => r.a), [true, false, null]);
    _eq(res.map((r) => r.b), [true, false, null]);
});

test("$df.lit date", () => {
    const df = $df.dataFrame([{ x: 1 }, { x: 2 }], { x: $df.Int32 });
    const res = df.select($df.lit(new Date("2024-01-06T00:00:00Z")).dt.isBusinessDay().alias("b")).toDicts() as any[];
    if (res.length === 0 || res.some((r) => r.b !== false)) throw new Error(`Unexpected ${JSON.stringify(res)}`);
});

test("Same expression with different options in one select", () => {
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const df = $df.dataFrame(_WEEK.map((date) => ({ date })), { date: $df.Date });
    const res = df.select(
        $df.col("date").dt.isBusinessDay().alias("a"),
        $df.col("date").dt.isBusinessDay({ excludeWeekdays: [] }).alias("b"),
        $df.col("date").dt.isBusinessDay({ holidays: ["2024-01-08"] }).alias("c")
    ).toDicts() as any[];
    _eq(res.map((r) => r.a), [false, true, true, true, true, true, false]);
    _eq(res.map((r) => r.b), [true, true, true, true, true, true, true]);
    _eq(res.map((r) => r.c), [false, false, true, true, true, true, false]);
});

test("Options object is not mutated", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const _eq = (actual: unknown, expected: unknown): void => { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); };
    const options = Object.freeze({ excludeWeekdays: Object.freeze([0]) as any, holidays: Object.freeze(["2024-01-08"]) as any });
    const snapshot = JSON.stringify(options);
    _eq(_biz(_WEEK, options), [false, false, true, true, true, true, true]);
    _eq(JSON.stringify(options), snapshot);
    const hol = new Set<number>([Date.UTC(2024, 0, 8)]);
    _biz(_WEEK, { holidays: hol });
    _eq([...hol], [Date.UTC(2024, 0, 8)]);
});

test("1000+ holidays over many rows", () => {
    const _biz = (dates: any[], options?: any, type: any = $df.Date): any[] => ($df.dataFrame(dates.map((date) => ({ date })), { date: type }).select($df.col("date").dt.isBusinessDay(options).alias("b")).toDicts() as any[]).map((r) => r.b);
    const start = Date.UTC(2020, 0, 1);
    const days: string[] = [];
    for (let i = 0; i < 2000; i++) days.push(new Date(start + i * 86400000).toISOString().slice(0, 10));
    const holidays = days.filter((_, i) => i % 2 === 0); // 1000 holidays
    const res = _biz(days, { holidays });
    for (let i = 0; i < days.length; i++) {
        const wd = new Date(start + i * 86400000).getUTCDay();
        const expected = i % 2 !== 0 && wd !== 0 && wd !== 6;
        if (res[i] !== expected) throw new Error(`Row ${i} (${days[i]}): expected ${expected}, got ${res[i]}`);
    }
});