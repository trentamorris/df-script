import { $df, Object as ObjectType } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/median.test.ts...");

/** 1. Empty array */
test("1. Empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [null], "empty array");
});

/** 2. Single element array */
test("2. Single element array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [42], "single element");
});

/** 3. Even-length array (average of two middle elements) */
test("3. Even-length array (average of two middle elements)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [25], "even-length array");
});

/** 4. Odd-length array */
test("4. Odd-length array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [30], "odd-length array");
});

/** 5. Unsorted array */
test("5. Unsorted array", () => {
    const df = $df.dataFrame({ a: [[50, 10, 40, 20, 30]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [30], "unsorted array");
});

/** 6. Already sorted ascending array */
test("6. Already sorted ascending array", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5, 6]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [3.5], "already sorted ascending");
});

/** 7. Reverse sorted array */
test("7. Reverse sorted array", () => {
    const df = $df.dataFrame({ a: [[6, 5, 4, 3, 2, 1]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [3.5], "reverse sorted");
});

/** 8. Array with duplicate values */
test("8. Array with duplicate values", () => {
    const df = $df.dataFrame({ a: [[1, 2, 2, 2, 10]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [2], "duplicate values");
});

/** 9. Array with all identical values */
test("9. Array with all identical values", () => {
    const df = $df.dataFrame({ a: [[7, 7, 7, 7]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [7], "all identical values");
});

/** 10. All-null inner array */
test("10. All-null inner array", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [null], "all-null inner");
});

/** 11. All-undefined inner array */
test("11. All-undefined inner array", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [null], "all-undefined inner");
});

/** 12. Mixed null and undefined with numbers */
test("12. Mixed null and undefined with numbers", () => {
    const df = $df.dataFrame({ a: [[null, 10, undefined, 30, null, 20]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20], "mixed null/undefined with numbers");
});

/** 13. Null row */
test("13. Null row", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], null] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [2, null], "null row");
});

/** 14. Undefined row */
test("14. Undefined row", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], undefined] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [2, null], "undefined row");
});

/** 15. Non-array scalar values */
test("15. Non-array scalar values", () => {
    const df = $df.dataFrame({ a: [42, "hello", true, { x: 1 }] as unknown[] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [null, null, null, null], "non-array scalars");
});

/** 16. Sparse array with holes */
test("16. Sparse array with holes", () => {
    const sparse = new Array(5);
    sparse[0] = 10;
    sparse[2] = 30;
    sparse[4] = 20;
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20], "sparse array holes");
});

/** 17. Frozen array must not be mutated */
test("17. Frozen array must not be mutated", () => {
    const frozen = Object.freeze([30, 10, 20]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20], "frozen array median");
    assertDeepEqual([...frozen], [30, 10, 20], "frozen array unchanged");
});

/** 18. Negative numbers */
test("18. Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-50, -10, -30, -20]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [-25], "negative numbers");
});

/** 19. Floating-point numbers */
test("19. Floating-point numbers", () => {
    const df = $df.dataFrame({ a: [[1.5, 2.5, 3.5, 4.5]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [3], "floating-point numbers");
});

/** 20. Zero and negative zero */
test("20. Zero and negative zero", () => {
    const df = $df.dataFrame({ a: [[-0, 0]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertEqual(res[0], 0, "0 and -0 median");
});

/** 21. NaN mixed with numbers (NaN skipped) */
test("21. NaN mixed with numbers (NaN skipped)", () => {
    const df = $df.dataFrame({ a: [[NaN, 10, NaN, 20, 30]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20], "NaN mixed with numbers");
});

/** 22. All-NaN array */
test("22. All-NaN array", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [null], "all-NaN array");
});

/** 23. Infinity and -Infinity with finite numbers */
test("23. Infinity and -Infinity with finite numbers", () => {
    const df = $df.dataFrame({ a: [[-Infinity, 10, Infinity]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [10], "Infinity and -Infinity with finite middle");
});

/** 24. Two-element [-Infinity, Infinity] */
test("24. Two-element [-Infinity, Infinity]", () => {
    const df = $df.dataFrame({ a: [[-Infinity, Infinity]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertEqual(Number.isNaN(res[0]), true, "[-Infinity, Infinity] yields NaN");
});

/** 25. Int32Array */
test("25. Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([30, 10, 20])] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20], "Int32Array");
});

/** 26. Float64Array */
test("26. Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, 4.5, 2.5, 3.5])] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [3], "Float64Array");
});

/** 27. BigInt64Array */
test("27. BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([30n, 10n, 20n])] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20], "BigInt64Array");
});

/** 28. BigUint64Array */
test("28. BigUint64Array", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([10n, 20n, 30n, 40n])] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [25], "BigUint64Array");
});

/** 29. TypedArray subarray with non-zero byteOffset */
test("29. TypedArray subarray with non-zero byteOffset", () => {
    const base = new Int32Array([999, 30, 10, 20, 888]);
    const sub = base.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20], "non-zero byteOffset subarray");
});

/** 30. Empty TypedArray */
test("30. Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Float64Array(0)] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [null], "empty TypedArray");
});

/** 31. 0-row DataFrame */
test("31. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 32. All-null column */
test("32. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [null, null, null], "all-null column");
});

/** 33. All-empty arrays column */
test("33. All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [null, null, null], "all-empty column");
});

/** 34. df.slice(start, end) with exclusive end */
test("34. df.slice(start, end) with exclusive end", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [10, 20, 30], [100, 200, 300], [1000, 2000, 3000]] });
    const sliced = df.slice(1, 3);
    const res = sliced.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20, 200], "df.slice(1, 3)");
});

/** 35. Default column name without alias */
test("35. Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.median()).toDict()["a"];
    assertDeepEqual(res, [2], "default column name");
});

/** 36. Usage inside withColumns */
test("36. Usage inside withColumns", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5, 6, 7]] });
    const res = df.withColumns($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [2, 5.5], "withColumns");
});

/** 37. Usage inside filter */
test("37. Usage inside filter", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 2, 3], [10, 20, 30], [5, 6, 7]] });
    const res = df.filter($df.col("a").arr.median().gt(5)).toDict()["id"];
    assertDeepEqual(res, [2, 3], "filter");
});

/** 38. Usage inside groupBy */
test("38. Usage inside groupBy", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2, 3], [4, 5, 6], [10, 20]] });
    const res = df
        .groupBy("g")
        .agg($df.col("a").arr.median().sum().alias("sumMed"))
        .toDict();
    assertDeepEqual(res["g"], ["x", "y"], "groupBy keys");
    assertDeepEqual(res["sumMed"], [7, 15], "groupBy agg sum of medians");
});

/** 39. Usage with .over() window */
test("39. Usage with .over() window", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2, 3], [10, 20, 30], [5, 7]] });
    const res = df.withColumns($df.col("a").arr.median().over("g").alias("med")).toDict()["med"];
    assertDeepEqual(res, [2, 20, 6], "over window");
});

/** 40. Chaining after arr.median() */
test("40. Chaining after arr.median()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [10, 20, 30]] });
    const res = df.select($df.col("a").arr.median().mul(2).add(1).alias("calc")).toDict()["calc"];
    assertDeepEqual(res, [5, 41], "chaining");
});

/** 41. Large array (100,001 elements) */
test("41. Large array (100,001 elements)", () => {
    const big = new Array<number>(100_001);
    for (let i = 0; i < big.length; i++) {
        big[i] = 100_000 - i;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [50_000], "100k+ element array");
});

/** 42. Plain BigInt array */
test("42. Plain BigInt array", () => {
    const df = $df.dataFrame({ a: [[10n, 20n, 30n]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    assertDeepEqual(res, [20], "plain BigInt array median");
});

/** 43. Overflow-adjacent large numbers */
test("43. Overflow-adjacent large numbers", () => {
    const df = $df.dataFrame({ a: [[1e308, 1e308]] });
    const res = df.select($df.col("a").arr.median().alias("med")).toDict()["med"];
    if (!Number.isFinite(res[0]) && res[0] !== Infinity) throw new Error("Unexpected NaN for 1e308 median");
});
