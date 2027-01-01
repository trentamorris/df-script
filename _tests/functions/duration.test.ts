import { $df } from "df-script";
import { assert, assertThrows, test } from "../testHelper";


const df = $df.dataFrame({
    days_col: [1, 2, 3]
});

const singleDf = $df.dataFrame({ _row: [0] });

test("Single Unit Duration Constructor: weeks", () => {
    const resUnits = df.select([
        $df.duration({ w: 1 }).alias("1_week")
    ]).toDicts()[0];
    if (resUnits["1_week"] !== 604800000) throw new Error("1 week failed");
});

test("Single Unit Duration Constructor: days", () => {
    const resUnits = df.select([
        $df.duration({ d: 2 }).alias("2_days")
    ]).toDicts()[0];
    if (resUnits["2_days"] !== 172800000) throw new Error("2 days failed");
});

test("Single Unit Duration Constructor: hours", () => {
    const resUnits = df.select([
        $df.duration({ h: 5 }).alias("5_hours")
    ]).toDicts()[0];
    if (resUnits["5_hours"] !== 18000000) throw new Error("5 hours failed");
});

test("Single Unit Duration Constructor: minutes", () => {
    const resUnits = df.select([
        $df.duration({ m: 30 }).alias("30_mins")
    ]).toDicts()[0];
    if (resUnits["30_mins"] !== 1800000) throw new Error("30 mins failed");
});

test("Single Unit Duration Constructor: seconds", () => {
    const resUnits = df.select([
        $df.duration({ s: 45 }).alias("45_secs")
    ]).toDicts()[0];
    if (resUnits["45_secs"] !== 45000) throw new Error("45 secs failed");
});

test("Single Unit Duration Constructor: milliseconds", () => {
    const resUnits = df.select([
        $df.duration({ ms: 500 }).alias("500_ms")
    ]).toDicts()[0];
    if (resUnits["500_ms"] !== 500) throw new Error("500 ms failed");
});

test("Single Unit Duration Constructor: microseconds", () => {
    const resUnits = df.select([
        $df.duration({ us: 1000 }).alias("1000_us")
    ]).toDicts()[0];
    if (resUnits["1000_us"] !== 1) throw new Error("1000 us failed");
});

test("Single Unit Duration Constructor: nanoseconds", () => {
    const resUnits = df.select([
        $df.duration({ ns: 1000000 }).alias("1m_ns")
    ]).toDicts()[0];
    if (resUnits["1m_ns"] !== 1) throw new Error("1m ns failed");
});

test("Dynamic Column Expressions", () => {
    const resDyn = df.select([
        $df.duration({ d: $df.col("days_col") }).alias("dyn_days")
    ]).toDicts();

    if (resDyn[0].dyn_days !== 86400000 || resDyn[1].dyn_days !== 172800000 || resDyn[2].dyn_days !== 259200000) {
        throw new Error("Dynamic days duration failed: " + JSON.stringify(resDyn));
    }
});

test("String Duration Parsing & Fast-path literals", () => {
    const resStrings = df.select([
        $df.duration("1d 12h").alias("str_compound"),
        $df.duration("500ms").alias("str_ms"),
        $df.duration("2w").alias("str_weeks")
    ]).toDicts()[0];

    if (resStrings["str_compound"] !== 86400000 + 43200000) throw new Error("String duration 1d 12h failed");
});

test("Constant Folding with Multiple Literal Duration Components", () => {
    const resFolded = df.select([
        $df.duration({ d: 1, h: 12 }).alias("folded_const")
    ]).toDicts();

    if (resFolded[0].folded_const !== 86400000 + 43200000) {
        throw new Error("Folded constant duration failed: " + resFolded[0].folded_const);
    }
});

test("Mixed Column Expression and Literal Duration Components", () => {
    const resMixed = df.select([
        $df.duration({ d: $df.col("days_col"), h: 6 }).alias("mixed_dyn")
    ]).toDicts();

    if (resMixed[0].mixed_dyn !== 86400000 + 21600000) {
        throw new Error("Mixed dynamic + literal duration failed: " + resMixed[0].mixed_dyn);
    }
});

const dfEdge = $df.dataFrame({ n: [1, 2, null] });

test("Empty options object throws InvalidArgumentError", () => {
    assertThrows(() => $df.duration({}), "1: Empty duration options should throw");
});

test("Default (no args) throws InvalidArgumentError", () => {
    assertThrows(() => $df.duration(), "2: Default duration() with no args should throw");
});

test("String shorthand parsing (\"1d 12h\")", () => {
    const r3 = dfEdge.select($df.duration("1d 12h")).toDicts() as any[];
    assert(r3[0].duration === 36 * 3600 * 1000, "3: String shorthand 1d 12h failed");
});

test("Negative duration components", () => {
    const r4 = dfEdge.select($df.duration({ h: -2, m: 30 })).toDicts() as any[];
    assert(r4[0].duration === (-2 * 60 + 30) * 60 * 1000, "4: Negative duration components failed");
});

test("Fractional duration components", () => {
    const r5 = dfEdge.select($df.duration({ s: 1.5 })).toDicts() as any[];
    assert(r5[0].duration === 1500, "5: Fractional seconds failed");
});

test("Zero duration component", () => {
    const r6 = dfEdge.select($df.duration({ ms: 0 })).toDicts() as any[];
    assert(r6[0].duration === 0, "6: Zero duration component failed");
});

test("Dynamic expression component ($df.col(\"n\"))", () => {
    const r7 = dfEdge.select($df.duration({ s: $df.col("n") })).toDicts() as any[];
    assert(r7[0].duration === 1000 && r7[1].duration === 2000 && r7[2].duration === null, "7: Dynamic expr component failed");
});

test("Mixed constant + dynamic expression components", () => {
    const r8 = dfEdge.select($df.duration({ s: $df.col("n"), ms: 500 })).toDicts() as any[];
    assert(r8[0].duration === 1500 && r8[1].duration === 2500 && r8[2].duration === null, "8: Mixed constant + dynamic failed");
});

test("Multiple dynamic expression components", () => {
    const r9 = dfEdge.select($df.duration({ m: $df.col("n"), s: $df.col("n") })).toDicts() as any[];
    assert(r9[0].duration === 61000 && r9[1].duration === 122000, "9: Multiple dynamic components failed");
});

test("Invalid string shorthand throws", () => {
    assertThrows(() => $df.duration("not_a_duration"), "10: Invalid duration string should throw");
});

test("All units: zero values normalize cleanly to +0", () => {
    for (const k of ["w", "d", "h", "m", "s", "ms", "us", "ns"] as const) {
        const v = (singleDf.select($df.duration({ [k]: 0 }).alias("dur")).toDicts() as any[])[0].dur;
        assert(Object.is(v, 0), `23: Zero { ${k}: 0 } should be +0, got ${String(v)}`);
    }
});

test("All units: negative zero (-0) normalizes cleanly to +0", () => {
    for (const k of ["w", "d", "h", "m", "s", "ms", "us", "ns"] as const) {
        const v = (singleDf.select($df.duration({ [k]: -0 }).alias("dur")).toDicts() as any[])[0].dur;
        assert(Object.is(v, 0), `24: Negative zero { ${k}: -0 } should normalize to +0, got ${String(v)}`);
    }
});

test("All units: negative values", () => {
    assert((singleDf.select($df.duration({ w: -2 }).alias("dur")).toDicts() as any[])[0].dur === -2 * 604800000, "25: negative w failed");
    assert((singleDf.select($df.duration({ d: -3 }).alias("dur")).toDicts() as any[])[0].dur === -3 * 86400000, "25: negative d failed");
    assert((singleDf.select($df.duration({ h: -4 }).alias("dur")).toDicts() as any[])[0].dur === -4 * 3600000, "25: negative h failed");
    assert((singleDf.select($df.duration({ m: -5 }).alias("dur")).toDicts() as any[])[0].dur === -5 * 60000, "25: negative m failed");
    assert((singleDf.select($df.duration({ s: -6 }).alias("dur")).toDicts() as any[])[0].dur === -6 * 1000, "25: negative s failed");
    assert((singleDf.select($df.duration({ ms: -7 }).alias("dur")).toDicts() as any[])[0].dur === -7, "25: negative ms failed");
    assert((singleDf.select($df.duration({ us: -2000 }).alias("dur")).toDicts() as any[])[0].dur === -2, "25: negative us failed");
    assert((singleDf.select($df.duration({ ns: -3000000 }).alias("dur")).toDicts() as any[])[0].dur === -3, "25: negative ns failed");
});

test("All units: fractional values", () => {
    assert((singleDf.select($df.duration({ w: 0.5 }).alias("dur")).toDicts() as any[])[0].dur === 302400000, "26: fractional w failed");
    assert((singleDf.select($df.duration({ d: 0.25 }).alias("dur")).toDicts() as any[])[0].dur === 21600000, "26: fractional d failed");
    assert((singleDf.select($df.duration({ h: 1.5 }).alias("dur")).toDicts() as any[])[0].dur === 5400000, "26: fractional h failed");
    assert((singleDf.select($df.duration({ m: 2.5 }).alias("dur")).toDicts() as any[])[0].dur === 150000, "26: fractional m failed");
    assert((singleDf.select($df.duration({ s: 0.125 }).alias("dur")).toDicts() as any[])[0].dur === 125, "26: fractional s failed");
    assert((singleDf.select($df.duration({ ms: 1.5 }).alias("dur")).toDicts() as any[])[0].dur === 1.5, "26: fractional ms failed");
    assert(Math.abs((singleDf.select($df.duration({ us: 500.5 }).alias("dur")).toDicts() as any[])[0].dur - 0.5005) < 1e-12, "26: fractional us failed");
    assert(Math.abs((singleDf.select($df.duration({ ns: 500000.5 }).alias("dur")).toDicts() as any[])[0].dur - 0.5000005) < 1e-12, "26: fractional ns failed");
});

test("All units: very large and very small / scientific notation values", () => {
    const bigW = (singleDf.select($df.duration({ w: 1e3 }).alias("dur")).toDicts() as any[])[0].dur;
    assert(Number(bigW) === 1e3 * 604800000, `27: large w failed: ${typeof bigW} ${bigW}`);
    const bigD = (singleDf.select($df.duration({ d: 1e5 }).alias("dur")).toDicts() as any[])[0].dur;
    assert(Number(bigD) === 1e5 * 86400000, `27: large d failed: ${typeof bigD} ${bigD}`);
    assert((singleDf.select($df.duration({ s: 1e6 }).alias("dur")).toDicts() as any[])[0].dur === 1e9, "27: large s failed");
    assert((singleDf.select($df.duration({ ns: 1e9 }).alias("dur")).toDicts() as any[])[0].dur === 1000, "27: 1e9 ns failed");
    assert((singleDf.select($df.duration({ us: 1e-3 }).alias("dur")).toDicts() as any[])[0].dur === 1e-6, "27: very small us failed");
    assert((singleDf.select($df.duration({ ms: 1e-6 }).alias("dur")).toDicts() as any[])[0].dur === 1e-6, "27: very small ms failed");
    assert((singleDf.select($df.duration({ h: 1e-2 }).alias("dur")).toDicts() as any[])[0].dur === 36000, "27: scientific h failed");
});

test("Mixed constant + constant folding across all 8 units", () => {
    const expected = 604800000 + 86400000 + 3600000 + 60000 + 1000 + 1 + 0.001 + 0.000001;
    const got = (singleDf.select($df.duration({ w: 1, d: 1, h: 1, m: 1, s: 1, ms: 1, us: 1, ns: 1 }).alias("dur")).toDicts() as any[])[0].dur;
    assert(Math.abs(got - expected) < 1e-9, `28: All 8 units constant folding failed: ${got} vs ${expected}`);
});

test("Mixed constant + constant folding cancelling to zero", () => {
    const got = (singleDf.select($df.duration({ h: 1, m: -60 }).alias("dur")).toDicts() as any[])[0].dur;
    assert(Object.is(got, 0), `29: Cancelling constants should be +0, got ${String(got)}`);
});

const specialDf = $df.dataFrame({
    a: [1, null, NaN, Infinity, -Infinity, 0],
    b: [2, 3, 4, 5, 6, 0]
});

test("Dynamic column with null, NaN, Infinity, -Infinity, 0", () => {
    const rows = specialDf.select($df.duration({ s: $df.col("a") }).alias("dur")).toDicts() as any[];
    assert(rows[0].dur === 1000, "30: row 0 failed");
    assert(rows[1].dur === null, "30: null row should remain null");
    assert(Number.isNaN(rows[2].dur), "30: NaN row should remain NaN");
    assert(rows[3].dur === Infinity, "30: Infinity row should remain Infinity");
    assert(rows[4].dur === -Infinity, "30: -Infinity row should remain -Infinity");
    assert(rows[5].dur === 0, "30: 0 row should be 0");
});

test("Mixed constant + dynamic column with null/NaN/Infinity", () => {
    const rows = specialDf.select($df.duration({ s: $df.col("a"), ms: 250 }).alias("dur")).toDicts() as any[];
    assert(rows[0].dur === 1250, "31: row 0 failed");
    assert(rows[1].dur === null, "31: null row failed");
    assert(Number.isNaN(rows[2].dur), "31: NaN row failed");
    assert(rows[3].dur === Infinity, "31: Infinity row failed");
    assert(rows[4].dur === -Infinity, "31: -Infinity row failed");
    assert(rows[5].dur === 250, "31: 0 + 250ms failed");
});

test("Multiple dynamic columns combined", () => {
    const rows = specialDf.select($df.duration({ h: $df.col("a"), m: $df.col("b") }).alias("dur")).toDicts() as any[];
    assert(rows[0].dur === 3600000 + 120000, "32: row 0 failed");
    assert(rows[1].dur === null, "32: null propagation failed");
    assert(Number.isNaN(rows[2].dur), "32: NaN propagation failed");
    assert(rows[3].dur === Infinity, "32: Infinity propagation failed");
    assert(rows[4].dur === -Infinity, "32: -Infinity propagation failed");
    assert(rows[5].dur === 0, "32: 0 + 0 failed");
});

test("Unknown keys throw InvalidArgumentError", () => {
    assertThrows(() => $df.duration({ foo: 1 } as any), "33: unknown key foo should throw");
    assertThrows(() => $df.duration({ bar: 2, baz: 3 } as any), "33: unknown keys should throw");
});

test("Legacy long keys throw InvalidArgumentError", () => {
    const legacyKeys = [
        "days", "hours", "minutes", "seconds", "weeks",
        "milliseconds", "microseconds", "nanoseconds",
        "day", "hour", "minute", "second", "week",
        "month", "months", "year", "years"
    ];
    for (const k of legacyKeys) {
        assertThrows(() => $df.duration({ [k]: 1 } as any), `34: legacy key "${k}" should throw`);
    }
});

test("Uppercase keys throw InvalidArgumentError", () => {
    for (const k of ["W", "D", "H", "M", "S", "MS", "US", "NS"]) {
        assertThrows(() => $df.duration({ [k]: 1 } as any), `35: uppercase key "${k}" should throw`);
    }
});

test("Null / undefined component values only throw InvalidArgumentError", () => {
    assertThrows(() => $df.duration({ d: null } as any), "36: { d: null } should throw");
    assertThrows(() => $df.duration({ h: undefined } as any), "36: { h: undefined } should throw");
    assertThrows(() => $df.duration({ d: null, h: undefined } as any), "36: all null/undefined should throw");
    assertThrows(() => $df.duration(null as any), "36: null options object should throw");
});

test("Null/undefined component alongside valid component is ignored", () => {
    const got = (singleDf.select($df.duration({ d: null, h: undefined, s: 5 } as any).alias("dur")).toDicts() as any[])[0].dur;
    assert(got === 5000, `37: valid component alongside null/undefined failed: ${got}`);
});

test("String durations: valid single units", () => {
    assert((singleDf.select($df.duration("1w").alias("dur")).toDicts() as any[])[0].dur === 604800000, "38: 1w failed");
    assert((singleDf.select($df.duration("2d").alias("dur")).toDicts() as any[])[0].dur === 172800000, "38: 2d failed");
    assert((singleDf.select($df.duration("3h").alias("dur")).toDicts() as any[])[0].dur === 10800000, "38: 3h failed");
    assert((singleDf.select($df.duration("4m").alias("dur")).toDicts() as any[])[0].dur === 240000, "38: 4m failed");
    assert((singleDf.select($df.duration("5s").alias("dur")).toDicts() as any[])[0].dur === 5000, "38: 5s failed");
    assert((singleDf.select($df.duration("6ms").alias("dur")).toDicts() as any[])[0].dur === 6, "38: 6ms failed");
    assert((singleDf.select($df.duration("1000us").alias("dur")).toDicts() as any[])[0].dur === 1, "38: 1000us failed");
    assert((singleDf.select($df.duration("1000000ns").alias("dur")).toDicts() as any[])[0].dur === 1, "38: 1000000ns failed");
});

test("String durations: compound, negative, positive sign, scientific, whitespace", () => {
    assert((singleDf.select($df.duration("1w 2d 3h 4m 5s 6ms").alias("dur")).toDicts() as any[])[0].dur === 604800000 + 172800000 + 10800000 + 240000 + 5000 + 6, "39: full compound failed");
    assert((singleDf.select($df.duration("  1h 30m  ").alias("dur")).toDicts() as any[])[0].dur === 5400000, "39: leading/trailing whitespace failed");
    assert((singleDf.select($df.duration("-1h 30m").alias("dur")).toDicts() as any[])[0].dur === -5400000, "39: negative compound failed");
    assert((singleDf.select($df.duration("+2h").alias("dur")).toDicts() as any[])[0].dur === 7200000, "39: explicit + sign failed");
    assert((singleDf.select($df.duration("-0s").alias("dur")).toDicts() as any[])[0].dur === 0 && Object.is((singleDf.select($df.duration("-0s").alias("dur")).toDicts() as any[])[0].dur, 0), "39: -0s should normalize to +0");
    assert((singleDf.select($df.duration("1e3ms").alias("dur")).toDicts() as any[])[0].dur === 1000, "39: scientific 1e3ms failed");
    assert((singleDf.select($df.duration("1.5e2s").alias("dur")).toDicts() as any[])[0].dur === 150000, "39: scientific 1.5e2s failed");
});

test("String durations: index unit (i) and negative index unit", () => {
    assert((singleDf.select($df.duration("10i").alias("dur")).toDicts() as any[])[0].dur === 10, "40: 10i failed");
    assert((singleDf.select($df.duration("-5i").alias("dur")).toDicts() as any[])[0].dur === -5, "40: -5i failed");
    assert(Object.is((singleDf.select($df.duration("-0i").alias("dur")).toDicts() as any[])[0].dur, 0), "40: -0i should normalize to +0");
});

test("String durations: unitless numbers default to ms", () => {
    assert((singleDf.select($df.duration("250").alias("dur")).toDicts() as any[])[0].dur === 250, "41: unitless 250 failed");
    assert((singleDf.select($df.duration("-100").alias("dur")).toDicts() as any[])[0].dur === -100, "41: unitless -100 failed");
    assert((singleDf.select($df.duration("  42.5  ").alias("dur")).toDicts() as any[])[0].dur === 42.5, "41: unitless 42.5 with whitespace failed");
});

test("String durations: invalid syntax throws", () => {
    const invalidStrings = [
        "",
        "   ",
        "1h 30",
        "1h -30m",
        "NaNs",
        "Infinitys",
        "abc",
        "1h?",
        "--1h"
    ];
    for (const s of invalidStrings) {
        assertThrows(() => $df.duration(s), `42: invalid string "${s}" should throw`);
    }
});

test("String durations: rejected calendar month/quarter/year strings without anchor date", () => {
    for (const s of ["1mo", "2mo", "1q", "1y", "1y 2mo"]) {
        assertThrows(() => $df.duration(s), `43: calendar string "${s}" should throw`);
    }
});

test("String durations: rejected legacy aliases and uppercase units", () => {
    const rejected = ["1day", "2hours", "3mins", "4secs", "1000µs", "1000μs", "1M", "1H", "1D", "1W", "1S"];
    for (const s of rejected) {
        assertThrows(() => $df.duration(s), `44: legacy/uppercase string "${s}" should throw`);
    }
});

test("String durations: mixed index + temporal throws", () => {
    assertThrows(() => $df.duration("10i 5s"), "45: mixed index + temporal '10i 5s' should throw");
    assertThrows(() => $df.duration("1d 2i"), "45: mixed temporal + index '1d 2i' should throw");
});

test("Datetime arithmetic add/sub with duration", () => {
    const baseMs = Date.UTC(2026, 4, 20, 10, 0, 0, 0);
    const dtDf = $df.dataFrame({ ts: [new Date(baseMs)] });
    const rows = dtDf.select([
        $df.col("ts").add($df.duration({ d: 1, h: 2 })).alias("plus"),
        $df.col("ts").sub($df.duration("12h")).alias("minus")
    ]).toDicts() as any[];

    const plusMs = rows[0].plus instanceof Date ? rows[0].plus.getTime() : rows[0].plus;
    const minusMs = rows[0].minus instanceof Date ? rows[0].minus.getTime() : rows[0].minus;
    assert(plusMs === baseMs + 26 * 3600000, `46: datetime add failed: ${plusMs}`);
    assert(minusMs === baseMs - 12 * 3600000, `46: datetime sub failed: ${minusMs}`);
});

test("Default alias is \"duration\" and custom alias works", () => {
    const e1 = $df.duration({ s: 10 });
    const out1 = singleDf.select(e1);
    assert(out1.columns[0] === "duration", `47: default alias should be "duration", got "${out1.columns[0]}"`);

    const e2 = $df.duration("5m");
    const out2 = singleDf.select(e2.alias("custom_dur"));
    assert(out2.columns[0] === "custom_dur", `47: custom alias failed: "${out2.columns[0]}"`);
});

test("-0 normalization on dynamic expression is preserved or clean", () => {
    const zDf = $df.dataFrame({ x: [-0, 0] });
    const rows = zDf.select($df.duration({ s: $df.col("x") }).alias("dur")).toDicts() as any[];
    assert(rows[0].dur === 0 && rows[1].dur === 0, "48: dynamic -0 / 0 should equal 0");
});

test("String durations: comma handling", () => {
    assert((singleDf.select($df.duration("1d, 2h").alias("dur")).toDicts() as any[])[0].dur === 86400000 + 7200000, "49: '1d, 2h' should be accepted");
    for (const s of [",1h", "1h,", "1h,,2m", "1h, ,2m"]) {
        assertThrows(() => $df.duration(s), `49: malformed comma string "${s}" should throw`);
    }
});

test("String durations: sign spacing and mid-string signs", () => {
    assert((singleDf.select($df.duration("- 1h").alias("dur")).toDicts() as any[])[0].dur === -3600000, "50: '- 1h' failed");
    assert((singleDf.select($df.duration("+ 2m").alias("dur")).toDicts() as any[])[0].dur === 120000, "50: '+ 2m' failed");
    for (const s of ["1d -2h", "1d+2h"]) {
        assertThrows(() => $df.duration(s), `50: mid-string sign "${s}" should throw`);
    }
});

test("String durations: decimal and scientific forms", () => {
    assert((singleDf.select($df.duration(".5s").alias("dur")).toDicts() as any[])[0].dur === 500, "51: '.5s' failed");
    assert((singleDf.select($df.duration("1.5E-2s").alias("dur")).toDicts() as any[])[0].dur === 15, "51: '1.5E-2s' failed");
    assert((singleDf.select($df.duration("2e+1m").alias("dur")).toDicts() as any[])[0].dur === 1200000, "51: '2e+1m' failed");
    for (const s of ["1.s", "1h.5"]) {
        assertThrows(() => $df.duration(s), `51: malformed decimal "${s}" should throw`);
    }
});

test("String durations: unitless multi-segment rejected & 0mo returns 0", () => {
    assert((singleDf.select($df.duration("500").alias("dur")).toDicts() as any[])[0].dur === 500, "52: '500' should default to 500ms");
    assertThrows(() => $df.duration("1h 500"), "52: '1h 500' should throw");
    assertThrows(() => $df.duration("500 200"), "52: '500 200' should throw");
    assert(Object.is((singleDf.select($df.duration("0mo").alias("dur")).toDicts() as any[])[0].dur, 0), "52: '0mo' should return +0");
});

test("String durations: signed zero variants normalize to +0", () => {
    for (const s of ["-0ms", "-0s", "-0", "-0d"]) {
        assert(Object.is((singleDf.select($df.duration(s).alias("dur")).toDicts() as any[])[0].dur, 0), `53: '${s}' should normalize to +0`);
    }
});

test("String durations: repeated / accumulating units", () => {
    assert((singleDf.select($df.duration("1h 30m 1h").alias("dur")).toDicts() as any[])[0].dur === 2.5 * 3600000, "54: '1h 30m 1h' should equal 2.5h");
    assert((singleDf.select($df.duration("1d 24h").alias("dur")).toDicts() as any[])[0].dur === 2 * 86400000, "54: '1d 24h' should equal 2d");
});

test("Object options: unknown key alongside valid key & exprTotal with constantMs === 0", () => {
    assert((singleDf.select($df.duration({ foo: 1, s: 5 } as any).alias("dur")).toDicts() as any[])[0].dur === 5000, "55: unknown key alongside valid key should ignore foo");
    const rZero = specialDf.select($df.duration({ s: $df.col("a"), ms: 0 }).alias("dur")).toDicts() as any[];
    assert(rZero[0].dur === 1000 && rZero[5].dur === 0, "55: exprTotal with constantMs === 0 failed");
});

