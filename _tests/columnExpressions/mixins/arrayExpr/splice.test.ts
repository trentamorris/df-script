import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/splice.test.ts...");

/** 1. Insert only (deleteCount = 0) */
test("1. Insert only (deleteCount = 0)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.splice(1, 0, 999, 888).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 999, 888, 20, 30, 40, 50]], "Insert only");
});

/** 2. Delete only (no items) */
test("2. Delete only (no items)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.splice(1, 2).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 40, 50]], "Delete only");
});

/** 3. Replace same number of items */
test("3. Replace same number of items", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.splice(1, 2, 99, 100).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, 99, 100, 4, 5]], "Replace same count");
});

/** 4. Replace with fewer items */
test("4. Replace with fewer items", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.splice(1, 3, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, 99, 5]], "Replace fewer items");
});

/** 5. Replace with more items */
test("5. Replace with more items", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.splice(1, 1, 20, 21, 22).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, 20, 21, 22, 3]], "Replace more items");
});

/** 6. Positive start index */
test("6. Positive start index", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const res = df.select($df.col("a").arr.splice(2, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 20, 99, 40]], "Positive start");
});

/** 7. Negative start index */
test("7. Negative start index", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.splice(-2, 1, 777).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 20, 30, 777, 50]], "Negative start");
});

/** 8. Start index 0 */
test("8. Start index 0", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.splice(0, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[99, 20, 30]], "Start 0");
});

/** 9. Start index -0 */
test("9. Start index -0", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.splice(-0, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[99, 20, 30]], "Start -0");
});

/** 10. Start index beyond +length */
test("10. Start index beyond +length", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.splice(100, 2, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 20, 30, 99]], "Start beyond +length");
});

/** 11. Start index beyond -length */
test("11. Start index beyond -length", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.splice(-100, 2, 111).alias("out")).toDict().out;
    assertDeepEqual(res, [[111, 30, 40, 50]], "Start beyond -length");
});

/** 12. deleteCount omitted (deletes to end from start) */
test("12. deleteCount omitted (deletes to end from start)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.splice(2).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 20]], "deleteCount omitted");
});

/** 13. deleteCount = 0 with no items (no-op copy) */
test("13. deleteCount = 0 with no items (no-op copy)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.splice(0, 0).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 20, 30]], "No-op splice");
});

/** 14. Negative deleteCount treated as 0 */
test("14. Negative deleteCount treated as 0", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const res = df.select($df.col("a").arr.splice(1, -5, 555).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 555, 20, 30, 40]], "Negative deleteCount");
});

/** 15. deleteCount exceeding remaining length */
test("15. deleteCount exceeding remaining length", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40, 50]] });
    const res = df.select($df.col("a").arr.splice(1, 999).alias("out")).toDict().out;
    assertDeepEqual(res, [[10]], "deleteCount exceeds remaining");
});

/** 16. deleteCount = Infinity */
test("16. deleteCount = Infinity", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const res = df.select($df.col("a").arr.splice(2, Infinity, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 20, 99]], "deleteCount Infinity");
});

/** 17. NaN start and NaN deleteCount treated as 0 */
test("17. NaN start and NaN deleteCount treated as 0", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.splice(NaN, NaN, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[99, 10, 20, 30]], "NaN start and deleteCount");
});

/** 18. Fractional start and deleteCount truncated toward zero */
test("18. Fractional start and deleteCount truncated toward zero", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const res = df.select($df.col("a").arr.splice(1.9, 2.7, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 99, 40]], "Fractional start and deleteCount");
});

/** 19. Insert into empty array */
test("19. Insert into empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.splice(0, 0, 1, 2).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, 2]], "Insert into empty array");
});

/** 20. Delete from empty array */
test("20. Delete from empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.splice(0, 3).alias("out")).toDict().out;
    assertDeepEqual(res, [[]], "Delete from empty array");
});

/** 21. Single element array splice */
test("21. Single element array splice", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.splice(0, 1, 99, 100).alias("out")).toDict().out;
    assertDeepEqual(res, [[99, 100]], "Single element array");
});

/** 22. Null row propagates null */
test("22. Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], null, [3]] });
    const res = df.select($df.col("a").arr.splice(0, 1, 9).alias("out")).toDict().out;
    assertDeepEqual(res, [[9, 2], null, [9]], "Null row");
});

/** 23. Undefined row propagates null */
test("23. Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], undefined, [3]] });
    const res = df.select($df.col("a").arr.splice(0, 1, 9).alias("out")).toDict().out;
    assertDeepEqual(res, [[9, 2], null, [9]], "Undefined row");
});

/** 24. Non-array scalar values return null */
test("24. Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.splice(0, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [[2, 3], null, null, null, null], "Non-array scalars");
});

/** 25. Array-like plain object returns null */
test("25. Array-like plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ 0: "x", 1: "y", length: 2 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.splice(0, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [null], "Array-like plain object");
});

/** 26. Sparse array holes are materialized as undefined by Array.from */
test("26. Sparse array holes are materialized as undefined by Array.from", () => {
    const sparse = [1, , , 4];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.splice(2, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, undefined, 99, 4]], "Sparse holes");
});

/** 27. Frozen array and input immutability */
test("27. Frozen array and input immutability", () => {
    const src = [1, 2, 3, 4];
    const frozen = Object.freeze([10, 20, 30]);
    const df = $df.dataFrame({ a: [src, frozen] });
    const res = df.select($df.col("a").arr.splice(1, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, 99, 3, 4], [10, 99, 30]], "Frozen and immutable splice");
    assertDeepEqual(src, [1, 2, 3, 4], "Source array must not be mutated");
    assertDeepEqual(frozen, [10, 20, 30], "Frozen array must not be mutated");
});

/** 28. Falsy values (0, -0, false, "", 0n) preserved */
test("28. Falsy values (0, -0, false, \"\", 0n) preserved", () => {
    const df = $df.dataFrame({ a: [[0, -0, false, "", 0n]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.splice(2, 1, 0n, false).alias("out")).toDict().out;
    assertDeepEqual(res, [[0, -0, 0n, false, "", 0n]], "Falsy values");
    assert(Object.is((res[0] as unknown[])[1], -0), "preserves -0");
});

/** 29. NaN, Infinity, and -Infinity */
test("29. NaN, Infinity, and -Infinity", () => {
    const df = $df.dataFrame({ a: [[NaN, Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.splice(1, 1, NaN).alias("out")).toDict().out;
    const row = res[0] as number[];
    assert(Number.isNaN(row[0]), "row[0] is NaN");
    assert(Number.isNaN(row[1]), "row[1] is NaN");
    assertEqual(row[2], -Infinity, "row[2] is -Infinity");
});

/** 30. Strings, unicode, and emoji */
test("30. Strings, unicode, and emoji", () => {
    const df = $df.dataFrame({ a: [["a", "café", "🚀", "b"]] });
    const res = df.select($df.col("a").arr.splice(1, 2, "🔥", "z").alias("out")).toDict().out;
    assertDeepEqual(res, [["a", "🔥", "z", "b"]], "Strings unicode emoji");
});

/** 31. Date elements */
test("31. Date elements", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2025-06-01T00:00:00Z");
    const df = $df.dataFrame({ a: [[d1, d2]] });
    const res = df.select($df.col("a").arr.splice(1, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [[d1]], "Date elements");
});

/** 32. Plain object elements */
test("32. Plain object elements", () => {
    const df = $df.dataFrame({ a: [[{ k: 1 }, { k: 2 }, { k: 3 }]] });
    const res = df.select($df.col("a").arr.splice(1, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [[{ k: 1 }, { k: 3 }]], "Plain object elements");
});

/** 33. Nested 2D arrays */
test("33. Nested 2D arrays", () => {
    const df = $df.dataFrame({ a: [[[1, 2], [3, 4], [5, 6]]] });
    const res = df.select($df.col("a").arr.splice(1, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [[[1, 2], [5, 6]]], "Nested 2D arrays");
});

/** 34. TypedArray Int32Array and Float64Array */
test("34. TypedArray Int32Array and Float64Array", () => {
    const df = $df.dataFrame({
        a: [new Int32Array([1, 2, 3, 4]), new Float64Array([1.5, 2.5, 3.5])]
    });
    const res = df.select($df.col("a").arr.splice(1, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, 99, 3, 4], [1.5, 99, 3.5]], "Int32Array and Float64Array");
});

/** 35. BigInt64Array and BigUint64Array (> MAX_SAFE_INTEGER) */
test("35. BigInt64Array and BigUint64Array (> MAX_SAFE_INTEGER)", () => {
    const big = BigInt(Number.MAX_SAFE_INTEGER) + 10n;
    const df = $df.dataFrame({
        a: [new BigInt64Array([-1n, 0n, 2n]), new BigUint64Array([1n, big])]
    });
    const res = df.select($df.col("a").arr.splice(1, 1, 42n).alias("out")).toDict().out;
    assertDeepEqual(res, [[-1n, 42n, 2n], [1n, 42n]], "BigInt64Array and BigUint64Array");
});

/** 36. TypedArray subarray with non-zero byteOffset and buffer immutability */
test("36. TypedArray subarray with non-zero byteOffset and buffer immutability", () => {
    const base = new Int32Array([99, 1, 2, 3, 88]);
    const sub = base.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.splice(1, 1, 77).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, 77, 3]], "Subarray splice");
    assertDeepEqual([...base], [99, 1, 2, 3, 88], "Underlying buffer unchanged");
});

/** 37. Empty TypedArray */
test("37. Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int32Array(0)] });
    const res = df.select($df.col("a").arr.splice(0, 0, 5, 6).alias("out")).toDict().out;
    assertDeepEqual(res, [[5, 6]], "Empty TypedArray");
});

/** 38. 0-row DataFrame */
test("38. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.splice(0, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 39. All-null column */
test("39. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.splice(0, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [null, null, null], "All-null column");
});

/** 40. All-empty arrays column */
test("40. All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.splice(0, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [[], [], []], "All-empty column");
});

/** 41. Works after df.slice(start, end) (end exclusive) */
test("41. Works after df.slice(start, end) (end exclusive)", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6], [7, 8]] }).slice(1, 3);
    const res = df.select($df.col("a").arr.splice(1, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[3, 99], [5, 99]], "df.slice(1, 3)");
});

/** 42. Default column name without alias */
test("42. Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const dict = df.select($df.col("a").arr.splice(1, 1)).toDict();
    assertDeepEqual(dict.a, [[1, 3]], "Default column name");
});

/** 43. Works inside withColumns */
test("43. Works inside withColumns", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5, 6]] });
    const dict = df.withColumns($df.col("a").arr.splice(1, 1, 0).alias("out")).toDict();
    assertDeepEqual(dict.out, [[1, 0, 3], [4, 0, 6]], "withColumns");
});

/** 44. Works inside filter predicate */
test("44. Works inside filter predicate", () => {
    const df = $df.dataFrame({ a: [[1, 2], [1, 2, 3], [4]] });
    const dict = df.filter($df.col("a").arr.splice(0, 1).arr.len().gt(1)).toDict();
    assertDeepEqual(dict.a, [[1, 2, 3]], "filter predicate");
});

/** 45. Works inside groupBy agg */
test("45. Works inside groupBy agg", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2, 3], [4, 5], [6, 7, 8]] });
    const dict = df.groupBy("g").agg($df.col("a").arr.splice(1, 1).arr.len().sum().alias("totalLen")).sort({ by: "g" }).toDict();
    assertDeepEqual(dict.g, ["x", "y"], "groupBy keys");
    assertDeepEqual(dict.totalLen, [3, 2], "groupBy totalLen");
});

/** 46. Works with window .over() */
test("46. Works with window .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2, 3], [4, 5], [6, 7, 8]] });
    const dict = df.withColumns($df.col("a").arr.splice(1, 1).arr.len().sum().over("g").alias("grpLen")).toDict();
    assertDeepEqual(dict.grpLen, [3, 3, 2], "window over()");
});

/** 47. Chaining multiple splice operations */
test("47. Chaining multiple splice operations", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.splice(1, 2, 99).arr.splice(0, 1).alias("out")).toDict().out;
    assertDeepEqual(res, [[99, 4]], "Chaining splice");
});

/** 48. Large 100k+ element array */
test("48. Large 100k+ element array", () => {
    const big = new Int32Array(120_000);
    for (let i = 0; i < big.length; i++) {
        big[i] = i;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.splice(1, 119_998, 999).alias("out")).toDict().out;
    assertDeepEqual(res, [[0, 999, 119_999]], "Large 120k element array");
    const kept = df.select($df.col("a").arr.splice(60_000, 1, -1).alias("out")).toDict().out[0] as number[];
    assertEqual(kept.length, 120_000, "Large 120k array length preserved");
    assertEqual(kept[0], 0, "Large 120k first element");
    assertEqual(kept[60_000], -1, "Large 120k replaced element");
    assertEqual(kept[119_999], 119_999, "Large 120k last element");
});

/** 49. start = Infinity and start = -Infinity */
test("49. start = Infinity and start = -Infinity", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const resPos = df.select($df.col("a").arr.splice(Infinity, 1, 99).alias("out")).toDict().out;
    const resNeg = df.select($df.col("a").arr.splice(-Infinity, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(resPos, [[10, 20, 30, 99]], "start = Infinity appends");
    assertDeepEqual(resNeg, [[99, 20, 30]], "start = -Infinity clamps to 0");
});

/** 50. deleteCount = -Infinity and -0 */
test("50. deleteCount = -Infinity and -0", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const resNegInf = df.select($df.col("a").arr.splice(1, -Infinity, 99).alias("out")).toDict().out;
    const resNegZero = df.select($df.col("a").arr.splice(1, -0, 99).alias("out")).toDict().out;
    assertDeepEqual(resNegInf, [[10, 99, 20, 30]], "deleteCount = -Infinity treated as 0");
    assertDeepEqual(resNegZero, [[10, 99, 20, 30]], "deleteCount = -0 treated as 0");
});

/** 51. Explicit undefined deleteCount with items */
test("51. Explicit undefined deleteCount with items", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const res = df.select($df.col("a").arr.splice(1, undefined, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 99]], "Explicit undefined deleteCount with items");
});

/** 52. Negative fractional start (-1.9 and -0.9) */
test("52. Negative fractional start (-1.9 and -0.9)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const res1 = df.select($df.col("a").arr.splice(-1.9, 1, 99).alias("out")).toDict().out;
    const res2 = df.select($df.col("a").arr.splice(-0.9, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res1, [[10, 20, 30, 99]], "start = -1.9 truncates to -1");
    assertDeepEqual(res2, [[99, 20, 30, 40]], "start = -0.9 truncates to 0");
});

/** 53. Exact boundary start === length and start === -length */
test("53. Exact boundary start === length and start === -length", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const resEnd = df.select($df.col("a").arr.splice(3, 1, 99).alias("out")).toDict().out;
    const resStart = df.select($df.col("a").arr.splice(-3, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(resEnd, [[10, 20, 30, 99]], "start === length");
    assertDeepEqual(resStart, [[99, 20, 30]], "start === -length");
});

/** 54. Delete entire array (splice(0) and splice(-1)) */
test("54. Delete entire array (splice(0) and splice(-1))", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const resAll = df.select($df.col("a").arr.splice(0).alias("out")).toDict().out;
    const resLast = df.select($df.col("a").arr.splice(-1).alias("out")).toDict().out;
    assertDeepEqual(resAll, [[]], "splice(0) deletes entire array");
    assertDeepEqual(resLast, [[10, 20]], "splice(-1) deletes last element");
});

/** 55. Inserting null and undefined as items */
test("55. Inserting null and undefined as items", () => {
    const df = $df.dataFrame({ a: [[10, 20]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.splice(1, 0, null, undefined).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, null, undefined, 20]], "Inserting null and undefined");
});

/** 56. Inserting an array item does not flatten it */
test("56. Inserting an array item does not flatten it", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.splice(1, 1, [10, 20] as any).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, [10, 20], 3]], "Inserting array item does not flatten");
});

/** 57. No-op splice returns a new array reference */
test("57. No-op splice returns a new array reference", () => {
    const src = [10, 20, 30];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.splice(0, 0).alias("out")).toDict().out;
    assertDeepEqual(res, [[10, 20, 30]], "No-op splice values");
    assert(res[0] !== src, "No-op splice must return a new array reference");
});

/** 58. Shared array reference across multiple rows is not mutated */
test("58. Shared array reference across multiple rows is not mutated", () => {
    const shared = [1, 2, 3];
    const df = $df.dataFrame({ a: [shared, shared] });
    const res = df.select($df.col("a").arr.splice(1, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[1, 99, 3], [1, 99, 3]], "Shared reference splice values");
    assert(res[0] !== res[1], "Output rows must be distinct array references");
    assertDeepEqual(shared, [1, 2, 3], "Shared source array must not be mutated");
});

/** 59. Ragged multi-row column with negative start clamping per row */
test("59. Ragged multi-row column with negative start clamping per row", () => {
    const df = $df.dataFrame({ a: [[1], [1, 2], [1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.splice(-2, 1, 99).alias("out")).toDict().out;
    assertDeepEqual(res, [[99], [99, 2], [1, 2, 99, 4]], "Ragged rows negative start clamping");
});

/** 60. Sparse array hole materialization check */
test("60. Sparse array hole materialization check", () => {
    const sparse = new Array<number>(3);
    sparse[1] = 20;
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.splice(1, 1, 99).alias("out")).toDict().out;
    const row = res[0] as unknown[];
    assertEqual(row.length, 3, "Sparse array length");
    assert(0 in row, "Hole at index 0 materialized");
    assert(2 in row, "Hole at index 2 materialized");
    assertDeepEqual(row, [undefined, 99, undefined], "Sparse holes materialized as undefined");
});

/** 61. Large 120k array keeping almost all elements (stack-safety check) */
test("61. Large 120k array keeping almost all elements (stack-safety check)", () => {
    const big = new Array<number>(120_000);
    for (let i = 0; i < big.length; i++) {
        big[i] = i;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.splice(60_000, 1, -1).alias("out")).toDict().out;
    const row = res[0] as number[];
    assertEqual(row.length, 120_000, "Large plain 120k array length");
    assertEqual(row[0], 0, "Large plain 120k first element");
    assertEqual(row[60_000], -1, "Large plain 120k replaced element");
    assertEqual(row[119_999], 119_999, "Large plain 120k last element");
});
