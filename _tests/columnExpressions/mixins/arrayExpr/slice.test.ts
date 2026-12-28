import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/slice.test.ts...");

/** 1. Positive start and end (end exclusive) */
test("1. Positive start and end (end exclusive)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(1, 4).alias("s")).toDict().s;
    assertDeepEqual(res, [[20, 30, 40]], "Positive start and end");
});

/** 2. Negative start and negative end */
test("2. Negative start and negative end", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(-3, -1).alias("s")).toDict().s;
    assertDeepEqual(res, [[30, 40]], "Negative start and end");
});

/** 3. Negative start with omitted end (tail slice) */
test("3. Negative start with omitted end (tail slice)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(-2).alias("s")).toDict().s;
    assertDeepEqual(res, [[40, 50]], "Negative start omitted end");
});

/** 4. Positive start with omitted end */
test("4. Positive start with omitted end", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(2).alias("s")).toDict().s;
    assertDeepEqual(res, [[30, 40, 50]], "Positive start omitted end");
});

/** 5. Both start and end omitted (shallow copy) */
test("5. Both start and end omitted (shallow copy)", () => {
    const src = [10, 20, 30];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.slice().alias("s")).toDict().s as number[][];
    assertDeepEqual(res, [[10, 20, 30]], "Omitted start and end");
    assert(res[0] !== src, "Should return a new array copy");
});

/** 6. Start 0 and -0 */
test("6. Start 0 and -0", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const resPos = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s;
    const resNeg = df.select($df.col("a").arr.slice(-0, 2).alias("s")).toDict().s;
    assertDeepEqual(resPos, [[10, 20]], "Start 0");
    assertDeepEqual(resNeg, [[10, 20]], "Start -0");
});

/** 7. Start beyond positive length returns empty array */
test("7. Start beyond positive length returns empty array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.slice(10, 20).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Start beyond +len");
});

/** 8. Start beyond negative length clamps to 0 */
test("8. Start beyond negative length clamps to 0", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.slice(-10, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[10, 20]], "Start beyond -len");
});

/** 9. End equal to start returns empty array */
test("9. End equal to start returns empty array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.slice(2, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "End equals start");
});

/** 10. End less than start returns empty array */
test("10. End less than start returns empty array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const res = df.select($df.col("a").arr.slice(3, 1).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "End < start");
});

/** 11. End exceeding array length clamps to length */
test("11. End exceeding array length clamps to length", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.slice(1, 100).alias("s")).toDict().s;
    assertDeepEqual(res, [[20, 30]], "End exceeding length");
});

/** 12. Exact boundary start=0, end=len */
test("12. Exact boundary start=0, end=len", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.slice(0, 3).alias("s")).toDict().s;
    assertDeepEqual(res, [[10, 20, 30]], "Exact boundary 0..len");
});

/** 13. Negative end beyond -len returns empty array */
test("13. Negative end beyond -len returns empty array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.slice(0, -10).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Negative end beyond -len");
});

/** 14. Empty array returns empty array */
test("14. Empty array returns empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Empty array");
});

/** 15. Single element array */
test("15. Single element array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res1 = df.select($df.col("a").arr.slice(0, 1).alias("s")).toDict().s;
    const res2 = df.select($df.col("a").arr.slice(1).alias("s")).toDict().s;
    assertDeepEqual(res1, [[42]], "Single element [0,1]");
    assertDeepEqual(res2, [[]], "Single element [1..]");
});

/** 16. Null and undefined rows propagate null */
test("16. Null and undefined rows propagate null", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], null, undefined, [4, 5]] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2], null, null, [4, 5]], "Null and undefined rows");
});

/** 17. Non-array scalars return null */
test("17. Non-array scalars return null", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2], null, null, null, null], "Non-array scalars");
});

/** 18. Array-like plain object returns null */
test("18. Array-like plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ 0: "a", 1: "b", length: 2 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.slice(0, 1).alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Array-like plain object");
});

/** 19. Sparse array holes */
test("19. Sparse array holes", () => {
    const sparse = [1, , , 4];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.slice(0, 3).alias("s")).toDict().s as unknown[][];
    assertEqual(res[0].length, 3, "Sparse slice length");
    assertEqual(res[0][0], 1, "Sparse index 0");
    assertEqual(res[0][1] == null, true, "Sparse hole at index 1 is nullish");
    assertEqual(res[0][2] == null, true, "Sparse hole at index 2 is nullish");
});

/** 20. Frozen array immutability */
test("20. Frozen array immutability", () => {
    const frozen = Object.freeze([10, 20, 30, 40]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as number[][];
    assertDeepEqual(res, [[20, 30]], "Frozen array slice");
    assert(Object.isFrozen(frozen), "Source remains frozen");
    assert(!Object.isFrozen(res[0]), "Slice is a new mutable array");
});

/** 21. Falsy values including -0 preserved */
test("21. Falsy values including -0 preserved", () => {
    const df = $df.dataFrame({ a: [[0, -0, false, "", 0n]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.slice(0, 5).alias("s")).toDict().s as unknown[][];
    assertEqual(Object.is(res[0][0], 0), true, "Preserves +0");
    assertEqual(Object.is(res[0][1], -0), true, "Preserves -0");
    assertEqual(res[0][2], false, "Preserves false");
    assertEqual(res[0][3], "", "Preserves empty string");
    assertEqual(res[0][4], 0n, "Preserves 0n");
});

/** 22. NaN, Infinity, -Infinity preserved */
test("22. NaN, Infinity, -Infinity preserved", () => {
    const df = $df.dataFrame({ a: [[NaN, Infinity, -Infinity, 1]] });
    const res = df.select($df.col("a").arr.slice(0, 3).alias("s")).toDict().s as number[][];
    assertEqual(Number.isNaN(res[0][0]), true, "Preserves NaN");
    assertEqual(res[0][1], Infinity, "Preserves Infinity");
    assertEqual(res[0][2], -Infinity, "Preserves -Infinity");
});

/** 23. Strings, unicode, and emoji */
test("23. Strings, unicode, and emoji", () => {
    const df = $df.dataFrame({ a: [["café", "🚀", "日本語", "z"]] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s;
    assertDeepEqual(res, [["🚀", "日本語"]], "Strings and emoji");
});

/** 24. Date objects preserved by reference */
test("24. Date objects preserved by reference", () => {
    const d1 = new Date("2020-01-01T00:00:00Z");
    const d2 = new Date("2021-01-01T00:00:00Z");
    const d3 = new Date("2022-01-01T00:00:00Z");
    const df = $df.dataFrame({ a: [[d1, d2, d3]] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as Date[][];
    assertEqual(res[0][0], d2, "Date d2 reference");
    assertEqual(res[0][1], d3, "Date d3 reference");
});

/** 25. Plain objects preserved by reference */
test("25. Plain objects preserved by reference", () => {
    const o1 = { id: 1 };
    const o2 = { id: 2 };
    const o3 = { id: 3 };
    const df = $df.dataFrame({ a: [[o1, o2, o3]] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s as object[][];
    assertEqual(res[0][0], o1, "Object o1 reference");
    assertEqual(res[0][1], o2, "Object o2 reference");
});

/** 26. Nested 2D arrays */
test("26. Nested 2D arrays", () => {
    const df = $df.dataFrame({ a: [[[1, 2], [3, 4], [5, 6]]] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s;
    assertDeepEqual(res, [[[3, 4], [5, 6]]], "Nested 2D arrays");
});

/** 27. TypedArray Int32Array */
test("27. TypedArray Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, 20, 30, 40])] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s;
    assertDeepEqual(res, [[20, 30]], "Int32Array slice");
});

/** 28. TypedArray Float64Array */
test("28. TypedArray Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, NaN, -0, 3.5])] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as Float64Array[];
    assertEqual(Number.isNaN(res[0][0]), true, "Float64Array NaN");
    assertEqual(Object.is(res[0][1], -0), true, "Float64Array -0");
});

/** 29. TypedArray BigInt64Array and BigUint64Array > MAX_SAFE_INTEGER */
test("29. TypedArray BigInt64Array and BigUint64Array > MAX_SAFE_INTEGER", () => {
    const big1 = 9007199254740993n;
    const big2 = 9007199254740995n;
    const df = $df.dataFrame({
        a: [new BigInt64Array([-big1, big1, big2])],
        b: [new BigUint64Array([0n, big1, big2])]
    });
    const res = df.select(
        $df.col("a").arr.slice(1, 3).alias("sa"),
        $df.col("b").arr.slice(1, 3).alias("sb")
    ).toDict();
    assertDeepEqual(res.sa, [[big1, big2]], "BigInt64Array slice");
    assertDeepEqual(res.sb, [[big1, big2]], "BigUint64Array slice");
});

/** 30. TypedArray subarray with non-zero byteOffset and buffer immutability */
test("30. TypedArray subarray with non-zero byteOffset and buffer immutability", () => {
    const backing = new Int32Array([100, 200, 300, 400, 500]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "Subarray has non-zero byteOffset");
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s as number[][];
    assertDeepEqual(res, [[200, 300]], "Subarray slice");
    res[0][0] = 999;
    assertEqual(backing[1], 200, "Original backing buffer unchanged");
});

/** 31. Empty TypedArray */
test("31. Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int32Array([])] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s as number[][];
    assertEqual(res[0].length, 0, "Empty TypedArray length 0");
});

/** 32. 0-row DataFrame */
test("32. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 33. All-null and all-empty columns */
test("33. All-null and all-empty columns", () => {
    const df = $df.dataFrame({
        allNull: [null, null],
        allEmpty: [[], []]
    });
    const res = df.select(
        $df.col("allNull").arr.slice(0, 1).alias("n"),
        $df.col("allEmpty").arr.slice(0, 1).alias("e")
    ).toDict();
    assertDeepEqual(res.n, [null, null], "All-null column");
    assertDeepEqual(res.e, [[], []], "All-empty column");
});

/** 34. df.slice(1, 3) combined with arr.slice */
test("34. df.slice(1, 3) combined with arr.slice", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]] });
    const res = df.slice(1, 3).select($df.col("a").arr.slice(1).alias("s")).toDict().s;
    assertDeepEqual(res, [[5, 6], [8, 9]], "df.slice(1, 3) with arr.slice");
});

/** 35. Default column name preserved */
test("35. Default column name preserved", () => {
    const df = $df.dataFrame({ items: [[10, 20, 30]] });
    const res = df.select($df.col("items").arr.slice(0, 2)).toDict().items;
    assertDeepEqual(res, [[10, 20]], "Default column name");
});

/** 36. withColumns keeps existing columns */
test("36. withColumns keeps existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[10, 20, 30], [40, 50, 60]] });
    const res = df.withColumns($df.col("a").arr.slice(0, 2).alias("head")).toDict();
    assertDeepEqual(res.id, [1, 2], "withColumns id");
    assertDeepEqual(res.head, [[10, 20], [40, 50]], "withColumns head");
});

/** 37. filter predicate using arr.slice() */
test("37. filter predicate using arr.slice()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 2, 3], [10, 20, 30], [5, 6, 7]] });
    const res = df.filter($df.col("a").arr.slice(0, 2).arr.sum().gt(10)).toDict().id;
    assertDeepEqual(res, [2, 3], "filter using arr.slice");
});

/** 38. groupBy with arr.slice() */
test("38. groupBy with arr.slice()", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], a: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] });
    const res = df
        .withColumns($df.col("a").arr.slice(0, 1).alias("s"))
        .groupBy("g")
        .agg($df.col("s").first().alias("firsts"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res.g, ["a", "b"], "groupBy keys");
    assertDeepEqual(res.firsts, [[4], [1]], "groupBy firsts");
});

/** 39. over() window function */
test("39. over() window function", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] });
    const res = df.select($df.col("a").arr.slice(1).over("g").alias("s")).toDict().s;
    assertDeepEqual(res, [[2, 3], [5, 6], [8, 9]], "over() window");
});

/** 40. Chaining arr.slice().arr.slice() */
test("40. Chaining arr.slice().arr.slice()", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50, 60]] });
    const res = df.select($df.col("a").arr.slice(1, 5).arr.slice(1, 3).alias("s")).toDict().s;
    assertDeepEqual(res, [[30, 40]], "Chained arr.slice");
});

/** 41. Large 100k+ element array */
test("41. Large 100k+ element array", () => {
    const len = 100_005;
    const big = new Array<number>(len);
    for (let i = 0; i < len; i++) big[i] = i;
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.slice(100_000, 100_005).alias("s")).toDict().s;
    assertDeepEqual(res, [[100_000, 100_001, 100_002, 100_003, 100_004]], "100k+ element array slice");
});

/** 42. Mixed-sign slice(1, -1) */
test("42. Mixed-sign slice(1, -1)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(1, -1).alias("s")).toDict().s;
    assertDeepEqual(res, [[20, 30, 40]], "slice(1, -1)");
});

/** 43. Inverted mixed-sign slice(4, -3) */
test("43. Inverted mixed-sign slice(4, -3)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(4, -3).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Inverted slice(4, -3)");
});

/** 44. Mixed-sign slice(-3, 4) */
test("44. Mixed-sign slice(-3, 4)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(-3, 4).alias("s")).toDict().s;
    assertDeepEqual(res, [[30, 40]], "slice(-3, 4)");
});

/** 45. Inverted mixed-sign slice(-1, 2) */
test("45. Inverted mixed-sign slice(-1, 2)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(-1, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Inverted slice(-1, 2)");
});

/** 46. Inverted negative bounds slice(-1, -3) */
test("46. Inverted negative bounds slice(-1, -3)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(-1, -3).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Inverted slice(-1, -3)");
});

/** 47. Equal negative bounds slice(-2, -2) */
test("47. Equal negative bounds slice(-2, -2)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(-2, -2).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Equal negative bounds slice(-2, -2)");
});

/** 48. Exact negative boundary slice(-len, len) */
test("48. Exact negative boundary slice(-len, len)", () => {
    const src = [10, 20, 30, 40, 50];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.slice(-src.length, src.length).alias("s")).toDict().s as number[][];
    assertDeepEqual(res, [[10, 20, 30, 40, 50]], "slice(-len, len)");
    assert(res[0] !== src, "slice(-len, len) returns a new array copy");
});

/** 49. Exact negative boundary slice(-len, -len) */
test("49. Exact negative boundary slice(-len, -len)", () => {
    const src = [10, 20, 30, 40, 50];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.slice(-src.length, -src.length).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "slice(-len, -len)");
});

/** 50. Both beyond negative bounds slice(-100, -50) */
test("50. Both beyond negative bounds slice(-100, -50)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(-100, -50).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "slice(-100, -50)");
});

/** 51. Both beyond positive bounds slice(50, 100) */
test("51. Both beyond positive bounds slice(50, 100)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(50, 100).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "slice(50, 100)");
});

/** 52. Explicit undefined start slice(undefined, 2) */
test("52. Explicit undefined start slice(undefined, 2)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(undefined, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[10, 20]], "slice(undefined, 2)");
});

/** 53. Explicit undefined end slice(1, undefined) */
test("53. Explicit undefined end slice(1, undefined)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(1, undefined).alias("s")).toDict().s;
    assertDeepEqual(res, [[20, 30, 40, 50]], "slice(1, undefined)");
});

/** 54. Explicit undefined start and end slice(undefined, undefined) */
test("54. Explicit undefined start and end slice(undefined, undefined)", () => {
    const src = [10, 20, 30, 40, 50];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.slice(undefined, undefined).alias("s")).toDict().s as number[][];
    assertDeepEqual(res, [[10, 20, 30, 40, 50]], "slice(undefined, undefined)");
    assert(res[0] !== src, "slice(undefined, undefined) returns a new array copy");
});

/** 55. slice(0, 0) returns empty array */
test("55. slice(0, 0) returns empty array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(0, 0).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "slice(0, 0)");
});

/** 56. slice(0, -0) returns empty array */
test("56. slice(0, -0) returns empty array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(0, -0).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "slice(0, -0)");
});

/** 57. NaN start slice(NaN, 2) */
test("57. NaN start slice(NaN, 2)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(NaN, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[10, 20]], "slice(NaN, 2)");
});

/** 58. NaN end slice(0, NaN) */
test("58. NaN end slice(0, NaN)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(0, NaN).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "slice(0, NaN)");
});

/** 59. slice(-Infinity, Infinity) returns full copy */
test("59. slice(-Infinity, Infinity) returns full copy", () => {
    const src = [10, 20, 30, 40, 50];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.slice(-Infinity, Infinity).alias("s")).toDict().s as number[][];
    assertDeepEqual(res, [[10, 20, 30, 40, 50]], "slice(-Infinity, Infinity)");
    assert(res[0] !== src, "slice(-Infinity, Infinity) returns a new array copy");
});

/** 60. slice(Infinity) returns empty array */
test("60. slice(Infinity) returns empty array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(Infinity).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "slice(Infinity)");
});

/** 61. slice(0, -Infinity) returns empty array */
test("61. slice(0, -Infinity) returns empty array", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(0, -Infinity).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "slice(0, -Infinity)");
});

/** 62. Fractional positive bounds slice(1.9, 3.9) */
test("62. Fractional positive bounds slice(1.9, 3.9)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(1.9, 3.9).alias("s")).toDict().s;
    assertDeepEqual(res, [[20, 30]], "slice(1.9, 3.9)");
});

/** 63. Fractional negative bounds slice(-3.9, -1.1) */
test("63. Fractional negative bounds slice(-3.9, -1.1)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.slice(-3.9, -1.1).alias("s")).toDict().s;
    assertDeepEqual(res, [[30, 40]], "slice(-3.9, -1.1)");
});

/** 64. Extreme safe integers slice(-MAX_SAFE_INTEGER, MAX_SAFE_INTEGER) */
test("64. Extreme safe integers slice(-MAX_SAFE_INTEGER, MAX_SAFE_INTEGER)", () => {
    const src = [10, 20, 30, 40, 50];
    const df = $df.dataFrame({ a: [src] });
    const res = df
        .select($df.col("a").arr.slice(-Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER).alias("s"))
        .toDict().s as number[][];
    assertDeepEqual(res, [[10, 20, 30, 40, 50]], "Extreme safe integers");
    assert(res[0] !== src, "Extreme safe integers returns a new array copy");
});

/** 65. Inner null and undefined elements */
test("65. Inner null and undefined elements", () => {
    const df = $df.dataFrame({ a: [[1, null, undefined, 4]] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as unknown[][];
    assertEqual(res[0].length, 2, "Inner null/undefined slice length");
    assertEqual(res[0][0], null, "Inner null preserved");
    assertEqual(res[0][1] == null, true, "Inner undefined preserved as nullish");
});

/** 66. All-null inner array */
test("66. All-null inner array", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, null]], "All-null inner array");
});

/** 67. Ragged rows with null */
test("67. Ragged rows with null", () => {
    const df = $df.dataFrame({ a: [[], [1], [1, 2], [1, 2, 3, 4, 5], null] });
    const res = df.select($df.col("a").arr.slice(1, 4).alias("s")).toDict().s;
    assertDeepEqual(res, [[], [], [2], [2, 3, 4], null], "Ragged rows slice(1, 4)");
});

/** 68. TypedArray output container type check */
test("68. TypedArray output container type check", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, 20, 30, 40])] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as unknown[];
    assert(Array.isArray(res[0]), "Int32Array slice returns plain Array");
});

/** 69. Empty TypedArray subarray with non-zero byteOffset */
test("69. Empty TypedArray subarray with non-zero byteOffset", () => {
    const sub = new Int32Array([10, 20, 30]).subarray(2, 2);
    assert(sub.byteOffset > 0, "Empty subarray has non-zero byteOffset");
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Empty subarray slice(0, 2)");
});

/** 70. TypedArray Uint8Array */
test("70. TypedArray Uint8Array", () => {
    const df = $df.dataFrame({ a: [new Uint8Array([0, 128, 255])] });
    const res = df.select($df.col("a").arr.slice(0, 3).alias("s")).toDict().s as Uint8Array[];
    assert(res[0] instanceof Uint8Array, "Uint8Array slice returns Uint8Array");
    assertDeepEqual(Array.from(res[0]), [0, 128, 255], "Uint8Array slice values");
});

/** 71. TypedArray Uint32Array */
test("71. TypedArray Uint32Array", () => {
    const df = $df.dataFrame({ a: [new Uint32Array([0, 4294967295, 100])] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as (number[] | Uint32Array)[];
    assertDeepEqual(Array.from(res[0]), [4294967295, 100], "Uint32Array slice values");
});

/** 72. TypedArray Float32Array */
test("72. TypedArray Float32Array", () => {
    const df = $df.dataFrame({ a: [new Float32Array([1.5, NaN, -0, 3.5])] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as number[][];
    assertEqual(Number.isNaN(res[0][0]), true, "Float32Array NaN");
    assertEqual(Object.is(res[0][1], -0), true, "Float32Array -0");
});

/** 73. Negative start/end on non-zero byteOffset subarray */
test("73. Negative start/end on non-zero byteOffset subarray", () => {
    const backing = new Int32Array([100, 200, 300, 400, 500]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "Subarray has non-zero byteOffset");
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.slice(-2, -1).alias("s")).toDict().s;
    assertDeepEqual(res, [[300]], "Subarray negative slice(-2, -1)");
});

/** 74. Mutating sliced plain array does not mutate original source array */
test("74. Mutating sliced plain array does not mutate original source array", () => {
    const src = [10, 20, 30, 40];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as number[][];
    res[0][0] = 999;
    assertDeepEqual(src, [10, 20, 30, 40], "Source array unchanged after mutating slice");
});

/** 75. All-hole sparse array */
test("75. All-hole sparse array", () => {
    const df = $df.dataFrame({ a: [new Array(5)] });
    const res = df.select($df.col("a").arr.slice(1, 3).alias("s")).toDict().s as unknown[][];
    assertEqual(res[0].length, 2, "All-hole sparse slice length");
    assertEqual(res[0][0] == null, true, "Hole at index 0 is nullish");
    assertEqual(res[0][1] == null, true, "Hole at index 1 is nullish");
});

/** 76. Invalid Date element preserved */
test("76. Invalid Date element preserved", () => {
    const bad = new Date(NaN);
    const df = $df.dataFrame({ a: [[bad, new Date(0)]] });
    const res = df.select($df.col("a").arr.slice(0, 2).alias("s")).toDict().s as Date[][];
    assertEqual(res[0][0], bad, "Invalid Date reference preserved");
    assertEqual(Number.isNaN(res[0][0].getTime()), true, "Invalid Date remains NaN");
});

/** 77. Non-plain objects RegExp, Map, Set preserved by reference */
test("77. Non-plain objects RegExp, Map, Set preserved by reference", () => {
    const re = /abc/gi;
    const map = new Map([["k", 1]]);
    const set = new Set([1, 2]);
    const df = $df.dataFrame({ a: [[re, map, set]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.slice(0, 3).alias("s")).toDict().s as unknown[][];
    assertEqual(res[0][0], re, "RegExp reference preserved");
    assertEqual(res[0][1], map, "Map reference preserved");
    assertEqual(res[0][2], set, "Set reference preserved");
});

/** 78. Direct groupBy().agg() with arr.slice().first() */
test("78. Direct groupBy().agg() with arr.slice().first()", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], a: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] });
    const res = df
        .groupBy("g")
        .agg($df.col("a").arr.slice(0, 1).first().alias("s"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res.g, ["a", "b"], "Direct groupBy keys");
    assertDeepEqual(res.s, [[4], [1]], "Direct groupBy sliced firsts");
});

/** 79. Cross-method chaining arr.reverse().arr.slice() */
test("79. Cross-method chaining arr.reverse().arr.slice()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.reverse().arr.slice(0, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[4, 3]], "reverse then slice");
});

/** 80. Cross-method chaining arr.filter().arr.slice() */
test("80. Cross-method chaining arr.filter().arr.slice()", () => {
    const df = $df.dataFrame({ a: [[0, 1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.filter($df.element().gt(1)).arr.slice(0, 2).alias("s")).toDict().s;
    assertDeepEqual(res, [[2, 3]], "filter then slice");
});
