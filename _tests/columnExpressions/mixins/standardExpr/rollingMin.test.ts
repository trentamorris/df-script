import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic behavior with windowSize = 2", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 15 }, { val: 30 }]);
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 15, 15], "rollingMin basic window=2");
});

test("Window size 1 returns each element unchanged", () => {
    const df = $df.dataFrame([{ val: 5 }, { val: -3 }, { val: 8 }, { val: 0 }]);
    const res = df.select([$df.col("val").rollingMin(1).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [5, -3, 8, 0], "rollingMin window=1");
});

test("Window size larger than DataFrame length", () => {
    const df = $df.dataFrame([{ val: 20 }, { val: 10 }, { val: 30 }]);
    const res = df.select([$df.col("val").rollingMin(10).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [20, 10, 10], "rollingMin window > length");
});

test("Window size equal to DataFrame length", () => {
    const df = $df.dataFrame([{ val: 9 }, { val: 4 }, { val: 7 }, { val: 2 }]);
    const res = df.select([$df.col("val").rollingMin(4).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [9, 4, 4, 2], "rollingMin window == length");
});

test("Empty DataFrame returns empty result", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").rollingMin(3).alias("m")]).toDicts() as any[];
    assertEqual(res.length, 0, "rollingMin empty DataFrame length");
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame([{ val: 42 }]);
    const res = df.select([$df.col("val").rollingMin(3).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [42], "rollingMin single row");
});

test("Strictly decreasing values", () => {
    const df = $df.dataFrame([{ val: 50 }, { val: 40 }, { val: 30 }, { val: 20 }, { val: 10 }]);
    const res = df.select([$df.col("val").rollingMin(3).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [50, 40, 30, 20, 10], "rollingMin strictly decreasing");
});

test("Strictly increasing values", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }, { val: 50 }]);
    const res = df.select([$df.col("val").rollingMin(3).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 10, 20, 30], "rollingMin strictly increasing");
});

test("Constant / duplicate values", () => {
    const df = $df.dataFrame([{ val: 7 }, { val: 7 }, { val: 7 }, { val: 7 }]);
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [7, 7, 7, 7], "rollingMin constant values");
});

test("Negative numbers", () => {
    const df = $df.dataFrame([{ val: -1 }, { val: -5 }, { val: -2 }, { val: -10 }, { val: -3 }]);
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [-1, -5, -5, -10, -10], "rollingMin negative numbers");
});

test("Floating point numbers with mixed signs", () => {
    const df = $df.dataFrame([{ val: 1.5 }, { val: -0.25 }, { val: 0.75 }, { val: -2.5 }]);
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [1.5, -0.25, -0.25, -2.5], "rollingMin floats mixed signs");
});

test("Null values inside rolling window", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: null }, { val: 20 }, { val: null }, { val: null }]);
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertEqual(res.length, 5, "rollingMin with nulls length");
    assertEqual(res[0].m, 10, "rollingMin with nulls row 0");
    assertEqual(res[1].m, 10, "rollingMin with nulls row 1");
    assertEqual(res[2].m, 20, "rollingMin with nulls row 2");
    assertEqual(res[3].m, 20, "rollingMin with nulls row 3");
    assertEqual(res[4].m, null, "rollingMin with all-null window row 4");
});

test("All null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] as (number | null)[] });
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [null, null, null], "rollingMin all null column");
});

test("Infinity and -Infinity values", () => {
    const df = $df.dataFrame([{ val: Infinity }, { val: 5 }, { val: -Infinity }, { val: 10 }]);
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "rollingMin Infinity row 0");
    assertEqual(res[1].m, 5, "rollingMin Infinity row 1");
    assertEqual(res[2].m, -Infinity, "rollingMin -Infinity row 2");
    assertEqual(res[3].m, -Infinity, "rollingMin -Infinity row 3");
});

test("Sorting before rollingMin with df.sort({ by })", () => {
    const df = $df.dataFrame([
        { id: 3, val: 5 },
        { id: 1, val: 30 },
        { id: 2, val: 15 },
    ]);
    const res = df
        .sort({ by: "id" })
        .select([$df.col("val").rollingMin(2).alias("m")])
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [30, 15, 5], "rollingMin after sort");
});

test("Partitioned window with over()", () => {
    const df = $df.dataFrame([
        { grp: "a", val: 10 },
        { grp: "a", val: 5 },
        { grp: "b", val: 20 },
        { grp: "b", val: 100 },
    ]);
    const res = df
        .select([$df.col("grp"), $df.col("val").rollingMin(2).over("grp").alias("m")])
        .toDicts() as any[];
    assertEqual(res[0].m, 10, "rollingMin over grp a row 0");
    assertEqual(res[1].m, 5, "rollingMin over grp a row 1");
    assertEqual(res[2].m, 20, "rollingMin over grp b row 2");
    assertEqual(res[3].m, 20, "rollingMin over grp b row 3");
});

test("withColumns preserves original column", () => {
    const df = $df.dataFrame([{ val: 8 }, { val: 3 }, { val: 6 }]);
    const res = df.withColumns($df.col("val").rollingMin(2).alias("r_min")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.val), [8, 3, 6], "rollingMin withColumns preserves val");
    assertDeepEqual(res.map(r => r.r_min), [8, 3, 3], "rollingMin withColumns computes r_min");
});

test("Window size 3 sliding drops older minimum", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 5 }, { val: 6 }, { val: 7 }, { val: 8 }]);
    const res = df.select([$df.col("val").rollingMin(3).alias("m")]).toDicts() as any[];
    assert(res[0].m === 1 && res[1].m === 1 && res[2].m === 1, "rollingMin window=3 includes index 0");
    assertEqual(res[3].m, 5, "rollingMin window=3 drops index 0 at row 3");
    assertEqual(res[4].m, 6, "rollingMin window=3 drops index 1 at row 4");
});

test("TypedArray input immutability", () => {
    const raw = new Float64Array([10, 4, 8, 2]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 4, 4, 2], "rollingMin TypedArray result");
    assertDeepEqual(Array.from(raw), snapshot, "rollingMin does not mutate TypedArray");
});

test("slice() and filter() before rollingMin", () => {
    const df = $df.dataFrame([{ val: 100 }, { val: 5 }, { val: 20 }, { val: 2 }, { val: 50 }]);
    const sliced = df.slice(1, 4).select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(sliced.map(r => r.m), [5, 5, 2], "rollingMin after slice");
    const filtered = df.filter($df.col("val").lt(60)).select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(filtered.map(r => r.m), [5, 5, 2, 2], "rollingMin after filter");
});

test("Interleaved, null-key, and multi-col over()", () => {
    const df = $df.dataFrame([
        { g1: "a", g2: 1, val: 10 },
        { g1: null, g2: 1, val: 99 },
        { g1: "a", g2: 1, val: 4 },
        { g1: "a", g2: 2, val: 7 },
        { g1: null, g2: 1, val: 50 },
    ]);
    const res = df.select([$df.col("val").rollingMin(2).over(["g1", "g2"]).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 99, 4, 7, 50], "rollingMin interleaved null-key multi-col over");
});

test("NaN and -0 handling", () => {
    const df = $df.dataFrame([{ val: 0 }, { val: -0 }, { val: NaN }, { val: 5 }]);
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertEqual(res.length, 4, "rollingMin NaN/-0 length");
    assert(res[0].m === 0, "rollingMin row 0 is 0");
    assert(res[1].m === 0, "rollingMin row 1 is numeric 0");
    assert(typeof res[2].m === "number" || res[2].m === null, "rollingMin row 2 NaN yields number or null");
    assert(typeof res[3].m === "number" || res[3].m === null, "rollingMin row 3 after NaN yields number or null");
});

test("Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const df = $df.dataFrame([{ val: Number.MAX_VALUE }, { val: Number.MIN_VALUE }, { val: -Number.MAX_VALUE }]);
    const res = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MAX_VALUE, "rollingMin MAX_VALUE row 0");
    assertEqual(res[1].m, Number.MIN_VALUE, "rollingMin MIN_VALUE row 1");
    assertEqual(res[2].m, -Number.MAX_VALUE, "rollingMin -MAX_VALUE row 2");
});

test("Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").rollingMin(2).alias("m");
    const dfSmall = $df.dataFrame([{ val: 5 }, { val: 2 }]);
    const dfLarge = $df.dataFrame([{ val: 9 }, { val: 3 }, { val: 6 }, { val: 1 }]);
    assertDeepEqual((dfSmall.select([expr]).toDicts() as any[]).map(r => r.m), [5, 2], "rollingMin expr reuse small");
    assertDeepEqual((dfLarge.select([expr]).toDicts() as any[]).map(r => r.m), [9, 3, 3, 1], "rollingMin expr reuse large");
});

test("Idempotency", () => {
    const df = $df.dataFrame([{ val: 8 }, { val: 3 }, { val: 12 }, { val: 1 }]);
    const r1 = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    const r2 = df.select([$df.col("val").rollingMin(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(r1, r2, "rollingMin is idempotent");
});

test("Special column names and missing column error", () => {
    const df = $df.dataFrame([{ "my.col-name 1": 10 }, { "my.col-name 1": 4 }]);
    const res = df.select([$df.col("my.col-name 1").rollingMin(2).alias("out col")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r["out col"]), [10, 4], "rollingMin special column names");

    let threw = false;
    let msg = "";
    try {
        df.select([$df.col("does_not_exist").rollingMin(2).alias("m")]);
    } catch (e: any) {
        threw = true;
        msg = String(e?.message ?? e);
    }
    assert(threw && msg.includes("does_not_exist"), "rollingMin missing column throws clear error");
});

test("10k-row dataset", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").rollingMin(5).alias("m")]).toDicts() as any[];
    assertEqual(res.length, n, "rollingMin 10k length");
    assertEqual(res[0].m, 0, "rollingMin 10k row 0");
    assertEqual(res[4].m, 0, "rollingMin 10k row 4");
    assertEqual(res[n - 1].m, n - 5, "rollingMin 10k last row");
});
