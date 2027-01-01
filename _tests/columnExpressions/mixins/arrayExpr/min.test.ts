import { $df, Object as ObjectType } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Populated numeric array", () => {
    const df = $df.dataFrame({ a: [[3, 1, 9, 2]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 1, "min of [3, 1, 9, 2]");
});

test("Empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "min of empty array");
});

test("Single element array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 42, "min of single element");
});

test("All-null inner array", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "min of all-null inner array");
});

test("All-undefined inner array", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "min of all-undefined inner array");
});

test("Inner array with mixed nulls and numbers", () => {
    const df = $df.dataFrame({ a: [[null, 5, undefined, 2, null]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 2, "min ignores null/undefined");
});

test("Null row", () => {
    const df = $df.dataFrame({ a: [null] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "min of null row");
});

test("Undefined row", () => {
    const df = $df.dataFrame({ a: [undefined] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "min of undefined row");
});

test("Non-array scalar rows", () => {
    const df = $df.dataFrame(
        { a: [42, "hello", true, { x: 1 }] as unknown[] },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null, null], "min of non-array scalars");
});

test("Sparse array with holes", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [, 10, , 3, ,];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 3, "min of sparse array skips holes");
});

test("Frozen array", () => {
    const frozen = Object.freeze([8, 2, 5]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 2, "min of frozen array");
});

test("Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-3, -10, -1, -5]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], -10, "min of negative numbers");
});

test("Floating point numbers", () => {
    const df = $df.dataFrame({ a: [[1.5, 0.25, 1.25, 0.1]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 0.1, "min of floats");
});

test("+0 vs -0", () => {
    const df = $df.dataFrame({ a: [[0, -0], [-0, 0]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 0, "min of [0, -0] is 0");
    assertEqual(res[1], -0, "min of [-0, 0] is -0");
});

test("NaN mixed with numbers", () => {
    const df = $df.dataFrame({ a: [[NaN, 5, 2, NaN]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 2, "min ignores NaN when other numbers exist");
});

test("All-NaN array", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN, NaN]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "min of all-NaN array is null");
});

test("Infinity and -Infinity", () => {
    const df = $df.dataFrame({ a: [[Infinity, 1, -Infinity], [Infinity, Infinity]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], -Infinity, "min with -Infinity");
    assertEqual(res[1], Infinity, "min of all Infinity");
});

test("Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [[Number.MAX_VALUE, Number.MIN_VALUE, 1]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], Number.MIN_VALUE, "min with MAX_VALUE and MIN_VALUE");
});

test("BigInt array", () => {
    const df = $df.dataFrame({ a: [[30n, -10n, 20n, 0n]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], -10n, "min of BigInt array");
});

test("BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([5n, -100n, 25n])] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], -100n, "min of BigInt64Array");
});

test("BigUint64Array", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([50n, 10n, 200n])] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 10n, "min of BigUint64Array");
});

test("Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([7, -4, 12, 0])] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], -4, "min of Int32Array");
});

test("Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([3.14, 2.71, NaN, 1.41])] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 1.41, "min of Float64Array");
});

test("TypedArray subarray with non-zero byteOffset", () => {
    const buf = new ArrayBuffer(20);
    const full = new Int32Array(buf);
    full.set([100, 99, 5, 12, 200]);
    const sub = new Int32Array(buf, 8, 3); // [5, 12, 200]
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 5, "min of subarray with non-zero byteOffset");
});

test("Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int32Array(0)] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "min of empty TypedArray");
});

test("String array", () => {
    const df = $df.dataFrame({ a: [["banana", "apple", "cherry"]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], "apple", "min of string array");
});

test("Date array", () => {
    const d1 = new Date("2023-05-01T00:00:00Z");
    const d2 = new Date("2021-01-15T00:00:00Z");
    const d3 = new Date("2024-12-31T00:00:00Z");
    const df = $df.dataFrame({ a: [[d1, d2, d3]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], d2, "min of Date array");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertDeepEqual(res, [], "min on 0-row DataFrame");
});

test("All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null], "min on all-null column");
});

test("All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null], "min on all-empty arrays column");
});

test("df.slice(start, end) (end is exclusive)", () => {
    const df = $df.dataFrame({ a: [[10, 2], [30, 4], [50, 6], [70, 8]] });
    const res = df.slice(1, 3).select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [4, 6], "min after df.slice(1, 3)");
});

test("Default column name preserved without alias", () => {
    const df = $df.dataFrame({ nums: [[9, 3, 7]] });
    const dict = df.select($df.col("nums").arr.min()).toDict();
    assertEqual(dict["nums"][0], 3, "default column name preserved");
});

test("withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[4, 1], [9, 6]] });
    const dict = df.withColumns($df.col("a").arr.min().alias("min_a")).toDict();
    assertDeepEqual(Array.from(dict["id"]), [1, 2], "withColumns keeps existing column");
    assertDeepEqual(Array.from(dict["min_a"]), [1, 6], "withColumns adds min_a");
});

test("filter", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[10, 5], [20, 1], [30, 8]] });
    const dict = df.filter($df.col("a").arr.min().lt(6)).toDict();
    assertDeepEqual(Array.from(dict["id"]), [1, 2], "filter using arr.min()");
});

test("groupBy", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[5, 2], [8, 3], [9, 1]] });
    const dict = df
        .groupBy("g")
        .agg($df.col("a").arr.min().sum().alias("sum_min"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(Array.from(dict["g"]), ["x", "y"], "groupBy keys");
    assertDeepEqual(Array.from(dict["sum_min"]), [5, 1], "groupBy aggregation of arr.min()");
});

test("Window .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[5, 2], [8, 3], [9, 1]] });
    const dict = df
        .withColumns($df.col("a").arr.min().sum().over("g").alias("win_sum_min"))
        .toDict();
    assertDeepEqual(Array.from(dict["win_sum_min"]), [5, 5, 1], "arr.min() with .over()");
});

test("Chaining after arr.min()", () => {
    const df = $df.dataFrame({ a: [[10, 3, 7], [20, 5, 15]] });
    const res = df.select($df.col("a").arr.min().add(100).alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [103, 105], "chaining .add(100) after arr.min()");
});

test("Large 100k+ element array (no stack overflow)", () => {
    const large = new Array<number>(100_005);
    for (let i = 0; i < large.length; i++) {
        large[i] = large.length - i;
    }
    large[50_000] = -999;
    const df = $df.dataFrame({ a: [large] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], -999, "min of 100k+ element array");
});

test("-Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ a: [[-Number.MAX_VALUE, -1]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], -Number.MAX_VALUE, "-Number.MAX_VALUE min");
});

test("Single-element -Infinity", () => {
    const df = $df.dataFrame({ a: [[-Infinity]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], -Infinity, "single -Infinity min");
});

test("Boolean array", () => {
    const df = $df.dataFrame({ a: [[true, false, true]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], false, "boolean array min");
});

test("Immutability of input array", () => {
    const orig = [9, 3, 7, 1];
    const df = $df.dataFrame({ a: [orig] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], 1, "min value");
    assertDeepEqual(orig, [9, 3, 7, 1], "input array unmutated");
});

test("NaN at index 0 of Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([NaN, 2.71, 1.41]), new Float64Array([NaN, NaN])] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [1.41, null], "Float64Array NaN at index 0 and all-NaN");
});

test("BigUint64Array > Number.MAX_SAFE_INTEGER", () => {
    const a = 18446744073709551615n;
    const b = 18446744073709551614n;
    const df = $df.dataFrame({ a: [new BigUint64Array([a, b])] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], b, "BigUint64Array precision preserved");
});

test("Invalid Date mixed with valid Date", () => {
    const valid = new Date("2021-01-15T00:00:00Z");
    const df = $df.dataFrame({ a: [[new Date(NaN), valid]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0] instanceof Date ? res[0].getTime() : res[0], valid.getTime(), "invalid Date ignored");
});

test("Single Invalid Date", () => {
    const df = $df.dataFrame({ a: [[new Date(NaN)]] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "single invalid Date returns null");
});

test("All-hole sparse array", () => {
    const df = $df.dataFrame({ a: [new Array(5)] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "all-hole sparse array returns null");
});

test("Array-like plain object", () => {
    const df = $df.dataFrame({ a: [{ length: 2, 0: 1, 1: 2 }] });
    const res = df.select($df.col("a").arr.min().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "array-like plain object returns null");
});

