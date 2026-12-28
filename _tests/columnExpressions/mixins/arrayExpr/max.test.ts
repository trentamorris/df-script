import { $df, Object as ObjectType } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/max.test.ts...");

/** 1. Populated numeric array */
test("1. Populated numeric array", () => {
    const df = $df.dataFrame({ a: [[3, 1, 9, 2]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 9, "populated numeric array");
});

/** 2. Empty array */
test("2. Empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], null, "empty array");
});

/** 3. Single element array */
test("3. Single element array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 42, "single element array");
});

/** 4. All-null inner array */
test("4. All-null inner array", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], null, "all-null inner array");
});

/** 5. All-undefined inner array */
test("5. All-undefined inner array", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined]] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], null, "all-undefined inner array");
});

/** 6. Array with mixed nulls and numbers */
test("6. Array with mixed nulls and numbers", () => {
    const df = $df.dataFrame({ a: [[null, -5, undefined, 7, null, 2]] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 7, "mixed nulls and numbers");
});

/** 7. Null row */
test("7. Null row", () => {
    const df = $df.dataFrame({ a: [null] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], null, "null row");
});

/** 8. Undefined row */
test("8. Undefined row", () => {
    const df = $df.dataFrame({ a: [undefined] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], null, "undefined row");
});

/** 9. Non-array scalar rows */
test("9. Non-array scalar rows", () => {
    const df = $df.dataFrame({ a: [123, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertDeepEqual(res, [null, null, null, null], "non-array scalar rows");
});

/** 10. Sparse array with holes */
test("10. Sparse array with holes", () => {
    const sparse: (number | undefined)[] = [1, , , 15, , 3];
    const df = $df.dataFrame({ a: [sparse] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 15, "sparse array with holes");
});

/** 11. Frozen array */
test("11. Frozen array", () => {
    const frozen = Object.freeze([4, 12, 8]);
    const df = $df.dataFrame({ a: [frozen] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 12, "frozen array");
});

/** 12. Negative numbers */
test("12. Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-10, -3, -50, -1]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], -1, "negative numbers");
});

/** 13. Floating point numbers */
test("13. Floating point numbers", () => {
    const df = $df.dataFrame({ a: [[1.1, 1.05, 1.15, -2.5]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 1.15, "floating point numbers");
});

/** 14. +0 vs -0 */
test("14. +0 vs -0", () => {
    const df = $df.dataFrame({ a: [[-0, 0], [0, -0]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], -0, "-0 before +0");
    assertEqual(res[1], 0, "+0 before -0");
});

/** 15. NaN mixed with numbers (NaN ignored) */
test("15. NaN mixed with numbers (NaN ignored)", () => {
    const df = $df.dataFrame({ a: [[NaN, 5, NaN, 2]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 5, "NaN mixed with numbers");
});

/** 16. All-NaN array */
test("16. All-NaN array", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], null, "all-NaN array");
});

/** 17. Infinity and -Infinity */
test("17. Infinity and -Infinity", () => {
    const df = $df.dataFrame({ a: [[-Infinity, 0, Infinity], [-Infinity, -100], [-Infinity]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], Infinity, "includes Infinity");
    assertEqual(res[1], -100, "-Infinity with negative");
    assertEqual(res[2], -Infinity, "only -Infinity");
});

/** 18. Number.MAX_VALUE and Number.MIN_VALUE */
test("18. Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [[Number.MIN_VALUE, 0, Number.MAX_VALUE], [-Number.MAX_VALUE, Number.MIN_VALUE]] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], Number.MAX_VALUE, "MAX_VALUE");
    assertEqual(res[1], Number.MIN_VALUE, "MIN_VALUE vs -MAX_VALUE");
});

/** 19. BigInt array */
test("19. BigInt array", () => {
    const df = $df.dataFrame({ a: [[1n, 9007199254740995n, -5n]] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 9007199254740995n, "BigInt array");
});

/** 20. BigInt64Array and BigUint64Array */
test("20. BigInt64Array and BigUint64Array", () => {
    const bi64 = new BigInt64Array([-10n, 50n, 20n]);
    const bu64 = new BigUint64Array([10n, 100n, 20n]);
    const df = $df.dataFrame({ a: [bi64, bu64] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 50n, "BigInt64Array");
    assertEqual(res[1], 100n, "BigUint64Array");
});

/** 21. Int32Array and Float64Array */
test("21. Int32Array and Float64Array", () => {
    const i32 = new Int32Array([-2, 10, 4]);
    const f64 = new Float64Array([1.5, 9.25, 3.75]);
    const df = $df.dataFrame({ a: [i32, f64] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 10, "Int32Array");
    assertEqual(res[1], 9.25, "Float64Array");
});

/** 22. TypedArray subarray with non-zero byteOffset */
test("22. TypedArray subarray with non-zero byteOffset", () => {
    const buf = new Int32Array([999, 2, 8, 5, 888]);
    const sub = buf.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 8, "subarray with non-zero byteOffset");
});

/** 23. Empty TypedArray */
test("23. Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Float64Array(0)] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], null, "empty TypedArray");
});

/** 24. Strings array (lexicographical max) */
test("24. Strings array (lexicographical max)", () => {
    const df = $df.dataFrame({ a: [["banana", "apple", "cherry"]] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], "cherry", "strings array");
});

/** 25. Date array */
test("25. Date array", () => {
    const d1 = new Date("2020-01-01T00:00:00.000Z");
    const d2 = new Date("2025-06-15T00:00:00.000Z");
    const d3 = new Date("2022-03-10T00:00:00.000Z");
    const df = $df.dataFrame({ a: [[d1, d2, d3]] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual((res[0] as Date).getTime(), d2.getTime(), "Date array");
});

/** 26. Zero-row DataFrame */
test("26. Zero-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertDeepEqual(Array.from(res), [], "zero-row DataFrame");
});

/** 27. All-null column */
test("27. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] }, { a: ObjectType });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertDeepEqual(res, [null, null, null], "all-null column");
});

/** 28. All-empty arrays column */
test("28. All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertDeepEqual(res, [null, null, null], "all-empty column");
});

/** 29. df.slice(start, end) with end exclusive */
test("29. df.slice(start, end) with end exclusive", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 9], [4, 5], [10, 20]] });
    const res = df.slice(1, 3).select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertDeepEqual(Array.from(res), [9, 5], "df.slice(1, 3)");
});

/** 30. Default column name without alias */
test("30. Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 7, 3]] });
    const res = df.select([$df.col("a").arr.max()]).toDict()["a"];
    assertEqual(res[0], 7, "default column name");
});

/** 31. withColumns */
test("31. withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[2, 5], [9, 1]] });
    const res = df.withColumns($df.col("a").arr.max().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [5, 9], "withColumns");
});

/** 32. filter */
test("32. filter", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 2], [5, 10], [3, 4]] });
    const res = df.filter($df.col("a").arr.max().gt(4)).toDict()["id"];
    assertDeepEqual(Array.from(res), [2], "filter");
});

/** 33. groupBy */
test("33. groupBy", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 3], [2, 8], [4, 6]] });
    const res = df.groupBy("g").agg($df.col("a").arr.max().max().alias("m")).sort({ by: "g" }).toDict()["m"];
    assertDeepEqual(Array.from(res), [8, 6], "groupBy");
});

/** 34. Window .over() */
test("34. Window .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 3], [2, 8], [4, 6]] });
    const res = df.withColumns($df.col("a").arr.max().max().over("g").alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [8, 8, 6], "window over()");
});

/** 35. Chaining after arr.max() */
test("35. Chaining after arr.max()", () => {
    const df = $df.dataFrame({ a: [[1, 5, 3], [2, 8, 4]] });
    const res = df.select([$df.col("a").arr.max().mul(2).alias("m2")]).toDict()["m2"];
    assertDeepEqual(Array.from(res), [10, 16], "chaining mul(2)");
});

/** 36. Large array (100k+ elements, no stack overflow) */
test("36. Large array (100k+ elements, no stack overflow)", () => {
    const len = 120_000;
    const big = new Array<number>(len);
    for (let i = 0; i < len; i++) {
        big[i] = i;
    }
    big[len - 1234] = 999_999;
    const df = $df.dataFrame({ a: [big] });
    const res = df.select([$df.col("a").arr.max().alias("m")]).toDict()["m"];
    assertEqual(res[0], 999_999, "120k element array");
});

/** 37. Boolean array */
test("37. Boolean array", () => {
    const df = $df.dataFrame({ a: [[true, false, true]] });
    const res = df.select($df.col("a").arr.max().alias("m")).toDict()["m"];
    assertEqual(res[0], true, "boolean array max");
});

/** 38. Immutability of input array */
test("38. Immutability of input array", () => {
    const orig = [1, 9, 3, 7];
    const df = $df.dataFrame({ a: [orig] });
    const res = df.select($df.col("a").arr.max().alias("m")).toDict()["m"];
    assertEqual(res[0], 9, "max value");
    assertDeepEqual(orig, [1, 9, 3, 7], "input array unmutated");
});

/** 39. Float64Array with leading NaN and all-NaN */
test("39. Float64Array with leading NaN and all-NaN", () => {
    const df = $df.dataFrame({
        a: [new Float64Array([NaN, 5, 2]), new Float64Array([NaN, NaN])]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.max().alias("m")).toDict()["m"];
    assertEqual(res[0], 5, "Float64Array leading NaN skipped");
    assertEqual(res[1], null, "Float64Array all-NaN returns null");
});

/** 40. BigUint64Array above Number.MAX_SAFE_INTEGER */
test("40. BigUint64Array above Number.MAX_SAFE_INTEGER", () => {
    const a = 18446744073709551614n;
    const b = 18446744073709551615n;
    const df = $df.dataFrame({ a: [new BigUint64Array([a, b])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.max().alias("m")).toDict()["m"];
    assertEqual(res[0], b, "BigUint64Array > MAX_SAFE_INTEGER");
});

/** 41. Invalid Date (new Date(NaN)) */
test("41. Invalid Date (new Date(NaN))", () => {
    const valid = new Date("2025-01-01T00:00:00.000Z");
    const df = $df.dataFrame({
        a: [[new Date(NaN), valid], [new Date(NaN)]]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.max().alias("m")).toDict()["m"];
    assertEqual((res[0] as Date).getTime(), valid.getTime(), "Invalid Date skipped");
    assertEqual(res[1], null, "All-Invalid Date returns null");
});

/** 42. Array-like plain object */
test("42. Array-like plain object", () => {
    const df = $df.dataFrame({ a: [{ length: 2, 0: 10, 1: 20 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.max().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "array-like plain object returns null");
});

/** 43. All-hole sparse array */
test("43. All-hole sparse array", () => {
    const df = $df.dataFrame({ a: [new Array(5)] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.max().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "all-hole sparse array returns null");
});

console.log("All columnExpressions/mixins/arrayExpr/max.test.ts tests passed!");
