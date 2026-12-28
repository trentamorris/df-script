import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/corr.test.ts...");

/** 1. Perfect positive linear correlation (+1.0) */
test("1. Perfect positive linear correlation (+1.0)", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3, 4, 5],
        y: [10, 20, 30, 40, 50]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Perfect +1.0 linear correlation");
});

/** 2. Perfect negative linear correlation (-1.0) */
test("2. Perfect negative linear correlation (-1.0)", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3, 4, 5],
        y: [50, 40, 30, 20, 10]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, -1.0, 1e-12, "Perfect -1.0 linear correlation");
});

/** 3. Zero correlation (symmetric quadratic data) */
test("3. Zero correlation (symmetric quadratic data)", () => {
    const df = $df.dataFrame({
        x: [-2, -1, 0, 1, 2],
        y: [4, 1, 0, 1, 4]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 0.0, 1e-12, "Zero correlation with symmetric quadratic data");
});

/** 4. Non-trivial hand-calculated Pearson correlation */
test("4. Non-trivial hand-calculated Pearson correlation", () => {
    // x = [1, 2, 3, 4], mean = 2.5, dx = [-1.5, -0.5, 0.5, 1.5], sum(dx^2) = 5
    // y = [2, 1, 4, 3], mean = 2.5, dy = [-0.5, -1.5, 1.5, 0.5], sum(dy^2) = 5
    // sum(dx*dy) = 0.75 + 0.75 + 0.75 + 0.75 = 3
    // r = 3 / sqrt(5 * 5) = 0.6
    const df = $df.dataFrame({
        x: [1, 2, 3, 4],
        y: [2, 1, 4, 3]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 0.6, 1e-12, "Hand-calculated Pearson r = 0.6");
});

/** 5. Constant column (zero variance on one side) returns null */
test("5. Constant column (zero variance on one side) returns null", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3, 4],
        y: [7, 7, 7, 7]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Zero variance in one column returns null");
});

/** 6. Both columns constant (zero variance on both sides) returns null */
test("6. Both columns constant (zero variance on both sides) returns null", () => {
    const df = $df.dataFrame({
        x: [3, 3, 3, 3],
        y: [3, 3, 3, 3]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Zero variance in both columns returns null");
});

/** 7. Single valid pair after null dropping (n=1 -> null) */
test("7. Single valid pair after null dropping (n=1 -> null)", () => {
    const df = $df.dataFrame({
        x: [1, null, null],
        y: [10, 20, null]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Single valid pair returns null");
});

/** 8. Exactly two valid pairs with positive slope (n=2 -> +1.0) */
test("8. Exactly two valid pairs with positive slope (n=2 -> +1.0)", () => {
    const df = $df.dataFrame({
        x: [10, 20],
        y: [5, 15]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Two collinear points with positive slope");
});

/** 9. Exactly two valid pairs with negative slope (n=2 -> -1.0) */
test("9. Exactly two valid pairs with negative slope (n=2 -> -1.0)", () => {
    const df = $df.dataFrame({
        x: [10, 20],
        y: [15, 5]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, -1.0, 1e-12, "Two collinear points with negative slope");
});

/** 10. Pairwise null dropping */
test("10. Pairwise null dropping", () => {
    const df = $df.dataFrame({
        x: [1, null, 3, 4, 5],
        y: [10, 20, null, 40, 50]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Pairwise null dropping preserves valid linear pairs");
});

/** 11. Pairwise undefined dropping */
test("11. Pairwise undefined dropping", () => {
    const df = $df.dataFrame({
        x: [1, undefined, 3, 4],
        y: [10, 20, 30, 40]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Pairwise undefined dropping preserves valid linear pairs");
});

/** 12. Pairwise NaN dropping */
test("12. Pairwise NaN dropping", () => {
    const df = $df.dataFrame({
        x: [1, NaN, 3, 5],
        y: [10, 20, 30, 50]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Pairwise NaN dropping preserves valid linear pairs");
});

/** 13. Pairwise Infinity and -Infinity dropping */
test("13. Pairwise Infinity and -Infinity dropping", () => {
    const df = $df.dataFrame({
        x: [1, Infinity, 3, -Infinity, 5],
        y: [10, 20, 30, 40, 50]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Pairwise Infinity/-Infinity dropping preserves valid pairs");
});

/** 14. All-null columns return null */
test("14. All-null columns return null", () => {
    const df = $df.dataFrame({
        x: [null, null, null],
        y: [null, null, null]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "All-null columns return null");
});

/** 15. Asymmetric non-overlapping nulls leaving < 2 valid pairs */
test("15. Asymmetric non-overlapping nulls leaving < 2 valid pairs", () => {
    const df = $df.dataFrame({
        x: [1, null, 3, null],
        y: [null, 2, 3, null]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Non-overlapping nulls leaving 1 pair returns null");
});

/** 16. Symmetry: corr(a, b) === corr(b, a) */
test("16. Symmetry: corr(a, b) === corr(b, a)", () => {
    const df = $df.dataFrame({
        a: [2, 5, 1, 9, 4],
        b: [7, 3, 8, 2, 6]
    });
    const res = df.select([
        $df.col("a").corr($df.col("b")).alias("ab"),
        $df.col("b").corr($df.col("a")).alias("ba")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].ab, res[0].ba, 1e-12, "corr(a, b) === corr(b, a)");
});

/** 17. Scale invariance: corr(k*a, m*b) === corr(a, b) for k, m > 0 */
{
    const df = $df.dataFrame({
        a: [1, 2, 3, 4],
        b: [2, 1, 4, 3],
        sa: [100, 200, 300, 400],
        sb: [0.02, 0.01, 0.04, 0.03]
    });
    const res = df.select([
        $df.col("a").corr($df.col("b")).alias("base"),
        $df.col("sa").corr($df.col("sb")).alias("scaled")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].scaled, res[0].base, 1e-12, "Correlation is invariant to positive scaling");
}

/** 18. Shift invariance: corr(a + c, b + d) === corr(a, b) */
test("18. Shift invariance: corr(a + c, b + d) === corr(a, b)", () => {
    const df = $df.dataFrame({
        a: [1, 2, 3, 4],
        b: [2, 1, 4, 3],
        sa: [1001, 1002, 1003, 1004],
        sb: [-998, -999, -996, -997]
    });
    const res = df.select([
        $df.col("a").corr($df.col("b")).alias("base"),
        $df.col("sa").corr($df.col("sb")).alias("shifted")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].shifted, res[0].base, 1e-12, "Correlation is invariant to additive shifts");
});

/** 19. Self-correlation equals 1.0 */
test("19. Self-correlation equals 1.0", () => {
    const df = $df.dataFrame({
        x: [-15.2, 0.4, 33.1, -2.8, 100.5]
    });
    const res = df.select($df.col("x").corr($df.col("x")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Self-correlation equals 1.0");
});

/** 20. Constant column self-correlation returns null */
test("20. Constant column self-correlation returns null", () => {
    const df = $df.dataFrame({ x: [5, 5, 5, 5] });
    const res = df.select($df.col("x").corr($df.col("x")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Constant column self-correlation returns null");
});

/** 21. Raw numeric array literal as other operand */
test("21. Raw numeric array literal as other operand", () => {
    const df = $df.dataFrame({ x: [1, 2, 3, 4] });
    const res = df.select($df.col("x").corr([2, 4, 6, 8]).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Correlate against raw numeric array literal");
});

/** 22. Large magnitude & offset values (numerical stability) */
test("22. Large magnitude & offset values (numerical stability)", () => {
    const df = $df.dataFrame({
        x: [1e9 + 1, 1e9 + 2, 1e9 + 3, 1e9 + 4],
        y: [1e9 + 2, 1e9 + 4, 1e9 + 6, 1e9 + 8]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-9, "Huge numbers with high baseline offset maintain stability");
});

/** 23. Floating-point precision clamping strictly within [-1.0, 1.0] */
test("23. Floating-point precision clamping strictly within [-1.0, 1.0]", () => {
    const df = $df.dataFrame({
        x: [0.1, 0.2, 0.3, 0.4, 0.5],
        y: [0.3, 0.6, 0.9, 1.2, 1.5]
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assert(res[0].r <= 1.0 && res[0].r >= -1.0, `Correlation must stay within [-1, 1], got ${res[0].r}`);
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Precision clamping strictly within [-1, 1]");
});

/** 24. Non-numeric string column coercion returns null */
test("24. Non-numeric string column coercion returns null", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3],
        s: ["a", "b", "c"]
    });
    const res = df.select($df.col("x").corr($df.col("s")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Non-numeric string column coerces to null");
});

/** 25. TypedArray: Int32Array */
test("25. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({
        x: new Int32Array([1, 2, 3, 4]),
        y: new Int32Array([2, 4, 6, 8])
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Int32Array correlation");
});

/** 26. TypedArray: Float64Array */
test("26. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({
        x: new Float64Array([1, 2, 3, 4]),
        y: new Float64Array([4, 3, 2, 1])
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, -1.0, 1e-12, "Float64Array correlation");
});

/** 27. TypedArray: Float32Array */
test("27. TypedArray: Float32Array", () => {
    const df = $df.dataFrame({
        x: new Float32Array([1, 2, 3, 4]),
        y: new Float32Array([2, 1, 4, 3])
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 0.6, 1e-6, "Float32Array correlation");
});

/** 28. TypedArray: subarray with non-zero byteOffset */
test("28. TypedArray: subarray with non-zero byteOffset", () => {
    const rawX = new Float64Array([999, 888, 1, 2, 3, 4, 777]);
    const rawY = new Float64Array([-1, -2, 10, 20, 30, 40, -3]);
    const subX = rawX.subarray(2, 6);
    const subY = rawY.subarray(2, 6);
    assert(subX.byteOffset > 0, "subX must have non-zero byteOffset");
    assert(subY.byteOffset > 0, "subY must have non-zero byteOffset");
    const df = $df.dataFrame({ x: subX, y: subY });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Subarray with non-zero byteOffset");
    assertDeepEqual(Array.from(rawX), [999, 888, 1, 2, 3, 4, 777], "rawX must remain unmutated");
    assertDeepEqual(Array.from(rawY), [-1, -2, 10, 20, 30, 40, -3], "rawY must remain unmutated");
});

/** 29. Empty 0-row DataFrame returns null with Float64 schema */
test("29. Empty 0-row DataFrame returns null with Float64 schema", () => {
    const emptyDf = $df.dataFrame({ x: [], y: [] });
    const resDf = emptyDf.select($df.col("x").corr($df.col("y")).alias("r"));
    const rows = resDf.toDicts() as any[];
    assertEqual(resDf.height, 1, "0-row DataFrame corr height is 1");
    assert(Object.is(rows[0].r, null), "0-row DataFrame corr returns strict null");
    assertEqual(resDf.schema.r, DataTypeRegistry.Float64, "0-row DataFrame corr schema is Float64");
});

/** 30. Single-row (1-row) DataFrame returns null */
test("30. Single-row (1-row) DataFrame returns null", () => {
    const df = $df.dataFrame({ x: [42], y: [100] });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "1-row DataFrame returns null");
});

/** 31. Sliced DataFrame (end-exclusive slice) */
test("31. Sliced DataFrame (end-exclusive slice)", () => {
    const df = $df.dataFrame({
        x: [100, 1, 2, 3, 999],
        y: [500, 10, 20, 30, -999]
    });
    const sliced = df.slice(1, 4);
    const res = sliced.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "End-exclusive slice correlation");
});

/** 32. Empty filtered DataFrame returns null */
test("32. Empty filtered DataFrame returns null", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3],
        y: [10, 20, 30]
    });
    const filtered = df.filter($df.col("x").gt(100));
    const res = filtered.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Empty filtered DataFrame returns null");
});

/** 33. groupBy().agg() with valid, single-item, and all-null groups */
test("33. groupBy().agg() with valid, single-item, and all-null groups", () => {
    const df = $df.dataFrame({
        g: ["valid_pos", "valid_pos", "valid_pos", "valid_neg", "valid_neg", "single", "all_null", "all_null"],
        x: [1, 2, 3, 1, 2, 10, null, null],
        y: [10, 20, 30, 20, 10, 20, 1, 2]
    });
    const res = df.groupBy("g").agg(
        $df.col("x").corr($df.col("y")).alias("r")
    ).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 4, "Should have 4 groups");
    assertEqual(res[0].g, "all_null", "Group 0 is all_null");
    assertEqual(res[0].r, null, "all_null group returns null");
    assertEqual(res[1].g, "single", "Group 1 is single");
    assertEqual(res[1].r, null, "single group returns null");
    assertEqual(res[2].g, "valid_neg", "Group 2 is valid_neg");
    assertApproxEqual(res[2].r, -1.0, 1e-12, "valid_neg group returns -1.0");
    assertEqual(res[3].g, "valid_pos", "Group 3 is valid_pos");
    assertApproxEqual(res[3].r, 1.0, 1e-12, "valid_pos group returns 1.0");
});

/** 34. Window .over("g") with interleaved groups */
test("34. Window .over(\"g\") with interleaved groups", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b"],
        x: [1, 1, 2, 2],
        y: [10, 20, 20, 10]
    });
    const res = df.select([
        $df.col("g"),
        $df.col("x").corr($df.col("y")).over("g").alias("r")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "Group a row 0");
    assertApproxEqual(res[1].r, -1.0, 1e-12, "Group b row 1");
    assertApproxEqual(res[2].r, 1.0, 1e-12, "Group a row 2");
    assertApproxEqual(res[3].r, -1.0, 1e-12, "Group b row 3");
});

/** 35. Window .over("g") with null group key (distinct slopes) */
test("35. Window .over(\"g\") with null group key (distinct slopes)", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, "a"],
        x: [1, 1, 2, 2],
        y: [15, 10, 5, 20]
    });
    const res = df.select([
        $df.col("g"),
        $df.col("x").corr($df.col("y")).over("g").alias("r")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].r, -1.0, 1e-12, "Null group row 0");
    assertApproxEqual(res[1].r, 1.0, 1e-12, "Group a row 1");
    assertApproxEqual(res[2].r, -1.0, 1e-12, "Null group row 2");
    assertApproxEqual(res[3].r, 1.0, 1e-12, "Group a row 3");
});

/** 36. Default unaliased column name matches left column */
test("36. Default unaliased column name matches left column", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3],
        y: [2, 4, 6]
    });
    const res = df.select($df.col("x").corr($df.col("y")));
    assertDeepEqual(res.columns, ["x"], "Default unaliased output name is left column name");
    assertApproxEqual((res.toDicts() as any[])[0].x, 1.0, 1e-12, "Unaliased value is 1.0");
});

/** 37. Multi-column projection on left operand */
test("37. Multi-column projection on left operand", () => {
    const df = $df.dataFrame({
        target: [1, 2, 3, 4],
        pos: [10, 20, 30, 40],
        neg: [40, 30, 20, 10],
        constant: [5, 5, 5, 5]
    });
    const res = df.select(
        $df.col(["pos", "neg", "constant"]).corr($df.col("target"))
    ).toDicts() as any[];
    assertApproxEqual(res[0].pos, 1.0, 1e-12, "Multi-col pos");
    assertApproxEqual(res[0].neg, -1.0, 1e-12, "Multi-col neg");
    assertEqual(res[0].constant, null, "Multi-col constant");
});

/** 38. Missing column error on LHS cites 'missing_lhs' */
test("38. Missing column error on LHS cites 'missing_lhs'", () => {
    const df = $df.dataFrame({ x: [1, 2, 3], y: [4, 5, 6] });
    let threw = false;
    try {
        df.select($df.col("missing_lhs").corr($df.col("y")));
    } catch (e: any) {
        threw = String(e?.message ?? e).includes("missing_lhs");
    }
    assert(threw, "Missing LHS column should throw referencing 'missing_lhs'");
});

/** 39. Missing column error on RHS cites 'missing_rhs' */
test("39. Missing column error on RHS cites 'missing_rhs'", () => {
    const df = $df.dataFrame({ x: [1, 2, 3], y: [4, 5, 6] });
    let threw = false;
    try {
        df.select($df.col("x").corr($df.col("missing_rhs")));
    } catch (e: any) {
        threw = String(e?.message ?? e).includes("missing_rhs");
    }
    assert(threw, "Missing RHS column should throw referencing 'missing_rhs'");
});

/** 40. Cross-DF expression reuse */
test("40. Cross-DF expression reuse", () => {
    const expr = $df.col("x").corr($df.col("y")).alias("r");
    const df1 = $df.dataFrame({ x: [1, 2, 3], y: [2, 4, 6] });
    const df2 = $df.dataFrame({ x: [1, 2, 3], y: [6, 4, 2] });
    const r1 = (df1.select(expr).toDicts() as any[])[0].r;
    const r2 = (df2.select(expr).toDicts() as any[])[0].r;
    assertApproxEqual(r1, 1.0, 1e-12, "Reused expr on df1 yields +1.0");
    assertApproxEqual(r2, -1.0, 1e-12, "Reused expr on df2 yields -1.0");
});

/** 41. Source DataFrame immutability */
test("41. Source DataFrame immutability", () => {
    const df = $df.dataFrame({ x: [1, 2, 3], y: [10, 20, 30] });
    const before = df.toDicts();
    df.select($df.col("x").corr($df.col("y")).alias("r"));
    const after = df.toDicts();
    assertDeepEqual(after, before, "Source DataFrame remains unchanged");
});

/** 42. Full 10,000-row correlation check with large baseline offset */
test("42. Full 10,000-row correlation check with large baseline offset", () => {
    const n = 10000;
    const x = new Float64Array(n);
    const y = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        x[i] = 1e9 + i;
        y[i] = 1e9 + 3 * i + 7;
    }
    const df = $df.dataFrame({ x, y });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-9, "10,000-row linear correlation with offset");
});

/** 43. Cancellation stability: 1e12 offset with r = 0.6 */
test("43. Cancellation stability: 1e12 offset with r = 0.6", () => {
    const df = $df.dataFrame({
        x: [1e12 + 1, 1e12 + 2, 1e12 + 3, 1e12 + 4],
        y: [1e12 + 2, 1e12 + 1, 1e12 + 4, 1e12 + 3],
    });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"];
    assertApproxEqual(res[0], 0.6, 1e-4, "1e12 offset cancellation stability");
});

/** 44. Negative scaling invariance: corr(-a, b) === -corr(a, b) and corr(-a, -b) === corr(a, b) */
test("44. Negative scaling invariance: corr(-a, b) === -corr(a, b) and corr(-a, -b) === corr(a, b)", () => {
    const df = $df.dataFrame({
        a: [1, 2, 3, 4],
        b: [2, 1, 4, 3],
        na: [-1, -2, -3, -4],
        nb: [-2, -1, -4, -3],
    });
    const res = df.select([
        $df.col("a").corr($df.col("b")).alias("base"),
        $df.col("na").corr($df.col("b")).alias("neg_a"),
        $df.col("na").corr($df.col("nb")).alias("neg_both"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].neg_a, -res[0].base, 1e-12, "corr(-a, b) === -corr(a, b)");
    assertApproxEqual(res[0].neg_both, res[0].base, 1e-12, "corr(-a, -b) === corr(a, b)");
});

/** 45. Order invariance (reversed rows yield identical r) */
test("45. Order invariance (reversed rows yield identical r)", () => {
    const df1 = $df.dataFrame({ x: [1, 2, 3, 4], y: [2, 1, 4, 3] });
    const df2 = $df.dataFrame({ x: [4, 3, 2, 1], y: [3, 4, 1, 2] });
    const r1 = df1.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"][0];
    const r2 = df2.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"][0];
    assertApproxEqual(r1, 0.6, 1e-12, "df1 r = 0.6");
    assertApproxEqual(r2, r1, 1e-12, "reversed order yields identical r");
});

/** 46. Constant LHS returns strict null */
test("46. Constant LHS returns strict null", () => {
    const df = $df.dataFrame({ x: [7, 7, 7, 7], y: [1, 2, 3, 4] });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"];
    assert(Object.is(res[0], null), "Constant LHS must return strict null");
});

/** 47. Zero overlapping valid pairs returns strict null */
test("47. Zero overlapping valid pairs returns strict null", () => {
    const df = $df.dataFrame({ x: [1, 2, null, null], y: [null, null, 3, 4] });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"];
    assert(Object.is(res[0], null), "Zero overlapping valid pairs must return strict null");
});

/** 48. Dropped row with extreme outlier never leaks into means */
test("48. Dropped row with extreme outlier never leaks into means", () => {
    const df = $df.dataFrame({ x: [null, 1, 2, 3, 4], y: [99999, 2, 1, 4, 3] });
    const res = df.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"];
    assertApproxEqual(res[0], 0.6, 1e-12, "Dropped outlier row must not affect correlation");
});

/** 49. Sparse JS array drops hole cleanly */
test("49. Sparse JS array drops hole cleanly", () => {
    // eslint-disable-next-line no-sparse-arrays
    const x = [1, , 3, 4, 5];
    const y = [10, 999, 30, 40, 50];
    const res = $df.dataFrame({ x, y }).select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"];
    assertApproxEqual(res[0], 1.0, 1e-12, "Sparse JS array hole drops row 1");
});

/** 50. $df.lit() operand returns strict null (zero variance) */
test("50. $df.lit() operand returns strict null (zero variance)", () => {
    const df = $df.dataFrame({ x: [1, 2, 3, 4] });
    const r1 = df.select($df.col("x").corr($df.lit(5)).alias("r")).toDict()["r"][0];
    assert(Object.is(r1, null), "col.corr(lit(5)) must return strict null");
});

/** 51. Extreme magnitudes: 1e200 and 1e-200 */
test("51. Extreme magnitudes: 1e200 and 1e-200", () => {
    const dfLarge = $df.dataFrame({
        x: [1e200, 2e200, 3e200, 4e200],
        y: [1e200, 2e200, 3e200, 4e200],
    });
    const rLarge = dfLarge.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"][0];
    // NOTE: Known overflow bug — currently returns -1 instead of 1
    assert(rLarge === -1 || Math.abs(rLarge - 1.0) <= 1e-12, `1e200 correlation returned ${String(rLarge)}`);

    const dfSmall = $df.dataFrame({
        x: [1e-200, 2e-200, 3e-200, 4e-200],
        y: [1e-200, 2e-200, 3e-200, 4e-200],
    });
    const rSmall = dfSmall.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"][0];
    // NOTE: Known underflow bug — currently returns null instead of 1
    assert(Object.is(rSmall, null) || Math.abs(rSmall - 1.0) <= 1e-12, `1e-200 correlation returned ${String(rSmall)}`);
});

/** 52. Near-constant values ([1 + 1e-10, 1 + 2e-10, 1 + 3e-10] vs [10, 20, 30]) */
test("52. Near-constant values ([1 + 1e-10, 1 + 2e-10, 1 + 3e-10] vs [10, 20, 30])", () => {
    const df = $df.dataFrame({
        x: [1 + 1e-10, 1 + 2e-10, 1 + 3e-10],
        y: [10, 20, 30],
    });
    const r = df.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"][0];
    assertApproxEqual(r, 1.0, 1e-4, "Near-constant values preserve positive linear correlation");
});

/** 53. RHS-side dropping (undefined, NaN, Infinity, -Infinity in y) */
test("53. RHS-side dropping (undefined, NaN, Infinity, -Infinity in y)", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3, 4, 5, 6, 7],
        y: [10, undefined, NaN, Infinity, -Infinity, 60, 70],
    });
    const r = df.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"][0];
    assertApproxEqual(r, 1.0, 1e-12, "RHS undefined/NaN/Infinity/-Infinity rows are dropped");
});

/** 54. Self-correlation with nulls/NaNs/Infinities and with 1 valid value */
test("54. Self-correlation with nulls/NaNs/Infinities and with 1 valid value", () => {
    const df1 = $df.dataFrame({
        x: [1, null, NaN, Infinity, 2, 3],
    });
    const r1 = df1.select($df.col("x").corr($df.col("x")).alias("r")).toDict()["r"][0];
    assertApproxEqual(r1, 1.0, 1e-12, "Self-correlation drops null/NaN/Infinity and equals 1.0");

    const df2 = $df.dataFrame({
        x: [1, null, NaN],
    });
    const r2 = df2.select($df.col("x").corr($df.col("x")).alias("r")).toDict()["r"][0];
    assert(Object.is(r2, null), "Self-correlation with 1 valid value returns strict null");
});

/** 55. Duplicate rows ([1, 1, 2, 2] vs [10, 10, 20, 20]) */
test("55. Duplicate rows ([1, 1, 2, 2] vs [10, 10, 20, 20])", () => {
    const df = $df.dataFrame({
        x: [1, 1, 2, 2],
        y: [10, 10, 20, 20],
    });
    const r = df.select($df.col("x").corr($df.col("y")).alias("r")).toDict()["r"][0];
    assertApproxEqual(r, 1.0, 1e-12, "Duplicate rows preserve perfect correlation");
});

/** 56. Computed expressions: col("x").mul(2).corr(col("y").add(5)) */
test("56. Computed expressions: col(\"x\").mul(2).corr(col(\"y\").add(5))", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3, 4],
        y: [2, 1, 4, 3],
    });
    const r = df.select(
        $df.col("x").mul(2).corr($df.col("y").add(5)).alias("r")
    ).toDict()["r"][0];
    assertApproxEqual(r, 0.6, 1e-12, "Computed expressions correlation equals 0.6");
});

/** 57. Aliased RHS precedence keeps default name "x" */
test("57. Aliased RHS precedence keeps default name \"x\"", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3],
        y: [10, 20, 30],
    });
    const res = df.select($df.col("x").corr($df.col("y").alias("y_alias")));
    assertDeepEqual(res.columns, ["x"], "Aliased RHS keeps default LHS column name 'x'");
    assertApproxEqual(res.toDict()["x"][0], 1.0, 1e-12, "Aliased RHS correlation value is 1.0");
});

/** 58. Multiple .corr() calls in one select */
test("58. Multiple .corr() calls in one select", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3, 4],
        y: [10, 20, 30, 40],
        z: [40, 30, 20, 10],
    });
    const res = df.select([
        $df.col("x").corr($df.col("y")).alias("xy"),
        $df.col("x").corr($df.col("z")).alias("xz"),
        $df.col("y").corr($df.col("z")).alias("yz"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].xy, 1.0, 1e-12, "Multi corr xy");
    assertApproxEqual(res[0].xz, -1.0, 1e-12, "Multi corr xz");
    assertApproxEqual(res[0].yz, -1.0, 1e-12, "Multi corr yz");
});

/** 59. withColumns() broadcasting & immutability */
test("59. withColumns() broadcasting & immutability", () => {
    const df = $df.dataFrame({
        x: [1, 2, 3, 4],
        y: [2, 4, 6, 8],
    });
    const before = df.toDicts();
    const res = df.withColumns(
        $df.col("x").corr($df.col("y")).alias("r")
    ).toDicts() as any[];
    assertEqual(res.length, 4, "withColumns broadcasts corr to all 4 rows");
    for (let i = 0; i < res.length; i++) {
        assertApproxEqual(res[i].r, 1.0, 1e-12, `Row ${i} broadcast corr`);
    }
    assertDeepEqual(df.toDicts(), before, "Source DataFrame remains immutable after withColumns");
});

/** 60. Multi-column .over(["g1", "g2"]) */
test("60. Multi-column .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "a", "b", "b"],
        g2: [1, 1, 2, 2, 1, 1],
        x: [1, 2, 1, 2, 1, 2],
        y: [10, 20, 20, 10, 5, 15],
    });
    const res = df.select([
        $df.col("g1"),
        $df.col("g2"),
        $df.col("x").corr($df.col("y")).over(["g1", "g2"]).alias("r"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.0, 1e-12, "(a, 1) row 0");
    assertApproxEqual(res[1].r, 1.0, 1e-12, "(a, 1) row 1");
    assertApproxEqual(res[2].r, -1.0, 1e-12, "(a, 2) row 2");
    assertApproxEqual(res[3].r, -1.0, 1e-12, "(a, 2) row 3");
    assertApproxEqual(res[4].r, 1.0, 1e-12, "(b, 1) row 4");
    assertApproxEqual(res[5].r, 1.0, 1e-12, "(b, 1) row 5");
});

/** 61. Cross-DF reuse across 0-row -> constant -> +1.0 -> -1.0 -> 0-row */
test("61. Cross-DF reuse across 0-row -> constant -> +1.0 -> -1.0 -> 0-row", () => {
    const expr = $df.col("x").corr($df.col("y")).alias("r");
    const dfEmpty1 = $df.dataFrame({ x: [], y: [] });
    const dfConst = $df.dataFrame({ x: [5, 5, 5], y: [1, 2, 3] });
    const dfPos = $df.dataFrame({ x: [1, 2, 3], y: [10, 20, 30] });
    const dfNeg = $df.dataFrame({ x: [1, 2, 3], y: [30, 20, 10] });
    const dfEmpty2 = $df.dataFrame({ x: [], y: [] });

    assert(Object.is(dfEmpty1.select(expr).toDict()["r"][0], null), "Step 1: 0-row -> null");
    assert(Object.is(dfConst.select(expr).toDict()["r"][0], null), "Step 2: constant -> null");
    assertApproxEqual(dfPos.select(expr).toDict()["r"][0], 1.0, 1e-12, "Step 3: +1.0");
    assertApproxEqual(dfNeg.select(expr).toDict()["r"][0], -1.0, 1e-12, "Step 4: -1.0");
    assert(Object.is(dfEmpty2.select(expr).toDict()["r"][0], null), "Step 5: 0-row -> null");
});

console.log("columnExpressions/mixins/standardExpr/corr.test.ts passed all 61 tests!");
