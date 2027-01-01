import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic behavior with quantile = 0.5 and windowSize = 2", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [10, 15, 25, 35], "rollingQuantile basic q=0.5 w=2");
});

test("Quantile = 0.0 behaves like rollingMin", () => {
    const df = $df.dataFrame([{ val: 30 }, { val: 10 }, { val: 20 }, { val: 5 }]);
    const res = df.select([$df.col("val").rollingQuantile(0, 2).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [30, 10, 10, 5], "rollingQuantile q=0.0");
});

test("Quantile = 1.0 behaves like rollingMax", () => {
    const df = $df.dataFrame([{ val: 30 }, { val: 10 }, { val: 20 }, { val: 5 }]);
    const res = df.select([$df.col("val").rollingQuantile(1, 2).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [30, 30, 20, 20], "rollingQuantile q=1.0");
});

test("First quartile (q = 0.25) with windowSize = 3", () => {
    const df = $df.dataFrame([{ val: 0 }, { val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.25, 3).alias("q")]).toDicts() as any[];
    assertApproxEqual(res[0].q, 0, 1e-9, "rollingQuantile q=0.25 row 0");
    assertApproxEqual(res[1].q, 2.5, 1e-9, "rollingQuantile q=0.25 row 1");
    assertApproxEqual(res[2].q, 5, 1e-9, "rollingQuantile q=0.25 row 2");
    assertApproxEqual(res[3].q, 15, 1e-9, "rollingQuantile q=0.25 row 3");
});

test("Third quartile (q = 0.75) with windowSize = 3", () => {
    const df = $df.dataFrame([{ val: 0 }, { val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.75, 3).alias("q")]).toDicts() as any[];
    assertApproxEqual(res[0].q, 0, 1e-9, "rollingQuantile q=0.75 row 0");
    assertApproxEqual(res[1].q, 7.5, 1e-9, "rollingQuantile q=0.75 row 1");
    assertApproxEqual(res[2].q, 15, 1e-9, "rollingQuantile q=0.75 row 2");
    assertApproxEqual(res[3].q, 25, 1e-9, "rollingQuantile q=0.75 row 3");
});

test("Window size 1 returns each element regardless of quantile", () => {
    const df = $df.dataFrame([{ val: 5 }, { val: -3 }, { val: 12 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.8, 1).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [5, -3, 12], "rollingQuantile window=1");
});

test("Window size larger than DataFrame length", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 30 }, { val: 20 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 10).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [10, 20, 20], "rollingQuantile window > length");
});

test("Empty DataFrame returns empty result", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertEqual(res.length, 0, "rollingQuantile empty DataFrame");
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame([{ val: 99 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 3).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [99], "rollingQuantile single row");
});

test("Constant / duplicate values", () => {
    const df = $df.dataFrame([{ val: 4 }, { val: 4 }, { val: 4 }, { val: 4 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 3).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [4, 4, 4, 4], "rollingQuantile constant values");
});

test("Negative numbers", () => {
    const df = $df.dataFrame([{ val: -10 }, { val: -20 }, { val: -30 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [-10, -15, -25], "rollingQuantile negative numbers");
});

test("Floating point numbers", () => {
    const df = $df.dataFrame([{ val: 0.1 }, { val: 0.3 }, { val: 0.5 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertApproxEqual(res[0].q, 0.1, 1e-9, "rollingQuantile float row 0");
    assertApproxEqual(res[1].q, 0.2, 1e-9, "rollingQuantile float row 1");
    assertApproxEqual(res[2].q, 0.4, 1e-9, "rollingQuantile float row 2");
});

test("Unsorted window values are ordered before quantile calculation", () => {
    const df = $df.dataFrame([{ val: 100 }, { val: 1 }, { val: 50 }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 3).alias("q")]).toDicts() as any[];
    assertEqual(res[2].q, 50, "rollingQuantile unsorted window median");
});

test("Null values inside rolling window", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: null }, { val: 20 }, { val: null }, { val: null }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 10, "rollingQuantile nulls row 0");
    assertEqual(res[1].q, 10, "rollingQuantile nulls row 1");
    assertEqual(res[2].q, 20, "rollingQuantile nulls row 2");
    assertEqual(res[3].q, 20, "rollingQuantile nulls row 3");
    assertEqual(res[4].q, null, "rollingQuantile all-null window row 4");
});

test("All null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] as (number | null)[] });
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [null, null, null], "rollingQuantile all null column");
});

test("Sorting before rollingQuantile with df.sort({ by })", () => {
    const df = $df.dataFrame([
        { id: 3, val: 30 },
        { id: 1, val: 10 },
        { id: 2, val: 20 },
    ]);
    const res = df
        .sort({ by: "id" })
        .select([$df.col("val").rollingQuantile(0.5, 2).alias("q")])
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [10, 15, 25], "rollingQuantile after sort");
});

test("Partitioned window with over()", () => {
    const df = $df.dataFrame([
        { grp: "a", val: 10 },
        { grp: "a", val: 20 },
        { grp: "b", val: 100 },
        { grp: "b", val: 200 },
    ]);
    const res = df
        .select([$df.col("grp"), $df.col("val").rollingQuantile(0.5, 2).over("grp").alias("q")])
        .toDicts() as any[];
    assertEqual(res[0].q, 10, "rollingQuantile over grp a row 0");
    assertEqual(res[1].q, 15, "rollingQuantile over grp a row 1");
    assertEqual(res[2].q, 100, "rollingQuantile over grp b row 2");
    assertEqual(res[3].q, 150, "rollingQuantile over grp b row 3");
});

test("withColumns preserves original column and aliases quantile", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 30 }, { val: 50 }]);
    const res = df.withColumns($df.col("val").rollingQuantile(0.5, 2).alias("r_q")).toDicts() as any[];
    assert(res.length === 3, "rollingQuantile withColumns length");
    assertDeepEqual(res.map(r => r.val), [10, 30, 50], "rollingQuantile withColumns preserves val");
    assertDeepEqual(res.map(r => r.r_q), [10, 20, 40], "rollingQuantile withColumns computes r_q");
});

test("TypedArray input immutability", () => {
    const raw = new Float64Array([10, 20, 30, 40]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [10, 15, 25, 35], "rollingQuantile TypedArray result");
    assertDeepEqual(Array.from(raw), snapshot, "rollingQuantile does not mutate TypedArray");
});

test("slice() and filter() before rollingQuantile", () => {
    const df = $df.dataFrame([{ val: 100 }, { val: 10 }, { val: 20 }, { val: 40 }, { val: 200 }]);
    const sliced = df.slice(1, 4).select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertDeepEqual(sliced.map(r => r.q), [10, 15, 30], "rollingQuantile after slice");
    const filtered = df.filter($df.col("val").lt(50)).select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertDeepEqual(filtered.map(r => r.q), [10, 15, 30], "rollingQuantile after filter");
});

test("Interleaved, null-key, and multi-col over()", () => {
    const df = $df.dataFrame([
        { g1: "a", g2: 1, val: 10 },
        { g1: null, g2: 1, val: 100 },
        { g1: "a", g2: 1, val: 20 },
        { g1: "a", g2: 2, val: 50 },
        { g1: null, g2: 1, val: 200 },
    ]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).over(["g1", "g2"]).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [10, 100, 15, 50, 150], "rollingQuantile interleaved null-key multi-col over");
});

test("NaN, -0, and ±Infinity handling", () => {
    const df = $df.dataFrame([{ val: 0 }, { val: -0 }, { val: Infinity }, { val: -Infinity }, { val: NaN }]);
    const res = df.select([$df.col("val").rollingQuantile(0.5, 2).alias("q")]).toDicts() as any[];
    assertEqual(res.length, 5, "rollingQuantile special numbers length");
    assert(res[0].q === 0 && res[1].q === 0, "rollingQuantile 0/-0 yields 0");
    assert(res[2].q === Infinity || Number.isNaN(res[2].q), "rollingQuantile 0 and Infinity");
    assert(Number.isNaN(res[3].q) || res[3].q === -Infinity || res[3].q === Infinity, "rollingQuantile +Inf and -Inf");
});

test("Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const df = $df.dataFrame([{ val: Number.MAX_VALUE }, { val: Number.MIN_VALUE }]);
    const res = df.select([$df.col("val").rollingQuantile(0, 2).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, Number.MAX_VALUE, "rollingQuantile q=0 MAX_VALUE");
    assertEqual(res[1].q, Number.MIN_VALUE, "rollingQuantile q=0 MIN_VALUE");
});

test("Out-of-range quantile throws or clamps safely", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }]);
    let lowHandled = false;
    try {
        const res = df.select([$df.col("val").rollingQuantile(-0.5, 2).alias("q")]).toDicts() as any[];
        lowHandled = res.length === 2;
    } catch {
        lowHandled = true;
    }
    let highHandled = false;
    try {
        const res = df.select([$df.col("val").rollingQuantile(1.5, 2).alias("q")]).toDicts() as any[];
        highHandled = res.length === 2;
    } catch {
        highHandled = true;
    }
    assert(lowHandled && highHandled, "rollingQuantile out-of-range q handled without crash");
});

test("Expr reuse across DataFrames of different sizes and idempotency", () => {
    const expr = $df.col("val").rollingQuantile(0.5, 2).alias("q");
    const dfSmall = $df.dataFrame([{ val: 10 }, { val: 30 }]);
    const dfLarge = $df.dataFrame([{ val: 2 }, { val: 6 }, { val: 10 }, { val: 14 }]);
    assertDeepEqual((dfSmall.select([expr]).toDicts() as any[]).map(r => r.q), [10, 20], "rollingQuantile expr reuse small");
    const r1 = (dfLarge.select([expr]).toDicts() as any[]).map(r => r.q);
    const r2 = (dfLarge.select([expr]).toDicts() as any[]).map(r => r.q);
    assertDeepEqual(r1, [2, 4, 8, 12], "rollingQuantile expr reuse large");
    assertDeepEqual(r1, r2, "rollingQuantile idempotent");
});

test("Special column names and missing column error", () => {
    const df = $df.dataFrame([{ "my.col-name 1": 10 }, { "my.col-name 1": 20 }]);
    const res = df.select([$df.col("my.col-name 1").rollingQuantile(0.5, 2).alias("out col")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r["out col"]), [10, 15], "rollingQuantile special column names");

    let threw = false;
    let msg = "";
    try {
        df.select([$df.col("does_not_exist").rollingQuantile(0.5, 2).alias("q")]);
    } catch (e: any) {
        threw = true;
        msg = String(e?.message ?? e);
    }
    assert(threw && msg.includes("does_not_exist"), "rollingQuantile missing column throws clear error");
});

test("10k-row dataset", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").rollingQuantile(0.5, 5).alias("q")]).toDicts() as any[];
    assertEqual(res.length, n, "rollingQuantile 10k length");
    assertEqual(res[0].q, 0, "rollingQuantile 10k row 0");
    assertEqual(res[4].q, 2, "rollingQuantile 10k row 4");
    assertEqual(res[n - 1].q, n - 3, "rollingQuantile 10k last row");
});
