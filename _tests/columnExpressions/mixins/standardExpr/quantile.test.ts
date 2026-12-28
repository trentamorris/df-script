import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/quantile.test.ts...");

/** 1. q = 0 returns minimum */
test("1. q = 0 returns minimum", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40, 50] });
    const res = df.select([$df.col("val").quantile(0).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 10, "q=0 should return minimum");
});

/** 2. q = 0.25 returns lower quartile (linear interpolation) */
test("2. q = 0.25 returns lower quartile (linear interpolation)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40, 50] });
    const res = df.select([$df.col("val").quantile(0.25).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 20, "q=0.25 should return 20");
});

/** 3. q = 0.5 matches median on odd length */
test("3. q = 0.5 matches median on odd length", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40, 50] });
    const res = df.select([
        $df.col("val").quantile(0.5).alias("q"),
        $df.col("val").median().alias("m")
    ]).toDicts() as any[];
    assertEqual(res[0].q, 30, "q=0.5 should return 30");
    assertEqual(res[0].q, res[0].m, "q=0.5 should match median");
});

/** 4. q = 0.5 matches median on even length (linear interpolation) */
test("4. q = 0.5 matches median on even length (linear interpolation)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.select([
        $df.col("val").quantile(0.5).alias("q"),
        $df.col("val").median().alias("m")
    ]).toDicts() as any[];
    assertEqual(res[0].q, 25, "q=0.5 on even length should return 25");
    assertEqual(res[0].q, res[0].m, "q=0.5 should match median on even length");
});

/** 5. q = 0.75 returns upper quartile */
test("5. q = 0.75 returns upper quartile", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40, 50] });
    const res = df.select([$df.col("val").quantile(0.75).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 40, "q=0.75 should return 40");
});

/** 6. q = 1 returns maximum */
test("6. q = 1 returns maximum", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40, 50] });
    const res = df.select([$df.col("val").quantile(1).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 50, "q=1 should return maximum");
});

/** 7. Fractional q linear interpolation */
test("7. Fractional q linear interpolation", () => {
    const df = $df.dataFrame({ val: [0, 10, 20, 30] });
    const res = df.select([$df.col("val").quantile(0.1).alias("q")]).toDicts() as any[];
    assertApproxEqual(res[0].q, 3, 1e-12, "q=0.1 linear interpolation");
});

/** 8. q < 0 throws ComputeError */
test("8. q < 0 throws ComputeError", () => {
    let threw = false;
    try {
        $df.col("val").quantile(-0.01);
    } catch {
        threw = true;
    }
    assert(threw, "q < 0 should throw");
});

/** 9. q > 1 throws ComputeError */
test("9. q > 1 throws ComputeError", () => {
    let threw = false;
    try {
        $df.col("val").quantile(1.01);
    } catch {
        threw = true;
    }
    assert(threw, "q > 1 should throw");
});

/** 10. q = -Infinity throws */
test("10. q = -Infinity throws", () => {
    let threw = false;
    try {
        $df.col("val").quantile(-Infinity);
    } catch {
        threw = true;
    }
    assert(threw, "q = -Infinity should throw");
});

/** 11. q = +Infinity throws */
test("11. q = +Infinity throws", () => {
    let threw = false;
    try {
        $df.col("val").quantile(Infinity);
    } catch {
        threw = true;
    }
    assert(threw, "q = Infinity should throw");
});

/** 12. q = NaN behavior */
test("12. q = NaN behavior", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").quantile(NaN).alias("q")]).toDicts() as any[];
    assert(Number.isNaN(res[0].q), "q = NaN should produce NaN");
});

/** 13. Empty DataFrame returns null */
test("13. Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, null, "empty df should return null");
});

/** 14. Single-row DataFrame returns that value for any valid q */
test("14. Single-row DataFrame returns that value for any valid q", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(1).alias("q100")
    ]).toDicts() as any[];
    assertEqual(res[0].q0, 42, "single row q=0");
    assertEqual(res[0].q50, 42, "single row q=0.5");
    assertEqual(res[0].q100, 42, "single row q=1");
});

/** 15. Unsorted input is computed accurately without mutating source DataFrame */
test("15. Unsorted input is computed accurately without mutating source DataFrame", () => {
    const df = $df.dataFrame({ val: [50, 10, 40, 20, 30] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 30, "unsorted input median");
    assertDeepEqual(
        df.toDicts().map((r: any) => r.val),
        [50, 10, 40, 20, 30],
        "source DataFrame must not be mutated"
    );
});

/** 16. All-null column returns null */
test("16. All-null column returns null", () => {
    const df = $df.dataFrame({ val: [null, null, null] as (number | null)[] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, null, "all-null should return null");
});

/** 17. All-undefined column returns null */
test("17. All-undefined column returns null", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] as (number | undefined)[] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, null, "all-undefined should return null");
});

/** 18. All-NaN column returns null */
test("18. All-NaN column returns null", () => {
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, null, "all-NaN should return null");
});

/** 19. Mixed nulls, undefined, and NaN are ignored */
test("19. Mixed nulls, undefined, and NaN are ignored", () => {
    const df = $df.dataFrame({ val: [null, 30, undefined, 10, NaN, 20] as (number | null | undefined)[] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 20, "mixed nulls/undefined/NaN ignored");
});

/** 20. Constant/duplicate values */
test("20. Constant/duplicate values", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7] });
    const res = df.select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(1).alias("q100")
    ]).toDicts() as any[];
    assertEqual(res[0].q0, 7, "constants q=0");
    assertEqual(res[0].q50, 7, "constants q=0.5");
    assertEqual(res[0].q100, 7, "constants q=1");
});

/** 21. +Infinity and -Infinity values */
test("21. +Infinity and -Infinity values", () => {
    const df = $df.dataFrame({ val: [-Infinity, 0, Infinity] });
    const res = df.select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(1).alias("q100")
    ]).toDicts() as any[];
    assertEqual(res[0].q0, -Infinity, "q=0 with -Infinity");
    assertEqual(res[0].q50, 0, "q=0.5 with infinities");
    assertEqual(res[0].q100, Infinity, "q=1 with +Infinity");
});

/** 22. Negative zero and positive zero */
test("22. Negative zero and positive zero", () => {
    const df = $df.dataFrame({ val: [-0, 0, -0, 0] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q === 0, true, "quantile of zeros equals 0");
});

/** 23. Number.MIN_VALUE and Number.MAX_VALUE */
test("23. Number.MIN_VALUE and Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, Number.MAX_VALUE] });
    const res = df.select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(1).alias("q1")
    ]).toDicts() as any[];
    assertEqual(res[0].q0, Number.MIN_VALUE, "q=0 MIN_VALUE");
    assertEqual(res[0].q1, Number.MAX_VALUE, "q=1 MAX_VALUE");
});

/** 24. TypedArray input immutability */
test("24. TypedArray input immutability", () => {
    const arr = new Float64Array([30, 10, 20]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 20, "Float64Array quantile");
    assertDeepEqual(Array.from(arr), [30, 10, 20], "TypedArray must not be mutated");
});

/** 25. groupBy().agg() on normal groups */
test("25. groupBy().agg() on normal groups", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "a", "b", "b"],
        val: [30, 10, 20, 100, 200]
    });
    const res = df.groupBy("g").agg([$df.col("val").quantile(0.5).alias("q")]).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res, [
        { g: "a", q: 20 },
        { g: "b", q: 150 }
    ], "groupBy quantile");
});

/** 26. groupBy().agg() on empty DataFrame */
test("26. groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty groupBy should have 0 rows");
});

/** 27. groupBy().agg() with all-null group */
test("27. groupBy().agg() with all-null group", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [null, null, 10, 30] as (number | null)[]
    });
    const res = df.groupBy("g").agg([$df.col("val").quantile(0.5).alias("q")]).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res, [
        { g: "a", q: null },
        { g: "b", q: 20 }
    ], "all-null group returns null");
});

/** 28. groupBy().agg() with __proto__ group key */
test("28. groupBy().agg() with __proto__ group key", () => {
    const df = $df.dataFrame({
        g: ["__proto__", "__proto__", "ok"],
        val: [10, 30, 5]
    });
    const res = df.groupBy("g").agg([$df.col("val").quantile(0.5).alias("q")]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "__proto__ group should not be dropped or merged");
});

/** 29. .over() window function with interleaved keys */
test("29. .over() window function with interleaved keys", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b", "a"],
        val: [30, 100, 10, 200, 20]
    });
    const res = df.withColumns([$df.col("val").quantile(0.5).over("g").alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [20, 150, 20, 150, 20], ".over() interleaved");
});

/** 30. .over() window function with null group key */
test("30. .over() window function with null group key", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, "a"] as (string | null)[],
        val: [10, 5, 30, 15]
    });
    const res = df.withColumns([$df.col("val").quantile(0.5).over("g").alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [20, 10, 20, 10], ".over() null key");
});

/** 31. .over() window function with multi-column partition */
test("31. .over() window function with multi-column partition", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [10, 30, 99, 50]
    });
    const res = df.withColumns([$df.col("val").quantile(0.5).over(["g1", "g2"]).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [20, 20, 99, 50], ".over() multi-col");
});

/** 32. Predicate pushdown / filter before quantile */
test("32. Predicate pushdown / filter before quantile", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 10, 20, 30] });
    const res = df
        .filter($df.col("val").gt(5))
        .select([$df.col("val").quantile(0.5).alias("q")])
        .toDicts() as any[];
    assertEqual(res[0].q, 20, "filter then quantile");
});

/** 33. Expr reuse across DataFrames of different sizes */
test("33. Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").quantile(0.5).alias("q");
    const df1 = $df.dataFrame({ val: [1, 2, 3] });
    const df2 = $df.dataFrame({ val: [10, 20, 30, 40, 50, 60] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].q, 2, "reused expr df1");
    assertEqual(r2[0].q, 35, "reused expr df2");
});

/** 34. Idempotency across repeated evaluations */
test("34. Idempotency across repeated evaluations", () => {
    const df = $df.dataFrame({ val: [5, 1, 9, 3, 7] });
    const r1 = df.select([$df.col("val").quantile(0.25).alias("q")]).toDicts() as any[];
    const r2 = df.select([$df.col("val").quantile(0.25).alias("q")]).toDicts() as any[];
    assertEqual(r1[0].q, r2[0].q, "repeated evaluations must match");
});

/** 35. Unaliased expression preserves column name */
test("35. Unaliased expression preserves column name", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").quantile(0.5)]).toDicts() as any[];
    assertEqual(res[0].val, 20, "unaliased quantile keeps source column name");
});

/** 36. Computed input expression */
test("36. Computed input expression", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const res = df.select([$df.col("val").mul(10).quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 30, "computed input quantile");
});

/** 37. Special column names */
test("37. Special column names", () => {
    const df = $df.dataFrame({ "my col (v1).x": [10, 20, 30] });
    const res = df.select([$df.col("my col (v1).x").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 20, "special column name");
});

/** 38. Missing column throws */
test("38. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("missing").quantile(0.5).alias("q")]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 39. 10k-row dataset performance & accuracy */
test("39. 10k-row dataset performance & accuracy", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(1).alias("q100")
    ]).toDicts() as any[];
    assertEqual(res[0].q0, 0, "10k q=0");
    assertEqual(res[0].q50, 4999.5, "10k q=0.5");
    assertEqual(res[0].q100, 9999, "10k q=1");
});

/** 40. Near-boundary interpolation q = 1e-10 and q = 1 - 1e-10 */
test("40. Near-boundary interpolation q = 1e-10 and q = 1 - 1e-10", () => {
    const df = $df.dataFrame({ val: [0, 100] });
    const res = df.select([
        $df.col("val").quantile(1e-10).alias("qLow"),
        $df.col("val").quantile(1 - 1e-10).alias("qHigh")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].qLow, 1e-8, 1e-12, "q=1e-10 near lower bound");
    assertApproxEqual(res[0].qHigh, 100 - 1e-8, 1e-12, "q=1-1e-10 near upper bound");
});

/** 41. Deciles q = 0.1 and q = 0.9 */
test("41. Deciles q = 0.1 and q = 0.9", () => {
    const df = $df.dataFrame({ val: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] });
    const res = df.select([
        $df.col("val").quantile(0.1).alias("d1"),
        $df.col("val").quantile(0.9).alias("d9")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].d1, 10, 1e-12, "q=0.1 decile");
    assertApproxEqual(res[0].d9, 90, 1e-12, "q=0.9 decile");
});

/** 42. Two-element array linear interpolation */
test("42. Two-element array linear interpolation", () => {
    const df = $df.dataFrame({ val: [10, 20] });
    const res = df.select([
        $df.col("val").quantile(0.25).alias("q25"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(0.75).alias("q75")
    ]).toDicts() as any[];
    assertEqual(res[0].q25, 12.5, "2-element q=0.25");
    assertEqual(res[0].q50, 15, "2-element q=0.5");
    assertEqual(res[0].q75, 17.5, "2-element q=0.75");
});

/** 43. Even-length MAX_SAFE_INTEGER midpoint precision */
test("43. Even-length MAX_SAFE_INTEGER midpoint precision", () => {
    const df = $df.dataFrame({ val: [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, Number.MAX_SAFE_INTEGER, "MAX_SAFE_INTEGER even-length midpoint must not overflow");
});

/** 44. Extreme outlier robustness at q = 0.5 vs q = 0.99 */
test("44. Extreme outlier robustness at q = 0.5 vs q = 0.99", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5, 6, 7, 8, 9, 1e12] });
    const res = df.select([
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(0.99).alias("q99")
    ]).toDicts() as any[];
    assertEqual(res[0].q50, 5.5, "q=0.5 is robust to extreme outlier");
    assert(res[0].q99 > 1e11, "q=0.99 reflects extreme outlier");
});

/** 45. quantile(0) matches min() and quantile(1) matches max() */
test("45. quantile(0) matches min() and quantile(1) matches max()", () => {
    const df = $df.dataFrame({ val: [-15.5, 42, 0, 7.25, -100, 99.9] });
    const res = df.select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").min().alias("mn"),
        $df.col("val").quantile(1).alias("q1"),
        $df.col("val").max().alias("mx")
    ]).toDicts() as any[];
    assertEqual(res[0].q0, res[0].mn, "quantile(0) should match min()");
    assertEqual(res[0].q1, res[0].mx, "quantile(1) should match max()");
});

/** 46. groupBy().agg() with null key */
test("46. groupBy().agg() with null key", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, "a"] as (string | null)[],
        val: [10, 5, 30, 15]
    });
    const res = df.groupBy("g").agg([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy with null key should produce 2 groups");
    const nullGroup = res.find(r => r.g === null);
    const aGroup = res.find(r => r.g === "a");
    assertEqual(nullGroup?.q, 20, "null group quantile");
    assertEqual(aGroup?.q, 10, "'a' group quantile");
});

/** 47. groupBy().agg() with multi-column keys */
test("47. groupBy().agg() with multi-column keys", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [10, 30, 99, 50]
    });
    const res = df.groupBy(["g1", "g2"]).agg([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res.length, 3, "multi-col groupBy should produce 3 groups");
    const a1 = res.find(r => r.g1 === "a" && r.g2 === 1);
    const a2 = res.find(r => r.g1 === "a" && r.g2 === 2);
    const b1 = res.find(r => r.g1 === "b" && r.g2 === 1);
    assertEqual(a1?.q, 20, "group (a, 1) quantile");
    assertEqual(a2?.q, 99, "group (a, 2) quantile");
    assertEqual(b1?.q, 50, "group (b, 1) quantile");
});

/** 48. withColumns() scalar broadcast without .over() */
test("48. withColumns() scalar broadcast without .over()", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.withColumns([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.q), [20, 20, 20], "withColumns scalar broadcast");
});

/** 49. Chaining quantile(0.5).add(1) */
test("49. Chaining quantile(0.5).add(1)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").quantile(0.5).add(1).alias("qPlus1")]).toDicts() as any[];
    assertEqual(res[0].qPlus1, 21, "quantile(0.5).add(1)");
});

/** 50. Output dtype check */
test("50. Output dtype check", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4] });
    const out = df.select([$df.col("val").quantile(0.5).alias("q")]);
    const val = (out.toDicts() as any[])[0].q;
    assertEqual(typeof val, "number", "quantile output value should be a number");
});

/** 51. Missing column error message check */
test("51. Missing column error message check", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let errMsg = "";
    try {
        df.select([$df.col("nonexistent").quantile(0.5).alias("q")]);
    } catch (e: any) {
        errMsg = e?.message ?? String(e);
    }
    assert(errMsg.length > 0, "missing column should throw with non-empty message");
    assert(errMsg.includes("nonexistent"), `error message should mention missing column, got: ${errMsg}`);
});

/** 52. Leading and trailing nulls ignored accurately */
test("52. Leading and trailing nulls ignored accurately", () => {
    const df = $df.dataFrame({ val: [null, null, 10, 20, 30, null, null] as (number | null)[] });
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(res[0].q, 20, "leading and trailing nulls should be ignored");
});

/** 53. Negative & mixed-magnitude plain array interpolation (numeric vs lexicographic sort) */
test("53. Negative & mixed-magnitude plain array interpolation (numeric vs lexicographic sort)", () => {
    const src = [-100, 10, -20, 2, 100, -3];
    const df = $df.dataFrame({ val: src });
    const res = df.select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(0.25).alias("q25"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(0.75).alias("q75"),
        $df.col("val").quantile(1).alias("q100")
    ]).toDicts() as any[];
    assertEqual(res[0].q0, -100, "mixed negative q=0");
    assertApproxEqual(res[0].q25, -15.75, 1e-12, "mixed negative q=0.25");
    assertEqual(res[0].q50, -0.5, "mixed negative q=0.5");
    assertEqual(res[0].q75, 8, "mixed negative q=0.75");
    assertEqual(res[0].q100, 100, "mixed negative q=1");
    assertDeepEqual(src, [-100, 10, -20, 2, 100, -3], "plain source array not mutated");
});

/** 54. Fractional q on even valid count with interleaved nulls/undefined/NaN */
test("54. Fractional q on even valid count with interleaved nulls/undefined/NaN", () => {
    const df = $df.dataFrame({
        val: [null, 40, undefined, 10, NaN, 30, null, 20, undefined] as (number | null | undefined)[]
    });
    const res = df.select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(0.25).alias("q25"),
        $df.col("val").quantile(0.75).alias("q75"),
        $df.col("val").quantile(1).alias("q100")
    ]).toDicts() as any[];
    assertEqual(res[0].q0, 10, "mixed null q=0");
    assertEqual(res[0].q25, 17.5, "mixed null q=0.25 (uses valid.length - 1, not df.height - 1)");
    assertEqual(res[0].q75, 32.5, "mixed null q=0.75");
    assertEqual(res[0].q100, 40, "mixed null q=1");
});

/** 55. q = -0, MAX_VALUE / symmetric overflow, subnormal interpolation, and identical Infinity pairs */
test("55. q = -0, MAX_VALUE / symmetric overflow, subnormal interpolation, and identical Infinity pairs", () => {
    const qNegZero = ($df.dataFrame({ val: [10, 20, 30] }).select([$df.col("val").quantile(-0).alias("q")]).toDicts() as any[])[0].q;
    assertEqual(qNegZero, 10, "q = -0 behaves as q = 0");

    const maxPair = ($df.dataFrame({ val: [Number.MAX_VALUE, Number.MAX_VALUE] }).select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[])[0].q;
    assertEqual(maxPair, Number.MAX_VALUE, "MAX_VALUE pair midpoint must not overflow");

    const symMax = ($df.dataFrame({ val: [-Number.MAX_VALUE, Number.MAX_VALUE] }).select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[])[0].q;
    assertEqual(symMax, 0, "symmetric -MAX_VALUE / +MAX_VALUE midpoint");

    const sub = ($df.dataFrame({ val: [0, Number.MIN_VALUE * 4] }).select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[])[0].q;
    assertEqual(sub, Number.MIN_VALUE * 2, "subnormal interpolation");

    const posInf = ($df.dataFrame({ val: [Infinity, Infinity] }).select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[])[0].q;
    const negInf = ($df.dataFrame({ val: [-Infinity, -Infinity] }).select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[])[0].q;
    assertEqual(posInf, Infinity, "[Infinity, Infinity] q=0.5 should be Infinity");
    assertEqual(negInf, -Infinity, "[-Infinity, -Infinity] q=0.5 should be -Infinity");
});

/** 56. Sparse array holes and all-hole column */
test("56. Sparse array holes and all-hole column", () => {
    const sparse: (number | null)[] = new Array(5);
    sparse[0] = 30;
    sparse[2] = 10;
    sparse[4] = 20;
    const res = $df.dataFrame({ val: sparse }).select([
        $df.col("val").quantile(0.25).alias("q25"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(0.75).alias("q75")
    ]).toDicts() as any[];
    assertEqual(res[0].q25, 15, "sparse q=0.25");
    assertEqual(res[0].q50, 20, "sparse q=0.5");
    assertEqual(res[0].q75, 25, "sparse q=0.75");

    const allHoles: (number | null)[] = new Array(4);
    const holeRes = ($df.dataFrame({ val: allHoles }).select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[])[0].q;
    assert(Object.is(holeRes, null), "all-hole sparse array returns strictly null");
});

/** 57. Int32Array extremes, Float32Array, and non-zero-offset subarray */
test("57. Int32Array extremes, Float32Array, and non-zero-offset subarray", () => {
    const i32Ext = $df.dataFrame({ val: new Int32Array([-2147483648, 2147483647]) })
        .select([$df.col("val").quantile(0.5).alias("q")]);
    assertEqual((i32Ext.toDicts() as any[])[0].q, -0.5, "Int32Array min/max midpoint");
    assertEqual(i32Ext.schema.q, DataTypeRegistry.Float64, "Int32Array fractional quantile schema is Float64");

    const backing = new Float64Array([1e9, 30, 10, 20, -1e9]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const subRes = ($df.dataFrame({ val: sub }).select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(1).alias("q100")
    ]).toDicts() as any[])[0];
    assertEqual(subRes.q0, 10, "subarray q=0 excludes out-of-range -1e9");
    assertEqual(subRes.q50, 20, "subarray q=0.5");
    assertEqual(subRes.q100, 30, "subarray q=1 excludes out-of-range 1e9");
    assertDeepEqual(Array.from(backing), [1e9, 30, 10, 20, -1e9], "backing buffer untouched");
});

/** 58. slice() (non-empty and empty), empty filter(), and sort() before quantile() */
test("58. slice() (non-empty and empty), empty filter(), and sort() before quantile()", () => {
    const df = $df.dataFrame({ val: [1000, 30, 10, 20, -1000] });
    const sliced = (df.slice(1, 4).select([
        $df.col("val").quantile(0).alias("q0"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(1).alias("q100")
    ]).toDicts() as any[])[0];
    assertEqual(sliced.q0, 10, "slice excludes -1000");
    assertEqual(sliced.q50, 20, "slice q=0.5");
    assertEqual(sliced.q100, 30, "slice excludes 1000");

    const emptySlice = df.slice(2, 2).select([$df.col("val").quantile(0.5).alias("q")]);
    assert(Object.is((emptySlice.toDicts() as any[])[0].q, null), "empty slice yields null");
    assertEqual(emptySlice.schema.q, DataTypeRegistry.Float64, "empty slice schema is Float64");

    const sortedQ = ($df.dataFrame({ val: [40, 10, 30, 20] })
        .sort({ by: "val" })
        .select([$df.col("val").quantile(0.25).alias("q")])
        .toDicts() as any[])[0].q;
    assertEqual(sortedQ, 17.5, "sort then quantile(0.25)");
});

/** 59. groupBy().agg() hardened: prototype keys, null vs "null", and composite delimiter collision */
test("59. groupBy().agg() hardened: prototype keys, null vs \"null\", and composite delimiter collision", () => {
    const protoDf = $df.dataFrame({
        g: ["__proto__", "constructor", "toString", "hasOwnProperty", "__proto__", "constructor", "", ""],
        val: [10, 100, 5, 42, 30, 200, 1, 3]
    });
    const protoRes = protoDf.groupBy("g").agg([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    const pMap = new Map(protoRes.map(r => [r.g, r.q]));
    assertEqual(pMap.get("__proto__"), 20, "__proto__ quantile value");
    assertEqual(pMap.get("constructor"), 150, "constructor quantile value");
    assertEqual(pMap.get("toString"), 5, "toString quantile value");
    assertEqual(pMap.get("hasOwnProperty"), 42, "hasOwnProperty quantile value");
    assertEqual(pMap.get(""), 2, "empty string key quantile value");

    const nullVsStr = $df.dataFrame({
        g: [null, "null", null, "null"] as (string | null)[],
        val: [10, 100, 30, 200]
    }).groupBy("g").agg([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    const nsMap = new Map(nullVsStr.map(r => [r.g, r.q]));
    assertEqual(nsMap.get(null), 20, "null key distinct from 'null'");
    assertEqual(nsMap.get("null"), 150, "'null' string key distinct from null");

    const delimRes = $df.dataFrame({
        g1: ["a|b", "a", "a|b"],
        g2: ["c", "b|c", "c"],
        val: [10, 100, 30]
    }).groupBy(["g1", "g2"]).agg([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    assertEqual(delimRes.length, 2, "composite delimiter collision produces 2 groups");
    assertEqual(delimRes.find(r => r.g1 === "a|b")?.q, 20, "group ('a|b', 'c')");
    assertEqual(delimRes.find(r => r.g1 === "a")?.q, 100, "group ('a', 'b|c')");
});

/** 60. 10,000-row deterministic scrambled nullable column with fractional quantiles */
test("60. 10,000-row deterministic scrambled nullable column with fractional quantiles", () => {
    const N = 10000;
    const mixed: (number | null | undefined)[] = [];
    let validIdx = 0;
    for (let i = 0; validIdx < N; i++) {
        if (i % 50 === 0) mixed.push(null);
        else if (i % 50 === 17) mixed.push(undefined);
        else if (i % 50 === 33) mixed.push(NaN);
        else {
            mixed.push((validIdx * 7919) % N);
            validIdx++;
        }
    }
    const res = ($df.dataFrame({ val: mixed }).select([
        $df.col("val").quantile(0.25).alias("q25"),
        $df.col("val").quantile(0.5).alias("q50"),
        $df.col("val").quantile(0.75).alias("q75"),
        $df.col("val").quantile(0.99).alias("q99")
    ]).toDicts() as any[])[0];
    assertApproxEqual(res.q25, 2499.75, 1e-10, "10k scrambled nullable q=0.25");
    assertApproxEqual(res.q50, 4999.5, 1e-10, "10k scrambled nullable q=0.5");
    assertApproxEqual(res.q75, 7499.25, 1e-10, "10k scrambled nullable q=0.75");
    assertApproxEqual(res.q99, 9899.01, 1e-10, "10k scrambled nullable q=0.99");
});

console.log("columnExpressions/mixins/standardExpr/quantile.test.ts passed!");
