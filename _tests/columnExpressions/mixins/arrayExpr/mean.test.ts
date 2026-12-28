import { $df, Object as ObjectType } from "df-script";
import { assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/mean.test.ts...");

/** 1. Empty array returns null */
test("1. Empty array returns null", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Empty array");
});

/** 2. Single element array returns that element */
test("2. Single element array returns that element", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 42, "Single element");
});

/** 3. Even count of elements */
test("3. Even count of elements", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 2.5, "Even count");
});

/** 4. Odd count of elements */
test("4. Odd count of elements", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "Odd count");
});

/** 5. All-null inner array returns null */
test("5. All-null inner array returns null", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "All-null inner array");
});

/** 6. All-undefined inner array returns null */
test("6. All-undefined inner array returns null", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "All-undefined inner array");
});

/** 7. Mixed null and undefined with numbers ignores nullish values */
test("7. Mixed null and undefined with numbers ignores nullish values", () => {
    const df = $df.dataFrame({ a: [[10, null, 20, undefined, 30]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "Mixed null/undefined with numbers");
});

/** 8. Null row returns null */
test("8. Null row returns null", () => {
    const df = $df.dataFrame({ a: [null] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Null row");
});

/** 9. Undefined row returns null */
test("9. Undefined row returns null", () => {
    const df = $df.dataFrame({ a: [undefined] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Undefined row");
});

/** 10. Non-array scalar rows return null */
test("10. Non-array scalar rows return null", () => {
    const df = $df.dataFrame({ a: [42, "hello", true, { x: 1 }] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null, null], "Non-array scalars");
});

/** 11. Sparse array holes are ignored */
test("11. Sparse array holes are ignored", () => {
    const sparse = [10, , , 20];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15, "Sparse array holes");
});

/** 12. Frozen array works without mutation */
test("12. Frozen array works without mutation", () => {
    const frozen = Object.freeze([2, 4, 6]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 4, "Frozen array");
});

/** 13. Negative numbers */
test("13. Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-10, -20, -30]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], -20, "Negative numbers");
});

/** 14. Floating point precision with Neumaier summation */
test("14. Floating point precision with Neumaier summation", () => {
    const df = $df.dataFrame({ a: [[1e16, 1, -1e16]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertApproxEqual(res[0], 1 / 3, 1e-12, "Neumaier float precision");
});

/** 15. All zeros returns 0 */
test("15. All zeros returns 0", () => {
    const df = $df.dataFrame({ a: [[0, 0, 0]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 0, "All zeros");
});

/** 16. Negative zero normalizes to 0 via Neumaier sum */
test("16. Negative zero normalizes to 0 via Neumaier sum", () => {
    const df = $df.dataFrame({ a: [[-0, -0]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 0, "Negative zero");
});

/** 17. NaN with other numbers is skipped by getArrayStats */
test("17. NaN with other numbers is skipped by getArrayStats", () => {
    const df = $df.dataFrame({ a: [[10, NaN, 20]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15, "NaN with other numbers");
});

/** 18. All-NaN array returns null */
test("18. All-NaN array returns null", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "All-NaN array");
});

/** 19. Infinity with finite number is ignored by toValidNumber */
test("19. Infinity with finite number is ignored by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[Infinity, 1]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 1, "Infinity with finite number");
});

/** 20. -Infinity with finite number is ignored by toValidNumber */
test("20. -Infinity with finite number is ignored by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[-Infinity, 1]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 1, "-Infinity with finite number");
});

/** 21. Infinity and -Infinity are both ignored, returning null */
test("21. Infinity and -Infinity are both ignored, returning null", () => {
    const df = $df.dataFrame({ a: [[Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Infinity + -Infinity");
});

/** 22. Int32Array support */
test("22. Int32Array support", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, 20, 30])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "Int32Array");
});

/** 23. Float64Array support */
test("23. Float64Array support", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, 2.5, 3.5])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 2.5, "Float64Array");
});

/** 24. BigInt64Array support */
test("24. BigInt64Array support", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([10n, 20n, 30n])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "BigInt64Array");
});

/** 25. BigUint64Array support */
test("25. BigUint64Array support", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([5n, 15n, 25n])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15, "BigUint64Array");
});

/** 26. TypedArray subarray with non-zero byteOffset */
test("26. TypedArray subarray with non-zero byteOffset", () => {
    const base = new Int32Array([100, 10, 20, 30, 999]);
    const sub = base.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "TypedArray non-zero byteOffset subarray");
});

/** 27. Empty TypedArray returns null */
test("27. Empty TypedArray returns null", () => {
    const df = $df.dataFrame({ a: [new Float64Array([])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Empty TypedArray");
});

/** 28. Zero-row DataFrame returns empty column */
test("28. Zero-row DataFrame returns empty column", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 29. All-null column returns all nulls */
test("29. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null], "All-null column");
});

/** 30. All-empty-array column returns all nulls */
test("30. All-empty-array column returns all nulls", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null], "All-empty column");
});

/** 31. Works with df.slice(start, end) (end is exclusive) */
test("31. Works with df.slice(start, end) (end is exclusive)", () => {
    const df = $df.dataFrame({ a: [[1, 2], [10, 20], [100, 200], [1000, 2000]] });
    const res = df.slice(1, 3).select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [15, 150], "df.slice(1, 3)");
});

/** 32. Default output column name matches input column name */
test("32. Default output column name matches input column name", () => {
    const df = $df.dataFrame({ vals: [[2, 4, 6]] });
    const res = df.select($df.col("vals").arr.mean()).toDict()["vals"];
    assertEqual(res[0], 4, "Default column name");
});

/** 33. Works inside withColumns */
test("33. Works inside withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[2, 4], [10, 20]] });
    const out = df.withColumns($df.col("a").arr.mean().alias("m")).toDict();
    assertDeepEqual(Array.from(out["id"]), [1, 2], "withColumns id preserved");
    assertDeepEqual(Array.from(out["m"]), [3, 15], "withColumns mean");
});

/** 34. Works inside filter */
test("34. Works inside filter", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 3], [10, 20], [2, 4]] });
    const out = df.filter($df.col("a").arr.mean().gt(5)).toDict();
    assertDeepEqual(Array.from(out["id"]), [2], "filter by arr.mean()");
});

/** 35. Works inside groupBy agg */
test("35. Works inside groupBy agg", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[10, 20], [30, 50], [5, 15]] });
    const out = df.groupBy("g").agg($df.col("a").arr.mean().mean().alias("avg_m")).sort({ by: "g" }).toDict();
    assertDeepEqual(Array.from(out["g"]), ["x", "y"], "groupBy keys");
    assertDeepEqual(Array.from(out["avg_m"]), [27.5, 10], "groupBy agg with arr.mean()");
});

/** 36. Works with window function .over() */
test("36. Works with window function .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[10, 20], [30, 50], [5, 15]] });
    const out = df.select($df.col("a").arr.mean().mean().over("g").alias("w")).toDict()["w"];
    assertDeepEqual(Array.from(out), [27.5, 27.5, 10], "over() window");
});

/** 37. Expression chaining after arr.mean() */
test("37. Expression chaining after arr.mean()", () => {
    const df = $df.dataFrame({ a: [[10, 20], [30, 50]] });
    const out = df.select($df.col("a").arr.mean().mul(2).add(1).alias("c")).toDict()["c"];
    assertDeepEqual(Array.from(out), [31, 81], "Chaining mul().add()");
});

/** 38. Large 100k+ element array */
test("38. Large 100k+ element array", () => {
    const len = 100_001;
    const big = new Float64Array(len);
    for (let i = 0; i < len; i++) {
        big[i] = i;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 50_000, "100k+ element array");
});

/** 39. Plain BigInt array */
test("39. Plain BigInt array", () => {
    const df = $df.dataFrame({ a: [[10n, 20n, 30n]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [20], "plain BigInt array mean");
});

/** 40. Overflow-adjacent large numbers */
test("40. Overflow-adjacent large numbers", () => {
    const df = $df.dataFrame({ a: [[Number.MAX_VALUE, Number.MAX_VALUE]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], Infinity, "mean of MAX_VALUE pair overflows to Infinity");
});

/** 41. Non-numeric string elements inside array */
test("41. Non-numeric string elements inside array", () => {
    const df = $df.dataFrame({ a: [["10", "20"]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15, "numeric string elements coerced in mean");
});

/** 42. Boolean elements inside array */
test("42. Boolean elements inside array", () => {
    const df = $df.dataFrame({ a: [[true, false]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 0.5, "boolean elements coerced in mean");
});

/** 43. Mixed numeric and non-numeric elements inside array */
test("43. Mixed numeric and non-numeric elements inside array", () => {
    const df = $df.dataFrame({ a: [[10, "20", true, {}, 30]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15.25, "mixed array coerces numeric strings and booleans, skips objects");
});

/** 44. NaN and Infinity inside Float64Array */
test("44. NaN and Infinity inside Float64Array", () => {
    const df = $df.dataFrame({
        a: [new Float64Array([NaN, 10, Infinity, 20]), new Float64Array([NaN, NaN])]
    });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [15, null], "Float64Array skips NaN and Infinity");
});

/** 45. All-hole sparse array */
test("45. All-hole sparse array", () => {
    const df = $df.dataFrame({ a: [new Array(5)] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "all-hole sparse array returns null");
});

/** 46. Array-like plain object */
test("46. Array-like plain object", () => {
    const df = $df.dataFrame({ a: [{ length: 2, 0: 10, 1: 20 }] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "array-like plain object returns null");
});

/** 47. Empty, whitespace, and non-numeric strings are skipped (not coerced to 0) */
test("47. Empty, whitespace, and non-numeric strings are skipped (not coerced to 0)", () => {
    const df = $df.dataFrame({
        a: [["", "   ", "abc"], [10, "", "   ", "abc", 20]]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "blank and non-numeric strings return null");
    assertEqual(res[1], 15, "blank and non-numeric strings skipped in mixed array");
});
