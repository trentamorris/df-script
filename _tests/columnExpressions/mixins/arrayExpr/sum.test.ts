import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/sum.test.ts...");

/** 1. Empty array returns null */
test("1. Empty array returns null", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Empty array");
});

/** 2. Single positive element */
test("2. Single positive element", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [42], "Single positive element");
});

/** 3. Single negative element */
test("3. Single negative element", () => {
    const df = $df.dataFrame({ a: [[-7.5]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [-7.5], "Single negative element");
});

/** 4. Positive integers */
test("4. Positive integers", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [15], "Positive integers");
});

/** 5. Negative integers */
test("5. Negative integers", () => {
    const df = $df.dataFrame({ a: [[-10, -20, -5]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [-35], "Negative integers");
});

/** 6. Mixed positive and negative integers summing to zero */
test("6. Mixed positive and negative integers summing to zero", () => {
    const df = $df.dataFrame({ a: [[-5, 10, -3, -2]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Mixed summing to zero");
});

/** 7. Basic floating point sum */
test("7. Basic floating point sum", () => {
    const df = $df.dataFrame({ a: [[0.1, 0.2]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertApproxEqual(res[0] as number, 0.3, 1e-12, "Basic float sum");
});

/** 8. Neumaier compensated summation precision */
test("8. Neumaier compensated summation precision", () => {
    const df = $df.dataFrame({ a: [[1, 1e100, 1, -1e100]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertEqual(res[0], 2, "Neumaier precision cancels large opposite terms");
});

/** 9. Zero and negative zero */
test("9. Zero and negative zero", () => {
    const df = $df.dataFrame({ a: [[0, -0, 0, -0]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertEqual(res[0] === 0, true, "0 and -0 sum equals 0");
});

/** 10. NaN values are ignored when valid numbers exist */
test("10. NaN values are ignored when valid numbers exist", () => {
    const df = $df.dataFrame({ a: [[1, NaN, 2, NaN, 3]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [6], "NaN ignored with valid numbers");
});

/** 11. All-NaN array returns null */
test("11. All-NaN array returns null", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN, NaN]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "All NaN returns null");
});

/** 12. Positive Infinity is ignored by toValidNumber */
test("12. Positive Infinity is ignored by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[1, Infinity, 2]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [3], "Positive Infinity ignored");
});

/** 13. Negative Infinity is ignored by toValidNumber */
test("13. Negative Infinity is ignored by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[1, -Infinity, 2]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [3], "Negative Infinity ignored");
});

/** 14. Only Infinity and negative Infinity yields null */
test("14. Only Infinity and negative Infinity yields null", () => {
    const df = $df.dataFrame({ a: [[Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Only non-finite values returns null");
});

/** 15. All-null inner array returns null */
test("15. All-null inner array returns null", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "All-null inner array");
});

/** 16. All-undefined inner array returns null */
test("16. All-undefined inner array returns null", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "All-undefined inner array");
});

/** 17. Mixed null, undefined, and numbers */
test("17. Mixed null, undefined, and numbers", () => {
    const df = $df.dataFrame({ a: [[null, 4, undefined, 6, null]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [10], "Mixed null/undefined/numbers");
});

/** 18. Sparse array holes are ignored */
test("18. Sparse array holes are ignored", () => {
    const sparse = [2, , , 8, , 5];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [15], "Sparse holes ignored");
});

/** 19. Frozen array works without mutation */
test("19. Frozen array works without mutation", () => {
    const frozen = Object.freeze([10, 20, 30]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [60], "Frozen array");
});

/** 20. Mutable input array is not mutated */
test("20. Mutable input array is not mutated", () => {
    const arr = [3, 1, 4, 1, 5];
    const df = $df.dataFrame({ a: [arr] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [14], "Mutable array sum");
    assertDeepEqual(arr, [3, 1, 4, 1, 5], "Mutable array unchanged");
});

/** 21. Null row propagates null */
test("21. Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], null, [3, 4]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [3, null, 7], "Null row");
});

/** 22. Undefined row propagates null */
test("22. Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], undefined, [3, 4]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [3, null, 7], "Undefined row");
});

/** 23. Non-array scalar values return null */
test("23. Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[1, 2], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [3, null, null, null, null], "Non-array scalars");
});

/** 24. Array-like plain object is not treated as array */
test("24. Array-like plain object is not treated as array", () => {
    const df = $df.dataFrame({ a: [{ 0: 1, 1: 2, length: 2 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Array-like plain object");
});

/** 25. Int32Array */
test("25. Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([-10, 20, 30])] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [40], "Int32Array");
});

/** 26. Float64Array */
test("26. Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, 2.5, 3.0])] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [7], "Float64Array");
});

/** 27. Uint8Array */
test("27. Uint8Array", () => {
    const df = $df.dataFrame({ a: [new Uint8Array([10, 20, 255])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [285], "Uint8Array");
});

/** 28. BigInt64Array and BigUint64Array */
test("28. BigInt64Array and BigUint64Array", () => {
    const df = $df.dataFrame({
        a: [new BigInt64Array([-5n, 10n, 15n]), new BigUint64Array([10n, 20n])]
    });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [20, 30], "BigInt64Array and BigUint64Array");
});

/** 29. Subarray with non-zero byteOffset and buffer immutability */
test("29. Subarray with non-zero byteOffset and buffer immutability", () => {
    const buf = new Int32Array([100, 10, 20, 30, 200]);
    const sub = buf.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [60], "Subarray non-zero byteOffset");
    assertDeepEqual(Array.from(buf), [100, 10, 20, 30, 200], "Underlying buffer unchanged");
});

/** 30. Empty TypedArray returns null */
test("30. Empty TypedArray returns null", () => {
    const df = $df.dataFrame({ a: [new Float64Array(0)] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Empty TypedArray");
});

/** 31. 0-row DataFrame returns empty column */
test("31. 0-row DataFrame returns empty column", () => {
    const df = $df.dataFrame({ a: [] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 32. All-null column */
test("32. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, null], "All-null column");
});

/** 33. All-empty arrays column */
test("33. All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, null], "All-empty column");
});

/** 34. Ragged multi-row DataFrame */
test("34. Ragged multi-row DataFrame", () => {
    const df = $df.dataFrame({ a: [[1], [2, 3, 4], [], [10, -5], null] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [1, 9, null, 5, null], "Ragged multi-row");
});

/** 35. df.slice(1, 3) preserves sums for sliced rows */
test("35. df.slice(1, 3) preserves sums for sliced rows", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6], [7, 8]] });
    const res = df.slice(1, 3).select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [7, 11], "df.slice(1, 3)");
});

/** 36. Default column name without alias */
test("36. Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
    const res = df.select($df.col("a").arr.sum()).toDict().a;
    assertDeepEqual(res, [6, 9], "Default column name");
});

/** 37. withColumns preserves existing columns */
test("37. withColumns preserves existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[10, 20], [30, 40]] });
    const out = df.withColumns($df.col("a").arr.sum().alias("total")).toDict();
    assertDeepEqual(out.id, [1, 2], "withColumns id");
    assertDeepEqual(out.total, [30, 70], "withColumns total");
});

/** 38. filter predicate using arr.sum() */
test("38. filter predicate using arr.sum()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 2], [10, 20], [3, 4]] });
    const out = df.filter($df.col("a").arr.sum().gt(10)).toDict();
    assertDeepEqual(out.id, [2], "filter predicate");
});

/** 39. groupBy aggregation on arr.sum() */
test("39. groupBy aggregation on arr.sum()", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        a: [[1, 2], [10], [3, 4], [5, 5]]
    });
    const out = df.groupBy("g")
        .agg($df.col("a").arr.sum().sum().alias("total"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(out.g, ["a", "b"], "groupBy keys");
    assertDeepEqual(out.total, [20, 10], "groupBy sums");
});

/** 40. Window function .over() */
test("40. Window function .over()", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b"],
        a: [[1, 2], [3, 4], [5, 6]]
    });
    const out = df.withColumns(
        $df.col("a").arr.sum().sum().over("g").alias("g_sum")
    ).toDict();
    assertDeepEqual(out.g_sum, [10, 10, 11], "Window .over()");
});

/** 41. Chaining arithmetic after arr.sum() */
test("41. Chaining arithmetic after arr.sum()", () => {
    const df = $df.dataFrame({ a: [[2, 3], [4, 6]] });
    const res = df.select($df.col("a").arr.sum().mul(2).add(1).alias("res")).toDict().res;
    assertDeepEqual(res, [11, 21], "Chaining arithmetic");
});

/** 42. Large 120k element array */
test("42. Large 120k element array", () => {
    const big = new Array<number>(120000);
    for (let i = 0; i < 120000; i++) {
        big[i] = 1;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [120000], "120k element array");
});

/** 43. Overflow to Infinity and -Infinity */
test("43. Overflow to Infinity and -Infinity", () => {
    const df = $df.dataFrame({
        a: [
            [Number.MAX_VALUE, Number.MAX_VALUE],
            [-Number.MAX_VALUE, -Number.MAX_VALUE]
        ]
    });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertEqual(res[0], Infinity, "Overflow to Infinity");
    assertEqual(res[1], -Infinity, "Overflow to -Infinity");
});

/** 44. 120,000 non-binary-exact floats (0.1) Neumaier precision */
test("44. 120,000 non-binary-exact floats (0.1) Neumaier precision", () => {
    const big = new Array<number>(120000);
    for (let i = 0; i < 120000; i++) {
        big[i] = 0.1;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertApproxEqual(res[0], 12000, 1e-8, "120k 0.1 floats Neumaier precision");
});

/** 45. Subnormal numbers (Number.MIN_VALUE) */
test("45. Subnormal numbers (Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ a: [[Number.MIN_VALUE, Number.MIN_VALUE, Number.MIN_VALUE]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertEqual(res[0], Number.MIN_VALUE * 3, "Subnormal numbers");
});

/** 46. Single valid value among null, undefined, NaN, ±Infinity */
test("46. Single valid value among null, undefined, NaN, ±Infinity", () => {
    const df = $df.dataFrame({ a: [[null, undefined, NaN, Infinity, -Infinity, 7]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [7], "Single valid value among invalids");
});

/** 47. All-invalid mixed array returns null */
test("47. All-invalid mixed array returns null", () => {
    const df = $df.dataFrame({ a: [[null, undefined, NaN, Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "All-invalid mixed array");
});

/** 48. Float64Array with NaN, Infinity, and all-NaN */
test("48. Float64Array with NaN, Infinity, and all-NaN", () => {
    const df = $df.dataFrame({
        a: [
            new Float64Array([1.5, NaN, 2.5]),
            new Float64Array([3, Infinity, -Infinity, 4]),
            new Float64Array([NaN, NaN])
        ]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [4, 7, null], "Float64Array edge cases");
});

/** 49. Float32Array with NaN, Infinity, and all-NaN */
test("49. Float32Array with NaN, Infinity, and all-NaN", () => {
    const df = $df.dataFrame({
        a: [
            new Float32Array([1.5, NaN, 2.5]),
            new Float32Array([3, Infinity, -Infinity, 4]),
            new Float32Array([NaN, NaN])
        ]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [4, 7, null], "Float32Array edge cases");
});

/** 50. Int8Array TypedArray */
test("50. Int8Array TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int8Array([-128, 127, 1])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Int8Array");
});

/** 51. Uint8ClampedArray TypedArray */
test("51. Uint8ClampedArray TypedArray", () => {
    const df = $df.dataFrame({ a: [new Uint8ClampedArray([0, 128, 255])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [383], "Uint8ClampedArray");
});

/** 52. Int16Array TypedArray */
test("52. Int16Array TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int16Array([-32768, 32767, 1])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [0], "Int16Array");
});

/** 53. Uint16Array TypedArray */
test("53. Uint16Array TypedArray", () => {
    const df = $df.dataFrame({ a: [new Uint16Array([0, 30000, 65535])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [95535], "Uint16Array");
});

/** 54. Uint32Array with values > 2^31 - 1 */
test("54. Uint32Array with values > 2^31 - 1", () => {
    const df = $df.dataFrame({ a: [new Uint32Array([3000000000, 4000000000])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [7000000000], "Uint32Array > 2^31 - 1");
});

/** 55. Empty subarray with non-zero byteOffset */
test("55. Empty subarray with non-zero byteOffset", () => {
    const buf = new Int32Array([10, 20, 30, 40]);
    const sub = buf.subarray(2, 2);
    assert(sub.byteOffset > 0, "subarray byteOffset should be > 0");
    const df = $df.dataFrame({ a: [sub] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Empty subarray with non-zero byteOffset");
});

/** 56. Single-element subarray with non-zero byteOffset */
test("56. Single-element subarray with non-zero byteOffset", () => {
    const buf = new Int32Array([10, 20, 30, 40]);
    const sub = buf.subarray(2, 3);
    assert(sub.byteOffset > 0, "subarray byteOffset should be > 0");
    const df = $df.dataFrame({ a: [sub] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [30], "Single-element subarray with non-zero byteOffset");
});

/** 57. DataView and ArrayBuffer return null */
test("57. DataView and ArrayBuffer return null", () => {
    const ab = new ArrayBuffer(8);
    const dv = new DataView(ab);
    const df = $df.dataFrame({ a: [dv, ab] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null, null], "DataView and ArrayBuffer");
});

/** 58. Null-prototype object, Symbol, and non-numeric strings skipped safely */
test("58. Null-prototype object, Symbol, and non-numeric strings skipped safely", () => {
    const nullProto = Object.create(null);
    const df = $df.dataFrame({
        a: [[nullProto, Symbol("x"), "abc", 10, 5]]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [15], "Null-proto, Symbol, non-numeric strings skipped");
});

/** 59. Coercible primitives inside array (numeric strings, booleans, empty string) */
test("59. Coercible primitives inside array (numeric strings, booleans, empty string)", () => {
    const df = $df.dataFrame({
        a: [["3", true, false, "", 4]]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [8], "Coercible primitives inside array");
});

/** 60. Boxed Number and custom valueOf() inside array */
test("60. Boxed Number and custom valueOf() inside array", () => {
    const custom = { valueOf: () => 5 };
    const df = $df.dataFrame({
        a: [[new Number(2), custom, 3]]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [5], "Boxed Number unboxed and custom valueOf() plain object skipped");
});

/** 61. Non-array complex scalar rows (Map, Set, Date, RegExp, Function) return null */
test("61. Non-array complex scalar rows (Map, Set, Date, RegExp, Function) return null", () => {
    const df = $df.dataFrame({
        a: [new Map(), new Set([1, 2]), new Date(0), /abc/, () => 1]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, null, null, null], "Complex scalar rows");
});

/** 62. Array subclass */
test("62. Array subclass", () => {
    class MyArray extends Array<number> {}
    const sub = new MyArray(10, 20, 30);
    const df = $df.dataFrame({ a: [sub] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [60], "Array subclass");
});

/** 63. Proxy-wrapped Array */
test("63. Proxy-wrapped Array", () => {
    const proxied = new Proxy([4, 5, 6], {});
    const df = $df.dataFrame({ a: [proxied] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [15], "Proxy-wrapped Array");
});

/** 64. Shared array reference across multiple rows (unchanged) */
test("64. Shared array reference across multiple rows (unchanged)", () => {
    const shared = [2, 3, 4];
    const df = $df.dataFrame({ a: [shared, shared, shared] });
    const res = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [9, 9, 9], "Shared array reference sums");
    assertDeepEqual(shared, [2, 3, 4], "Shared array reference unchanged");
});

/** 65. Empty result after filter() */
test("65. Empty result after filter()", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4]] });
    const res = df.filter($df.col("a").arr.sum().gt(100)).select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [], "Empty result after filter()");
});

/** 66. Empty df.slice(2, 2) */
test("66. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.slice(2, 2).select($df.col("a").arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [], "Empty df.slice(2, 2)");
});

/** 67. Multiple arr.sum() calls in a single select() */
test("67. Multiple arr.sum() calls in a single select()", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4]], b: [[10, 20], [30, 40]] });
    const out = df.select(
        $df.col("a").arr.sum().alias("sa"),
        $df.col("b").arr.sum().alias("sb")
    ).toDict();
    assertDeepEqual(out.sa, [3, 7], "Multiple arr.sum() sa");
    assertDeepEqual(out.sb, [30, 70], "Multiple arr.sum() sb");
});

/** 68. Chaining arr.splice(1, 1).arr.sum() */
test("68. Chaining arr.splice(1, 1).arr.sum()", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30], [1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.splice(1, 1).arr.sum().alias("s")).toDict().s;
    assertDeepEqual(res, [40, 8], "Chaining arr.splice(1, 1).arr.sum()");
});

/** 69. Repeated evaluation idempotency */
test("69. Repeated evaluation idempotency", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
    const r1 = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    const r2 = df.select($df.col("a").arr.sum().alias("s")).toDict().s;
    const v2 = ArrayBuffer.isView(r2) ? Array.from(r2 as any) : r2;
    assertDeepEqual(r1, [6, 9], "First evaluation");
    assertDeepEqual(v2, [6, 9], "Repeated evaluation idempotency");
});
