import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic positive integers", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 60, "sum basic positive integers");
});

test("Basic floats", () => {
    const df = $df.dataFrame([{ val: 1.5 }, { val: 2.25 }, { val: 3.75 }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 7.5, "sum basic floats");
});

test("All negative numbers", () => {
    const df = $df.dataFrame([{ val: -10 }, { val: -20 }, { val: -30 }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, -60, "sum all negative numbers");
});

test("Mixed positive and negative numbers", () => {
    const df = $df.dataFrame([{ val: 100 }, { val: -40 }, { val: -75 }, { val: 15 }, { val: 25 }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 25, "sum mixed positive and negative numbers");
});

test("All zeros", () => {
    const df = $df.dataFrame([{ val: 0 }, { val: 0 }, { val: 0 }, { val: 0 }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 0, "sum all zeros");
});

test("Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 1, "sum empty DataFrame returns 1 row");
    assertEqual(res[0].s, null, "sum empty DataFrame should be null");
});

test("Single row: valid positive, zero, negative", () => {
    assertEqual(
        ($df.dataFrame([{ val: 42 }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        42,
        "sum single valid positive row"
    );
    assertEqual(
        ($df.dataFrame([{ val: 0 }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        0,
        "sum single zero row"
    );
    assertEqual(
        ($df.dataFrame([{ val: -7 }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        -7,
        "sum single negative row"
    );
});

test("Single row: -0", () => {
    const res = $df.dataFrame([{ val: -0 }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 0, "sum single -0 equals 0");
});

test("Single row: null and undefined", () => {
    assertEqual(
        ($df.dataFrame([{ val: null }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        null,
        "sum single null row"
    );
    assertEqual(
        ($df.dataFrame([{ val: undefined }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        null,
        "sum single undefined row"
    );
});

test("Single row: NaN, +Infinity, -Infinity", () => {
    assertEqual(
        ($df.dataFrame([{ val: NaN }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        null,
        "sum single NaN row"
    );
    assertEqual(
        ($df.dataFrame([{ val: Infinity }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        null,
        "sum single +Infinity row"
    );
    assertEqual(
        ($df.dataFrame([{ val: -Infinity }]).select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        null,
        "sum single -Infinity row"
    );
});

test("All nulls returns null", () => {
    const df = $df.dataFrame([{ val: null }, { val: null }, { val: null }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "sum all nulls should be null");
});

test("All undefined returns null", () => {
    const df = $df.dataFrame([{ val: undefined }, { val: undefined }, { val: undefined }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "sum all undefined should be null");
});

test("Mixed null and undefined returns null", () => {
    const df = $df.dataFrame([{ val: null }, { val: undefined }, { val: null }, { val: undefined }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "sum mixed null and undefined should be null");
});

test("All NaNs returns null", () => {
    const df = $df.dataFrame([{ val: NaN }, { val: NaN }, { val: NaN }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "sum all NaNs should be null");
});

test("Mixed NaN, null, and undefined returns null", () => {
    const df = $df.dataFrame([{ val: NaN }, { val: null }, { val: undefined }, { val: NaN }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "sum mixed NaN/null/undefined should be null");
});

test("All non-finite values (+Infinity, -Infinity, NaN)", () => {
    const dfPosInf = $df.dataFrame([{ val: Infinity }, { val: Infinity }]);
    assertEqual(
        (dfPosInf.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        null,
        "sum all +Infinity should be null"
    );

    const dfNegInf = $df.dataFrame([{ val: -Infinity }, { val: -Infinity }]);
    assertEqual(
        (dfNegInf.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        null,
        "sum all -Infinity should be null"
    );

    const dfMixedNonFinite = $df.dataFrame([{ val: Infinity }, { val: -Infinity }, { val: NaN }, { val: null }]);
    assertEqual(
        (dfMixedNonFinite.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        null,
        "sum mixed non-finite values should be null"
    );
});

test("Skips NaN, null, and undefined alongside valid numbers", () => {
    const df = $df.dataFrame([
        { val: 10 },
        { val: NaN },
        { val: 20 },
        { val: null },
        { val: undefined },
        { val: 30 },
    ]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 60, "sum skips NaN, null, and undefined");
});

test("Skips +Infinity and -Infinity alongside valid numbers", () => {
    const dfPosInf = $df.dataFrame([{ val: 1 }, { val: Infinity }, { val: 2 }]);
    assertEqual(
        (dfPosInf.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        3,
        "sum skips +Infinity"
    );

    const dfNegInf = $df.dataFrame([{ val: 1 }, { val: -Infinity }, { val: 2 }]);
    assertEqual(
        (dfNegInf.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        3,
        "sum skips -Infinity"
    );

    const dfBoth = $df.dataFrame([{ val: Infinity }, { val: 5 }, { val: -Infinity }, { val: -2 }]);
    assertEqual(
        (dfBoth.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        3,
        "sum skips both +Infinity and -Infinity"
    );
});

test("Signed zeros (-0 + -0, -0 + +0) and exact cancellation", () => {
    const dfNegZero = $df.dataFrame([{ val: -0 }, { val: -0 }]);
    assertEqual(
        (dfNegZero.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        0,
        "sum(-0, -0) equals 0"
    );

    const dfMixedZero = $df.dataFrame([{ val: -0 }, { val: 0 }]);
    assertEqual(
        (dfMixedZero.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        0,
        "sum(-0, +0) equals 0"
    );

    const dfCancel = $df.dataFrame([{ val: -10 }, { val: 10 }, { val: -5 }, { val: 5 }]);
    assertEqual(
        (dfCancel.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        0,
        "sum exact cancellation to 0"
    );
});

test("Extreme magnitudes: Number.MAX_VALUE and -Number.MAX_VALUE", () => {
    const dfSingleMax = $df.dataFrame([{ val: Number.MAX_VALUE }]);
    assertEqual(
        (dfSingleMax.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        Number.MAX_VALUE,
        "sum single Number.MAX_VALUE"
    );

    const dfCancelMax = $df.dataFrame([{ val: Number.MAX_VALUE }, { val: -Number.MAX_VALUE }]);
    assertEqual(
        (dfCancelMax.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        0,
        "sum Number.MAX_VALUE + (-Number.MAX_VALUE) equals 0"
    );
});

test("Overflow to +Infinity and -Infinity", () => {
    const dfOverflow = $df.dataFrame([{ val: Number.MAX_VALUE }, { val: Number.MAX_VALUE }]);
    assertEqual(
        (dfOverflow.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        Infinity,
        "sum positive overflow to +Infinity"
    );

    const dfUnderflow = $df.dataFrame([{ val: -Number.MAX_VALUE }, { val: -Number.MAX_VALUE }]);
    assertEqual(
        (dfUnderflow.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        -Infinity,
        "sum negative overflow to -Infinity"
    );
});

test("Subnormals: Number.MIN_VALUE and -Number.MIN_VALUE", () => {
    const dfMin = $df.dataFrame([{ val: Number.MIN_VALUE }, { val: Number.MIN_VALUE }]);
    assertEqual(
        (dfMin.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        Number.MIN_VALUE * 2,
        "sum positive subnormals"
    );

    const dfNegMin = $df.dataFrame([{ val: -Number.MIN_VALUE }, { val: -Number.MIN_VALUE }]);
    assertEqual(
        (dfNegMin.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        -Number.MIN_VALUE * 2,
        "sum negative subnormals"
    );

    const dfMinCancel = $df.dataFrame([{ val: Number.MIN_VALUE }, { val: -Number.MIN_VALUE }]);
    assertEqual(
        (dfMinCancel.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        0,
        "sum subnormal cancellation"
    );
});

test("Number.EPSILON accumulation", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: Number.EPSILON }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 1 + Number.EPSILON, "sum 1 + Number.EPSILON");

    const dfEps = $df.dataFrame([{ val: Number.EPSILON }, { val: Number.EPSILON }, { val: Number.EPSILON }]);
    const resEps = dfEps.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertApproxEqual(resEps[0].s, 3 * Number.EPSILON, 1e-30, "sum 3 * Number.EPSILON");
});

test("Number.MAX_SAFE_INTEGER and Number.MIN_SAFE_INTEGER", () => {
    const dfMaxSafe = $df.dataFrame([{ val: Number.MAX_SAFE_INTEGER }, { val: 0 }]);
    assertEqual(
        (dfMaxSafe.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        Number.MAX_SAFE_INTEGER,
        "sum MAX_SAFE_INTEGER + 0"
    );

    const dfMinSafe = $df.dataFrame([{ val: Number.MIN_SAFE_INTEGER }, { val: 0 }]);
    assertEqual(
        (dfMinSafe.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        Number.MIN_SAFE_INTEGER,
        "sum MIN_SAFE_INTEGER + 0"
    );

    const dfSafeCancel = $df.dataFrame([{ val: Number.MAX_SAFE_INTEGER }, { val: Number.MIN_SAFE_INTEGER }]);
    assertEqual(
        (dfSafeCancel.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s,
        0,
        "sum MAX_SAFE_INTEGER + MIN_SAFE_INTEGER === 0"
    );
});

test("Floating-point precision: 0.1 + 0.2", () => {
    const df = $df.dataFrame([{ val: 0.1 }, { val: 0.2 }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 0.3, 1e-12, "sum 0.1 + 0.2 approx 0.3");
});

test("Catastrophic cancellation check: [1e16, 1, -1e16]", () => {
    const df = $df.dataFrame([{ val: 1e16 }, { val: 1 }, { val: -1e16 }]);
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    // Simple left-to-right IEEE-754 sum gives 0; compensated (Kahan/Neumaier) gives 1.
    assert(res[0].s === 0 || res[0].s === 1, `sum([1e16, 1, -1e16]) should be 0 or 1, got ${res[0].s}`);
});

test("Many small fractions summing to integer", () => {
    const df = $df.dataFrame(Array.from({ length: 10 }, () => ({ val: 0.1 })));
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 1.0, 1e-12, "sum ten 0.1 values approx 1.0");
});

test("TypedArray: Int8Array", () => {
    const arr = new Int8Array([-128, 0, 127, -1]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, -2, "sum Int8Array");
});

test("TypedArray: Uint8Array", () => {
    const arr = new Uint8Array([0, 100, 200, 255]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 555, "sum Uint8Array");
});

test("TypedArray: Uint8ClampedArray", () => {
    const arr = new Uint8ClampedArray([10, 20, 255, 0]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 285, "sum Uint8ClampedArray");
});

test("TypedArray: Int16Array", () => {
    const arr = new Int16Array([-32768, 32767, 100, -50]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 49, "sum Int16Array");
});

test("TypedArray: Uint16Array", () => {
    const arr = new Uint16Array([0, 1000, 65535]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 66535, "sum Uint16Array");
});

test("TypedArray: Int32Array", () => {
    const arr = new Int32Array([-1, 4, 7, 1000000]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 1000010, "sum Int32Array");
});

test("TypedArray: Uint32Array", () => {
    const arr = new Uint32Array([10, 20, 4000000000]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 4000000030, "sum Uint32Array");
});

test("TypedArray: Float32Array", () => {
    const arr = new Float32Array([1.5, 2.5, -0.5, 3.0]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 6.5, 1e-6, "sum Float32Array");
});

test("TypedArray: Float64Array", () => {
    const arr = new Float64Array([1.5, 2.5, 3.0]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 7, "sum Float64Array");
});

test("TypedArray immutability check", () => {
    const arr = new Float64Array([10, 20, 30, 40]);
    const snapshot = Array.from(arr);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 100, "sum TypedArray value");
    assertDeepEqual(Array.from(arr), snapshot, "sum must not mutate input TypedArray");
});

test("Boolean column handling", () => {
    const df = $df.dataFrame([{ val: true }, { val: false }, { val: true }, { val: true }]);
    let threw = false;
    let result: any;
    try {
        result = (df.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s;
    } catch {
        threw = true;
    }
    if (!threw) {
        assert(result === 3 || result === null, `sum booleans produced unexpected value: ${result}`);
    } else {
        assert(threw, "sum booleans threw as expected");
    }
});

test("String numeric column handling", () => {
    const df = $df.dataFrame([{ val: "10" }, { val: "20" }, { val: "30" }]);
    let threw = false;
    let result: any;
    try {
        result = (df.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s;
    } catch {
        threw = true;
    }
    if (!threw) {
        assert(result === null || result === 60, `sum string numbers produced unexpected value: ${result}`);
    } else {
        assert(threw, "sum string numbers threw as expected");
    }
});

test("Mixed numeric and non-numeric values", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: "bad" as any }, { val: 20 }, { val: null }]);
    let threw = false;
    let result: any;
    try {
        result = (df.select([$df.col("val").sum().alias("s")]).toDicts() as any[])[0].s;
    } catch {
        threw = true;
    }
    if (!threw) {
        assert(result === 30 || result === null, `sum mixed numeric/string produced unexpected value: ${result}`);
    } else {
        assert(threw, "sum mixed numeric/string threw as expected");
    }
});

test("Large column stress test: 10,000 sequential integers (1..10000)", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i + 1;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, (n * (n + 1)) / 2, "sum 1..10000 === 50005000");
});

test("Large column stress test: 10,000 alternating signs", () => {
    const n = 10000;
    const vals = new Int32Array(n);
    for (let i = 0; i < n; i++) vals[i] = i % 2 === 0 ? 5 : -5;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 0, "sum 10,000 alternating +5/-5 === 0");
});

test("Large column stress test: 10,000 constant values", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    vals.fill(2.5);
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").sum().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 25000, "sum 10,000 constant 2.5 === 25000");
});

test("groupBy().agg(): single key with NaNs, nulls, negatives", () => {
    const df = $df.dataFrame([
        { group: "A", val: 10 },
        { group: "A", val: NaN },
        { group: "A", val: 20 },
        { group: "B", val: NaN },
        { group: "B", val: null },
        { group: "C", val: -5 },
    ]);
    const res = df.groupBy("group").agg($df.col("val").sum().alias("s")).toDicts() as any[];
    const byGroup = Object.fromEntries(res.map(r => [r.group, r.s]));
    assertEqual(byGroup.A, 30, "grouped sum with NaN");
    assertEqual(byGroup.B, null, "grouped sum with all NaN/null");
    assertEqual(byGroup.C, -5, "grouped sum single negative");
});

test("groupBy().agg(): multi-key grouping", () => {
    const df = $df.dataFrame([
        { a: "x", b: 1, val: 10 },
        { a: "x", b: 1, val: 5 },
        { a: "x", b: 2, val: 20 },
        { a: "y", b: 1, val: -3 },
        { a: "y", b: 1, val: 3 },
    ]);
    const res = df.groupBy(["a", "b"]).agg($df.col("val").sum().alias("s")).toDicts() as any[];
    const map = Object.fromEntries(res.map(r => [`${r.a}_${r.b}`, r.s]));
    assertEqual(map.x_1, 15, "multi-key group x_1");
    assertEqual(map.x_2, 20, "multi-key group x_2");
    assertEqual(map.y_1, 0, "multi-key group y_1");
});

test("groupBy().agg(): unsorted groups preserve accurate totals", () => {
    const df = $df.dataFrame([
        { g: "Z", val: 1 },
        { g: "A", val: 10 },
        { g: "M", val: 100 },
        { g: "Z", val: 2 },
        { g: "A", val: 20 },
        { g: "M", val: 200 },
    ]);
    const res = df.groupBy("g").agg($df.col("val").sum().alias("s")).toDicts() as any[];
    const byGroup = Object.fromEntries(res.map(r => [r.g, r.s]));
    assertEqual(byGroup.A, 30, "unsorted group A");
    assertEqual(byGroup.M, 300, "unsorted group M");
    assertEqual(byGroup.Z, 3, "unsorted group Z");
});

test("groupBy().agg(): single-row groups", () => {
    const df = $df.dataFrame([
        { g: "one", val: 7 },
        { g: "two", val: null },
        { g: "three", val: -42 },
    ]);
    const res = df.groupBy("g").agg($df.col("val").sum().alias("s")).toDicts() as any[];
    const byGroup = Object.fromEntries(res.map(r => [r.g, r.s]));
    assertEqual(byGroup.one, 7, "single-row group one");
    assertEqual(byGroup.two, null, "single-row group null");
    assertEqual(byGroup.three, -42, "single-row group negative");
});

test("groupBy().agg(): empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").sum().alias("s")).toDicts() as any[];
    assertEqual(res.length, 0, "groupBy on empty DataFrame returns 0 rows");
});

test("Windowed sum with .over(): single partition column", () => {
    const df = $df.dataFrame([
        { g: "A", val: 10 },
        { g: "A", val: 20 },
        { g: "B", val: 5 },
    ]);
    const res = df.select([
        $df.col("g"),
        $df.col("val").sum().over("g").alias("g_sum"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g_sum), [30, 30, 5], "windowed sum.over() single partition");
});

test("Windowed sum with .over(): multi-partition columns", () => {
    const df = $df.dataFrame([
        { a: "x", b: 1, val: 2 },
        { a: "x", b: 1, val: 3 },
        { a: "x", b: 2, val: 10 },
        { a: "y", b: 1, val: 7 },
    ]);
    const res = df.select([
        $df.col("val").sum().over(["a", "b"]).alias("p_sum"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p_sum), [5, 5, 10, 7], "windowed sum.over() multi-partition");
});

test("Windowed sum with .over(): null partition keys", () => {
    const df = $df.dataFrame([
        { g: null, val: 1 },
        { g: null, val: 2 },
        { g: "A", val: 10 },
        { g: "A", val: 20 },
    ]);
    const res = df.select([
        $df.col("val").sum().over("g").alias("g_sum"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g_sum), [3, 3, 30, 30], "windowed sum.over() with null keys");
});

test("Windowed sum with .over([]): empty partition list reduces to global sum", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([
        $df.col("val").sum().over([]).alias("total"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.total), [60], "windowed sum.over([]) global");
});

test("Chaining after sum().over()", () => {
    const df = $df.dataFrame([
        { g: "A", val: 10 },
        { g: "A", val: 30 },
        { g: "B", val: 5 },
    ]);
    const res = df.select([
        $df.col("val").sum().over("g").add(100).alias("g_sum_plus"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g_sum_plus), [140, 140, 105], "sum().over().add(100)");
});

test("df.withColumns() with sum().over()", () => {
    const df = $df.dataFrame([
        { g: "A", val: 2 },
        { g: "A", val: 8 },
        { g: "B", val: 5 },
    ]);
    const res = df.withColumns([$df.col("val").sum().over("g").alias("total")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.total), [10, 10, 5], "withColumns sum().over()");
    assertDeepEqual(res.map(r => r.val), [2, 8, 5], "withColumns preserves original column");
});

test("Unaliased column name preservation", () => {
    const df = $df.dataFrame([{ val: 4 }, { val: 6 }]);
    const res = df.select([$df.col("val").sum()]).toDicts() as any[];
    assertEqual(res[0].val, 10, "unaliased sum preserves column name");
});

test("Chaining before sum(): mul, add", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }]);
    const res = df.select([
        $df.col("val").mul(10).add(5).sum().alias("s"),
    ]).toDicts() as any[];
    // (1*10+5) + (2*10+5) + (3*10+5) = 15 + 25 + 35 = 75
    assertEqual(res[0].s, 75, "sum after mul().add()");
});

test("Chaining after sum(): round, mul, add", () => {
    const df = $df.dataFrame([{ val: 0.1 }, { val: 0.2 }]);
    const res = df.select([
        $df.col("val").sum().round(2).mul(10).add(1).alias("s"),
    ]).toDicts() as any[];
    assertEqual(res[0].s, 4, "sum().round().mul().add()");
});

test("Multiple sum() aggregations in a single select", () => {
    const df = $df.dataFrame([
        { a: 1, b: 10 },
        { a: 2, b: 20 },
        { a: 3, b: -5 },
    ]);
    const res = df.select([
        $df.col("a").sum().alias("sa"),
        $df.col("b").sum().alias("sb"),
    ]).toDicts() as any[];
    assertEqual(res[0].sa, 6, "multiple sum sa");
    assertEqual(res[0].sb, 25, "multiple sum sb");
});

test("Missing column throws", () => {
    const df = $df.dataFrame([{ val: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").sum()]);
    } catch {
        threw = true;
    }
    assert(threw, "sum missing column should throw");
});
