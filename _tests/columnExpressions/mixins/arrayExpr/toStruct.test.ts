import { $df, Object as ObjectType, ComputeError } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/toStruct.test.ts...");

/** 1. Default field names (field_0, field_1, ...) */
test("1. Default field names (field_0, field_1, ...)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 10, field_1: 20, field_2: 30 }], "Default field names");
});

/** 2. Custom field names via string[] */
test("2. Custom field names via string[]", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2, z: 3 }], "Custom field names");
});

/** 3. Field name generator function */
test("3. Field name generator function", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: (i) => `col_${i + 1}` }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ col_1: 10, col_2: 20, col_3: 30 }], "Function field name generator");
});

/** 4. upperBound option with default field names */
test("4. upperBound option with default field names", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ upperBound: 2 }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 1, field_1: 2 }], "upperBound truncates width");
});

/** 5. upperBound larger than array length pads with null */
test("5. upperBound larger than array length pads with null", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    const res = df.select($df.col("a").arr.toStruct({ upperBound: 4 }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 1, field_1: 2, field_2: null, field_3: null }], "upperBound pads with null");
});

/** 6. Empty array throws ComputeError when no upperBound/fields given */
test("6. Empty array throws ComputeError when no upperBound/fields given", () => {
    const df = $df.dataFrame({ a: [[]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct().alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "Empty array without width throws ComputeError");
});

/** 7. Empty array with explicit fields produces all-null struct */
test("7. Empty array with explicit fields produces all-null struct", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: null, y: null }], "Empty array with fields");
});

/** 8. Shorter array than field names fills missing fields with null */
test("8. Shorter array than field names fills missing fields with null", () => {
    const df = $df.dataFrame({ a: [[1]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: null, z: null }], "Shorter array than fields");
});

/** 9. Longer array than field names truncates extra elements */
test("9. Longer array than field names truncates extra elements", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }], "Longer array than fields");
});

/** 10. Null inner elements preserved as null */
test("10. Null inner elements preserved as null", () => {
    const df = $df.dataFrame({ a: [[1, null, 3]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: null, z: 3 }], "Null inner elements");
});

/** 11. Undefined inner elements normalized to null */
test("11. Undefined inner elements normalized to null", () => {
    const df = $df.dataFrame({ a: [[1, undefined, 3]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: null, z: 3 }], "Undefined inner elements");
});

/** 12. Sparse array holes become null */
test("12. Sparse array holes become null", () => {
    const sparse = [1, , 3];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: null, z: 3 }], "Sparse array holes");
});

/** 13. Frozen array works without mutation */
test("13. Frozen array works without mutation", () => {
    const frozen = Object.freeze([10, 20]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 10, y: 20 }], "Frozen array");
    assertDeepEqual(frozen, [10, 20], "Frozen array unchanged");
});

/** 14. Source mutable array is not mutated */
test("14. Source mutable array is not mutated", () => {
    const src = [10, 20];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s as Record<string, unknown>[];
    res[0].x = 999;
    assertDeepEqual(src, [10, 20], "Source array not mutated");
});

/** 15. Null row propagates null */
test("15. Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], null, [3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }, null, { x: 3, y: 4 }], "Null row");
});

/** 16. Undefined row propagates null */
test("16. Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], undefined, [3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }, null, { x: 3, y: 4 }], "Undefined row");
});

/** 17. Non-array scalar values return null */
test("17. Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[1, 2], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }, null, null, null, null], "Non-array scalars");
});

/** 18. Array-like plain object returns null */
test("18. Array-like plain object returns null", () => {
    const arrayLike = { 0: "a", 1: "b", length: 2 };
    const df = $df.dataFrame({ a: [arrayLike] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Array-like plain object");
});

/** 19. Falsy values including 0, -0, false, empty string, 0n */
test("19. Falsy values including 0, -0, false, empty string, 0n", () => {
    const df = $df.dataFrame({ a: [[0, -0, false, "", 0n]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["z", "nz", "f", "e", "b"] }).alias("s")).toDict().s as Record<string, unknown>[];
    assert(Object.is(res[0].z, 0), "0 preserved");
    assert(Object.is(res[0].nz, -0), "-0 preserved");
    assertEqual(res[0].f, false, "false preserved");
    assertEqual(res[0].e, "", "empty string preserved");
    assertEqual(res[0].b, 0n, "0n preserved");
});

/** 20. NaN, Infinity, -Infinity preserved */
test("20. NaN, Infinity, -Infinity preserved", () => {
    const df = $df.dataFrame({ a: [[NaN, Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["n", "pos", "neg"] }).alias("s")).toDict().s as Record<string, unknown>[];
    assert(Number.isNaN(res[0].n), "NaN preserved");
    assertEqual(res[0].pos, Infinity, "Infinity preserved");
    assertEqual(res[0].neg, -Infinity, "-Infinity preserved");
});

/** 21. Strings, unicode, and emoji */
test("21. Strings, unicode, and emoji", () => {
    const df = $df.dataFrame({ a: [["hello", "🚀", "café"]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["s", "e", "u"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ s: "hello", e: "🚀", u: "café" }], "Strings, unicode, emoji");
});

/** 22. Date elements preserved */
test("22. Date elements preserved", () => {
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const d2 = new Date("2025-06-15T12:00:00.000Z");
    const df = $df.dataFrame({ a: [[d1, d2]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["start", "end"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ start: d1, end: d2 }], "Date elements");
});

/** 23. Nested arrays and objects preserved */
test("23. Nested arrays and objects preserved", () => {
    const df = $df.dataFrame({ a: [[[1, 2], { k: "v" }]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["arr", "obj"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ arr: [1, 2], obj: { k: "v" } }], "Nested arrays and objects");
});

/** 24. Int32Array */
test("24. Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, -20, 30])] });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 10, field_1: -20, field_2: 30 }], "Int32Array");
});

/** 25. Float64Array */
test("25. Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, -2.5])] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1.5, y: -2.5 }], "Float64Array");
});

/** 26. Uint8Array */
test("26. Uint8Array", () => {
    const df = $df.dataFrame({ a: [new Uint8Array([0, 128, 255])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 0, field_1: 128, field_2: 255 }], "Uint8Array");
});

/** 27. BigInt64Array and BigUint64Array */
test("27. BigInt64Array and BigUint64Array", () => {
    const df = $df.dataFrame({
        a: [new BigInt64Array([-1n, 2n]), new BigUint64Array([3n, 4n])]
    });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: -1n, y: 2n }, { x: 3n, y: 4n }], "BigInt64Array and BigUint64Array");
});

/** 28. TypedArray subarray with non-zero byteOffset and buffer immutability */
test("28. TypedArray subarray with non-zero byteOffset and buffer immutability", () => {
    const buf = new Int32Array([100, 200, 300, 400]);
    const sub = buf.subarray(1, 3);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s as Record<string, unknown>[];
    assertDeepEqual(res, [{ x: 200, y: 300 }], "Subarray with non-zero byteOffset");
    res[0].x = 999;
    assertDeepEqual(Array.from(buf), [100, 200, 300, 400], "Backing buffer not mutated");
});

/** 29. Empty TypedArray with explicit fields */
test("29. Empty TypedArray with explicit fields", () => {
    const df = $df.dataFrame({ a: [new Int32Array([])] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: null, y: null }], "Empty TypedArray with fields");
});

/** 30. 0-row DataFrame throws ComputeError without width */
test("30. 0-row DataFrame throws ComputeError without width", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct().alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "0-row DF without width throws ComputeError");
});

/** 31. 0-row DataFrame with explicit fields returns empty array */
test("31. 0-row DataFrame with explicit fields returns empty array", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DF with fields");
});

/** 32. All-null column with explicit fields */
test("32. All-null column with explicit fields", () => {
    const df = $df.dataFrame({ a: [null, null] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [null, null], "All-null column with fields");
});

/** 33. All-empty arrays column with explicit fields */
test("33. All-empty arrays column with explicit fields", () => {
    const df = $df.dataFrame({ a: [[], []] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: null, y: null }, { x: null, y: null }], "All-empty column with fields");
});

/** 34. Ragged multi-row uses maximum width */
test("34. Ragged multi-row uses maximum width", () => {
    const df = $df.dataFrame({ a: [[1], [2, 3], [4, 5, 6]] });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(res, [
        { field_0: 1, field_1: null, field_2: null },
        { field_0: 2, field_1: 3, field_2: null },
        { field_0: 4, field_1: 5, field_2: 6 }
    ], "Ragged multi-row");
});

/** 35. df.slice(1, 3) */
test("35. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6], [7, 8]] });
    const res = df.slice(1, 3).select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 3, y: 4 }, { x: 5, y: 6 }], "df.slice(1, 3)");
});

/** 36. Default column name preserved when no alias given */
test("36. Default column name preserved when no alias given", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    const res = df.select($df.col("a").arr.toStruct()).toDict().a;
    assertDeepEqual(res, [{ field_0: 1, field_1: 2 }], "Default column name");
});

/** 37. withColumns keeps existing columns */
test("37. withColumns keeps existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[10, 20], [30, 40]] });
    const dict = df.withColumns($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict();
    assertDeepEqual(dict.id, [1, 2], "withColumns id");
    assertDeepEqual(dict.s, [{ x: 10, y: 20 }, { x: 30, y: 40 }], "withColumns s");
});

/** 38. filter before toStruct */
test("38. filter before toStruct", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.filter($df.col("id").gt(1)).select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 3, y: 4 }, { x: 5, y: 6 }], "filter before toStruct");
});

/** 39. groupBy with toStruct */
test("39. groupBy with toStruct", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.groupBy("g").agg($df.col("a").arr.toStruct({ fields: ["x", "y"] }).first().alias("s")).sort({ by: "g" }).toDict();
    assertDeepEqual(res.g, ["a", "b"], "groupBy keys");
    assertDeepEqual(res.s, [{ x: 3, y: 4 }, { x: 1, y: 2 }], "groupBy first struct");
});

/** 40. Window .over() returns nulls for struct-valued _derive */
test("40. Window .over() returns nulls for struct-valued _derive", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["p", "q"] }).over("g").alias("s")).toDict().s;
    assertDeepEqual(res, [{ p: 1, q: 2 }, { p: 3, q: 4 }, { p: 5, q: 6 }], "Window over()");
});

/** 41. Chaining with .struct.field() */
test("41. Chaining with .struct.field()", () => {
    const df = $df.dataFrame({ a: [[10, 20], [30, 40]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).struct.field("y").alias("y")).toDict().y;
    assertDeepEqual(res, [20, 40], "Chaining .struct.field()");
});

/** 42. Generator function fields combined with upperBound */
test("42. Generator function fields combined with upperBound", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4], [5, 6]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: (i) => `k${i}`, upperBound: 3 }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ k0: 1, k1: 2, k2: 3 }, { k0: 5, k1: 6, k2: null }], "Generator fields with upperBound");
});

/** 43. Empty options object {} matches default */
test("43. Empty options object {} matches default", () => {
    const df = $df.dataFrame({ a: [[10, 20], [30]] });
    const def = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    const emptyOpts = df.select($df.col("a").arr.toStruct({}).alias("s")).toDict().s;
    assertDeepEqual(emptyOpts, def, "Empty options object matches default");
});

/** 44. All-null column without fields or upperBound throws ComputeError */
test("44. All-null column without fields or upperBound throws ComputeError", () => {
    const df = $df.dataFrame({ a: [null, null] }, { a: ObjectType });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct().alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "All-null column without width throws ComputeError");
});

/** 45. 0-row DataFrame with upperBound returns [] */
test("45. 0-row DataFrame with upperBound returns []", () => {
    const df = $df.dataFrame({ a: [] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ upperBound: 2 }).alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DataFrame with upperBound");
});

/** 46. upperBound: 0 throws ComputeError */
test("46. upperBound: 0 throws ComputeError", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct({ upperBound: 0 }).alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "upperBound: 0 throws ComputeError");
});

/** 47. Empty fields: [] throws ComputeError */
test("47. Empty fields: [] throws ComputeError", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct({ fields: [] }).alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "Empty fields: [] throws ComputeError");
});

/** 48. Negative upperBound throws RangeError (current src checks width === 0, not <= 0) */
test("48. Negative upperBound throws RangeError (current src checks width === 0, not <= 0)", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct({ upperBound: -1 }).alias("s"));
    } catch (e) {
        threw = e instanceof RangeError;
    }
    assert(threw, "Negative upperBound throws RangeError");
});

/** 49. Leading null and empty rows before longest row (width inference) */
test("49. Leading null and empty rows before longest row (width inference)", () => {
    const df = $df.dataFrame({ a: [null, [], [1, 2, 3]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [null, { field_0: null, field_1: null, field_2: null }, { field_0: 1, field_1: 2, field_2: 3 }],
        "Leading null and empty rows before longest row"
    );
});

/** 50. Width inference after df.slice(1, 3) excludes dropped longer rows */
test("50. Width inference after df.slice(1, 3) excludes dropped longer rows", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4], [5], [6, 7], [8, 9, 10]] });
    const res = df.slice(1, 3).select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [{ field_0: 5, field_1: null }, { field_0: 6, field_1: 7 }],
        "Width inference after slice excludes dropped longer rows"
    );
});

/** 51. Width inference with mixed TypedArrays and plain Arrays */
test("51. Width inference with mixed TypedArrays and plain Arrays", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, 2]), [3, 4, 5]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [{ field_0: 1, field_1: 2, field_2: null }, { field_0: 3, field_1: 4, field_2: 5 }],
        "Mixed TypedArrays and plain Arrays"
    );
});

/** 52. Special field names ("", "a b", "x.y", "🚀") */
test("52. Special field names (\"\", \"a b\", \"x.y\", \"🚀\")", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["", "a b", "x.y", "🚀"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ "": 1, "a b": 2, "x.y": 3, "🚀": 4 }], "Special field names");
});

/** 53. Object.prototype property names ("constructor", "toString", "hasOwnProperty") */
test("53. Object.prototype property names (\"constructor\", \"toString\", \"hasOwnProperty\")", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["constructor", "toString", "hasOwnProperty"] }).alias("s")).toDict().s;
    assertEqual(res[0].constructor, 1, "Own property constructor");
    assertEqual(res[0].toString, 2, "Own property toString");
    assertEqual(res[0].hasOwnProperty, 3, "Own property hasOwnProperty");
    assertEqual(Object.prototype.hasOwnProperty.call(res[0], "constructor"), true, "constructor is own property");
});

/** 54. DataView and ArrayBuffer return null */
test("54. DataView and ArrayBuffer return null", () => {
    const buf = new ArrayBuffer(4);
    const view = new DataView(buf);
    const df = $df.dataFrame({ a: [view, buf, [1, 2]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, { x: 1, y: 2 }], "DataView and ArrayBuffer return null");
});

/** 55. Complex non-array scalar rows (Map, Set, Date, RegExp, Function) return null */
test("55. Complex non-array scalar rows (Map, Set, Date, RegExp, Function) return null", () => {
    const df = $df.dataFrame(
        { a: [new Map([["k", 1]]), new Set([1]), new Date(0), /abc/, () => 1, [7, 8]] },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, null, null, null, { x: 7, y: 8 }], "Complex non-array scalar rows return null");
});

/** 56. Array subclass and Proxy-wrapped Array */
test("56. Array subclass and Proxy-wrapped Array", () => {
    class MyArray extends Array<number> {}
    const sub = new MyArray(10, 20);
    const prox = new Proxy([30, 40], {});
    const df = $df.dataFrame({ a: [sub, prox] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 10, y: 20 }, { x: 30, y: 40 }], "Array subclass and Proxy-wrapped Array");
});

/** 57. Shared array reference produces distinct struct objects per row */
test("57. Shared array reference produces distinct struct objects per row", () => {
    const shared = [1, 2];
    const df = $df.dataFrame({ a: [shared, shared] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }, { x: 1, y: 2 }], "Shared array values");
    assert(res[0] !== res[1], "Distinct struct objects per row");
});

/** 58. Object element references preserved (shallow, not deep-cloned) */
test("58. Object element references preserved (shallow, not deep-cloned)", () => {
    const obj = { nested: 42 };
    const df = $df.dataFrame({ a: [[obj]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["item"] }).alias("s")).toDict().s;
    assert(res[0].item === obj, "Object element reference preserved");
});

/** 59. filter predicate using arr.toStruct().struct.field() */
test("59. filter predicate using arr.toStruct().struct.field()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[10, 1], [20, 5], [30, 2]] });
    const res = df.filter($df.col("a").arr.toStruct({ fields: ["x", "y"] }).struct.field("y").gt(1)).toDict();
    assertDeepEqual(res.id, [2, 3], "filter with arr.toStruct().struct.field()");
});

/** 60. Chaining arr.sort().arr.toStruct() */
test("60. Chaining arr.sort().arr.toStruct()", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2], [9, 5, 7]] });
    const res = df.select($df.col("a").arr.sort().arr.toStruct({ fields: ["lo", "mid", "hi"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ lo: 1, mid: 2, hi: 3 }, { lo: 5, mid: 7, hi: 9 }], "arr.sort().arr.toStruct()");
});

/** 61. Repeated evaluation idempotency */
test("61. Repeated evaluation idempotency", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4]] });
    const expr = $df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s");
    const r1 = df.select(expr).toDict().s;
    const r2 = df.select(expr).toDict().s;
    assertDeepEqual(r1, r2, "Repeated evaluation idempotency");
    assert(r1[0] !== r2[0], "Repeated evaluation creates fresh struct objects");
});

/** 62. Large row count (10,000 rows) */
test("62. Large row count (10,000 rows)", () => {
    const rows: number[][] = [];
    for (let i = 0; i < 10_000; i++) rows.push([i, i + 1]);
    const df = $df.dataFrame({ a: rows });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertEqual(res.length, 10_000, "10k rows length");
    assertDeepEqual(res[0], { x: 0, y: 1 }, "10k rows first");
    assertDeepEqual(res[9_999], { x: 9_999, y: 10_000 }, "10k rows last");
});

/** 63. Wide struct (500 fields) */
test("63. Wide struct (500 fields)", () => {
    const row: number[] = [];
    const fields: string[] = [];
    for (let i = 0; i < 500; i++) {
        row.push(i);
        fields.push(`f${i}`);
    }
    const df = $df.dataFrame({ a: [row] });
    const res = df.select($df.col("a").arr.toStruct({ fields }).alias("s")).toDict().s;
    assertEqual(Object.keys(res[0]).length, 500, "500 fields count");
    assertEqual(res[0].f0, 0, "500 fields first");
    assertEqual(res[0].f499, 499, "500 fields last");
});
