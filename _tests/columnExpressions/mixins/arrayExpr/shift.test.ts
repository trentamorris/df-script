import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/shift.test.ts...");

/** 1. Default shift() shifts right by 1 with null fill */
test("1. Default shift() shifts right by 1 with null fill", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.shift().alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 1, 2, 3]], "Default shift(1)");
});

/** 2. Positive shift n = 2 */
test("2. Positive shift n = 2", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.shift(2).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, null, 1, 2, 3]], "Positive shift(2)");
});

/** 3. Negative shift n = -1 */
test("3. Negative shift n = -1", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.shift(-1).alias("s")).toDict().s;
    assertDeepEqual(res, [[2, 3, 4, 5, null]], "Negative shift(-1)");
});

/** 4. Negative shift n = -3 */
test("4. Negative shift n = -3", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.shift(-3).alias("s")).toDict().s;
    assertDeepEqual(res, [[4, 5, null, null, null]], "Negative shift(-3)");
});

/** 5. Zero shift returns a copy with same elements */
test("5. Zero shift returns a copy with same elements", () => {
    const src = [1, 2, 3];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.shift(0).alias("s")).toDict().s as unknown[][];
    assertDeepEqual(res, [[1, 2, 3]], "Zero shift");
    assert(res[0] !== src, "Zero shift returns a new array");
});

/** 6. Shift with |n| === len fills entire array with fillValue (default null) */
test("6. Shift with |n| === len fills entire array with fillValue (default null)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const pos = df.select($df.col("a").arr.shift(3).alias("s")).toDict().s;
    const neg = df.select($df.col("a").arr.shift(-3).alias("s")).toDict().s;
    assertDeepEqual(pos, [[null, null, null]], "n === len");
    assertDeepEqual(neg, [[null, null, null]], "n === -len");
});

/** 7. Shift with |n| > len fills entire array with fillValue */
test("7. Shift with |n| > len fills entire array with fillValue", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const pos = df.select($df.col("a").arr.shift(10).alias("s")).toDict().s;
    const neg = df.select($df.col("a").arr.shift(-10).alias("s")).toDict().s;
    assertDeepEqual(pos, [[null, null, null]], "n > len");
    assertDeepEqual(neg, [[null, null, null]], "n < -len");
});

/** 8. Fractional n is truncated via Math.trunc */
test("8. Fractional n is truncated via Math.trunc", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const pos = df.select($df.col("a").arr.shift(1.9).alias("s")).toDict().s;
    const neg = df.select($df.col("a").arr.shift(-1.9).alias("s")).toDict().s;
    const zero = df.select($df.col("a").arr.shift(0.5).alias("s")).toDict().s;
    assertDeepEqual(pos, [[null, 1, 2, 3]], "Trunc 1.9 -> 1");
    assertDeepEqual(neg, [[2, 3, 4, null]], "Trunc -1.9 -> -1");
    assertDeepEqual(zero, [[1, 2, 3, 4]], "Trunc 0.5 -> 0");
});

/** 9. NaN n returns unchanged array copy */
test("9. NaN n returns unchanged array copy", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.shift(NaN).alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3]], "NaN shift");
});

/** 10. Custom fillValue: 0 */
test("10. Custom fillValue: 0", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.shift(2, { fillValue: 0 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[0, 0, 1]], "fillValue: 0");
});

/** 11. Custom fillValue: false */
test("11. Custom fillValue: false", () => {
    const df = $df.dataFrame({ a: [[true, true, true]] });
    const res = df.select($df.col("a").arr.shift(-1, { fillValue: false }).alias("s")).toDict().s;
    assertDeepEqual(res, [[true, true, false]], "fillValue: false");
});

/** 12. Custom fillValue: empty string "" */
test("12. Custom fillValue: empty string \"\"", () => {
    const df = $df.dataFrame({ a: [["a", "b", "c"]] });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: "" }).alias("s")).toDict().s;
    assertDeepEqual(res, [["", "a", "b"]], "fillValue: empty string");
});

/** 13. Custom fillValue: custom string and object */
test("13. Custom fillValue: custom string and object", () => {
    const sentinel = { missing: true };
    const df = $df.dataFrame({ a: [["x", "y"]] }, { a: ObjectType });
    const sRes = df.select($df.col("a").arr.shift(1, { fillValue: "N/A" }).alias("s")).toDict().s;
    const oRes = df.select($df.col("a").arr.shift(1, { fillValue: sentinel }).alias("s")).toDict().s as unknown[][];
    assertDeepEqual(sRes, [["N/A", "x"]], "fillValue: custom string");
    assertEqual(oRes[0][0], sentinel, "fillValue: custom object ref");
    assertEqual(oRes[0][1], "x", "Shifted element preserved");
});

/** 14. Custom fillValue: explicit null */
test("14. Custom fillValue: explicit null", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: null }).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 1, 2]], "fillValue: null");
});

/** 15. Inner null/undefined replaced by fillValue when shifted */
test("15. Inner null/undefined replaced by fillValue when shifted", () => {
    const df = $df.dataFrame({ a: [[1, null, undefined, 4]] });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: -1 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[-1, 1, -1, -1]], "Inner nullish replaced by fillValue");
});

/** 16. Empty array returns empty array */
test("16. Empty array returns empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.shift(2, { fillValue: 0 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Empty array");
});

/** 17. Single element array */
test("17. Single element array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const s0 = df.select($df.col("a").arr.shift(0).alias("s")).toDict().s;
    const s1 = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    const sm1 = df.select($df.col("a").arr.shift(-1, { fillValue: 9 }).alias("s")).toDict().s;
    assertDeepEqual(s0, [[42]], "Single element shift(0)");
    assertDeepEqual(s1, [[null]], "Single element shift(1)");
    assertDeepEqual(sm1, [[9]], "Single element shift(-1)");
});

/** 18. Null and undefined rows propagate null */
test("18. Null and undefined rows propagate null", () => {
    const df = $df.dataFrame({ a: [[1, 2], null, undefined, [3, 4]] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 1], null, null, [null, 3]], "Null/undefined rows");
});

/** 19. Non-array scalar values return null */
test("19. Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[1, 2], 42, "hello", true, false, 0] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 1], null, null, null, null, null], "Non-array scalars");
});

/** 20. Array-like plain object returns null */
test("20. Array-like plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ 0: "a", 1: "b", length: 2 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Array-like plain object");
});

/** 21. Sparse array holes become fillValue when shifted */
test("21. Sparse array holes become fillValue when shifted", () => {
    const sparse = [1, , , 4];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: 0 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[0, 1, 0, 0]], "Sparse holes");
});

/** 22. Frozen array works without mutation */
test("22. Frozen array works without mutation", () => {
    const frozen = Object.freeze([10, 20, 30]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 10, 20]], "Frozen array");
    assertDeepEqual([...frozen], [10, 20, 30], "Frozen array unchanged");
});

/** 23. Falsy values: 0, false, "", 0n preserved */
test("23. Falsy values: 0, false, \"\", 0n preserved", () => {
    const df = $df.dataFrame({ a: [[0, false, "", 0n, 1]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: -1 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[-1, 0, false, "", 0n]], "Falsy values preserved");
});

/** 24. -0 preserved with Object.is */
test("24. -0 preserved with Object.is", () => {
    const df = $df.dataFrame({ a: [[-0, 1, 2]] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s as number[][];
    assert(Object.is(res[0][1], -0), "-0 preserved at index 1");
    assertEqual(res[0][0], null, "Fill is null");
});

/** 25. NaN, Infinity, -Infinity preserved */
test("25. NaN, Infinity, -Infinity preserved", () => {
    const df = $df.dataFrame({ a: [[NaN, Infinity, -Infinity, 1]] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s as number[][];
    assertEqual(res[0][0], null, "Fill is null");
    assert(Number.isNaN(res[0][1]), "NaN preserved");
    assertEqual(res[0][2], Infinity, "Infinity preserved");
    assertEqual(res[0][3], -Infinity, "-Infinity preserved");
});

/** 26. Strings, unicode, and emoji */
test("26. Strings, unicode, and emoji", () => {
    const df = $df.dataFrame({ a: [["café", "日本語", "🚀", "end"]] });
    const res = df.select($df.col("a").arr.shift(-1, { fillValue: "∅" }).alias("s")).toDict().s;
    assertDeepEqual(res, [["日本語", "🚀", "end", "∅"]], "Unicode/emoji strings");
});

/** 27. Date objects preserved by reference */
test("27. Date objects preserved by reference", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2025-06-15T12:00:00Z");
    const df = $df.dataFrame({ a: [[d1, d2]] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s as Date[][];
    assertEqual(res[0][0], null, "Fill is null");
    assertEqual(res[0][1], d1, "Date d1 preserved");
});

/** 28. Plain objects preserved by reference */
test("28. Plain objects preserved by reference", () => {
    const o1 = { id: 1 };
    const o2 = { id: 2 };
    const df = $df.dataFrame({ a: [[o1, o2]] });
    const res = df.select($df.col("a").arr.shift(-1).alias("s")).toDict().s as unknown[][];
    assertEqual(res[0][0], o2, "Object o2 preserved");
    assertEqual(res[0][1], null, "Fill is null");
});

/** 29. Nested 2D arrays preserved */
test("29. Nested 2D arrays preserved", () => {
    const df = $df.dataFrame({ a: [[[1, 2], [3, 4], [5, 6]]] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, [1, 2], [3, 4]]], "Nested 2D arrays");
});

/** 30. TypedArray: Int32Array */
test("30. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, 20, 30, 40])] });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: 0 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[0, 10, 20, 30]], "Int32Array shift");
});

/** 31. TypedArray: Float64Array */
test("31. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, NaN, -2.5])] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s as unknown[][];
    assertEqual(res[0][0], null, "Float64Array fill");
    assertEqual(res[0][1], 1.5, "Float64Array 1.5");
    assert(Number.isNaN(res[0][2]), "Float64Array NaN");
});

/** 32. TypedArray: BigInt64Array */
test("32. TypedArray: BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([-9007199254740993n, 0n, 9007199254740993n])] });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: 0n }).alias("s")).toDict().s;
    assertDeepEqual(res, [[0n, -9007199254740993n, 0n]], "BigInt64Array shift");
});

/** 33. TypedArray: BigUint64Array > MAX_SAFE_INTEGER */
test("33. TypedArray: BigUint64Array > MAX_SAFE_INTEGER", () => {
    const big = 18446744073709551615n;
    const df = $df.dataFrame({ a: [new BigUint64Array([big, 1n, 2n])] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, big, 1n]], "BigUint64Array > MAX_SAFE_INTEGER");
});

/** 34. TypedArray: non-zero byteOffset subarray and buffer immutability */
test("34. TypedArray: non-zero byteOffset subarray and buffer immutability", () => {
    const backing = new Int32Array([100, 200, 300, 400, 500]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "Subarray has non-zero byteOffset");
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: -1 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[-1, 200, 300]], "Subarray shift");
    assertDeepEqual([...backing], [100, 200, 300, 400, 500], "Backing buffer immutable");
});

/** 35. Empty TypedArray */
test("35. Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int32Array(0)] });
    const res = df.select($df.col("a").arr.shift(2).alias("s")).toDict().s;
    assertDeepEqual(res, [[]], "Empty TypedArray");
});

/** 36. 0-row DataFrame */
test("36. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DataFrame");
});

/** 37. All-null column */
test("37. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, null], "All-null column");
});

/** 38. All-empty-array column */
test("38. All-empty-array column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [[], [], []], "All-empty column");
});

/** 39. df.slice(1, 3) */
test("39. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6], [7, 8]] });
    const res = df.slice(1, 3).select($df.col("a").arr.shift(1).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 3], [null, 5]], "Sliced DataFrame");
});

/** 40. Default column name preserved without alias */
test("40. Default column name preserved without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.shift(1)).toDict().a;
    assertDeepEqual(res, [[null, 1, 2]], "Default column name");
});

/** 41. withColumns adds shifted column */
test("41. withColumns adds shifted column", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[10, 20, 30], [40, 50]] });
    const out = df.withColumns($df.col("a").arr.shift(1, { fillValue: 0 }).alias("s")).toDict();
    assertDeepEqual(out.id, [1, 2], "id preserved");
    assertDeepEqual(out.s, [[0, 10, 20], [0, 40]], "withColumns shifted");
});

/** 42. filter predicate using .arr.shift() */
test("42. filter predicate using .arr.shift()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] });
    const res = df.filter($df.col("a").arr.shift(1).arr.get(1).eq(4)).toDict().a;
    assertDeepEqual(res, [[4, 5, 6]], "filter using arr.shift()");
});

/** 43. groupBy with .arr.shift() sorted by group */
test("43. groupBy with .arr.shift() sorted by group", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.groupBy("g")
        .agg($df.col("a").arr.shift(1).first().alias("firstShifted"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res.g, ["a", "b"], "group keys sorted");
    assertDeepEqual(res.firstShifted, [[null, 3], [null, 1]], "groupBy shifted");
});

/** 44. Chaining arr.shift().arr.reverse() and arr.shift(1).arr.shift(-1) */
test("44. Chaining arr.shift().arr.reverse() and arr.shift(1).arr.shift(-1)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const rev = df.select($df.col("a").arr.shift(1).arr.reverse().alias("r")).toDict().r;
    const roundtrip = df.select($df.col("a").arr.shift(1).arr.shift(-1).alias("rt")).toDict().rt;
    assertDeepEqual(rev, [[3, 2, 1, null]], "shift then reverse");
    assertDeepEqual(roundtrip, [[1, 2, 3, null]], "shift(1) then shift(-1)");
});

/** 45. Large array (100,000 elements) */
test("45. Large array (100,000 elements)", () => {
    const size = 100_000;
    const big = new Array<number>(size);
    for (let i = 0; i < size; i++) big[i] = i;
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.shift(5, { fillValue: -1 }).alias("s")).toDict().s as number[][];
    assertEqual(res[0].length, size, "Large array length");
    assertEqual(res[0][0], -1, "Large array fill at 0");
    assertEqual(res[0][4], -1, "Large array fill at 4");
    assertEqual(res[0][5], 0, "Large array shifted value at 5");
    assertEqual(res[0][size - 1], size - 6, "Large array shifted value at end");
});

/** 46. shift(Infinity) fills entire array with fillValue */
test("46. shift(Infinity) fills entire array with fillValue", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.shift(Infinity, { fillValue: -1 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[-1, -1, -1]], "shift(Infinity) fills with fillValue");
});

/** 47. shift(-Infinity) fills entire array with fillValue */
test("47. shift(-Infinity) fills entire array with fillValue", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.shift(-Infinity, { fillValue: -1 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[-1, -1, -1]], "shift(-Infinity) fills with fillValue");
});

/** 48. shift(0, { fillValue: -1 }) with inner null/undefined */
test("48. shift(0, { fillValue: -1 }) with inner null/undefined", () => {
    const df = $df.dataFrame({ a: [[1, null, 3]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.shift(0, { fillValue: -1 }).alias("s")).toDict().s;
    assertDeepEqual(res, [[1, null, 3]], "shift(0) preserves inner null even with fillValue");
});

/** 49. Explicit { fillValue: undefined } */
test("49. Explicit { fillValue: undefined }", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.shift(1, { fillValue: undefined }).alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 1, 2]], "explicit fillValue: undefined normalizes to null");
});

/** 50. shift(-0) behaves identically to shift(0) */
test("50. shift(-0) behaves identically to shift(0)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.shift(-0).alias("s")).toDict().s;
    assertDeepEqual(res, [[1, 2, 3]], "shift(-0) matches shift(0)");
});

/** 51. Window .over() with arr.shift() */
test("51. Window .over() with arr.shift()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.select($df.col("a").first().arr.shift(1).over("g").alias("s")).toDict().s;
    assertDeepEqual(res, [[null, 1], [null, 1], [null, 5]], "window .over() with arr.shift()");
});
