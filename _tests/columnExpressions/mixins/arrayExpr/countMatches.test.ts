import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/countMatches.test.ts...");

/** 1. Literal target in string arrays */
test("1. Literal target in string arrays", () => {
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "apple", "cherry"] },
        { tags: [] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.countMatches("apple").alias("apple_count"),
        $df.col("tags").arr.countMatches("pear").alias("pear_count")
    ]).toDicts() as any[];

    if (res[0].apple_count !== 2) throw new Error("Expected apple_count 2");
    if (res[0].pear_count !== 0) throw new Error("Expected pear_count 0");
    if (res[1].apple_count !== 0) throw new Error("Expected 0 for empty array");
    if (res[2].apple_count !== null) throw new Error("Expected null for null array");
});

/** 2. Dynamic column expression as target operand */
test("2. Dynamic column expression as target operand", () => {
    const dfExpr = $df.dataFrame([
        { list: [10, 20, 10, 30], target: 10 },
        { list: [10, 20, 10, 30], target: 20 },
        { list: [10, 20, 10, 30], target: 99 }
    ]);
    const resExpr = dfExpr.select(
        $df.col("list").arr.countMatches($df.col("target")).alias("matches")
    ).toDicts() as any[];
    if (resExpr[0].matches !== 2) throw new Error("Edge Case 1 failed: Expected 2 matches for target 10");
    if (resExpr[1].matches !== 1) throw new Error("Edge Case 1 failed: Expected 1 match for target 20");
    if (resExpr[2].matches !== 0) throw new Error("Edge Case 1 failed: Expected 0 matches for target 99");
});

/** 3. TypedArray nested cells */
test("3. TypedArray nested cells", () => {
    const dfTyped = $df.dataFrame([
        { arr: new Int32Array([5, 5, 2, 5, 1]) },
        { arr: new Float64Array([1.5, 2.5, 1.5, 3.5]) }
    ]);
    const resTyped = dfTyped.select([
        $df.col("arr").arr.countMatches(5).alias("int_matches"),
        $df.col("arr").arr.countMatches(1.5).alias("float_matches")
    ]).toDicts() as any[];
    if (resTyped[0].int_matches !== 3) throw new Error("Edge Case 2 failed: Expected 3 matches for Int32Array");
    if (resTyped[1].float_matches !== 2) throw new Error("Edge Case 2 failed: Expected 2 matches for Float64Array");
});

/** 4. NaN element matching via SameValueZero Map semantics */
test("4. NaN element matching via SameValueZero Map semantics", () => {
    const dfNaN = $df.dataFrame([
        { nums: [NaN, 1, NaN, 2, NaN] },
        { nums: [1, 2, 3] }
    ]);
    const resNaN = dfNaN.select(
        $df.col("nums").arr.countMatches(NaN).alias("nan_count")
    ).toDicts() as any[];
    if (resNaN[0].nan_count !== 3) throw new Error("Edge Case 3 failed: Expected 3 NaN matches");
    if (resNaN[1].nan_count !== 0) throw new Error("Edge Case 3 failed: Expected 0 NaN matches");
});

/** 5. Arrays containing internal null elements */
test("5. Arrays containing internal null elements", () => {
    const dfWithNulls = $df.dataFrame([
        { items: [null, "apple", null, "apple", "banana"] },
        { items: [null, null] }
    ]);
    const resWithNulls = dfWithNulls.select([
        $df.col("items").arr.countMatches("apple").alias("apple_count"),
        $df.col("items").arr.countMatches("banana").alias("banana_count"),
        $df.col("items").arr.countMatches("orange").alias("orange_count")
    ]).toDicts() as any[];
    if (resWithNulls[0].apple_count !== 2) throw new Error("Edge Case 4 failed: Expected 2 apple matches with internal nulls");
    if (resWithNulls[0].banana_count !== 1) throw new Error("Edge Case 4 failed: Expected 1 banana match with internal nulls");
    if (resWithNulls[0].orange_count !== 0) throw new Error("Edge Case 4 failed: Expected 0 orange matches with internal nulls");
    if (resWithNulls[1].apple_count !== 0) throw new Error("Edge Case 4 failed: Expected 0 matches for array of only nulls");
});

/** 6. Null target, null row, and empty array boundaries */
test("6. Null target, null row, and empty array boundaries", () => {
    const dfNulls = $df.dataFrame([
        { items: [1, 2, 3], target: null },
        { items: null, target: 2 },
        { items: [], target: 5 }
    ]);
    const resNulls = dfNulls.select(
        $df.col("items").arr.countMatches($df.col("target")).alias("match_null")
    ).toDicts() as any[];
    if (resNulls[0].match_null !== null) throw new Error("Edge Case 5 failed: Expected null when target is null");
    if (resNulls[1].match_null !== null) throw new Error("Edge Case 5 failed: Expected null when array column is null");
    if (resNulls[2].match_null !== 0) throw new Error("Edge Case 5 failed: Expected 0 when array is empty and target is valid");
});

/** 7. Literal null target counts internal nulls */
test("7. Literal null target counts internal nulls", () => {
    const df = $df.dataFrame({ items: [[1, null, 2, null], [1, 2], []] });
    const res = df.select($df.col("items").arr.countMatches(null).alias("null_cnt")).toDicts() as any[];
    if (res[0].null_cnt !== 2) throw new Error("Expected 2 null matches");
    if (res[1].null_cnt !== 0) throw new Error("Expected 0 null matches");
    if (res[2].null_cnt !== 0) throw new Error("Expected 0 for empty array");
});

/** 8. Signed zero (-0 vs +0) */
test("8. Signed zero (-0 vs +0)", () => {
    const df = $df.dataFrame({ nums: [[0, -0, 0, 1]] });
    const res = df.select(
        $df.col("nums").arr.countMatches(0).alias("pos_zero"),
        $df.col("nums").arr.countMatches(-0).alias("neg_zero")
    ).toDicts() as any[];
    if (res[0].pos_zero !== 3) throw new Error("Expected 3 matches for 0");
    if (res[0].neg_zero !== 3) throw new Error("Expected 3 matches for -0");
});

/** 9. Strict equality (no JS coercion) */
test("9. Strict equality (no JS coercion)", () => {
    const df = $df.dataFrame({ nums: [[1, 1, 0]], strs: [["1", ""]] });
    const res = df.select(
        $df.col("nums").arr.countMatches("1").alias("str_in_num"),
        $df.col("nums").arr.countMatches(false).alias("bool_in_num"),
        $df.col("nums").arr.countMatches(true).alias("true_in_num"),
        $df.col("nums").arr.countMatches(1n).alias("bigint_in_num"),
        $df.col("strs").arr.countMatches(1).alias("num_in_str"),
        $df.col("strs").arr.countMatches(false).alias("false_in_str")
    ).toDicts() as any[];
    if (res[0].str_in_num !== 0) throw new Error("Expected 0 for '1' in [1,1,0]");
    if (res[0].bool_in_num !== 0) throw new Error("Expected 0 for false in [1,1,0]");
    if (res[0].true_in_num !== 0) throw new Error("Expected 0 for true in [1,1,0]");
    if (res[0].bigint_in_num !== 0) throw new Error("Expected 0 for 1n in [1,1,0]");
    if (res[0].num_in_str !== 0) throw new Error("Expected 0 for 1 in ['1','']");
    if (res[0].false_in_str !== 0) throw new Error("Expected 0 for false in ['1','']");
});

/** 10. Non-array cell values return null */
test("10. Non-array cell values return null", () => {
    const df = $df.dataFrame({ num: [42], str: ["abc"], obj: [{}] });
    const res = df.select(
        $df.col("num").arr.countMatches(42).alias("n"),
        $df.col("str").arr.countMatches("a").alias("s"),
        $df.col("obj").arr.countMatches(1).alias("o")
    ).toDicts() as any[];
    if (res[0].n !== null) throw new Error("Expected null for number cell");
    if (res[0].s !== null) throw new Error("Expected null for string cell");
    if (res[0].o !== null) throw new Error("Expected null for object cell");
});

/** 11. TypedArray (Int32Array, Float64Array with NaN) */
test("11. TypedArray (Int32Array, Float64Array with NaN)", () => {
    const df = $df.dataFrame({
        i32: [new Int32Array([1, 2, 1, 3, 1])],
        f64: [new Float64Array([NaN, 1.5, NaN])]
    });
    const res = df.select(
        $df.col("i32").arr.countMatches(1).alias("c1"),
        $df.col("f64").arr.countMatches(NaN).alias("cnan")
    ).toDicts() as any[];
    if (res[0].c1 !== 3) throw new Error("Expected 3 for Int32Array");
    if (res[0].cnan !== 2) throw new Error("Expected 2 NaNs for Float64Array");
});

/** 12. Sparse array holes */
test("12. Sparse array holes", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 1, , 3];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select(
        $df.col("a").arr.countMatches(1).alias("c1"),
        $df.col("a").arr.countMatches(3).alias("c3")
    ).toDicts() as any[];
    if (res[0].c1 !== 2) throw new Error("Expected 2 matches for 1 in sparse array");
    if (res[0].c3 !== 1) throw new Error("Expected 1 match for 3 in sparse array");
});

/** 13. TypedArray subarray with non-zero byteOffset */
test("13. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([5, 5, 1, 5, 5]);
    const view = backing.subarray(1, 4); // [5, 1, 5]
    const df = $df.dataFrame({ a: [view] });
    const res = df.select($df.col("a").arr.countMatches(5).alias("c5")).toDicts() as any[];
    if (res[0].c5 !== 2) throw new Error("Expected 2 matches in subarray view");
});

/** 14. BigInt and BigInt64Array positive matches */
test("14. BigInt and BigInt64Array positive matches", () => {
    const df = $df.dataFrame({
        js: [[1n, 2n, 1n]],
        ta: [new BigInt64Array([1n, 2n, 1n])]
    });
    const res = df.select(
        $df.col("js").arr.countMatches(1n).alias("c_js"),
        $df.col("ta").arr.countMatches(1n).alias("c_ta")
    ).toDicts() as any[];
    if (res[0].c_js !== 2) throw new Error("Expected 2 BigInt matches in JS array");
    if (res[0].c_ta !== 2) throw new Error("Expected 2 BigInt matches in BigInt64Array");
});

/** 15. Infinity and -Infinity */
test("15. Infinity and -Infinity", () => {
    const df = $df.dataFrame({ a: [[Infinity, -Infinity, Infinity]] });
    const res = df.select(
        $df.col("a").arr.countMatches(Infinity).alias("pos"),
        $df.col("a").arr.countMatches(-Infinity).alias("neg")
    ).toDicts() as any[];
    if (res[0].pos !== 2) throw new Error("Expected 2 Infinity matches");
    if (res[0].neg !== 1) throw new Error("Expected 1 -Infinity match");
});

/** 16. Literal null target on null row vs [null] row */
test("16. Literal null target on null row vs [null] row", () => {
    const df = $df.dataFrame({ items: [[null], null] });
    const res = df.select($df.col("items").arr.countMatches(null).alias("c")).toDicts() as any[];
    if (res[0].c !== 1) throw new Error("Expected 1 for [null]");
    if (res[1].c !== null) throw new Error("Expected null for null row");
});

/** 17. Empty DataFrame (0 rows) */
test("17. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.countMatches(1).alias("c")).toDicts() as any[];
    if (res.length !== 0) throw new Error("Expected 0 rows for empty df");
});
