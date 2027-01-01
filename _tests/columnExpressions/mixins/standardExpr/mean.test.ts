import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic mean behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "basic mean");
});

test("Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "empty df mean");
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame([{ val: 42 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 42, "single row mean");
});

test("All null returns null", () => {
    const df = $df.dataFrame([{ val: null }, { val: null }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all null mean");
});

test("All undefined returns null", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] as unknown as number[] });
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all undefined mean");
});

test("All NaN returns null", () => {
    const df = $df.dataFrame([{ val: NaN }, { val: NaN }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all NaN mean");
});

test("Mixed NaN and null returns null", () => {
    const df = $df.dataFrame([{ val: NaN }, { val: null }, { val: undefined }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "mixed NaN/null/undefined mean");
});

test("Skips NaN and null when valid values exist", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 20 }, { val: null }, { val: 30 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "mixed valid/NaN/null mean");
});

test("Skips undefined when valid values exist", () => {
    const df = $df.dataFrame({ val: [10, undefined, 30] as unknown as number[] });
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "mixed valid/undefined mean");
});

test("Positive Infinity is ignored as non-finite", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: Infinity }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1, "positive Infinity ignored in mean");
});

test("Negative Infinity is ignored as non-finite", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: -Infinity }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1, "negative Infinity ignored in mean");
});

test("Infinity + (-Infinity) returns null (both ignored as non-finite)", () => {
    const df = $df.dataFrame([{ val: Infinity }, { val: -Infinity }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "Infinity and -Infinity mean");
});

test("Negative zero and positive zero", () => {
    const df = $df.dataFrame([{ val: -0 }, { val: +0 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 0, "-0 and +0 mean");
});

test("All negative zeros normalize to +0", () => {
    const df = $df.dataFrame([{ val: -0 }, { val: -0 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 0, "all -0 mean");
});

test("Number.MAX_VALUE overflow to Infinity", () => {
    const df = $df.dataFrame([{ val: Number.MAX_VALUE }, { val: Number.MAX_VALUE }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "MAX_VALUE overflow mean");
});

test("Number.MIN_VALUE subnormal preservation", () => {
    const df = $df.dataFrame([{ val: Number.MIN_VALUE }, { val: Number.MIN_VALUE }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MIN_VALUE, "MIN_VALUE mean");
});

test("Floating-point constant [0.1, 0.1, 0.1]", () => {
    const df = $df.dataFrame([{ val: 0.1 }, { val: 0.1 }, { val: 0.1 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertApproxEqual(res[0].m, 0.1, 1e-15, "floating-point [0.1, 0.1, 0.1] mean");
});

test("Catastrophic cancellation [1e16, 1, -1e16] via Neumaier summation", () => {
    const df = $df.dataFrame([{ val: 1e16 }, { val: 1 }, { val: -1e16 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertApproxEqual(res[0].m, 1 / 3, 1e-15, "catastrophic cancellation mean");
});

test("TypedArray input immutability", () => {
    const raw = new Float64Array([10, 20, 30]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "Float64Array mean");
    assertDeepEqual(Array.from(raw), snapshot, "Float64Array mutated");
});

test("groupBy().agg() with NaN and all-null/NaN group", () => {
    const df = $df.dataFrame([
        { group: "A", val: 10 },
        { group: "A", val: NaN },
        { group: "A", val: 30 },
        { group: "B", val: NaN },
        { group: "B", val: null },
    ]);
    const res = df.groupBy("group").agg($df.col("val").mean().alias("m")).sort({ by: "group" }).toDicts() as any[];
    assertEqual(res[0].group, "A", "group A");
    assertEqual(res[0].m, 20, "grouped mean skipping NaN");
    assertEqual(res[1].group, "B", "group B");
    assertEqual(res[1].m, null, "grouped mean all NaN/null");
});

test("groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ group: [] as string[], val: [] as number[] });
    const res = df.groupBy("group").agg($df.col("val").mean().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "empty groupBy mean row count");
});

test("groupBy().agg() with \"__proto__\" group key", () => {
    const df = $df.dataFrame({
        group: ["__proto__", "__proto__", "a"],
        val: [10, 20, 5],
    });
    const res = df.groupBy("group").agg($df.col("val").mean().alias("m")).sort({ by: "group" }).toDicts() as any[];
    const protoRow = res.find(r => r.group === "__proto__");
    const aRow = res.find(r => r.group === "a");
    assert(protoRow !== undefined, "__proto__ group present");
    assertEqual(protoRow.m, 15, "__proto__ group mean");
    assertEqual(aRow.m, 5, "normal group mean");
});

test("Window .over() with interleaved groups", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A", "B"],
        v: [10, 100, 30, 300],
    });
    const res = df.withColumns($df.col("v").mean().over("g").alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [20, 200, 20, 200], "interleaved over() mean");
});

test("Window .over() with null key", () => {
    const df = $df.dataFrame({
        g: [null, "A", null, "A"],
        v: [2, 10, 6, 30],
    });
    const res = df.withColumns($df.col("v").mean().over("g").alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [4, 20, 4, 20], "null key over() mean");
});

test("Window .over() with multiple partition columns", () => {
    const df = $df.dataFrame({
        g1: ["A", "A", "A", "B"],
        g2: [1, 2, 1, 1],
        v: [10, 50, 30, 7],
    });
    const res = df.withColumns($df.col("v").mean().over(["g1", "g2"]).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [20, 50, 20, 7], "multi-col over() mean");
});

test("Predicate pushdown safety: withColumns(mean().over()).filter()", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B", "B"],
        v: [10, 30, 100, 300],
    });
    const res = df
        .withColumns($df.col("v").mean().over("g").alias("m"))
        .filter($df.col("v").gt(20))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [20, 200, 200], "over() before filter()");
});

test("Expression reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").mean().alias("m");
    const df1 = $df.dataFrame({ val: [2, 4] });
    const df2 = $df.dataFrame({ val: [10, 20, 30, 40] });
    assertEqual((df1.select(expr).toDicts() as any[])[0].m, 3, "reused expr df1");
    assertEqual((df2.select(expr).toDicts() as any[])[0].m, 25, "reused expr df2");
});

test("Idempotency: repeated evaluation yields identical result", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4] });
    const expr = $df.col("val").mean().alias("m");
    const r1 = (df.select(expr).toDicts() as any[])[0].m;
    const r2 = (df.select(expr).toDicts() as any[])[0].m;
    assertEqual(r1, 2.5, "first evaluation");
    assertEqual(r2, 2.5, "second evaluation");
});

test("Computed input expression", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").mul(10).mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "computed input mean");
});

test("Special column names (spaces and symbols)", () => {
    const df = $df.dataFrame({ "my col ($)": [10, 20, 30] });
    const res = df.select([$df.col("my col ($)").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "special column name mean");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("missing").mean().alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

test("Large dataset (10,000 rows)", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i + 1;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, (n + 1) / 2, "10k rows mean");
});

test("Negative numbers mean", () => {
    const df = $df.dataFrame([{ val: -10 }, { val: -20 }, { val: -30 }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -20, "negative numbers mean");
});

test("Single null row returns null", () => {
    const df = $df.dataFrame([{ val: null }]);
    const res = df.select([$df.col("val").mean().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "single null row mean");
});

test("withColumns() global mean broadcast to all rows", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.withColumns($df.col("val").mean().alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [20, 20, 20], "withColumns broadcast mean");
});

test("Chained mean().add() arithmetic", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").mean().add(5).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 25, "mean().add(5)");
});

test("Window .over() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.withColumns($df.col("val").mean().over("g").alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "empty over() mean row count");
});
