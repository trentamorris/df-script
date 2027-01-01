import { test } from "../../../testHelper";
import { $df } from "df-script";


test("Base UTC offset across historical timezone shift and null handling", () => {
    const df = $df.dataFrame([
        { date: "2011-12-29T00:00:00Z" }, // Samoa before shift
        { date: "2012-01-01T00:00:00Z" }, // Samoa after shift
        { date: null }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("Pacific/Apia", { type: "base" }).alias("samoa_base")
    ]).toDicts() as any[];

    if (res[0].samoa_base !== -11 * 3600000) throw new Error("Samoa base offset before shift failed");
    if (res[1].samoa_base !== 13 * 3600000) throw new Error("Samoa base offset after shift failed");
    if (res[2].samoa_base !== null) throw new Error("null expected null");
});

test("Base vs total DST offset in milliseconds", () => {
    const df = $df.dataFrame([
        { date: "2026-07-01T00:00:00Z" } // NY Summer (DST)
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("America/New_York", { type: "base" }).alias("ny_base"),
        $df.col("date").dt.utcOffset("America/New_York", { type: "total" }).alias("ny_dst")
    ]).toDicts() as any[];

    if (res[0].ny_base !== -5 * 3600000) throw new Error("NY base offset failed");
    if (res[0].ny_dst !== -4 * 3600000) throw new Error("NY DST total offset failed");
});

test("ISO-formatted UTC offset", () => {
    const df = $df.dataFrame([
        { date: "2026-07-01T00:00:00Z" } // NY Summer (DST)
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("America/New_York", { type: "total", format: "iso" }).alias("ny_dst_iso")
    ]).toDicts() as any[];

    if (res[0].ny_dst_iso !== "-04:00") throw new Error("NY DST ISO failed");
});

test("null, undefined, and Invalid Date handling", () => {
    const df = $df.dataFrame([
        { date: null },
        { date: undefined },
        { date: new Date(NaN) }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("UTC").alias("offset")
    ]).toDicts() as any[];

    if (res[0].offset !== null) throw new Error("null expected null");
    if (res[1].offset !== null) throw new Error("undefined expected null");
    if (res[2].offset !== null) throw new Error("Invalid Date expected null");
});

test("UTC zero offset across all output formats", () => {
    const df = $df.dataFrame([
        { date: "2026-06-15T12:00:00Z" }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("UTC", { format: "milliseconds" }).alias("ms"),
        $df.col("date").dt.utcOffset("UTC", { format: "minutes" }).alias("min"),
        $df.col("date").dt.utcOffset("UTC", { format: "hours" }).alias("hr"),
        $df.col("date").dt.utcOffset("UTC", { format: "iso" }).alias("iso"),
        $df.col("date").dt.utcOffset("UTC", { format: "basic" }).alias("basic")
    ]).toDicts() as any[];

    if (res[0].ms !== 0) throw new Error(`UTC ms expected 0, got ${res[0].ms}`);
    if (res[0].min !== 0) throw new Error(`UTC min expected 0, got ${res[0].min}`);
    if (res[0].hr !== 0) throw new Error(`UTC hr expected 0, got ${res[0].hr}`);
    if (res[0].iso !== "+00:00") throw new Error(`UTC iso expected +00:00, got ${res[0].iso}`);
    if (res[0].basic !== "+0000") throw new Error(`UTC basic expected +0000, got ${res[0].basic}`);
});

test("Positive and negative whole-hour offsets", () => {
    const df = $df.dataFrame([
        { date: "2026-01-15T12:00:00Z" }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("Asia/Tokyo", { format: "hours" }).alias("tokyo_hr"),
        $df.col("date").dt.utcOffset("Asia/Tokyo", { format: "iso" }).alias("tokyo_iso"),
        $df.col("date").dt.utcOffset("America/Los_Angeles", { format: "hours" }).alias("la_hr"),
        $df.col("date").dt.utcOffset("America/Los_Angeles", { format: "basic" }).alias("la_basic")
    ]).toDicts() as any[];

    if (res[0].tokyo_hr !== 9) throw new Error(`Tokyo expected 9, got ${res[0].tokyo_hr}`);
    if (res[0].tokyo_iso !== "+09:00") throw new Error(`Tokyo iso expected +09:00, got ${res[0].tokyo_iso}`);
    if (res[0].la_hr !== -8) throw new Error(`LA expected -8, got ${res[0].la_hr}`);
    if (res[0].la_basic !== "-0800") throw new Error(`LA basic expected -0800, got ${res[0].la_basic}`);
});

test("Half-hour and 45-minute offsets (Asia/Kolkata, Asia/Kathmandu)", () => {
    const df = $df.dataFrame([
        { date: "2026-06-15T12:00:00Z" }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("Asia/Kolkata", { format: "minutes" }).alias("kol_min"),
        $df.col("date").dt.utcOffset("Asia/Kolkata", { format: "hours" }).alias("kol_hr"),
        $df.col("date").dt.utcOffset("Asia/Kolkata", { format: "iso" }).alias("kol_iso"),
        $df.col("date").dt.utcOffset("Asia/Kathmandu", { format: "minutes" }).alias("ktm_min"),
        $df.col("date").dt.utcOffset("Asia/Kathmandu", { format: "hours" }).alias("ktm_hr"),
        $df.col("date").dt.utcOffset("Asia/Kathmandu", { format: "iso" }).alias("ktm_iso"),
        $df.col("date").dt.utcOffset("Asia/Kathmandu", { format: "basic" }).alias("ktm_basic")
    ]).toDicts() as any[];

    if (res[0].kol_min !== 330) throw new Error(`Kolkata min expected 330, got ${res[0].kol_min}`);
    if (res[0].kol_hr !== 5.5) throw new Error(`Kolkata hr expected 5.5, got ${res[0].kol_hr}`);
    if (res[0].kol_iso !== "+05:30") throw new Error(`Kolkata iso expected +05:30, got ${res[0].kol_iso}`);
    if (res[0].ktm_min !== 345) throw new Error(`Kathmandu min expected 345, got ${res[0].ktm_min}`);
    if (res[0].ktm_hr !== 5.75) throw new Error(`Kathmandu hr expected 5.75, got ${res[0].ktm_hr}`);
    if (res[0].ktm_iso !== "+05:45") throw new Error(`Kathmandu iso expected +05:45, got ${res[0].ktm_iso}`);
    if (res[0].ktm_basic !== "+0545") throw new Error(`Kathmandu basic expected +0545, got ${res[0].ktm_basic}`);
});

test("DST spring-forward and fall-back transitions", () => {
    const df = $df.dataFrame([
        { date: "2026-03-08T06:59:00Z" }, // 1 min before NY spring-forward (EST -5)
        { date: "2026-03-08T07:00:00Z" }, // exact NY spring-forward (EDT -4)
        { date: "2026-11-01T05:59:00Z" }, // 1 min before NY fall-back (EDT -4)
        { date: "2026-11-01T06:00:00Z" }  // exact NY fall-back (EST -5)
    ], { date: $df.Datetime });

    const res = df.select([
        $df.col("date").dt.utcOffset("America/New_York", { type: "total", format: "hours" }).alias("total"),
        $df.col("date").dt.utcOffset("America/New_York", { type: "daylightSavingTime", format: "hours" }).alias("dst")
    ]).toDicts() as any[];

    if (res[0].total !== -5 || res[0].dst !== 0) throw new Error(`Before spring-forward failed: ${JSON.stringify(res[0])}`);
    if (res[1].total !== -4 || res[1].dst !== 1) throw new Error(`At spring-forward failed: ${JSON.stringify(res[1])}`);
    if (res[2].total !== -4 || res[2].dst !== 1) throw new Error(`Before fall-back failed: ${JSON.stringify(res[2])}`);
    if (res[3].total !== -5 || res[3].dst !== 0) throw new Error(`At fall-back failed: ${JSON.stringify(res[3])}`);
});

test("Epoch and pre-1970 dates", () => {
    const df = $df.dataFrame([
        { date: "1970-01-01T00:00:00Z" },
        { date: "1960-07-01T12:00:00Z" }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("UTC", { format: "minutes" }).alias("utc"),
        $df.col("date").dt.utcOffset("America/New_York", { format: "hours" }).alias("ny")
    ]).toDicts() as any[];

    if (res[0].utc !== 0) throw new Error(`Epoch UTC expected 0, got ${res[0].utc}`);
    if (res[0].ny !== -5) throw new Error(`Epoch NY expected -5, got ${res[0].ny}`);
    if (res[1].utc !== 0) throw new Error(`Pre-1970 UTC expected 0, got ${res[1].utc}`);
    if (res[1].ny !== -4) throw new Error(`Pre-1970 NY summer expected -4, got ${res[1].ny}`);
});

test("Leap day and year-boundary rollover", () => {
    const df = $df.dataFrame([
        { date: "2024-02-29T12:00:00Z" },
        { date: "2025-12-31T23:30:00Z" },
        { date: "2026-01-01T00:30:00Z" }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("Asia/Tokyo", { format: "iso" }).alias("tokyo"),
        $df.col("date").dt.utcOffset("America/New_York", { format: "iso" }).alias("ny")
    ]).toDicts() as any[];

    if (res[0].tokyo !== "+09:00" || res[0].ny !== "-05:00") throw new Error("Leap day failed");
    if (res[1].tokyo !== "+09:00" || res[1].ny !== "-05:00") throw new Error("Year-end boundary failed");
    if (res[2].tokyo !== "+09:00" || res[2].ny !== "-05:00") throw new Error("Year-start boundary failed");
});

test("Empty 0-row DataFrame and all-null column", () => {
    const emptyDf = $df.dataFrame([], { date: $df.Date });
    const emptyRes = emptyDf.select([
        $df.col("date").dt.utcOffset("UTC").alias("offset")
    ]).toDicts() as any[];
    if (emptyRes.length !== 0) throw new Error(`Empty DF expected 0 rows, got ${emptyRes.length}`);

    const nullDf = $df.dataFrame([
        { date: null },
        { date: null }
    ], { date: $df.Date });
    const nullRes = nullDf.select([
        $df.col("date").dt.utcOffset("America/New_York").alias("offset")
    ]).toDicts() as any[];
    if (nullRes.length !== 2 || nullRes[0].offset !== null || nullRes[1].offset !== null) {
        throw new Error("All-null column failed");
    }
});

test("Invalid timezone string falls back to UTC", () => {
    const df = $df.dataFrame([
        { date: "2026-06-15T12:00:00Z" }
    ], { date: $df.Date });

        const res = df.select([
            $df.col("date").dt.utcOffset("Invalid/Timezone_XYZ").alias("bad")
        ]).toDicts() as any[];
        if (!Object.is(res[0].bad, 0)) {
            throw new Error(`Expected invalid timezone to fall back to UTC (0), got ${String(res[0].bad)}`);
        }
    });

test("Chaining with .alias() and .withColumns()", () => {
    const df = $df.dataFrame([
        { id: 1, date: "2026-07-01T12:00:00Z" }
    ], { id: $df.Int32, date: $df.Date });

    const res = df
        .withColumns($df.col("date").dt.utcOffset("America/New_York", { format: "iso" }).alias("ny_offset"))
        .toDicts() as any[];

    if (res[0].id !== 1) throw new Error("Original column lost");
    if (res[0].ny_offset !== "-04:00") throw new Error(`Chained offset expected -04:00, got ${res[0].ny_offset}`);
});


const H = 3600000;
test("type base and daylightSavingTime in New York", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("2026-01-15T12:00:00Z", "America/New_York", { type: "daylightSavingTime" }), 0, "winter dst");
    eq(off("2026-07-15T12:00:00Z", "America/New_York", { type: "daylightSavingTime" }), H, "summer dst");
    eq(off("2026-01-15T12:00:00Z", "America/New_York", { type: "base" }), -5 * H, "winter base");
    eq(off("2026-07-15T12:00:00Z", "America/New_York", { type: "base" }), -5 * H, "summer base");
});

test("Southern hemisphere DST (Sydney, Sao_Paulo)", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("2026-01-01T00:00:00Z", "Australia/Sydney", { type: "daylightSavingTime" }), H, "sydney jan dst");
    eq(off("2026-07-01T00:00:00Z", "Australia/Sydney", { type: "daylightSavingTime" }), 0, "sydney jul dst");
    eq(off("2026-07-01T00:00:00Z", "Australia/Sydney", { type: "base" }), 10 * H, "sydney base jul");
    eq(off("2026-01-01T00:00:00Z", "Australia/Sydney", { type: "base" }), 10 * H, "sydney base jan");
    eq(off("2026-01-01T00:00:00Z", "America/Sao_Paulo", { type: "base" }), -3 * H, "sao paulo base");
    eq(off("2026-01-01T00:00:00Z", "America/Sao_Paulo", { type: "daylightSavingTime" }), 0, "sao paulo no DST since 2019");
});

test("Lord Howe 30-minute DST", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("2026-01-01T00:00:00Z", "Australia/Lord_Howe", { type: "daylightSavingTime" }), 1800000, "dst");
    eq(off("2026-01-01T00:00:00Z", "Australia/Lord_Howe"), 11 * H, "total summer");
    eq(off("2026-07-01T00:00:00Z", "Australia/Lord_Howe"), 10.5 * H, "total winter");
    eq(off("2026-01-01T00:00:00Z", "Australia/Lord_Howe", { type: "base" }), 10.5 * H, "base");
    eq(off("2026-01-01T00:00:00Z", "Australia/Lord_Howe", { format: "iso" }), "+11:00", "iso summer");
    eq(off("2026-07-01T00:00:00Z", "Australia/Lord_Howe", { format: "iso" }), "+10:30", "iso winter");
});

test("Europe/Dublin documented behaviour", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("2026-01-15T00:00:00Z", "Europe/Dublin"), 0, "winter total");
    eq(off("2026-07-15T00:00:00Z", "Europe/Dublin"), H, "summer total");
    eq(off("2026-07-15T00:00:00Z", "Europe/Dublin", { type: "base" }), 0, "summer base");
    eq(off("2026-07-15T00:00:00Z", "Europe/Dublin", { type: "daylightSavingTime" }), H, "summer dst");
    eq(off("2026-01-15T00:00:00Z", "Europe/Dublin", { type: "daylightSavingTime" }), 0, "winter dst");
});

test("Unknown format and type fall back without throwing", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("2026-07-01T00:00:00Z", "America/New_York", { format: "bogus" }), "-0400", "unknown format -> basic style string");
    eq(off("2026-07-01T00:00:00Z", "America/New_York", { type: "bogus" }), -5 * H, "unknown type -> base-like");
});

test("Exact DST transition instants and 1 ms before", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    const o = { format: "hours" };
    eq(off("2026-03-08T06:59:59.999Z", "America/New_York", o), -5, "NY spring 1ms before");
    eq(off("2026-03-08T07:00:00.000Z", "America/New_York", o), -4, "NY spring exact");
    eq(off("2026-11-01T05:59:59.999Z", "America/New_York", o), -4, "NY fall 1ms before");
    eq(off("2026-11-01T06:00:00.000Z", "America/New_York", o), -5, "NY fall exact");
    eq(off("2026-10-25T00:59:59.999Z", "Europe/London", o), 1, "London fall 1ms before");
    eq(off("2026-10-25T01:00:00.000Z", "Europe/London", o), 0, "London fall exact");
});

test("Year-boundary local-year effect", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("2026-12-31T23:30:00Z", "Asia/Tokyo", { type: "base" }), 9 * H, "tokyo base");
    eq(off("2026-12-31T23:30:00Z", "Asia/Tokyo", { type: "total", format: "iso" }), "+09:00", "tokyo iso");
    eq(off("2027-01-01T01:00:00Z", "America/New_York", { type: "base" }), -5 * H, "NY local 2026 base");
    eq(off("2027-01-01T01:00:00Z", "America/New_York", { type: "daylightSavingTime" }), 0, "NY local 2026 dst");
    eq(off("2027-01-01T01:00:00Z", "America/New_York"), -5 * H, "NY total");
});

test("Non-hour offsets in every format", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    const cases: [string, number, string, string][] = [
        ["America/St_Johns", -210, "-03:30", "-0330"],
        ["Asia/Kathmandu", 345, "+05:45", "+0545"],
        ["Pacific/Chatham", 825, "+13:45", "+1345"],
        ["Australia/Eucla", 525, "+08:45", "+0845"],
        ["Pacific/Marquesas", -570, "-09:30", "-0930"]
    ];
    for (const [tz, min, iso, basic] of cases) {
        const d = "2026-01-01T00:00:00Z";
        const t = tz === "America/St_Johns" ? "2026-01-15T00:00:00Z" : d;
        const adj = tz === "Pacific/Chatham" ? 825 : min; // Chatham is +13:45 in southern summer (Jan)
        eq(off(t, tz, { format: "minutes" }), adj, `${tz} minutes`);
        eq(off(t, tz, { format: "hours" }), adj / 60, `${tz} hours`);
        eq(off(t, tz, { format: "milliseconds" }), adj * 60000, `${tz} ms`);
        eq(off(t, tz, { format: "iso" }), iso, `${tz} iso`);
        eq(off(t, tz, { format: "basic" }), basic, `${tz} basic`);
    }
});

test("Extreme offsets", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    const d = "2026-06-15T12:00:00Z";
    eq(off(d, "Pacific/Kiritimati", { format: "iso" }), "+14:00", "kiritimati");
    eq(off(d, "Pacific/Pago_Pago", { format: "iso" }), "-11:00", "pago pago");
    eq(off(d, "Etc/GMT+12", { format: "iso" }), "-12:00", "GMT+12");
    eq(off(d, "Etc/GMT-14", { format: "hours" }), 14, "GMT-14");
    eq(off(d, "Etc/GMT-14", { format: "basic" }), "+1400", "GMT-14 basic");
});

test("Zero offsets are +0 and format as positive", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    for (const format of ["milliseconds", "minutes", "hours"]) {
        eq(off("2026-01-15T00:00:00Z", "UTC", { format }), 0, `UTC ${format}`);
        eq(off("2026-01-15T00:00:00Z", "Europe/London", { format }), 0, `London ${format}`);
        eq(off("2026-07-15T00:00:00Z", "America/New_York", { type: "daylightSavingTime", format }) === 0, false, "sanity");
        eq(off("2026-01-15T00:00:00Z", "America/New_York", { type: "daylightSavingTime", format }), 0, `NY dst ${format}`);
    }
    eq(off("2026-01-15T00:00:00Z", "UTC", { format: "iso" }), "+00:00", "iso");
    eq(off("2026-01-15T00:00:00Z", "UTC", { format: "basic" }), "+0000", "basic");
});

test("Option defaults", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("2026-07-01T00:00:00Z", "America/New_York", {}), -4 * H, "{}");
    eq(off("2026-07-01T00:00:00Z", "America/New_York", undefined), -4 * H, "undefined");
    eq(off("2026-07-01T00:00:00Z", "America/New_York", { type: undefined, format: undefined }), -4 * H, "undefined props");
});

test("Timezone argument variants", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    const d = "2026-01-15T00:00:00Z";
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const localOff = off(d, local);
    eq(off(d, undefined), localOff, "undefined -> local");
    eq(off(d, null), localOff, "null -> local");
    eq(off(d, ""), localOff, "empty -> local");
    eq(off(d, "local"), localOff, "'local' -> local");
    eq(off(d, "america/new_york"), -5 * H, "lowercase");
    eq(off(d, "Asia/Calcutta"), 5.5 * H, "alias");
    eq(off(d, "EST"), -5 * H, "EST");
    eq(off(d, "UTC"), 0, "UTC");
});

test("Unparseable timezones fall back to UTC", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    const d = "2026-01-15T00:00:00Z";
    eq(off(d, "Bad/Zone"), 0, "bogus");
    eq(off(d, "Z"), 0, "Z");
    const fixedOff = off(d, "+05:30");
    if (fixedOff !== 5.5 * H && fixedOff !== 0) {
        throw new Error(`+05:30: expected ${5.5 * H} (Node 22+) or 0 (Node 18/20 UTC fallback), got ${fixedOff}`);
    }
});

test("Output dtype per format", () => {
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    const df = $df.dataFrame([{ d: "2026-01-15T00:00:00Z" }], { d: $df.Datetime });
    const r = df.select([
        $df.col("d").dt.utcOffset("UTC").alias("ms"),
        $df.col("d").dt.utcOffset("UTC", { format: "minutes" }).alias("min"),
        $df.col("d").dt.utcOffset("UTC", { format: "hours" }).alias("hr"),
        $df.col("d").dt.utcOffset("UTC", { format: "iso" }).alias("iso"),
        $df.col("d").dt.utcOffset("UTC", { format: "basic" }).alias("basic")
    ]).toDicts() as any[];
    for (const k of ["ms", "min", "hr"]) eq(typeof r[0][k], "number", `${k} type`);
    for (const k of ["iso", "basic"]) eq(typeof r[0][k], "string", `${k} type`);
});

test("Date-only strings, epoch numbers, strings with offsets", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("2026-07-01", "America/New_York", undefined, $df.Date), -4 * H, "date-only string");
    eq(off(Date.UTC(2026, 6, 1), "America/New_York"), -4 * H, "epoch ms");
    eq(off(0, "America/New_York"), -5 * H, "epoch 0");
    eq(off("2026-07-01T00:00:00+05:00", "America/New_York"), -4 * H, "string with offset");
    eq(off("2026-01-15T00:00:00-08:00", "Asia/Tokyo"), 9 * H, "negative offset string");
});

test("Min/max Date", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off(new Date(-8.64e15), "UTC"), 0, "min UTC");
    eq(off(new Date(8.64e15), "UTC"), 0, "max UTC");
    eq(typeof off(new Date(-8.64e15), "Asia/Tokyo"), "number", "min Tokyo number");
    eq(typeof off(new Date(8.64e15), "Asia/Tokyo"), "number", "max Tokyo number");
});

test("Pre-1900 LMT offsets rounded to whole minutes", () => {
    const off = (date: unknown, tz: string | null | undefined, opts?: any, dtype: any = $df.Datetime): any => ($df.dataFrame([{ d: date }], { d: dtype }).select([$df.col("d").dt.utcOffset(tz as any, opts).alias("o")]).toDicts() as any[])[0].o;
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    eq(off("1800-01-01T00:00:00Z", "America/New_York", { format: "minutes" }), -296, "NY LMT -4:56:02");
    eq(off("1800-01-01T00:00:00Z", "America/New_York", { format: "iso" }), "-04:56", "NY LMT iso");
    eq(off("1800-01-01T00:00:00Z", "Europe/London", { format: "minutes" }), -1, "London LMT -0:01:15");
    eq(off("1800-01-01T00:00:00Z", "Europe/London", { format: "iso" }), "-00:01", "London LMT iso");
});

test("Mixed Jan/Jul rows in either order", () => {
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    for (const rows of [["2026-01-15T00:00:00Z", "2026-07-15T00:00:00Z"], ["2026-07-15T00:00:00Z", "2026-01-15T00:00:00Z"]]) {
        const df = $df.dataFrame(rows.map((d) => ({ d })), { d: $df.Datetime });
        const r = df.select([
            $df.col("d").dt.utcOffset("America/New_York", { type: "base" }).alias("b"),
            $df.col("d").dt.utcOffset("America/New_York", { type: "daylightSavingTime" }).alias("s")
        ]).toDicts() as any[];
        const sIdx = rows[0].includes("-07-") ? 0 : 1;
        for (let i = 0; i < 2; i++) {
            eq(r[i].b, -5 * H, `base row ${i}`);
            eq(r[i].s, i === sIdx ? H : 0, `dst row ${i}`);
        }
    }
});

test("Non-temporal column input yields null", () => {
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    const df = $df.dataFrame([{ v: "hello" }, { v: "" }], { v: $df.Utf8 });
    const r = df.select([$df.col("v").dt.utcOffset("UTC").alias("o")]).toDicts() as any[];
    eq(r[0].o, null, "string row");
    eq(r[1].o, null, "empty row");
});

test("Input Dates are not mutated", () => {
    const eq = (actual: unknown, expected: unknown, label: string) => { if (!Object.is(actual, expected)) throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`); };
    const d = new Date("2026-07-01T12:34:56.789Z");
    const before = d.getTime();
    const df = $df.dataFrame([{ d }], { d: $df.Datetime });
    df.select([$df.col("d").dt.utcOffset("America/New_York", { type: "base" }).alias("o")]).toDicts();
    eq(d.getTime(), before, "unchanged");
});