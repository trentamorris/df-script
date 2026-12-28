import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/unique.test.ts...");

/** 1. Empty array returns empty array */
test("1. Empty array returns empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[]], "Empty array");
});

/** 2. Single element array */
test("2. Single element array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[42]], "Single element");
});

/** 3. All unique elements preserve order */
test("3. All unique elements preserve order", () => {
    const df = $df.dataFrame({ a: [[3, 1, 4, 15, 2]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[3, 1, 4, 15, 2]], "All unique elements");
});

/** 4. All identical elements collapse to single element */
test("4. All identical elements collapse to single element", () => {
    const df = $df.dataFrame({ a: [[7, 7, 7, 7]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[7]], "All identical");
});

/** 5. Duplicates preserve first-seen order */
test("5. Duplicates preserve first-seen order", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2, 1, 3, 4, 2]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[3, 1, 2, 4]], "Duplicates preserve order");
});

/** 6. Default strict: false deduplicates via SameValueZero */
test("6. Default strict: false deduplicates via SameValueZero", () => {
    const df = $df.dataFrame({ a: [[{ x: 1 }, { x: 1 }]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique({ strict: false }).alias("u")).toDict().u as any[][];
    assertEqual(res[0].length, 2, "strict: false treats distinct object refs as distinct");
});

/** 7. strict: true deduplicates identical multi-key objects regardless of key order */
test("7. strict: true deduplicates identical multi-key objects regardless of key order", () => {
    const df = $df.dataFrame({ a: [[{ a: 1, b: 2 }, { b: 2, a: 1 }, { a: 1, b: 3 }]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u as any[][];
    assertDeepEqual(res, [[{ a: 1, b: 2 }, { a: 1, b: 3 }]], "strict: true multi-key objects");
});

/** 8. strict: true deduplicates NaN */
test("8. strict: true deduplicates NaN", () => {
    const df = $df.dataFrame({ a: [[NaN, 1, NaN, 2]] });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u as number[][];
    assertEqual(res[0].length, 3, "strict: true NaN length");
    assert(Number.isNaN(res[0][0]), "strict: true first element is NaN");
    assertEqual(res[0][1], 1, "strict: true second element is 1");
    assertEqual(res[0][2], 2, "strict: true third element is 2");
});

/** 9. strict: true handles Infinity and -Infinity as distinct */
test("9. strict: true handles Infinity and -Infinity as distinct", () => {
    const df = $df.dataFrame({ a: [[Infinity, -Infinity, Infinity, -Infinity, 0]] });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u;
    assertDeepEqual(res, [[Infinity, -Infinity, 0]], "strict: true Infinity/-Infinity");
});

/** 10. strict: true handles null values */
test("10. strict: true handles null values", () => {
    const df = $df.dataFrame({ a: [[null, 1, null, 2]] });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u;
    assertDeepEqual(res, [[null, 1, 2]], "strict: true null");
});

/** 11. strict: true handles BigInt values */
test("11. strict: true handles BigInt values", () => {
    const df = $df.dataFrame({ a: [[1n, 2n, 1n, 3n]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u;
    assertDeepEqual(res, [[1n, 2n, 3n]], "strict: true BigInt");
});

/** 12. strict: true with custom keySelector */
test("12. strict: true with custom keySelector", () => {
    const df = $df.dataFrame({ a: [[{ id: 1, name: "a" }, { id: 1, name: "b" }, { id: 2, name: "c" }]] }, { a: ObjectType });
    const res = df.select(
        $df.col("a").arr.unique({ strict: true, keySelector: (v: any) => String(v.id) }).alias("u")
    ).toDict().u as any[][];
    assertDeepEqual(res, [[{ id: 1, name: "a" }, { id: 2, name: "c" }]], "strict: true keySelector");
});

/** 13. keySelector applies even when strict is false */
test("13. keySelector applies even when strict is false", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select(
        $df.col("a").arr.unique({ strict: false, keySelector: () => "same" }).alias("u")
    ).toDict().u;
    assertDeepEqual(res, [[1]], "keySelector deduplicates by extracted key when strict: false");
});

/** 14. Mixed-type non-collision */
test("14. Mixed-type non-collision", () => {
    const df = $df.dataFrame({ a: [[1, "1", true, 1n, 0, false, ""]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as any[][];
    assertDeepEqual(res, [[1, "1", true, 1n, 0, false, ""]], "Mixed-type non-collision");
});

/** 15. Inner null values deduplicate to one null */
test("15. Inner null values deduplicate to one null", () => {
    const df = $df.dataFrame({ a: [[1, null, 2, null, 1]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[1, null, 2]], "Inner nulls");
});

/** 16. Inner undefined values deduplicate to one undefined/null */
test("16. Inner undefined values deduplicate to one undefined/null", () => {
    const df = $df.dataFrame({ a: [[1, undefined, 2, undefined, 1]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as any[][];
    assertEqual(res[0].length, 3, "Inner undefineds length");
    assertEqual(res[0][0], 1, "Inner undefineds [0]");
    assert(1 in res[0] && res[0][1] === null, "Inner undefineds [1] is null");
    assertEqual(res[0][2], 2, "Inner undefineds [2]");
});

/** 17. Null row propagates null */
test("17. Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2, 1], null, [3]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[1, 2], null, [3]], "Null row");
});

/** 18. Undefined row propagates null */
test("18. Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2, 1], undefined, [3]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[1, 2], null, [3]], "Undefined row");
});

/** 19. Non-array scalar values return null */
test("19. Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[1, 2, 2], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[1, 2], null, null, null, null], "Non-array scalars");
});

/** 20. Sparse array holes are treated as undefined by Array.from */
test("20. Sparse array holes are treated as undefined by Array.from", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , , 2, undefined];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as any[][];
    assertEqual(res[0].length, 3, "Sparse holes length");
    assertEqual(res[0][0], 1, "Sparse holes [0]");
    assert(1 in res[0] && res[0][1] === null, "Sparse holes [1] is null");
    assertEqual(res[0][2], 2, "Sparse holes [2]");
});

/** 21. Frozen input array is not mutated */
test("21. Frozen input array is not mutated", () => {
    const frozen = Object.freeze([3, 1, 3, 2]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[3, 1, 2]], "Frozen array");
    assertDeepEqual(Array.from(frozen), [3, 1, 3, 2], "Frozen array unchanged");
});

/** 22. Mutable input array is not mutated */
test("22. Mutable input array is not mutated", () => {
    const mutable = [3, 1, 3, 2];
    const df = $df.dataFrame({ a: [mutable] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as number[][];
    res[0].push(99);
    assertDeepEqual(mutable, [3, 1, 3, 2], "Mutable input unchanged");
});

/** 23. Shared array reference across rows returns independent output arrays */
test("23. Shared array reference across rows returns independent output arrays", () => {
    const shared = [1, 2, 1, 3];
    const df = $df.dataFrame({ a: [shared, shared] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as number[][];
    assertDeepEqual(res, [[1, 2, 3], [1, 2, 3]], "Shared ref values");
    assert(res[0] !== res[1], "Shared ref produces distinct output arrays");
});

/** 24. Object identity deduplication in default mode */
test("24. Object identity deduplication in default mode", () => {
    const objA = { x: 1 };
    const objB = { x: 1 };
    const df = $df.dataFrame({ a: [[objA, objB, objA]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as any[][];
    assertEqual(res[0].length, 2, "Object identity length");
    assertEqual(res[0][0], objA, "Object identity [0]");
    assertEqual(res[0][1], objB, "Object identity [1]");
});

/** 25. 0 and -0 collapse to single 0 (SameValueZero) */
test("25. 0 and -0 collapse to single 0 (SameValueZero)", () => {
    const df = $df.dataFrame({ a: [[0, -0, 0, -0]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as number[][];
    assertEqual(res[0].length, 1, "0 vs -0 length");
    assert(Object.is(res[0][0], 0), "0 vs -0 normalizes to +0");
});

/** 26. Multiple NaNs collapse to single NaN */
test("26. Multiple NaNs collapse to single NaN", () => {
    const df = $df.dataFrame({ a: [[NaN, 1, NaN, 2, NaN]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as number[][];
    assertEqual(res[0].length, 3, "Multiple NaNs length");
    assert(Number.isNaN(res[0][0]), "First element is NaN");
    assertEqual(res[0][1], 1, "Second element is 1");
    assertEqual(res[0][2], 2, "Third element is 2");
});

/** 27. Strings, unicode, and emoji */
test("27. Strings, unicode, and emoji", () => {
    const df = $df.dataFrame({ a: [["a", "🚀", "café", "🚀", "a", "日本語", "café"]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [["a", "🚀", "café", "日本語"]], "Strings, unicode, emoji");
});

/** 28. Int32Array input */
test("28. Int32Array input", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, -2, 1, 3, -2])] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[1, -2, 3]], "Int32Array");
});

/** 29. Float64Array input */
test("29. Float64Array input", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, NaN, 1.5, NaN, -Infinity, -Infinity])] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as number[][];
    assertEqual(res[0].length, 3, "Float64Array length");
    assertEqual(res[0][0], 1.5, "Float64Array [0]");
    assert(Number.isNaN(res[0][1]), "Float64Array [1] is NaN");
    assertEqual(res[0][2], -Infinity, "Float64Array [2]");
});

/** 30. Uint8Array input */
test("30. Uint8Array input", () => {
    const df = $df.dataFrame({ a: [new Uint8Array([0, 255, 0, 128, 255])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[0, 255, 128]], "Uint8Array");
});

/** 31. BigInt64Array input */
test("31. BigInt64Array input", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([1n, -1n, 1n, 2n])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[1n, -1n, 2n]], "BigInt64Array");
});

/** 32. BigUint64Array input */
test("32. BigUint64Array input", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([0n, 5n, 0n, 10n, 5n])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[0n, 5n, 10n]], "BigUint64Array");
});

/** 33. Non-zero byteOffset TypedArray subarray and buffer immutability */
test("33. Non-zero byteOffset TypedArray subarray and buffer immutability", () => {
    const base = new Int32Array([10, 20, 30, 20, 40, 50]);
    const sub = base.subarray(1, 5); // [20, 30, 20, 40]
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[20, 30, 40]], "Subarray with byteOffset");
    assertDeepEqual(Array.from(base), [10, 20, 30, 20, 40, 50], "Underlying buffer unchanged");
});

/** 34. Empty TypedArray */
test("34. Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int32Array([])] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[]], "Empty TypedArray");
});

/** 35. 0-row DataFrame */
test("35. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 36. All-null column */
test("36. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [null, null, null], "All-null column");
});

/** 37. All-empty arrays column */
test("37. All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[], [], []], "All-empty column");
});

/** 38. Ragged multi-row arrays */
test("38. Ragged multi-row arrays", () => {
    const df = $df.dataFrame({ a: [[1, 1], [2, 3, 2, 4, 3], [], [5]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[1], [2, 3, 4], [], [5]], "Ragged multi-row");
});

/** 39. After df.slice(1, 3) */
test("39. After df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [[1, 1], [2, 3, 2], [4, 4, 5], [6, 7]] });
    const res = df.slice(1, 3).select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[2, 3], [4, 5]], "After slice(1, 3)");
});

/** 40. Default column name preserved without alias */
test("40. Default column name preserved without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2, 1], [3, 3]] });
    const res = df.select($df.col("a").arr.unique()).toDict().a;
    assertDeepEqual(res, [[1, 2], [3]], "Default column name");
});

/** 41. Works inside withColumns */
test("41. Works inside withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[1, 1, 2], [3, 4, 3]] });
    const res = df.withColumns($df.col("a").arr.unique().alias("u")).toDict();
    assertDeepEqual(res.id, [1, 2], "withColumns id preserved");
    assertDeepEqual(res.u, [[1, 2], [3, 4]], "withColumns u");
});

/** 42. Works inside filter (via chaining .arr.len()) */
test("42. Works inside filter (via chaining .arr.len())", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 1, 1], [1, 2, 1], [1, 2, 3]] });
    const res = df.filter($df.col("a").arr.unique().arr.len().gt(1)).toDict().id;
    assertDeepEqual(res, [2, 3], "filter chained unique().arr.len()");
});

/** 43. Works inside groupBy */
test("43. Works inside groupBy", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], a: [[1, 2, 1], [3, 3], [4, 5, 4]] });
    const res = df.groupBy("g").agg($df.col("a").arr.unique().first().alias("u")).sort({ by: "g" }).toDict();
    assertDeepEqual(res.g, ["a", "b"], "groupBy keys");
    assertDeepEqual(res.u, [[3], [1, 2]], "groupBy unique first value");
});

/** 44. Works with .over() window expression */
test("44. Works with .over() window expression", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 1, 2], [3, 4, 3], [5, 5]] });
    const res = df.withColumns($df.col("a").arr.unique().over("g").alias("u")).toDict().u;
    assertDeepEqual(res, [[1, 2], [3, 4], [5]], "over() window");
});

/** 45. Chaining unique() with arr.sort() */
test("45. Chaining unique() with arr.sort()", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2, 1, 3]] });
    const res = df.select($df.col("a").arr.unique().arr.sort().alias("u")).toDict().u;
    assertDeepEqual(res, [[1, 2, 3]], "Chaining unique().arr.sort()");
});

/** 46. Large array (120k elements) */
test("46. Large array (120k elements)", () => {
    const size = 120_000;
    const big = new Array<number>(size);
    for (let i = 0; i < size; i++) {
        big[i] = i % 1000;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as number[][];
    assertEqual(res[0].length, 1000, "120k array unique length");
    assertEqual(res[0][0], 0, "120k array first");
    assertEqual(res[0][999], 999, "120k array last");
});

/** 47. strict: true mixed-type non-collision */
test("47. strict: true mixed-type non-collision", () => {
    const vals = [1, "1", true, "true", null, "null", undefined, "undefined", NaN, "NaN", Infinity, "Infinity", 1n];
    const df = $df.dataFrame({ a: [vals] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u as any[][];
    assertEqual(res[0].length, 13, "strict: true mixed-type length");
    assertEqual(res[0][0], 1, "strict: true [0]");
    assertEqual(res[0][1], "1", "strict: true [1]");
    assertEqual(res[0][2], true, "strict: true [2]");
    assertEqual(res[0][3], "true", "strict: true [3]");
    assertEqual(res[0][4], null, "strict: true [4]");
    assertEqual(res[0][5], "null", "strict: true [5]");
    assert(6 in res[0] && res[0][6] === null, "strict: true [6]");
    assertEqual(res[0][7], "undefined", "strict: true [7]");
    assert(Number.isNaN(res[0][8]), "strict: true [8] is NaN");
    assertEqual(res[0][9], "NaN", "strict: true [9]");
    assertEqual(res[0][10], Infinity, "strict: true [10]");
    assertEqual(res[0][11], "Infinity", "strict: true [11]");
    assertEqual(res[0][12], 1n, "strict: true [12]");
});

/** 48. strict: true nested objects (key order) and nested arrays (element order) */
test("48. strict: true nested objects (key order) and nested arrays (element order)", () => {
    const df = $df.dataFrame({
        a: [[
            { x: { a: 1, b: 2 }, y: [1, 2] },
            { y: [1, 2], x: { b: 2, a: 1 } },
            { x: { a: 1, b: 2 }, y: [2, 1] },
        ]]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u as any[][];
    assertDeepEqual(res, [[
        { x: { a: 1, b: 2 }, y: [1, 2] },
        { x: { a: 1, b: 2 }, y: [2, 1] },
    ]], "strict: true nested objects/arrays");
});

/** 49. strict: true Date objects (same timestamp & invalid Date(NaN) dedup) */
test("49. strict: true Date objects (same timestamp & invalid Date(NaN) dedup)", () => {
    const d1 = new Date(1700000000000);
    const d2 = new Date(1700000000000);
    const d3 = new Date(1700000001000);
    const bad1 = new Date(NaN);
    const bad2 = new Date(NaN);
    const df = $df.dataFrame({ a: [[d1, d2, d3, bad1, bad2]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u as Date[][];
    assertEqual(res[0].length, 3, "strict: true Date length");
    assertEqual(res[0][0].getTime(), 1700000000000, "strict: true Date [0]");
    assertEqual(res[0][1].getTime(), 1700000001000, "strict: true Date [1]");
    assert(Number.isNaN(res[0][2].getTime()), "strict: true Date [2] is Invalid Date");
});

/** 50. strict: true null-prototype objects */
test("50. strict: true null-prototype objects", () => {
    const o1 = Object.create(null);
    o1.a = 1;
    o1.b = 2;
    const o2 = Object.create(null);
    o2.b = 2;
    o2.a = 1;
    const o3 = Object.create(null);
    o3.a = 2;
    const df = $df.dataFrame({ a: [[o1, o2, o3]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u as any[][];
    assertEqual(res[0].length, 2, "strict: true null-prototype objects length");
    assertEqual(res[0][0], o1, "strict: true null-prototype [0]");
    assertEqual(res[0][1], o3, "strict: true null-prototype [1]");
});

/** 51. strict: true Float64Array */
test("51. strict: true Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1, NaN, 1, NaN, -Infinity, Infinity, -Infinity])] });
    const res = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u as number[][];
    assertEqual(res[0].length, 4, "strict: true Float64Array length");
    assertEqual(res[0][0], 1, "strict: true Float64Array [0]");
    assert(Number.isNaN(res[0][1]), "strict: true Float64Array [1] is NaN");
    assertEqual(res[0][2], -Infinity, "strict: true Float64Array [2]");
    assertEqual(res[0][3], Infinity, "strict: true Float64Array [3]");
});

/** 52. Mixed null and undefined in same array */
test("52. Mixed null and undefined in same array", () => {
    const df = $df.dataFrame({ a: [[null, undefined, 1, null, undefined]] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as any[][];
    assertDeepEqual(res, [[null, 1]], "Mixed null and undefined collapse to single null");
});

/** 53. Leading -0 collapses with +0 (both strict: false and strict: true) */
test("53. Leading -0 collapses with +0 (both strict: false and strict: true)", () => {
    const df = $df.dataFrame({ a: [[-0, 0, -0]] });
    const resFalse = df.select($df.col("a").arr.unique({ strict: false }).alias("u")).toDict().u as number[][];
    assertEqual(resFalse[0].length, 1, "Leading -0 strict: false length");
    assert(Object.is(resFalse[0][0], 0), "Leading -0 strict: false normalizes to +0");
    const resTrue = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u as number[][];
    assertEqual(resTrue[0].length, 1, "Leading -0 strict: true length");
    assert(resTrue[0][0] === 0, "Leading -0 strict: true collapses with +0");
});

/** 54. BigInt beyond MAX_SAFE_INTEGER (both strict: false and strict: true) */
test("54. BigInt beyond MAX_SAFE_INTEGER (both strict: false and strict: true)", () => {
    const a = 9007199254740993n;
    const b = 9007199254740994n;
    const df = $df.dataFrame({ a: [[a, b, a]] }, { a: ObjectType });
    const resFalse = df.select($df.col("a").arr.unique({ strict: false }).alias("u")).toDict().u;
    assertDeepEqual(resFalse, [[a, b]], "BigInt > MAX_SAFE_INTEGER strict: false");
    const resTrue = df.select($df.col("a").arr.unique({ strict: true }).alias("u")).toDict().u;
    assertDeepEqual(resTrue, [[a, b]], "BigInt > MAX_SAFE_INTEGER strict: true");
});

/** 55. Array-like plain object returns null */
test("55. Array-like plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ 0: "a", 1: "b", length: 2 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [null], "Array-like plain object returns null");
});

/** 56. DataView, ArrayBuffer, Map, Set, Date, RegExp, Function return null */
test("56. DataView, ArrayBuffer, Map, Set, Date, RegExp, Function return null", () => {
    const buf = new ArrayBuffer(4);
    const dv = new DataView(buf);
    const fn = () => 1;
    const df = $df.dataFrame({
        a: [dv, buf, new Map([[1, 2]]), new Set([1, 2]), new Date(0), /abc/, fn]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [null, null, null, null, null, null, null], "Non-array built-in objects return null");
});

/** 57. Array subclass and Proxy-wrapped Array */
test("57. Array subclass and Proxy-wrapped Array", () => {
    class MyArray extends Array<number> { }
    const sub = new MyArray(1, 2, 1, 3);
    const proxied = new Proxy([4, 5, 4, 6], {});
    const df = $df.dataFrame({ a: [sub, proxied] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[1, 2, 3], [4, 5, 6]], "Array subclass and Proxy");
});

/** 58. Empty options object {} matches default */
test("58. Empty options object {} matches default", () => {
    const df = $df.dataFrame({ a: [[1, 2, 1, 3, 2]] });
    const res = df.select($df.col("a").arr.unique({}).alias("u")).toDict().u;
    assertDeepEqual(res, [[1, 2, 3]], "Empty options object");
});

/** 59. Idempotency: arr.unique().arr.unique() */
test("59. Idempotency: arr.unique().arr.unique()", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2, 1, 3, 4]] });
    const res = df.select($df.col("a").arr.unique().arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[3, 1, 2, 4]], "Idempotency");
});

/** 60. Empty result after filter() */
test("60. Empty result after filter()", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[1, 1], [2, 2]] });
    const res = df.filter($df.col("id").gt(99)).select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [], "Empty result after filter()");
});

/** 61. Empty df.slice(2, 2) */
test("61. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ a: [[1, 1], [2, 2], [3, 3]] });
    const res = df.slice(2, 2).select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [], "Empty df.slice(2, 2)");
});

/** 62. Large 120k all-unique Int32Array */
test("62. Large 120k all-unique Int32Array", () => {
    const size = 120_000;
    const big = new Int32Array(size);
    for (let i = 0; i < size; i++) {
        big[i] = i;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u as number[][];
    assertEqual(res[0].length, size, "120k all-unique Int32Array length");
    assertEqual(res[0][0], 0, "120k all-unique Int32Array first");
    assertEqual(res[0][size - 1], size - 1, "120k all-unique Int32Array last");
});

/** 63. Empty subarray with non-zero byteOffset */
test("63. Empty subarray with non-zero byteOffset", () => {
    const base = new Int32Array([10, 20, 30, 40]);
    const emptySub = base.subarray(2, 2);
    const df = $df.dataFrame({ a: [emptySub] });
    const res = df.select($df.col("a").arr.unique().alias("u")).toDict().u;
    assertDeepEqual(res, [[]], "Empty subarray with non-zero byteOffset");
});
