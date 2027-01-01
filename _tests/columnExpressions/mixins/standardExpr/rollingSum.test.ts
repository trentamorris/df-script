import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("rollingSum basic behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }]);
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [10, 30, 50, 70], "rollingSum(2) basic");
});

test("rollingSum windowSize 1 returns original values", () => {
    const df = $df.dataFrame({ val: [5, -3, 0, 12.5] });
    const res = df.select([$df.col("val").rollingSum(1).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [5, -3, 0, 12.5], "rollingSum(1)");
});

test("rollingSum windowSize larger than row count", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").rollingSum(10).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [1, 3, 6], "rollingSum(10) > length");
});

test("rollingSum windowSize equal to row count", () => {
    const df = $df.dataFrame({ val: [4, 5, 6] });
    const res = df.select([$df.col("val").rollingSum(3).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [4, 9, 15], "rollingSum(3) === length");
});

test("rollingSum with negative numbers", () => {
    const df = $df.dataFrame({ val: [-10, 5, -3, 8] });
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [-10, -5, 2, 5], "rollingSum negative numbers");
});

test("rollingSum with floating point values", () => {
    const df = $df.dataFrame({ val: [0.1, 0.2, 0.3, 0.4] });
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 0.1, 1e-12, "row 0");
    assertApproxEqual(res[1].s, 0.3, 1e-12, "row 1");
    assertApproxEqual(res[2].s, 0.5, 1e-12, "row 2");
    assertApproxEqual(res[3].s, 0.7, 1e-12, "row 3");
});

test("rollingSum with nulls inside window", () => {
    const df = $df.dataFrame({ val: [10, null, 20, null, null, 5] });
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 10, "row 0");
    assertEqual(res[1].s, 10, "row 1");
    assertEqual(res[2].s, 20, "row 2");
    assertEqual(res[3].s, 20, "row 3");
    assertEqual(res[4].s, null, "row 4 all nulls in window");
    assertEqual(res[5].s, 5, "row 5");
});

test("rollingSum with all nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [null, null, null], "rollingSum all nulls");
});

test("rollingSum single-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").rollingSum(3).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [42], "rollingSum single row");
});

test("rollingSum empty DataFrame", () => {
    const df = $df.dataFrame({ val: [1, 2] }).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertEqual(res.length, 0, "rollingSum empty df");
});

test("rollingSum with sort ordering", () => {
    const df = $df.dataFrame({ idx: [3, 1, 2], val: [30, 10, 20] });
    const res = df.sort({ by: "idx" }).select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [10, 30, 50], "rollingSum after sort");
});

test("rollingSum downstream chaining", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").rollingSum(2).mul(10).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [10, 30, 50], "rollingSum chaining");
});

test("rollingSum missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").rollingSum(2)]);
    } catch {
        threw = true;
    }
    assert(threw, "rollingSum missing column should throw");
});

test("TypedArray inputs and source buffer immutability", () => {
    const f64 = new Float64Array([1.5, 2.5, 3.5]);
    const i32 = new Int32Array([10, 20, 30]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").rollingSum(2).alias("rf"),
        $df.col("i32").rollingSum(2).alias("ri")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.rf), [1.5, 4, 6], "rollingSum f64");
    assertDeepEqual(res.map(r => r.ri), [10, 30, 50], "rollingSum i32");
    assertDeepEqual(Array.from(f64), [1.5, 2.5, 3.5], "f64 immutability");
    assertDeepEqual(Array.from(i32), [10, 20, 30], "i32 immutability");
});

test("rollingSum after slice() and filter()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5, 6] });
    const sliced = df.slice(1, 4).select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertDeepEqual(sliced.map(r => r.s), [2, 5, 7], "rollingSum after slice");
    const filtered = df.filter($df.col("val").mod(2).eq(0)).select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertDeepEqual(filtered.map(r => r.s), [2, 6, 10], "rollingSum after filter");
});

test("rollingSum with interleaved, null-key, and multi-column .over()", () => {
    const df = $df.dataFrame({
        g1: ["a", "b", "a", null, "b", null, "a"],
        g2: [1, 1, 1, 1, 1, 1, 2],
        val: [10, 100, 20, 1, 200, 2, 5]
    });
    const res = df.select([
        $df.col("val").rollingSum(2).over("g1").alias("byG1"),
        $df.col("val").rollingSum(2).over(["g1", "g2"]).alias("byBoth")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.byG1), [10, 100, 30, 1, 300, 3, 25], "rollingSum over single col with null key");
    assertDeepEqual(res.map(r => r.byBoth), [10, 100, 30, 1, 300, 3, 5], "rollingSum over multi col with null key");
});

test("rollingSum with IEEE-754 special floats (NaN, Infinity, -Infinity, -0)", () => {
    const df = $df.dataFrame({ val: [NaN, 1, Infinity, -Infinity, -0, 0] });
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "row 0 non-finite ignored");
    assertEqual(res[1].s, 1, "row 1 NaN ignored + 1");
    assertEqual(res[2].s, 1, "row 2 Infinity ignored + 1");
    assertEqual(res[3].s, null, "row 3 both non-finite");
    assertEqual(res[4].s, 0, "row 4 -Infinity ignored + -0");
    assertEqual(res[5].s, 0, "row 5 -0 + 0");
});

test("rollingSum with Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, Number.MAX_VALUE, Number.MIN_VALUE, Number.MIN_VALUE] });
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, Number.MAX_VALUE, "row 0 MAX_VALUE");
    assertEqual(res[1].s, Infinity, "row 1 MAX_VALUE overflow to Infinity");
    assertEqual(res[2].s, Number.MAX_VALUE, "row 2 MAX_VALUE + MIN_VALUE");
    assertEqual(res[3].s, Number.MIN_VALUE * 2, "row 3 MIN_VALUE + MIN_VALUE");
});

test("Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").rollingSum(2).alias("s");
    const dfSmall = $df.dataFrame({ val: [1, 2] });
    const dfLarge = $df.dataFrame({ val: [10, 20, 30, 40] });
    assertDeepEqual((dfSmall.select([expr]).toDicts() as any[]).map(r => r.s), [1, 3], "reused expr small df");
    assertDeepEqual((dfLarge.select([expr]).toDicts() as any[]).map(r => r.s), [10, 30, 50, 70], "reused expr large df");
});

test("rollingSum idempotency (window 1) and special column names", () => {
    const colName = "val (usd) #1";
    const df = $df.dataFrame({ [colName]: [3, 6, 9] });
    const res = df.select([
        $df.col(colName).rollingSum(1).rollingSum(1).alias("idem"),
        $df.col(colName).rollingSum(2).alias("win2")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.idem), [3, 6, 9], "rollingSum(1) idempotent");
    assertDeepEqual(res.map(r => r.win2), [3, 9, 15], "rollingSum(2) special column name");
});

test("Missing column throws with descriptive error message", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let message = "";
    try {
        df.select([$df.col("nonexistent_col").rollingSum(2)]);
    } catch (err: any) {
        message = String(err?.message ?? err);
    }
    assert(message.length > 0 && /nonexistent_col|not found|missing/i.test(message), `unexpected error message: ${message}`);
});

test("Large 10k-row dataset correctness", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = 1;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").rollingSum(5).alias("s")]).toDicts() as any[];
    assertEqual(res.length, n, "10k row count");
    assertEqual(res[0].s, 1, "10k row 0");
    assertEqual(res[4].s, 5, "10k row 4");
    assertEqual(res[n - 1].s, 5, "10k last row");
});
