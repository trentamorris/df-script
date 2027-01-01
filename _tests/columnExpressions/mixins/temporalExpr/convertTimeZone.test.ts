import { test } from "../../../testHelper";
import { $df, DatetimeType, InvalidArgumentError } from "df-script";


test("convertTimeZone", () => {
    const df = $df.dataFrame({
        ts: [
            "2024-02-29T23:45:15.123Z",
            null
        ]
    });

    const res = df.withColumns(
        $df.col("ts").dt.convertTimeZone("Europe/London").alias("converted_london")
    ).toDicts() as any[];

    const schemaTz = (df.withColumns($df.col("ts").dt.convertTimeZone("Europe/London").alias("c")).schema as any).c.timeZone;
    if (schemaTz !== "Europe/London") throw new Error(`Expected schema tz Europe/London, got ${schemaTz}`);
    const wall = df.withColumns($df.col("ts").dt.convertTimeZone("Europe/London").dt.strftime({ format: "%H:%M" }).alias("w")).toDicts() as any[];
    if (wall[0].w !== "23:45") throw new Error(`Expected London wall clock 23:45, got ${wall[0].w}`);
    if (res[0].converted_london.getTime() !== new Date("2024-02-29T23:45:15.123Z").getTime()) {
        throw new Error("convertTimeZone time value failed");
    }
    if (res[1].converted_london !== null) throw new Error("convertTimeZone null failed");
});

test("null, undefined, and Invalid Date", () => {
    const df = $df.dataFrame({
        ts: [null, undefined, new Date("invalid")]
    });
    const res = df.withColumns(
        $df.col("ts").dt.convertTimeZone("America/New_York").alias("out")
    ).toDicts() as any[];

    if (res[0].out !== null) throw new Error(`Expected null for null, got ${res[0].out}`);
    if (res[1].out !== null) throw new Error(`Expected null for undefined, got ${res[1].out}`);
    if (res[2].out !== null) throw new Error(`Expected null for Invalid Date, got ${res[2].out}`);
});

test("UTC to UTC identity conversion", () => {
    const iso = "2024-06-15T12:30:45.678Z";
    const df = $df.dataFrame({ ts: [iso] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("UTC").alias("out"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("UTC").dt.hour().alias("hr")
    ).toDicts() as any[];

    if (res[0].out.getTime() !== new Date(iso).getTime()) throw new Error("UTC->UTC instant changed");
    if (res[0].hr !== 12) throw new Error(`Expected hour 12, got ${res[0].hr}`);
});

test("UTC to positive offsets (Asia/Tokyo, Pacific/Auckland) and back", () => {
    const iso = "2024-01-15T00:00:00.000Z";
    const df = $df.dataFrame({ ts: [iso] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Asia/Tokyo").alias("tokyo"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Asia/Tokyo").dt.hour().alias("tokyo_hr"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Asia/Tokyo").dt.convertTimeZone("UTC").dt.hour().alias("back_hr"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Pacific/Auckland").dt.hour().alias("akl_hr")
    ).toDicts() as any[];

    if (res[0].tokyo.getTime() !== new Date(iso).getTime()) throw new Error("Tokyo instant mismatch");
    if (res[0].tokyo_hr !== 9) throw new Error(`Expected Tokyo hour 9, got ${res[0].tokyo_hr}`);
    if (res[0].back_hr !== 0) throw new Error(`Expected UTC roundtrip hour 0, got ${res[0].back_hr}`);
    if (res[0].akl_hr !== 13) throw new Error(`Expected Auckland NZDT hour 13, got ${res[0].akl_hr}`);
});

test("UTC to negative offsets (NY, LA, Chicago)", () => {
    const iso = "2024-01-15T18:00:00.000Z";
    const df = $df.dataFrame({ ts: [iso] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").dt.hour().alias("ny_hr"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/Chicago").dt.hour().alias("chi_hr"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/Los_Angeles").dt.hour().alias("la_hr")
    ).toDicts() as any[];

    if (res[0].ny_hr !== 13) throw new Error(`Expected NY EST hour 13, got ${res[0].ny_hr}`);
    if (res[0].chi_hr !== 12) throw new Error(`Expected Chicago CST hour 12, got ${res[0].chi_hr}`);
    if (res[0].la_hr !== 10) throw new Error(`Expected LA PST hour 10, got ${res[0].la_hr}`);
});

test("Half-hour and 45-min offset zones (Asia/Kolkata, Asia/Kathmandu)", () => {
    const iso = "2024-06-15T12:00:00.000Z";
    const df = $df.dataFrame({ ts: [iso] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Asia/Kolkata").dt.strftime({ format: "%H:%M" }).alias("ist"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Asia/Kathmandu").dt.strftime({ format: "%H:%M" }).alias("npt")
    ).toDicts() as any[];

    if (res[0].ist !== "17:30") throw new Error(`Expected Kolkata 17:30, got ${res[0].ist}`);
    if (res[0].npt !== "17:45") throw new Error(`Expected Kathmandu 17:45, got ${res[0].npt}`);
});

test("DST spring-forward transition (America/New_York March 2024)", () => {
    const df = $df.dataFrame({
        ts: [
            "2024-03-10T06:59:59.000Z", // 01:59:59 EST
            "2024-03-10T07:00:00.000Z"  // 03:00:00 EDT
        ]
    });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").dt.strftime({ format: "%H:%M:%S" }).alias("ny_time")
    ).toDicts() as any[];

    if (res[0].ny_time !== "01:59:59") throw new Error(`Expected 01:59:59 before spring-forward, got ${res[0].ny_time}`);
    if (res[1].ny_time !== "03:00:00") throw new Error(`Expected 03:00:00 after spring-forward, got ${res[1].ny_time}`);
});

test("DST fall-back transition (America/New_York November 2024)", () => {
    const df = $df.dataFrame({
        ts: [
            "2024-11-03T05:59:59.000Z", // 01:59:59 EDT
            "2024-11-03T06:00:00.000Z"  // 01:00:00 EST
        ]
    });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").dt.strftime({ format: "%H:%M:%S" }).alias("ny_time")
    ).toDicts() as any[];

    if (res[0].ny_time !== "01:59:59") throw new Error(`Expected 01:59:59 before fall-back, got ${res[0].ny_time}`);
    if (res[1].ny_time !== "01:00:00") throw new Error(`Expected 01:00:00 after fall-back, got ${res[1].ny_time}`);
});

test("Unix epoch", () => {
    const df = $df.dataFrame({ ts: ["1970-01-01T00:00:00.000Z"] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").alias("ny"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").dt.strftime({ format: "%Y-%m-%d %H:%M" }).alias("ny_str")
    ).toDicts() as any[];

    if (res[0].ny.getTime() !== 0) throw new Error(`Expected epoch 0, got ${res[0].ny.getTime()}`);
    if (res[0].ny_str !== "1969-12-31 19:00") throw new Error(`Expected 1969-12-31 19:00, got ${res[0].ny_str}`);
});

test("Pre-1970 date", () => {
    const iso = "1960-07-04T02:00:00.000Z";
    const df = $df.dataFrame({ ts: [iso] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").alias("ny"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").dt.strftime({ format: "%Y-%m-%d %H:%M" }).alias("ny_str")
    ).toDicts() as any[];

    if (res[0].ny.getTime() !== new Date(iso).getTime()) throw new Error("Pre-1970 instant mismatch");
    if (res[0].ny_str !== "1960-07-03 22:00") throw new Error(`Expected 1960-07-03 22:00, got ${res[0].ny_str}`);
});

test("Leap day", () => {
    const iso = "2024-02-29T20:00:00.000Z";
    const df = $df.dataFrame({ ts: [iso] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Asia/Tokyo").dt.strftime({ format: "%Y-%m-%d %H:%M" }).alias("tokyo_str")
    ).toDicts() as any[];

    if (res[0].tokyo_str !== "2024-03-01 05:00") throw new Error(`Expected 2024-03-01 05:00, got ${res[0].tokyo_str}`);
});

test("Year-boundary rollover", () => {
    const iso = "2023-12-31T23:30:00.000Z";
    const df = $df.dataFrame({ ts: [iso] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Asia/Tokyo").dt.strftime({ format: "%Y-%m-%d %H:%M" }).alias("tokyo_str")
    ).toDicts() as any[];

    if (res[0].tokyo_str !== "2024-01-01 08:30") throw new Error(`Expected 2024-01-01 08:30, got ${res[0].tokyo_str}`);
});

test("Empty 0-row DataFrame", () => {
    const df = $df.dataFrame({ ts: [] as string[] });
    const res = df.withColumns(
        $df.col("ts").dt.convertTimeZone("Asia/Tokyo").alias("out")
    );

    if (res.height !== 0) throw new Error(`Expected 0 rows, got ${res.height}`);
});

test("All-null column", () => {
    const df = $df.dataFrame({ ts: [null, null, null] });
    const res = df.withColumns(
        $df.col("ts").dt.convertTimeZone("UTC").alias("out")
    ).toDicts() as any[];

    if (res.length !== 3 || res.some((r) => r.out !== null)) {
        throw new Error(`Expected all nulls, got ${JSON.stringify(res)}`);
    }
});

test("Invalid timezone string", () => {
    const iso = "2024-06-15T12:00:00.000Z";
    const df = $df.dataFrame({ ts: [iso] });
    let threw = false;
    try {
        const res = df.withColumns(
            $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Not/A_Real_Zone").dt.hour().alias("hr")
        ).toDicts() as any[];
        if (res[0].hr !== 12) {
            throw new Error(`Expected UTC fallback hour 12, got ${res[0].hr}`);
        }
    } catch (err) {
        threw = true;
    }
    if (threw) throw new Error("Expected invalid timezone to safely fall back to UTC without throwing");
    const sch = (df.withColumns($df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Not/A_Real_Zone").alias("o")).schema as any).o;
    if (sch.timeZone !== "Not/A_Real_Zone" && sch.timeZone !== "UTC") throw new Error(`Unexpected schema tz ${sch.timeZone}`);
});

test("Chaining with alias and withColumns", () => {
    const iso = "2024-08-01T14:00:00.000Z";
    const df = $df.dataFrame({ ts: [iso] });
    const res = df.withColumns(
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("Europe/London").alias("london"),
        $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").alias("ny")
    ).toDicts() as any[];

    if (res[0].london.getTime() !== new Date(iso).getTime()) throw new Error("london instant mismatch");
    if (res[0].ny.getTime() !== new Date(iso).getTime()) throw new Error("ny instant mismatch");
});

test("Naive DatetimeType throws InvalidArgumentError", () => {
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    let err: any = null;
    try { $df.col("ts").cast(new DatetimeType("ms")).dt.convertTimeZone("UTC"); } catch (e) { err = e; }
    if (!(err instanceof InvalidArgumentError)) throw new Error(`Expected InvalidArgumentError, got ${err}`);
    _eq(err.message, "Missing timezone. Call .dt.replace({ timeZone }) first.", "message");
});

test("timeUnit preservation", () => {
    const _D = (ts: any[]) => $df.dataFrame({ ts });
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const df = _D(["2024-06-15T12:00:00.000Z"]);
    const sch = (e: any) => (df.select(e.alias("o")).schema as any).o;
    _eq(sch($df.col("ts").cast(new DatetimeType("us", "UTC")).dt.convertTimeZone("Asia/Tokyo")).timeUnit, "us", "us");
    _eq(sch($df.col("ts").cast(new DatetimeType("ns", "UTC")).dt.convertTimeZone("Asia/Tokyo")).timeUnit, "ns", "ns");
    _eq(sch(_T("Asia/Tokyo")).timeUnit, "ms", "ms default");
});

test("Schema timeZone metadata", () => {
    const _D = (ts: any[]) => $df.dataFrame({ ts });
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const sch = (_D(["2024-06-15T12:00:00.000Z"]).select(_T("America/New_York").alias("o")).schema as any).o;
    _eq(sch.timeZone, "America/New_York", "tz");
    if (!(sch instanceof DatetimeType)) throw new Error("Expected DatetimeType");
});

test("Raw string column bypasses guard", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const r = _S(["2024-06-15T12:00:00.000Z"], $df.col("ts").dt.convertTimeZone("Asia/Tokyo").dt.hour().alias("h"));
    _eq(r[0].h, 21, "hour");
});

test("Empty and whitespace timezone strings", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    for (const tz of ["", "   "]) {
        _eq(_S(["2024-06-15T12:00:00.000Z"], _T(tz).dt.hour().alias("h"))[0].h, 12, `tz '${tz}'`);
    }
});

test("Multi-hop chains", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const iso = "2024-06-15T12:00:00.000Z";
    const r = _S([iso], _T("Asia/Tokyo").dt.convertTimeZone("America/New_York").dt.convertTimeZone("Asia/Kolkata").dt.hour().alias("h"),
        _T("Asia/Tokyo").dt.convertTimeZone("America/New_York").dt.convertTimeZone("Asia/Kolkata").alias("d"));
    _eq(r[0].h, 17, "hour");
    _eq(r[0].d.getTime(), new Date(iso).getTime(), "instant");
});

test("Multi-hop chain with ns timeUnit", () => {
    const _D = (ts: any[]) => $df.dataFrame({ ts });
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const e = $df.col("ts").cast(new DatetimeType("ns", "UTC")).dt.convertTimeZone("Asia/Tokyo").dt.convertTimeZone("Europe/Berlin");
    const sch = (_D(["2024-06-15T12:00:00.000Z"]).select(e.alias("o")).schema as any).o;
    _eq(sch.timeUnit, "ns", "unit");
    _eq(sch.timeZone, "Europe/Berlin", "tz");
});

test("Southern hemisphere DST", () => {
    const _wall = (iso: string, tz: string, fmt = "%Y-%m-%d %H:%M") => ($df.dataFrame({ ts: [iso] }).select($df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz).dt.strftime({ format: fmt }).alias("o")).toDicts() as any[])[0].o;
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    _eq(_wall("2024-01-15T12:00:00Z", "Australia/Sydney", "%H"), "23", "Sydney AEDT");
    _eq(_wall("2024-07-15T12:00:00Z", "Australia/Sydney", "%H"), "22", "Sydney AEST");
    _eq(_wall("2018-01-15T12:00:00Z", "America/Sao_Paulo", "%H"), "10", "Sao Paulo summer 2018");
    _eq(_wall("2018-07-15T12:00:00Z", "America/Sao_Paulo", "%H"), "09", "Sao Paulo winter");
});

test("London and Berlin DST transitions", () => {
    const _wall = (iso: string, tz: string, fmt = "%Y-%m-%d %H:%M") => ($df.dataFrame({ ts: [iso] }).select($df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz).dt.strftime({ format: fmt }).alias("o")).toDicts() as any[])[0].o;
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    _eq(_wall("2024-03-31T00:59:59Z", "Europe/London"), "2024-03-31 00:59", "London pre");
    _eq(_wall("2024-03-31T01:00:00Z", "Europe/London"), "2024-03-31 02:00", "London post");
    _eq(_wall("2024-03-31T00:59:59Z", "Europe/Berlin"), "2024-03-31 01:59", "Berlin pre");
    _eq(_wall("2024-03-31T01:00:00Z", "Europe/Berlin"), "2024-03-31 03:00", "Berlin post");
    _eq(_wall("2024-10-27T00:59:59Z", "Europe/Berlin"), "2024-10-27 02:59", "Berlin fall pre");
    _eq(_wall("2024-10-27T01:00:00Z", "Europe/Berlin"), "2024-10-27 02:00", "Berlin fall post");
});

test("Unusual offsets", () => {
    const _wall = (iso: string, tz: string, fmt = "%Y-%m-%d %H:%M") => ($df.dataFrame({ ts: [iso] }).select($df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz).dt.strftime({ format: fmt }).alias("o")).toDicts() as any[])[0].o;
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    _eq(_wall("2024-01-15T12:00:00Z", "Australia/Lord_Howe"), "2024-01-15 23:00", "Lord Howe summer +11");
    _eq(_wall("2024-07-15T12:00:00Z", "Australia/Lord_Howe"), "2024-07-15 22:30", "Lord Howe winter +10:30");
    _eq(_wall("2024-01-15T12:00:00Z", "Pacific/Chatham"), "2024-01-16 01:45", "Chatham +13:45");
    _eq(_wall("2024-07-15T12:00:00Z", "Pacific/Chatham"), "2024-07-16 00:45", "Chatham +12:45");
    _eq(_wall("2024-01-15T12:00:00Z", "Pacific/Kiritimati"), "2024-01-16 02:00", "Kiritimati +14");
    _eq(_wall("2024-01-15T05:00:00Z", "Pacific/Pago_Pago"), "2024-01-14 18:00", "Pago_Pago -11");
});

test("Pre-1970 Amsterdam", () => {
    const _wall = (iso: string, tz: string, fmt = "%Y-%m-%d %H:%M") => ($df.dataFrame({ ts: [iso] }).select($df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz).dt.strftime({ format: fmt }).alias("o")).toDicts() as any[])[0].o;
    const w = _wall("1930-06-15T12:00:00Z", "Europe/Amsterdam", "%H");
    if (w !== "13" && w !== "14") throw new Error(`Unexpected Amsterdam 1930 hour ${w}`);
});

test("Extreme dates and sub-ms precision", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const r = _S(["0001-01-01T00:00:00.000Z", "9999-12-31T23:59:59.999Z", new Date(8.64e15)], _T("UTC").alias("o"));
    _eq(r[0].o.getTime(), Date.UTC(1, 0, 1) - (Date.UTC(1, 0, 1) - new Date("0001-01-01T00:00:00.000Z").getTime()), "year 1");
    _eq(r[1].o.getTime(), new Date("9999-12-31T23:59:59.999Z").getTime(), "year 9999");
    _eq(r[2].o.getTime(), 8.64e15, "max date");
    const s = _S(["2024-06-15T12:00:00.123456Z"], _T("Asia/Tokyo").alias("o"))[0].o;
    _eq(s.getTime(), new Date("2024-06-15T12:00:00.123Z").getTime(), "sub-ms");
});

test("Wall-clock day/hour and explicit tz override", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const r = _S(["2024-03-01T02:30:00Z"], _T("America/New_York").dt.hour().alias("h"), _T("America/New_York").dt.day().alias("d"),
        _T("America/New_York").dt.hour("Asia/Tokyo").alias("ho"), _T("America/New_York").dt.strftime({ format: "%H", timeZone: "Asia/Tokyo" }).alias("so"));
    _eq(r[0].h, 21, "hour"); _eq(r[0].d, 29, "day"); _eq(r[0].ho, 11, "override hour"); _eq(r[0].so, "11", "override strftime");
});

test("Composition with replace and monthEnd", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const r = _S(["2024-01-31T20:00:00Z"],
        $df.col("ts").dt.replace({ timeZone: "Asia/Tokyo" }).dt.convertTimeZone("UTC").dt.hour().alias("h"),
        _T("Asia/Tokyo").dt.monthEnd().alias("me"),
        _T("Asia/Tokyo").dt.replace({ hour: 3 }).dt.strftime({ format: "%Y-%m-%d %H" }).alias("rp"));
    if (!(r[0].me instanceof Date)) throw new Error("monthEnd not Date");
    _eq(typeof r[0].h, "number", "hour type");
    _eq(r[0].rp, "2024-01-31 03", "replace hour in UTC");
});

test("Non-string timeZone inputs", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    for (const tz of [null, undefined, 5, {}] as any[]) {
        let out: any;
        try { out = _S(["2024-06-15T12:00:00Z"], _T(tz).dt.hour().alias("h"))[0].h; } catch (e: any) { out = "ERR:" + e.constructor.name; }
        if (out !== 12 && !String(out).startsWith("ERR:")) throw new Error(`Unexpected result ${out} for ${String(tz)}`);
    }
});

test("Timezone string variants", () => {
    const _wall = (iso: string, tz: string, fmt = "%Y-%m-%d %H:%M") => ($df.dataFrame({ ts: [iso] }).select($df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz).dt.strftime({ format: fmt }).alias("o")).toDicts() as any[])[0].o;
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const iso = "2024-01-15T12:00:00Z";
    _eq(_wall(iso, "US/Eastern", "%H"), "07", "US/Eastern");
    _eq(_wall(iso, "Asia/Calcutta", "%H:%M"), "17:30", "Asia/Calcutta");
    _eq(_wall(iso, "Etc/GMT+5", "%H"), "07", "Etc/GMT+5");
    _eq(_wall(iso, "GMT", "%H"), "12", "GMT");
    _eq(_wall(iso, "EST", "%H"), "07", "EST");
    _eq(_wall(iso, "america/new_york", "%H"), "07", "lowercase");
    _eq(_wall(iso, "Z", "%H"), "12", "Z fallback");
    const offsetHr = _wall(iso, "+05:30", "%H");
    if (offsetHr !== "17" && offsetHr !== "12") {
        throw new Error(`offset string: expected "17" (Node 22+) or "12" (Node 18/20 UTC fallback), got ${offsetHr}`);
    }
});

test("Invalid tz does not throw at construction or schema", () => {
    const _D = (ts: any[]) => $df.dataFrame({ ts });
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const e = _T("Not/A_Zone");
    const df = _D(["2024-06-15T12:00:00Z"]);
    const sel = df.select(e.alias("o"));
    _eq((sel.toDicts() as any[])[0].o.getTime(), new Date("2024-06-15T12:00:00Z").getTime(), "instant");
});

test("Nulls interleaved", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const r = _S(["2024-06-15T12:00:00Z", null, "2024-06-15T13:00:00Z", null], _T("Asia/Tokyo").dt.hour().alias("h"));
    _eq(JSON.stringify(r.map((x) => x.h)), "[21,null,22,null]", "hours");
});

test("Two zones in one select", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const r = _S(["2024-06-15T12:00:00Z"], _T("Asia/Tokyo").dt.hour().alias("a"), _T("America/New_York").dt.hour().alias("b"));
    _eq(r[0].a, 21, "a"); _eq(r[0].b, 8, "b");
});

test("filter, sort, groupBy, when/then, equality", () => {
    const _D = (ts: any[]) => $df.dataFrame({ ts });
    const _T = (tz: string) => $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone(tz);
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const df = _D(["2024-06-15T23:00:00Z", "2024-06-15T01:00:00Z", "2024-06-15T12:00:00Z"]);
    const hr = _T("Asia/Tokyo").dt.hour();
    const f = df.filter(hr.ge(10)).toDicts() as any[];
    _eq(f.length, 2, "filter");
    const f2 = df.filter(_T("America/New_York").dt.day().eq(14)).toDicts() as any[];
    _eq(f2.length, 1, "filter day");
    const s = df.withColumns(_T("Asia/Tokyo").alias("t")).sort({ by: "t" }).toDicts() as any[];
    _eq(s[0].ts, "2024-06-15T01:00:00Z", "sort");
    const g = df.withColumns(_T("America/New_York").dt.day().alias("d")).groupBy("d").agg($df.col("ts").count().alias("n")).sort({ by: "d" }).toDicts() as any[];
    _eq(JSON.stringify(g.map((x) => [x.d, x.n])), "[[14,1],[15,2]]", "groupBy");
    const w = df.select($df.when(hr.ge(20)).then($df.lit("late")).otherwise($df.lit("early")).alias("w")).toDicts() as any[];
    _eq(w[0].w, "early", "when"); _eq(w[2].w, "late", "when2");
    const q = df.select(_T("Asia/Tokyo").eq(_T("America/New_York")).alias("q")).toDicts() as any[];
    _eq(q[0].q, true, "equality across zones");
});

test("Input kinds", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const ms = Date.UTC(2024, 5, 15, 12);
    const d = _S([new Date(ms)], $df.col("ts").dt.convertTimeZone("Asia/Tokyo").dt.hour().alias("h"))[0].h;
    _eq(d, 21, "Date objects");
    const n = _S([ms], $df.col("ts").dt.convertTimeZone("Asia/Tokyo").dt.hour().alias("h"))[0].h;
    _eq(n, 21, "numeric epoch");
    const c = _S(["2024-06-15T12:00:00Z"], $df.col("ts").cast(new DatetimeType("ms", "UTC")).dt.convertTimeZone("Asia/Tokyo").dt.hour().alias("h"))[0].h;
    _eq(c, 21, "cast ISO");
    const dd = _S(["2024-06-15"], $df.col("ts").dt.replace({ timeZone: "UTC" }).dt.convertTimeZone("America/New_York").dt.strftime({ format: "%Y-%m-%d %H" }).alias("o"))[0].o;
    _eq(dd, "2024-06-14 20", "date-only");
});

test("5k-row column", () => {
    const _S = (ts: any[], ...e: any[]) => $df.dataFrame({ ts }).select(...e).toDicts() as any[];
    const _eq = (a: any, b: any, m: string) => { if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); };
    const base = Date.UTC(2024, 0, 1);
    const ts: Date[] = [];
    for (let i = 0; i < 5000; i++) ts.push(new Date(base + i * 3600000));
    const r = _S(ts, $df.col("ts").dt.convertTimeZone("Asia/Tokyo").dt.hour().alias("h"), $df.col("ts").dt.convertTimeZone("Asia/Tokyo").alias("o"));
    _eq(r.length, 5000, "len");
    for (let i = 0; i < 5000; i++) {
        if (r[i].h !== (i + 9) % 24) throw new Error(`row ${i}: hour ${r[i].h}`);
        if (r[i].o.getTime() !== ts[i].getTime()) throw new Error(`row ${i}: instant`);
    }
});
