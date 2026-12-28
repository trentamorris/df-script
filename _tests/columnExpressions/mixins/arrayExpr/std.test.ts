import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/std.test.ts...");

/** 1. Empty array returns 0 */
test("1. Empty array returns 0", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Empty array");
});

/** 2. Single element array returns 0 (sample std, ddof=1) */
test("2. Single element array returns 0 (sample std, ddof=1)", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Single element");
});

/** 3. Constant values return 0 */
test("3. Constant values return 0", () => {
    const df = $df.dataFrame({ a: [[7, 7, 7, 7]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Constant values");
});

/** 4. Basic sample standard deviation (ddof=1) */
test("4. Basic sample standard deviation (ddof=1)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Basic [10,20,30]");
});

/** 5. Two-element sample standard deviation */
test("5. Two-element sample standard deviation", () => {
    const df = $df.dataFrame({ a: [[2, 4]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], Math.SQRT2, 1e-12, "Two elements [2,4]");
});

/** 6. Negative numbers */
test("6. Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-10, -20, -30]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Negative numbers");
});

/** 7. Mixed positive and negative numbers */
test("7. Mixed positive and negative numbers", () => {
    const df = $df.dataFrame({ a: [[-2, 0, 2]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 2, 1e-12, "Mixed signs");
});

/** 8. Floating point precision */
test("8. Floating point precision", () => {
    const df = $df.dataFrame({ a: [[0.1, 0.2, 0.3]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 0.1, 1e-12, "Floats [0.1,0.2,0.3]");
});

/** 9. Large offset numerical stability (Welford's algorithm) */
test("9. Large offset numerical stability (Welford's algorithm)", () => {
    const df = $df.dataFrame({ a: [[1e9 + 1, 1e9 + 2, 1e9 + 3]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 1, 1e-9, "Large offset stability");
});

/** 10. 0 and -0 return 0 */
test("10. 0 and -0 return 0", () => {
    const df = $df.dataFrame({ a: [[0, -0, 0, -0]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertEqual(res[0], 0, "0 and -0");
});

/** 11. NaN values are skipped */
test("11. NaN values are skipped", () => {
    const df = $df.dataFrame({ a: [[10, NaN, 20, 30]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "NaN skipped");
});

/** 12. All-NaN array returns 0 */
test("12. All-NaN array returns 0", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN, NaN]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "All-NaN array");
});

/** 13. Infinity and -Infinity are skipped by toValidNumber */
test("13. Infinity and -Infinity are skipped by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[10, Infinity, -Infinity, 30]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], Math.SQRT2 * 10, 1e-12, "Infinity skipped");
});

/** 14. All-null inner array returns 0 */
test("14. All-null inner array returns 0", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "All-null inner array");
});

/** 15. All-undefined inner array returns 0 */
test("15. All-undefined inner array returns 0", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined, undefined]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "All-undefined inner array");
});

/** 16. Mixed null, undefined, and numbers skips nulls */
test("16. Mixed null, undefined, and numbers skips nulls", () => {
    const df = $df.dataFrame({ a: [[10, null, 20, undefined, 30]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Mixed nulls skipped");
});

/** 17. Sparse array holes are skipped */
test("17. Sparse array holes are skipped", () => {
    const sparse = [10, , , 20, 30];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Sparse holes skipped");
});

/** 18. Frozen array does not throw or mutate */
test("18. Frozen array does not throw or mutate", () => {
    const frozen = Object.freeze([10, 20, 30]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Frozen array");
    assertDeepEqual(frozen, [10, 20, 30], "Frozen unchanged");
});

/** 19. Mutable source array is not mutated */
test("19. Mutable source array is not mutated", () => {
    const src = [30, 10, 20];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Mutable array std");
    assertDeepEqual(src, [30, 10, 20], "Mutable array unchanged");
});

/** 20. Null row propagates null */
test("20. Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30], null, [2, 4]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Row 0");
    assertEqual(res[1], null, "Null row");
    assertApproxEqual(res[2], Math.SQRT2, 1e-12, "Row 2");
});

/** 21. Undefined row propagates null */
test("21. Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30], undefined, [2, 4]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Row 0");
    assertEqual(res[1], null, "Undefined row");
    assertApproxEqual(res[2], Math.SQRT2, 1e-12, "Row 2");
});

/** 22. Non-array scalar values return null */
test("22. Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Array row");
    assertEqual(res[1], null, "Number scalar");
    assertEqual(res[2], null, "String scalar");
    assertEqual(res[3], null, "Boolean scalar");
    assertEqual(res[4], null, "Object scalar");
});

/** 23. Array-like plain object returns null (not an Array or TypedArray) */
test("23. Array-like plain object returns null (not an Array or TypedArray)", () => {
    const arrayLike = { 0: 10, 1: 20, 2: 30, length: 3 };
    const df = $df.dataFrame({ a: [arrayLike] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Array-like plain object");
});

/** 24. Int32Array support */
test("24. Int32Array support", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, 20, 30])] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Int32Array");
});

/** 25. Float64Array support */
test("25. Float64Array support", () => {
    const df = $df.dataFrame({ a: [new Float64Array([10, 20, 30])] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Float64Array");
});

/** 26. Uint8Array with ObjectType so it is not inferred as Binary */
test("26. Uint8Array with ObjectType so it is not inferred as Binary", () => {
    const df = $df.dataFrame({ a: [new Uint8Array([10, 20, 30])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Uint8Array");
});

/** 27. Non-zero byteOffset subarray and buffer immutability */
test("27. Non-zero byteOffset subarray and buffer immutability", () => {
    const buf = new Float64Array([999, 10, 20, 30, 888]);
    const sub = buf.subarray(1, 4);
    assert(sub.byteOffset > 0, "Expected non-zero byteOffset");
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Subarray std");
    assertDeepEqual(Array.from(buf), [999, 10, 20, 30, 888], "Backing buffer unchanged");
});

/** 28. Empty TypedArray returns 0 */
test("28. Empty TypedArray returns 0", () => {
    const df = $df.dataFrame({ a: [new Float64Array([])] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Empty TypedArray");
});

/** 29. Zero-row DataFrame returns empty array */
test("29. Zero-row DataFrame returns empty array", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 30. All-null column */
test("30. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, null], "All-null column");
});

/** 31. All-empty arrays column */
test("31. All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0, 0, 0], "All-empty column");
});

/** 32. Ragged multi-row DataFrame */
test("32. Ragged multi-row DataFrame", () => {
    const df = $df.dataFrame({ a: [[], [5], [10, 20, 30], null, [2, 4]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertEqual(res[0], 0, "Empty row");
    assertEqual(res[1], 0, "Single row");
    assertApproxEqual(res[2], 10, 1e-12, "3-element row");
    assertEqual(res[3], null, "Null row");
    assertApproxEqual(res[4], Math.SQRT2, 1e-12, "2-element row");
});

/** 33. df.slice(1, 3) end-exclusive */
test("33. df.slice(1, 3) end-exclusive", () => {
    const df = $df.dataFrame({ a: [[1, 2], [10, 20, 30], [2, 4], [100, 200]] });
    const sliced = df.slice(1, 3);
    const res = sliced.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertEqual(res.length, 2, "Slice length");
    assertApproxEqual(res[0], 10, 1e-12, "Slice row 0");
    assertApproxEqual(res[1], Math.SQRT2, 1e-12, "Slice row 1");
});

/** 34. Default output column name preserves source column name */
test("34. Default output column name preserves source column name", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const out = df.select($df.col("a").arr.std());
    assertDeepEqual(out.columns, ["a"], "Default col name");
    assertApproxEqual(out.toDict().a[0], 10, 1e-12, "Default col value");
});

/** 35. Works with withColumns */
test("35. Works with withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[10, 20, 30], [5, 5]] });
    const out = df.withColumns($df.col("a").arr.std().alias("s")).toDict();
    assertDeepEqual(out.id, [1, 2], "withColumns id");
    assertApproxEqual(out.s[0], 10, 1e-12, "withColumns s[0]");
    assertEqual(out.s[1], 0, "withColumns s[1]");
});

/** 36. Works in filter predicate */
test("36. Works in filter predicate", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[5, 5], [10, 20, 30], [2, 4]] });
    const out = df.filter($df.col("a").arr.std().gt(5)).toDict();
    assertDeepEqual(out.id, [2], "Filter predicate");
});

/** 37. Works inside groupBy aggregation */
test("37. Works inside groupBy aggregation", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], a: [[10, 20, 30], [2, 4], [5, 5]] });
    const out = df.withColumns($df.col("a").arr.std().alias("s")).groupBy("g").agg($df.col("s").mean().alias("meanStd")).sort({ by: "g" }).toDict();
    assertDeepEqual(out.g, ["a", "b"], "groupBy keys");
    assertApproxEqual(out.meanStd[0], Math.SQRT2 / 2, 1e-12, "groupBy a");
    assertApproxEqual(out.meanStd[1], 10, 1e-12, "groupBy b");
});

/** 38. Works with window .over() */
test("38. Works with window .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[5, 5], [10, 20, 30], [2, 4]] });
    const out = df.withColumns($df.col("a").arr.std().alias("s")).withColumns($df.col("s").mean().over("g").alias("gMeanStd")).toDict();
    assertApproxEqual(out.gMeanStd[0], 5, 1e-12, "over x[0]");
    assertApproxEqual(out.gMeanStd[1], 5, 1e-12, "over x[1]");
    assertApproxEqual(out.gMeanStd[2], Math.SQRT2, 1e-12, "over y[0]");
});

/** 39. Chaining arithmetic expression on result */
test("39. Chaining arithmetic expression on result", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.std().mul(2).add(5).alias("s")).toDict().s;
    assertApproxEqual(res[0], 25, 1e-12, "Chained mul/add");
});

/** 40. Large 120,000-element array */
test("40. Large 120,000-element array", () => {
    const n = 120_000;
    const big = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        big[i] = i % 2 === 0 ? 0 : 2;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    const expected = Math.sqrt(n / (n - 1));
    assertApproxEqual(res[0], expected, 1e-9, "120k element array");
});

/** 41. Constant Number.MAX_VALUE array returns 0 */
test("41. Constant Number.MAX_VALUE array returns 0", () => {
    const df = $df.dataFrame({ a: [[Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertEqual(res[0], 0, "Constant MAX_VALUE");
});

/** 42. Constant 0.1 repeated 120k times returns ~0 (not NaN) */
test("42. Constant 0.1 repeated 120k times returns ~0 (not NaN)", () => {
    const big = new Float64Array(120_000);
    big.fill(0.1);
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assert(!Number.isNaN(res[0]), "Constant 0.1 is not NaN");
    assertApproxEqual(res[0], 0, 1e-12, "Constant 0.1 ~0");
});

/** 43. Subnormal numbers non-NaN and non-negative */
test("43. Subnormal numbers non-NaN and non-negative", () => {
    const m = Number.MIN_VALUE;
    const df = $df.dataFrame({ a: [[m, 2 * m, 3 * m]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assert(!Number.isNaN(res[0]), "Subnormal non-NaN");
    assert(res[0] >= 0, "Subnormal non-negative");
});

/** 44. Order/permutation invariance with extreme outlier (1e9) */
test("44. Order/permutation invariance with extreme outlier (1e9)", () => {
    const a1 = [1, 2, 3, 1e9, 4];
    const a2 = [1e9, 4, 1, 3, 2];
    const df = $df.dataFrame({ a: [a1, a2] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], res[1], 1e-6, "Permutation invariance with outlier");
});

/** 45. Result of [-0, -0, -0] is +0 */
test("45. Result of [-0, -0, -0] is +0", () => {
    const df = $df.dataFrame({ a: [[-0, -0, -0]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assert(Object.is(res[0], 0), "Result of [-0, -0, -0] is +0");
});

/** 46. Scale equivariance and shift invariance */
test("46. Scale equivariance and shift invariance", () => {
    const x = [2, 4, 6, 8];
    const k = -3;
    const c = 100;
    const transformed = x.map((v) => k * v + c);
    const df = $df.dataFrame({ a: [x, transformed] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[1], Math.abs(k) * res[0], 1e-12, "std(k*x + c) = |k| * std(x)");
});

/** 47. Null-prototype objects and Symbol inside array skipped safely */
test("47. Null-prototype objects and Symbol inside array skipped safely", () => {
    const nullProto = Object.create(null);
    nullProto.x = 1;
    const df = $df.dataFrame({ a: [[10, nullProto, 20, Symbol("s"), 30]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Null-proto and Symbol skipped");
});

/** 48. Numeric strings, booleans, empty strings inside array */
test("48. Numeric strings, booleans, empty strings inside array", () => {
    const df = $df.dataFrame({ a: [["10", "20", true, false, "", 30, 50]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 19.222382786741086, 1e-12, "Numeric strings/booleans coerced by toValidNumber");
});

/** 49. Non-array complex scalar rows return null */
test("49. Non-array complex scalar rows return null", () => {
    const df = $df.dataFrame(
        { a: [new Map([[1, 2]]), new Set([1, 2]), new Date(0), /abc/, () => 1] },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, null, null, null], "Complex scalar rows return null");
});

/** 50. Remaining integer TypedArray variants with ObjectType */
test("50. Remaining integer TypedArray variants with ObjectType", () => {
    const df = $df.dataFrame(
        {
            a: [
                new Int8Array([10, 20, 30]),
                new Uint8ClampedArray([10, 20, 30]),
                new Int16Array([10, 20, 30]),
                new Uint16Array([10, 20, 30]),
                new Uint32Array([10, 20, 30]),
            ],
        },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    for (let i = 0; i < 5; i++) {
        assertApproxEqual(res[i], 10, 1e-12, `TypedArray variant ${i}`);
    }
});

/** 51. Empty subarray with non-zero byteOffset returns 0 */
test("51. Empty subarray with non-zero byteOffset returns 0", () => {
    const buf = new Float64Array([10, 20, 30]);
    const sub = buf.subarray(2, 2);
    assert(sub.byteOffset > 0, "Expected non-zero byteOffset");
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Empty subarray with byteOffset > 0");
});

/** 52. Single-element subarray with non-zero byteOffset returns 0 */
test("52. Single-element subarray with non-zero byteOffset returns 0", () => {
    const buf = new Float64Array([10, 20, 30]);
    const sub = buf.subarray(1, 2);
    assert(sub.byteOffset > 0, "Expected non-zero byteOffset");
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Single-element subarray with byteOffset > 0");
});

/** 53. Shared array reference across multiple rows (unchanged) */
test("53. Shared array reference across multiple rows (unchanged)", () => {
    const shared = [10, 20, 30];
    const df = $df.dataFrame({ a: [shared, shared, shared] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Shared row 0");
    assertApproxEqual(res[1], 10, 1e-12, "Shared row 1");
    assertApproxEqual(res[2], 10, 1e-12, "Shared row 2");
    assertDeepEqual(shared, [10, 20, 30], "Shared array unchanged");
});

/** 54. Empty result after filter() and empty df.slice(2, 2) */
test("54. Empty result after filter() and empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[10, 20], [30, 40], [50, 60]] });
    const filtered = df.filter($df.col("id").gt(99)).select($df.col("a").arr.std().alias("s")).toDict().s;
    const sliced = df.slice(2, 2).select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(filtered, [], "Empty filter result");
    assertDeepEqual(sliced, [], "Empty slice(2, 2) result");
});

/** 55. Multiple arr.std() calls in a single select() on different columns */
test("55. Multiple arr.std() calls in a single select() on different columns", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]], b: [[2, 4]] });
    const out = df
        .select($df.col("a").arr.std().alias("sa"), $df.col("b").arr.std().alias("sb"))
        .toDict();
    assertApproxEqual(out.sa[0], 10, 1e-12, "sa");
    assertApproxEqual(out.sb[0], Math.SQRT2, 1e-12, "sb");
});

/** 56. Chaining arr.splice(1, 1).arr.std() */
test("56. Chaining arr.splice(1, 1).arr.std()", () => {
    const df = $df.dataFrame({ a: [[10, 999, 20, 30]] });
    const res = df.select($df.col("a").arr.splice(1, 1).arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Chained arr.splice(1, 1).arr.std()");
});

/** 57. Repeated evaluation on the same DataFrame is idempotent */
test("57. Repeated evaluation on the same DataFrame is idempotent", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30], [2, 4]] });
    const r1 = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    const r2 = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(r1, Array.from(r2 as any), "Repeated evaluation is idempotent");
});

/** 58. Single valid number after skipping null, undefined, NaN, and Infinity returns 0 */
test("58. Single valid number after skipping null, undefined, NaN, and Infinity returns 0", () => {
    const df = $df.dataFrame({ a: [[null, NaN, 42, Infinity, -Infinity, undefined]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Single valid number among invalids");
});

/** 59. All-invalid mixed array (null, undefined, NaN, Infinity, -Infinity) returns 0 */
test("59. All-invalid mixed array (null, undefined, NaN, Infinity, -Infinity) returns 0", () => {
    const df = $df.dataFrame({ a: [[null, undefined, NaN, Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "All-invalid mixed array");
});

/** 60. Float64Array and Float32Array containing NaN, Infinity, and -Infinity */
test("60. Float64Array and Float32Array containing NaN, Infinity, and -Infinity", () => {
    const df = $df.dataFrame({
        a: [
            new Float64Array([10, NaN, Infinity, 20, -Infinity, 30]),
            new Float32Array([10, NaN, Infinity, 20, -Infinity, 30]),
        ],
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Float64Array skips NaN/Infinity");
    assertApproxEqual(res[1], 10, 1e-6, "Float32Array skips NaN/Infinity");
});

/** 61. BigInt64Array and BigUint64Array */
test("61. BigInt64Array and BigUint64Array", () => {
    const df = $df.dataFrame({
        a: [
            new BigInt64Array([10n, 20n, 30n]),
            new BigUint64Array([10n, 20n, 30n]),
        ],
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "BigInt64Array");
    assertApproxEqual(res[1], 10, 1e-12, "BigUint64Array");
});

/** 62. Uint32Array with values > 2^31 - 1 */
test("62. Uint32Array with values > 2^31 - 1", () => {
    const df = $df.dataFrame({
        a: [new Uint32Array([3_000_000_000, 3_000_000_010, 3_000_000_020])],
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-9, "Uint32Array > 2^31 - 1");
});

/** 63. DataView and ArrayBuffer return null */
test("63. DataView and ArrayBuffer return null", () => {
    const buf = new ArrayBuffer(16);
    const dv = new DataView(buf);
    const df = $df.dataFrame({ a: [dv, buf] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertDeepEqual(res, [null, null], "DataView and ArrayBuffer return null");
});

/** 64. Very small magnitude (1e-100) without underflowing to 0 */
test("64. Very small magnitude (1e-100) without underflowing to 0", () => {
    const df = $df.dataFrame({ a: [[1e-100, 2e-100, 3e-100]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 1e-100, 1e-112, "Very small magnitude 1e-100");
});

/** 65. Very large magnitude (1e100) without overflowing to Infinity */
test("65. Very large magnitude (1e100) without overflowing to Infinity", () => {
    const df = $df.dataFrame({ a: [[1e100, 2e100, 3e100]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 1e100, 1e88, "Very large magnitude 1e100");
});

/** 66. Extreme alternating MAX_SAFE_INTEGER and MIN_SAFE_INTEGER */
test("66. Extreme alternating MAX_SAFE_INTEGER and MIN_SAFE_INTEGER", () => {
    const max = Number.MAX_SAFE_INTEGER;
    const min = Number.MIN_SAFE_INTEGER;
    const df = $df.dataFrame({ a: [[min, max]] });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], max * Math.SQRT2, max * 1e-12, "MIN_SAFE_INTEGER and MAX_SAFE_INTEGER");
});

/** 67. Array subclass and Proxy-wrapped Array */
test("67. Array subclass and Proxy-wrapped Array", () => {
    class MyArray extends Array<number> {}
    const sub = new MyArray(10, 20, 30);
    const proxied = new Proxy([10, 20, 30], {});
    const df = $df.dataFrame({ a: [sub, proxied] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Array subclass");
    assertApproxEqual(res[1], 10, 1e-12, "Proxy-wrapped Array");
});

/** 68. Boxed Number objects and custom valueOf() inside array */
test("68. Boxed Number objects and custom valueOf() inside array", () => {
    const customObj = { valueOf: () => 20 };
    const df = $df.dataFrame({ a: [[new Number(10), customObj, 30]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10 * Math.SQRT2, 1e-12, "Boxed Number unboxed; plain valueOf() object skipped");
});

/** 69. Non-coercible strings ("abc", "NaN", "Infinity") skipped safely */
test("69. Non-coercible strings (\"abc\", \"NaN\", \"Infinity\") skipped safely", () => {
    const df = $df.dataFrame({ a: [[10, "abc", "NaN", "Infinity", "-Infinity", 20, 30]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.std().alias("s")).toDict().s;
    assertApproxEqual(res[0], 10, 1e-12, "Non-finite / non-numeric strings skipped");
});

/** 70. arr.std() directly inside groupBy().agg() */
test("70. arr.std() directly inside groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], a: [[10, 20, 30], [2, 4], [5, 5]] });
    const aggOut = df
        .groupBy("g")
        .agg($df.col("a").arr.std().mean().alias("meanStd"))
        .sort({ by: "g" })
        .toDict();
    assertApproxEqual(aggOut.meanStd[0], Math.SQRT2 / 2, 1e-12, "Direct groupBy a");
    assertApproxEqual(aggOut.meanStd[1], 10, 1e-12, "Direct groupBy b");
});

/** 71. arr.std() directly inside .over() */
test("71. arr.std() directly inside .over()", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], a: [[10, 20, 30], [2, 4], [5, 5]] });
    const winOut = df
        .withColumns($df.col("a").arr.std().mean().over("g").alias("gMeanStd"))
        .toDict();
    assertApproxEqual(winOut.gMeanStd[0], 10, 1e-12, "Direct over() b");
    assertApproxEqual(winOut.gMeanStd[1], Math.SQRT2 / 2, 1e-12, "Direct over() a");
    assertApproxEqual(winOut.gMeanStd[2], Math.SQRT2 / 2, 1e-12, "Direct over() a[2]");
});
