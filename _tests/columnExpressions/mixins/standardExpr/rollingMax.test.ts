import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("rollingMax basic behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 15 }, { val: 30 }]);
    const res = df.select([$df.col("val").rollingMax(2).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 20, 20, 30], "Test 1 Failed");
});

test("rollingMax with windowSize = 1 (identity)", () => {
    const df = $df.dataFrame({ val: [5, -2, 8, 1] });
    const res = df.select($df.col("val").rollingMax(1).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [5, -2, 8, 1], "Test 2 Failed");
});

test("rollingMax with windowSize equal to DataFrame length", () => {
    const df = $df.dataFrame({ val: [3, 1, 4, 2] });
    const res = df.select($df.col("val").rollingMax(4).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [3, 3, 4, 4], "Test 3 Failed");
});

test("rollingMax with windowSize larger than DataFrame length", () => {
    const df = $df.dataFrame({ val: [2, 9, 4] });
    const res = df.select($df.col("val").rollingMax(10).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [2, 9, 9], "Test 4 Failed");
});

test("rollingMax on empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").rollingMax(3).alias("m")).toDicts();
    assertEqual(res.length, 0, "Test 5 Failed");
});

test("rollingMax on single row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").rollingMax(5).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [42], "Test 6 Failed");
});

test("rollingMax on all null values", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [null, null, null], "Test 7 Failed");
});

test("rollingMax with intermittent nulls", () => {
    const df = $df.dataFrame({ val: [10, null, 5, null, null, 20] });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 5, 5, null, 20], "Test 8 Failed");
});

test("rollingMax with leading nulls", () => {
    const df = $df.dataFrame({ val: [null, null, 7, 3] });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [null, null, 7, 7], "Test 9 Failed");
});

test("rollingMax with NaN values", () => {
    const df = $df.dataFrame({ val: [5, NaN, 3, NaN] });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [5, 5, 3, 3], "Test 10 Failed");
});

test("rollingMax with negative values", () => {
    const df = $df.dataFrame({ val: [-10, -5, -20, -3] });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [-10, -5, -5, -3], "Test 11 Failed");
});

test("rollingMax with Infinity and -Infinity", () => {
    const df = $df.dataFrame({ val: [-Infinity, 10, Infinity, 5] });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [-Infinity, 10, Infinity, Infinity], "Test 12 Failed");
});

test("rollingMax with fractional windowSize is floored", () => {
    const df = $df.dataFrame({ val: [10, 5, 2, 1] });
    const res = df.select($df.col("val").rollingMax(2.9).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 5, 2], "Test 13 Failed");
});

test("rollingMax with constant values", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7] });
    const res = df.select($df.col("val").rollingMax(3).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [7, 7, 7, 7], "Test 14 Failed");
});

test("rollingMax on strictly decreasing sequence (old max exits window)", () => {
    const df = $df.dataFrame({ val: [100, 80, 60, 40, 20] });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [100, 100, 80, 60, 40], "Test 15 Failed");
});

test("rollingMax partitioned with .over()", () => {
    const df = $df.dataFrame({
        grp: ["A", "A", "B", "B"],
        val: [10, 5, 1, 20]
    });
    const res = df.select([
        $df.col("grp"),
        $df.col("val").rollingMax(2).over("grp").alias("m")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 1, 20], "Test 16 Failed");
});

test("rollingMax after df.sort({ by })", () => {
    const df = $df.dataFrame({ k: [3, 1, 2], val: [5, 10, 2] });
    const res = df.sort({ by: "k" }).withColumns($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 5], "Test 17 Failed");
});

test("rollingMax with invalid windowSize (0) throws InvalidArgumentError", () => {
    let threw = false;
    try {
        $df.col("val").rollingMax(0);
    } catch (e: any) {
        threw = e.message.includes("windowSize must be >= 1");
    }
    assert(threw, "Test 18 Failed: rollingMax(0) did not throw");
});

test("rollingMax with invalid windowSize (-2) throws InvalidArgumentError", () => {
    let threw = false;
    try {
        $df.col("val").rollingMax(-2);
    } catch (e: any) {
        threw = e.message.includes("windowSize must be >= 1");
    }
    assert(threw, "Test 19 Failed: rollingMax(-2) did not throw");
});

test("rollingMax with invalid windowSize (NaN) throws InvalidArgumentError", () => {
    let threw = false;
    try {
        $df.col("val").rollingMax(NaN);
    } catch (e: any) {
        threw = e.message.includes("windowSize must be >= 1");
    }
    assert(threw, "Test 20 Failed: rollingMax(NaN) did not throw");
});

test("rollingMax chained with arithmetic in withColumns", () => {
    const df = $df.dataFrame({ val: [1, 4, 2] });
    const res = df.withColumns($df.col("val").rollingMax(2).add(10).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [11, 14, 14], "Test 21 Failed");
});

test("rollingMax preserves TypedArray input immutability", () => {
    const raw = new Float64Array([5, 1, 9, 3]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [5, 5, 9, 9], "Test 22 Failed result");
    assertDeepEqual(Array.from(raw), snapshot, "Test 22 Failed: input TypedArray was mutated");
});

test("rollingMax on TypedArray subarray() with non-zero byteOffset", () => {
    const backing = new Int32Array([999, 3, 1, 4, 2, 888]);
    const sub = backing.subarray(1, 5);
    assert(sub.byteOffset > 0, "Test 23 Setup Failed: expected non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [3, 3, 4, 4], "Test 23 Failed");
});

test("rollingMax after slice() and filter()", () => {
    const df = $df.dataFrame({ val: [100, 3, 50, 1, 4, 200] });
    const res = df.slice(1, 5).filter($df.col("val").lt(10)).select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [3, 3, 4], "Test 24 Failed");
});

test("rollingMax with interleaved, null-key, and multi-column .over()", () => {
    const df = $df.dataFrame({
        g1: ["A", null, "A", null, "A"],
        g2: [1, 1, 2, 1, 1],
        val: [10, 50, 5, 20, 3]
    });
    const res = df.select($df.col("val").rollingMax(2).over(["g1", "g2"]).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [10, 50, 5, 50, 10], "Test 25 Failed");
});

test("rollingMax with -0 and +0 (Object.is check)", () => {
    const df = $df.dataFrame({ val: [-0, +0, -0] });
    const res = df.select($df.col("val").rollingMax(1).alias("m")).toDicts() as any[];
    assert(Object.is(res[0].m, -0), "Test 26 Failed: expected -0 at index 0");
    assert(Object.is(res[1].m, +0), "Test 26 Failed: expected +0 at index 1");
    assert(Object.is(res[2].m, -0), "Test 26 Failed: expected -0 at index 2");
});

test("rollingMax with Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, Number.MAX_VALUE, Number.MIN_VALUE] });
    const res = df.select($df.col("val").rollingMax(2).alias("m")).toDicts() as any[];
    assertEqual(res[0].m, Number.MIN_VALUE, "Test 27 Failed index 0");
    assertEqual(res[1].m, Number.MAX_VALUE, "Test 27 Failed index 1");
    assertEqual(res[2].m, Number.MAX_VALUE, "Test 27 Failed index 2");
});

test("rollingMax Expr reuse across sizes and idempotency", () => {
    const expr = $df.col("val").rollingMax(2).alias("m");
    const dfSmall = $df.dataFrame({ val: [5, 2] });
    const dfLarge = $df.dataFrame({ val: [1, 4, 2, 8, 3] });
    const resSmall1 = dfSmall.select(expr).toDicts() as any[];
    const resLarge = dfLarge.select(expr).toDicts() as any[];
    const resSmall2 = dfSmall.select(expr).toDicts() as any[];
    assertDeepEqual(resSmall1.map(r => r.m), [5, 5], "Test 28 Failed small first");
    assertDeepEqual(resLarge.map(r => r.m), [1, 4, 4, 8, 8], "Test 28 Failed large");
    assertDeepEqual(resSmall2.map(r => r.m), [5, 5], "Test 28 Failed idempotency");
});

test("rollingMax with special column names (spaces, dots, unicode)", () => {
    const colName = "metric.max (β)";
    const df = $df.dataFrame({ [colName]: [4, 2, 7] });
    const res = df.select($df.col(colName).rollingMax(2).alias("m")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [4, 4, 7], "Test 29 Failed");
});

test("rollingMax on missing column throws descriptive error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let errMsg = "";
    try {
        df.select($df.col("no_such_col").rollingMax(2).alias("m"));
    } catch (e: any) {
        errMsg = e?.message ?? String(e);
    }
    assert(errMsg.includes("no_such_col"), `Test 30 Failed: unexpected error message "${errMsg}"`);
});

test("rollingMax on 10,000-row dataset", () => {
    const n = 10000;
    const data = new Float64Array(n);
    for (let i = 0; i < n; i++) data[i] = i;
    const df = $df.dataFrame({ val: data });
    const res = df.select($df.col("val").rollingMax(5).alias("m")).toDicts() as any[];
    assertEqual(res.length, n, "Test 31 Failed length");
    assertEqual(res[0].m, 0, "Test 31 Failed index 0");
    assertEqual(res[4].m, 4, "Test 31 Failed index 4");
    assertEqual(res[n - 1].m, n - 1, "Test 31 Failed last index");
});
