import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/variance.test.ts...");

/** 1. Empty array returns 0 */
test("1. Empty array returns 0", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [0], "Empty array variance");
});

/** 2. Single element array returns 0 */
test("2. Single element array returns 0", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [0], "Single element variance");
});

/** 3. Constant values return 0 */
test("3. Constant values return 0", () => {
    const df = $df.dataFrame({ a: [[5, 5, 5, 5]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [0], "Constant values variance");
});

/** 4. Basic sample variance (ddof = 1) */
test("4. Basic sample variance (ddof = 1)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 2.5, 1e-12, "Sample variance of [1,2,3,4,5]");
});

/** 5. Two-element sample variance */
test("5. Two-element sample variance", () => {
    const df = $df.dataFrame({ a: [[4, 5]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 0.5, 1e-12, "Sample variance of [4,5]");
});

/** 6. Negative numbers */
test("6. Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-5, -3, -1, 1, 3, 5]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 14, 1e-12, "Negative numbers variance");
});

/** 7. Floating-point precision */
test("7. Floating-point precision", () => {
    const df = $df.dataFrame({ a: [[0.1, 0.2, 0.3]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 0.01, 1e-12, "Floating-point variance");
});

/** 8. Positive and negative zero */
test("8. Positive and negative zero", () => {
    const df = $df.dataFrame({ a: [[0, -0, 0]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res[0], 0, "Zero and -0 variance");
});

/** 9. NaN values are skipped */
test("9. NaN values are skipped", () => {
    const df = $df.dataFrame({ a: [[1, NaN, 3]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 2, 1e-12, "NaN skipped variance");
});

/** 10. All-NaN array returns 0 */
test("10. All-NaN array returns 0", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN, NaN]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res[0], 0, "All-NaN variance");
});

/** 11. Infinity is skipped by toValidNumber */
test("11. Infinity is skipped by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[1, Infinity, 2]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 0.5, 1e-12, "Infinity skipped variance");
});

/** 12. Negative Infinity is skipped by toValidNumber */
test("12. Negative Infinity is skipped by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[1, -Infinity, 2]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 0.5, 1e-12, "-Infinity skipped variance");
});

/** 13. All-null inner array returns 0 */
test("13. All-null inner array returns 0", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res[0], 0, "All-null inner array");
});

/** 14. All-undefined inner array returns 0 */
test("14. All-undefined inner array returns 0", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined, undefined]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res[0], 0, "All-undefined inner array");
});

/** 15. Mixed null and undefined skipped */
test("15. Mixed null and undefined skipped", () => {
    const df = $df.dataFrame({ a: [[1, null, 3, undefined, 5]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Mixed null and undefined skipped");
});

/** 16. Sparse array holes skipped */
test("16. Sparse array holes skipped", () => {
    const sparse = [1, , , 3, , 5];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Sparse holes skipped");
});

/** 17. Frozen input array immutability */
test("17. Frozen input array immutability", () => {
    const frozen = Object.freeze([2, 4, 6]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Frozen array variance");
    assertDeepEqual([...frozen], [2, 4, 6], "Frozen array unchanged");
});

/** 18. Mutable input array is not mutated */
test("18. Mutable input array is not mutated", () => {
    const arr = [10, 2, 8];
    const df = $df.dataFrame({ a: [arr] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 17.333333333333332, 1e-12, "Mutable array variance");
    assertDeepEqual(arr, [10, 2, 8], "Mutable array unchanged");
});

/** 19. Null row propagates null */
test("19. Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 3], null, [2, 4]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [2, null, 2], "Null row propagates null");
});

/** 20. Undefined row propagates null */
test("20. Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 3], undefined, [2, 4]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [2, null, 2], "Undefined row propagates null");
});

/** 21. Non-array scalars return null */
test("21. Non-array scalars return null", () => {
    const df = $df.dataFrame({ a: [[1, 3], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [2, null, null, null, null], "Non-array scalars");
});

/** 22. Array-like plain object returns null */
test("22. Array-like plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ 0: 1, 1: 3, length: 2 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [null], "Array-like plain object");
});

/** 23. Int32Array support */
test("23. Int32Array support", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, 2, 3, 4, 5])] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 2.5, 1e-12, "Int32Array variance");
});

/** 24. Float64Array support */
test("24. Float64Array support", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, 2.5, 3.5])] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 1, 1e-12, "Float64Array variance");
});

/** 25. Uint8Array support */
test("25. Uint8Array support", () => {
    const df = $df.dataFrame({ a: [new Uint8Array([10, 20, 30])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 100, 1e-12, "Uint8Array variance");
});

/** 26. BigInt64Array support */
test("26. BigInt64Array support", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([1n, 2n, 3n, 4n, 5n])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 2.5, 1e-12, "BigInt64Array variance");
});

/** 27. BigUint64Array support */
test("27. BigUint64Array support", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([10n, 20n, 30n])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 100, 1e-12, "BigUint64Array variance");
});

/** 28. Non-zero byteOffset subarray + buffer immutability */
test("28. Non-zero byteOffset subarray + buffer immutability", () => {
    const backing = new Float64Array([99, 2, 4, 6, 99]);
    const sub = backing.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Subarray variance");
    assertDeepEqual(Array.from(backing), [99, 2, 4, 6, 99], "Backing buffer unchanged");
});

/** 29. Empty TypedArray returns 0 */
test("29. Empty TypedArray returns 0", () => {
    const df = $df.dataFrame({ a: [new Float64Array([])] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res[0], 0, "Empty TypedArray variance");
});

/** 30. Zero-row DataFrame */
test("30. Zero-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [], "Zero-row DataFrame");
});

/** 31. All-null column */
test("31. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [null, null, null], "All-null column");
});

/** 32. All-empty inner arrays column */
test("32. All-empty inner arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [0, 0, 0], "All-empty column");
});

/** 33. Ragged multi-row DataFrame */
test("33. Ragged multi-row DataFrame", () => {
    const df = $df.dataFrame({ a: [[], [10], [1, 3], [1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res[0], 0, "Ragged row 0");
    assertEqual(res[1], 0, "Ragged row 1");
    assertApproxEqual(res[2], 2, 1e-12, "Ragged row 2");
    assertApproxEqual(res[3], 2.5, 1e-12, "Ragged row 3");
});

/** 34. df.slice(1, 3) end-exclusive */
test("34. df.slice(1, 3) end-exclusive", () => {
    const df = $df.dataFrame({ a: [[1, 2], [2, 4], [1, 3], [10, 20]] });
    const res = df.slice(1, 3).select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 2, 1e-12, "Slice row 1");
    assertApproxEqual(res[1], 2, 1e-12, "Slice row 2");
    assertEqual(res.length, 2, "Slice length");
});

/** 35. Default column name without alias */
test("35. Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 3, 5]] });
    const res = df.select($df.col("a").arr.variance()).toDict().a;
    assertApproxEqual(res[0], 4, 1e-12, "Default column name");
});

/** 36. withColumns preserves existing columns */
test("36. withColumns preserves existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[1, 3], [2, 6]] });
    const out = df.withColumns($df.col("a").arr.variance().alias("v")).toDict();
    assertDeepEqual(out.id, [1, 2], "withColumns id preserved");
    assertApproxEqual(out.v[0], 2, 1e-12, "withColumns row 0");
    assertApproxEqual(out.v[1], 8, 1e-12, "withColumns row 1");
});

/** 37. filter predicate using .arr.variance() */
test("37. filter predicate using .arr.variance()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[5, 5], [1, 3], [1, 10]] });
    const out = df.filter($df.col("a").arr.variance().gt(1)).toDict();
    assertDeepEqual(out.id, [2, 3], "filter by variance > 1");
});

/** 38. groupBy aggregation with .arr.variance() */
test("38. groupBy aggregation with .arr.variance()", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], a: [[1, 3], [2, 4], [1, 5]] });
    const out = df
        .withColumns($df.col("a").arr.variance().alias("v"))
        .groupBy("g")
        .agg($df.col("v").sum().alias("sum_v"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(out.g, ["a", "b"], "groupBy keys sorted");
    assertApproxEqual(out.sum_v[0], 2, 1e-12, "groupBy a sum_v");
    assertApproxEqual(out.sum_v[1], 10, 1e-12, "groupBy b sum_v");
});

/** 39. Window function .over() */
test("39. Window function .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 3], [2, 4], [1, 5]] });
    const out = df
        .withColumns($df.col("a").arr.variance().sum().over("g").alias("win_v"))
        .toDict();
    assertApproxEqual(out.win_v[0], 4, 1e-12, "over row 0");
    assertApproxEqual(out.win_v[1], 4, 1e-12, "over row 1");
    assertApproxEqual(out.win_v[2], 8, 1e-12, "over row 2");
});

/** 40. Chaining arithmetic on .arr.variance() */
test("40. Chaining arithmetic on .arr.variance()", () => {
    const df = $df.dataFrame({ a: [[1, 3, 5]] });
    const res = df.select($df.col("a").arr.variance().mul(2).add(1).alias("v")).toDict().v;
    assertApproxEqual(res[0], 9, 1e-12, "Chained arithmetic");
});

/** 41. Large 120k element array */
test("41. Large 120k element array", () => {
    const big = new Float64Array(120_000);
    for (let i = 0; i < big.length; i++) {
        big[i] = i % 2 === 0 ? 0 : 2;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 120_000 / 119_999, 1e-9, "120k element variance");
});

/** 42. Large offset Welford stability */
test("42. Large offset Welford stability", () => {
    const df = $df.dataFrame({ a: [[1e9 + 1, 1e9 + 2, 1e9 + 3]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 1, 1e-9, "Large offset Welford stability");
});

/** 43. Constant Number.MAX_VALUE array returns 0 */
test("43. Constant Number.MAX_VALUE array returns 0", () => {
    const df = $df.dataFrame({ a: [[Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res[0], 0, "Constant Number.MAX_VALUE variance is 0");
});

/** 44. Constant 0.1 repeated 120k times returns ~0 (never negative or NaN) */
test("44. Constant 0.1 repeated 120k times returns ~0 (never negative or NaN)", () => {
    const arr = new Float64Array(120_000);
    arr.fill(0.1);
    const df = $df.dataFrame({ a: [arr] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assert(!Number.isNaN(res[0]), "Constant 0.1 variance is not NaN");
    assert(res[0] >= 0, "Constant 0.1 variance is non-negative");
    assertApproxEqual(res[0], 0, 1e-12, "Constant 0.1 variance is ~0");
});

/** 45. Subnormal numbers, 1e-100, and 1e100 */
test("45. Subnormal numbers, 1e-100, and 1e100", () => {
    const sub = Number.MIN_VALUE;
    const df = $df.dataFrame({
        a: [
            [sub, sub * 3],
            [1e-100, 3e-100],
            [1e100, 3e100],
        ],
    });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assert(res[0] >= 0 && Number.isFinite(res[0]), "Subnormal variance is finite and non-negative");
    assertApproxEqual(res[1], 2e-200, 1e-210, "1e-100 scale variance");
    assertApproxEqual(res[2], 2e200, 1e190, "1e100 scale variance");
});

/** 46. Scale equivariance and shift invariance */
test("46. Scale equivariance and shift invariance", () => {
    const base = [1, 2, 4, 8];
    const k = 3;
    const c = 100;
    const transformed = base.map((x) => k * x + c);
    const df = $df.dataFrame({ a: [base, transformed] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[1], k * k * res[0], 1e-9, "Var(k*x + c) = k^2 * Var(x)");
});

/** 47. Order/permutation invariance with extreme outlier */
test("47. Order/permutation invariance with extreme outlier", () => {
    const a1 = [1, 2, 3, 1e8, 4];
    const a2 = [1e8, 4, 1, 3, 2];
    const df = $df.dataFrame({ a: [a1, a2] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], res[1], Math.abs(res[0]) * 1e-12, "Permutation invariance with outlier");
});

/** 48. Result of [-0, -0, -0] is +0 */
test("48. Result of [-0, -0, -0] is +0", () => {
    const df = $df.dataFrame({ a: [[-0, -0, -0]] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assert(Object.is(res[0], 0), "Variance of [-0, -0, -0] is +0");
});

/** 49. Consistency with arr.std(): variance === std^2 */
test("49. Consistency with arr.std(): variance === std^2", () => {
    const df = $df.dataFrame({ a: [[2, 4, 4, 4, 5, 5, 7, 9]] });
    const out = df.select(
        $df.col("a").arr.variance().alias("v"),
        $df.col("a").arr.std().alias("s")
    ).toDict();
    assertApproxEqual(out.v[0], out.s[0] * out.s[0], 1e-12, "variance === std^2");
});

/** 50. Single valid number among invalids and all-invalid mixed array both return 0 */
test("50. Single valid number among invalids and all-invalid mixed array both return 0", () => {
    const df = $df.dataFrame(
        {
            a: [
                [null, NaN, "bad", 42, undefined],
                [null, NaN, "bad", undefined],
            ],
        },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [0, 0], "Single valid and all-invalid arrays return 0");
});

/** 51. Float64Array and Float32Array containing NaN, Infinity, -Infinity */
test("51. Float64Array and Float32Array containing NaN, Infinity, -Infinity", () => {
    const df = $df.dataFrame(
        {
            a: [
                new Float64Array([1, NaN, 3, Infinity, -Infinity]),
                new Float32Array([2, NaN, 4, Infinity]),
            ],
        },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 2, 1e-12, "Float64Array skips NaN/Inf");
    assertApproxEqual(res[1], 2, 1e-6, "Float32Array skips NaN/Inf");
});

/** 52. Remaining integer TypedArrays */
test("52. Remaining integer TypedArrays", () => {
    const df = $df.dataFrame(
        {
            a: [
                new Int8Array([-2, 0, 2]),
                new Uint8ClampedArray([0, 2, 4]),
                new Int16Array([-10, 0, 10]),
                new Uint16Array([10, 20, 30]),
                new Uint32Array([3_000_000_000, 3_000_000_002, 3_000_000_004]),
            ],
        },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Int8Array variance");
    assertApproxEqual(res[1], 4, 1e-12, "Uint8ClampedArray variance");
    assertApproxEqual(res[2], 100, 1e-12, "Int16Array variance");
    assertApproxEqual(res[3], 100, 1e-12, "Uint16Array variance");
    assertApproxEqual(res[4], 4, 1e-9, "Uint32Array > 2^31 - 1 variance");
});

/** 53. Empty and single-element subarrays with non-zero byteOffset */
test("53. Empty and single-element subarrays with non-zero byteOffset", () => {
    const buf = new Float64Array([10, 20, 30, 40]);
    const emptySub = buf.subarray(2, 2);
    const singleSub = buf.subarray(2, 3);
    assert(emptySub.byteOffset > 0 && singleSub.byteOffset > 0, "Subarrays have non-zero byteOffset");
    const df = $df.dataFrame({ a: [emptySub, singleSub] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [0, 0], "Empty and single-element subarrays return 0");
});

/** 54. DataView, ArrayBuffer, and complex non-array scalars return null */
test("54. DataView, ArrayBuffer, and complex non-array scalars return null", () => {
    const ab = new ArrayBuffer(8);
    const dv = new DataView(ab);
    const df = $df.dataFrame(
        {
            a: [dv, ab, { x: 1 }, new Date(0), /abc/],
        },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(res, [null, null, null, null, null], "Non-array complex values return null");
});

/** 55. Null-prototype object, Symbol, and non-numeric strings skipped safely */
test("55. Null-prototype object, Symbol, and non-numeric strings skipped safely", () => {
    const nullProto = Object.create(null);
    const df = $df.dataFrame(
        {
            a: [[1, nullProto, Symbol("s"), "abc", 3]],
        },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 2, 1e-12, "Null-proto, Symbol, and non-numeric string skipped");
});

/** 56. Coercible primitives, boxed Number, and valueOf() plain object inside array */
test("56. Coercible primitives, boxed Number, and valueOf() plain object inside array", () => {
    const withValueOf = { valueOf: () => 100 };
    const df = $df.dataFrame(
        {
            a: [[1, new Number(3), "5", withValueOf]],
        },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Boxed Number unboxed, string coerced, plain valueOf object skipped");
});

/** 57. Array subclass and Proxy-wrapped Array */
test("57. Array subclass and Proxy-wrapped Array", () => {
    class MyArray extends Array<number> {}
    const sub = new MyArray(1, 3, 5);
    const proxied = new Proxy([2, 4, 6], {});
    const df = $df.dataFrame({ a: [sub, proxied] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Array subclass variance");
    assertApproxEqual(res[1], 4, 1e-12, "Proxy-wrapped Array variance");
});

/** 58. Direct arr.variance() inside groupBy().agg() */
test("58. Direct arr.variance() inside groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], a: [[1, 3], [2, 6], [5, 5]] });
    const res = df.groupBy("g").agg($df.col("a").arr.variance().alias("v")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "Direct arr.variance() in groupBy().agg() returns 2 groups");
});

/** 59. Shared array reference across rows remains unchanged */
test("59. Shared array reference across rows remains unchanged", () => {
    const shared = [1, 3, 5];
    const df = $df.dataFrame({ a: [shared, shared] });
    const res = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Shared ref row 0");
    assertApproxEqual(res[1], 4, 1e-12, "Shared ref row 1");
    assertDeepEqual(shared, [1, 3, 5], "Shared array not mutated");
});

/** 60. Empty filter() result */
test("60. Empty filter() result", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[1, 2], [3, 4]] });
    const res = df.filter($df.col("id").gt(99)).select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res.length, 0, "Empty filter result length is 0");
});

/** 61. Empty df.slice(2, 2) result */
test("61. Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.slice(2, 2).select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertEqual(res.length, 0, "Empty slice(2, 2) result length is 0");
});

/** 62. Multiple arr.variance() calls in one select() */
test("62. Multiple arr.variance() calls in one select()", () => {
    const df = $df.dataFrame({ a: [[1, 3, 5]], b: [[2, 4, 6]] });
    const out = df.select(
        $df.col("a").arr.variance().alias("va"),
        $df.col("b").arr.variance().alias("vb")
    ).toDict();
    assertApproxEqual(out.va[0], 4, 1e-12, "Multiple select va");
    assertApproxEqual(out.vb[0], 4, 1e-12, "Multiple select vb");
});

/** 63. Chaining arr.splice(1, 1).arr.variance() */
test("63. Chaining arr.splice(1, 1).arr.variance()", () => {
    const df = $df.dataFrame({ a: [[1, 100, 3, 5]] });
    const res = df.select($df.col("a").arr.splice(1, 1).arr.variance().alias("v")).toDict().v;
    assertApproxEqual(res[0], 4, 1e-12, "Chained arr.splice(1, 1).arr.variance()");
});

/** 64. Repeated evaluation idempotency */
test("64. Repeated evaluation idempotency", () => {
    const df = $df.dataFrame({ a: [[1, 3, 5], [2, 6]] });
    const r1 = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    const r2 = df.select($df.col("a").arr.variance().alias("v")).toDict().v;
    assertDeepEqual(
        ArrayBuffer.isView(r1) ? Array.from(r1 as any) : r1,
        ArrayBuffer.isView(r2) ? Array.from(r2 as any) : r2,
        "Repeated evaluation produces identical results"
    );
});

console.log("Passed all columnExpressions/mixins/arrayExpr/variance.test.ts tests!");
