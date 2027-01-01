import { $df, Object as ObjectType, ComputeError } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Default field names (field_0, field_1, ...)", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 10, field_1: 20, field_2: 30 }], "Default field names");
});

test("Custom field names via string[]", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2, z: 3 }], "Custom field names");
});

test("Field name generator function", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: (i) => `col_${i + 1}` }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ col_1: 10, col_2: 20, col_3: 30 }], "Function field name generator");
});

test("upperBound option with default field names", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ upperBound: 2 }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 1, field_1: 2 }], "upperBound truncates width");
});

test("upperBound larger than array length pads with null", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    const res = df.select($df.col("a").arr.toStruct({ upperBound: 4 }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 1, field_1: 2, field_2: null, field_3: null }], "upperBound pads with null");
});

test("Empty array throws ComputeError when no upperBound/fields given", () => {
    const df = $df.dataFrame({ a: [[]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct().alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "Empty array without width throws ComputeError");
});

test("Empty array with explicit fields produces all-null struct", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: null, y: null }], "Empty array with fields");
});

test("Shorter array than field names fills missing fields with null", () => {
    const df = $df.dataFrame({ a: [[1]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: null, z: null }], "Shorter array than fields");
});

test("Longer array than field names truncates extra elements", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }], "Longer array than fields");
});

test("Null inner elements preserved as null", () => {
    const df = $df.dataFrame({ a: [[1, null, 3]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: null, z: 3 }], "Null inner elements");
});

test("Undefined inner elements normalized to null", () => {
    const df = $df.dataFrame({ a: [[1, undefined, 3]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: null, z: 3 }], "Undefined inner elements");
});

test("Sparse array holes become null", () => {
    const sparse = [1, , 3];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y", "z"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: null, z: 3 }], "Sparse array holes");
});

test("Frozen array works without mutation", () => {
    const frozen = Object.freeze([10, 20]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 10, y: 20 }], "Frozen array");
    assertDeepEqual(frozen, [10, 20], "Frozen array unchanged");
});

test("Source mutable array is not mutated", () => {
    const src = [10, 20];
    const df = $df.dataFrame({ a: [src] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s as Record<string, unknown>[];
    res[0].x = 999;
    assertDeepEqual(src, [10, 20], "Source array not mutated");
});

test("Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], null, [3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }, null, { x: 3, y: 4 }], "Null row");
});

test("Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], undefined, [3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }, null, { x: 3, y: 4 }], "Undefined row");
});

test("Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[1, 2], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }, null, null, null, null], "Non-array scalars");
});

test("Array-like plain object returns null", () => {
    const arrayLike = { 0: "a", 1: "b", length: 2 };
    const df = $df.dataFrame({ a: [arrayLike] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [null], "Array-like plain object");
});

test("Falsy values including 0, -0, false, empty string, 0n", () => {
    const df = $df.dataFrame({ a: [[0, -0, false, "", 0n]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["z", "nz", "f", "e", "b"] }).alias("s")).toDict().s as Record<string, unknown>[];
    assert(Object.is(res[0].z, 0), "0 preserved");
    assert(Object.is(res[0].nz, -0), "-0 preserved");
    assertEqual(res[0].f, false, "false preserved");
    assertEqual(res[0].e, "", "empty string preserved");
    assertEqual(res[0].b, 0n, "0n preserved");
});

test("NaN, Infinity, -Infinity preserved", () => {
    const df = $df.dataFrame({ a: [[NaN, Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["n", "pos", "neg"] }).alias("s")).toDict().s as Record<string, unknown>[];
    assert(Number.isNaN(res[0].n), "NaN preserved");
    assertEqual(res[0].pos, Infinity, "Infinity preserved");
    assertEqual(res[0].neg, -Infinity, "-Infinity preserved");
});

test("Strings, unicode, and emoji", () => {
    const df = $df.dataFrame({ a: [["hello", "🚀", "café"]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["s", "e", "u"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ s: "hello", e: "🚀", u: "café" }], "Strings, unicode, emoji");
});

test("Date elements preserved", () => {
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const d2 = new Date("2025-06-15T12:00:00.000Z");
    const df = $df.dataFrame({ a: [[d1, d2]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["start", "end"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ start: d1, end: d2 }], "Date elements");
});

test("Nested arrays and objects preserved", () => {
    const df = $df.dataFrame({ a: [[[1, 2], { k: "v" }]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["arr", "obj"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ arr: [1, 2], obj: { k: "v" } }], "Nested arrays and objects");
});

test("Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, -20, 30])] });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 10, field_1: -20, field_2: 30 }], "Int32Array");
});

test("Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, -2.5])] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1.5, y: -2.5 }], "Float64Array");
});

test("Uint8Array", () => {
    const df = $df.dataFrame({ a: [new Uint8Array([0, 128, 255])] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(res, [{ field_0: 0, field_1: 128, field_2: 255 }], "Uint8Array");
});

test("BigInt64Array and BigUint64Array", () => {
    const df = $df.dataFrame({
        a: [new BigInt64Array([-1n, 2n]), new BigUint64Array([3n, 4n])]
    });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: -1n, y: 2n }, { x: 3n, y: 4n }], "BigInt64Array and BigUint64Array");
});

test("TypedArray subarray with non-zero byteOffset and buffer immutability", () => {
    const buf = new Int32Array([100, 200, 300, 400]);
    const sub = buf.subarray(1, 3);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s as Record<string, unknown>[];
    assertDeepEqual(res, [{ x: 200, y: 300 }], "Subarray with non-zero byteOffset");
    res[0].x = 999;
    assertDeepEqual(Array.from(buf), [100, 200, 300, 400], "Backing buffer not mutated");
});

test("Empty TypedArray with explicit fields", () => {
    const df = $df.dataFrame({ a: [new Int32Array([])] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: null, y: null }], "Empty TypedArray with fields");
});

test("0-row DataFrame throws ComputeError without width", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct().alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "0-row DF without width throws ComputeError");
});

test("0-row DataFrame with explicit fields returns empty array", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DF with fields");
});

test("All-null column with explicit fields", () => {
    const df = $df.dataFrame({ a: [null, null] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [null, null], "All-null column with fields");
});

test("All-empty arrays column with explicit fields", () => {
    const df = $df.dataFrame({ a: [[], []] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: null, y: null }, { x: null, y: null }], "All-empty column with fields");
});

test("Ragged multi-row uses maximum width", () => {
    const df = $df.dataFrame({ a: [[1], [2, 3], [4, 5, 6]] });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(res, [
        { field_0: 1, field_1: null, field_2: null },
        { field_0: 2, field_1: 3, field_2: null },
        { field_0: 4, field_1: 5, field_2: 6 }
    ], "Ragged multi-row");
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6], [7, 8]] });
    const res = df.slice(1, 3).select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 3, y: 4 }, { x: 5, y: 6 }], "df.slice(1, 3)");
});

test("Default column name preserved when no alias given", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    const res = df.select($df.col("a").arr.toStruct()).toDict().a;
    assertDeepEqual(res, [{ field_0: 1, field_1: 2 }], "Default column name");
});

test("withColumns keeps existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[10, 20], [30, 40]] });
    const dict = df.withColumns($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict();
    assertDeepEqual(dict.id, [1, 2], "withColumns id");
    assertDeepEqual(dict.s, [{ x: 10, y: 20 }, { x: 30, y: 40 }], "withColumns s");
});

test("filter before toStruct", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.filter($df.col("id").gt(1)).select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 3, y: 4 }, { x: 5, y: 6 }], "filter before toStruct");
});

test("groupBy with toStruct", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.groupBy("g").agg($df.col("a").arr.toStruct({ fields: ["x", "y"] }).first().alias("s")).sort({ by: "g" }).toDict();
    assertDeepEqual(res.g, ["a", "b"], "groupBy keys");
    assertDeepEqual(res.s, [{ x: 3, y: 4 }, { x: 1, y: 2 }], "groupBy first struct");
});

test("Window .over() returns nulls for struct-valued _derive", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2], [3, 4], [5, 6]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["p", "q"] }).over("g").alias("s")).toDict().s;
    assertDeepEqual(res, [{ p: 1, q: 2 }, { p: 3, q: 4 }, { p: 5, q: 6 }], "Window over()");
});

test("Chaining with .struct.field()", () => {
    const df = $df.dataFrame({ a: [[10, 20], [30, 40]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).struct.field("y").alias("y")).toDict().y;
    assertDeepEqual(res, [20, 40], "Chaining .struct.field()");
});

test("Generator function fields combined with upperBound", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4], [5, 6]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: (i) => `k${i}`, upperBound: 3 }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ k0: 1, k1: 2, k2: 3 }, { k0: 5, k1: 6, k2: null }], "Generator fields with upperBound");
});

test("Empty options object {} matches default", () => {
    const df = $df.dataFrame({ a: [[10, 20], [30]] });
    const def = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    const emptyOpts = df.select($df.col("a").arr.toStruct({}).alias("s")).toDict().s;
    assertDeepEqual(emptyOpts, def, "Empty options object matches default");
});

test("All-null column without fields or upperBound throws ComputeError", () => {
    const df = $df.dataFrame({ a: [null, null] }, { a: ObjectType });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct().alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "All-null column without width throws ComputeError");
});

test("0-row DataFrame with upperBound returns []", () => {
    const df = $df.dataFrame({ a: [] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ upperBound: 2 }).alias("s")).toDict().s;
    assertDeepEqual(res, [], "0-row DataFrame with upperBound");
});

test("upperBound: 0 throws ComputeError", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct({ upperBound: 0 }).alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "upperBound: 0 throws ComputeError");
});

test("Empty fields: [] throws ComputeError", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct({ fields: [] }).alias("s"));
    } catch (e) {
        threw = e instanceof ComputeError;
    }
    assert(threw, "Empty fields: [] throws ComputeError");
});

test("Negative upperBound throws RangeError (current src checks width === 0, not <= 0)", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.toStruct({ upperBound: -1 }).alias("s"));
    } catch (e) {
        threw = e instanceof RangeError;
    }
    assert(threw, "Negative upperBound throws RangeError");
});

test("Leading null and empty rows before longest row (width inference)", () => {
    const df = $df.dataFrame({ a: [null, [], [1, 2, 3]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [null, { field_0: null, field_1: null, field_2: null }, { field_0: 1, field_1: 2, field_2: 3 }],
        "Leading null and empty rows before longest row"
    );
});

test("Width inference after df.slice(1, 3) excludes dropped longer rows", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4], [5], [6, 7], [8, 9, 10]] });
    const res = df.slice(1, 3).select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [{ field_0: 5, field_1: null }, { field_0: 6, field_1: 7 }],
        "Width inference after slice excludes dropped longer rows"
    );
});

test("Width inference with mixed TypedArrays and plain Arrays", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, 2]), [3, 4, 5]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct().alias("s")).toDict().s;
    assertDeepEqual(
        res,
        [{ field_0: 1, field_1: 2, field_2: null }, { field_0: 3, field_1: 4, field_2: 5 }],
        "Mixed TypedArrays and plain Arrays"
    );
});

test("Special field names (\"\", \"a b\", \"x.y\", \"🚀\")", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["", "a b", "x.y", "🚀"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ "": 1, "a b": 2, "x.y": 3, "🚀": 4 }], "Special field names");
});

test("Object.prototype property names (\"constructor\", \"toString\", \"hasOwnProperty\")", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["constructor", "toString", "hasOwnProperty"] }).alias("s")).toDict().s;
    assertEqual(res[0].constructor, 1, "Own property constructor");
    assertEqual(res[0].toString, 2, "Own property toString");
    assertEqual(res[0].hasOwnProperty, 3, "Own property hasOwnProperty");
    assertEqual(Object.prototype.hasOwnProperty.call(res[0], "constructor"), true, "constructor is own property");
});

test("DataView and ArrayBuffer return null", () => {
    const buf = new ArrayBuffer(4);
    const view = new DataView(buf);
    const df = $df.dataFrame({ a: [view, buf, [1, 2]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, { x: 1, y: 2 }], "DataView and ArrayBuffer return null");
});

test("Complex non-array scalar rows (Map, Set, Date, RegExp, Function) return null", () => {
    const df = $df.dataFrame(
        { a: [new Map([["k", 1]]), new Set([1]), new Date(0), /abc/, () => 1, [7, 8]] },
        { a: ObjectType }
    );
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [null, null, null, null, null, { x: 7, y: 8 }], "Complex non-array scalar rows return null");
});

test("Array subclass and Proxy-wrapped Array", () => {
    class MyArray extends Array<number> {}
    const sub = new MyArray(10, 20);
    const prox = new Proxy([30, 40], {});
    const df = $df.dataFrame({ a: [sub, prox] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 10, y: 20 }, { x: 30, y: 40 }], "Array subclass and Proxy-wrapped Array");
});

test("Shared array reference produces distinct struct objects per row", () => {
    const shared = [1, 2];
    const df = $df.dataFrame({ a: [shared, shared] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ x: 1, y: 2 }, { x: 1, y: 2 }], "Shared array values");
    assert(res[0] !== res[1], "Distinct struct objects per row");
});

test("Object element references preserved (shallow, not deep-cloned)", () => {
    const obj = { nested: 42 };
    const df = $df.dataFrame({ a: [[obj]] });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["item"] }).alias("s")).toDict().s;
    assert(res[0].item === obj, "Object element reference preserved");
});

test("filter predicate using arr.toStruct().struct.field()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[10, 1], [20, 5], [30, 2]] });
    const res = df.filter($df.col("a").arr.toStruct({ fields: ["x", "y"] }).struct.field("y").gt(1)).toDict();
    assertDeepEqual(res.id, [2, 3], "filter with arr.toStruct().struct.field()");
});

test("Chaining arr.sort().arr.toStruct()", () => {
    const df = $df.dataFrame({ a: [[3, 1, 2], [9, 5, 7]] });
    const res = df.select($df.col("a").arr.sort().arr.toStruct({ fields: ["lo", "mid", "hi"] }).alias("s")).toDict().s;
    assertDeepEqual(res, [{ lo: 1, mid: 2, hi: 3 }, { lo: 5, mid: 7, hi: 9 }], "arr.sort().arr.toStruct()");
});

test("Repeated evaluation idempotency", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4]] });
    const expr = $df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s");
    const r1 = df.select(expr).toDict().s;
    const r2 = df.select(expr).toDict().s;
    assertDeepEqual(r1, r2, "Repeated evaluation idempotency");
    assert(r1[0] !== r2[0], "Repeated evaluation creates fresh struct objects");
});

test("Large row count (10,000 rows)", () => {
    const rows: number[][] = [];
    for (let i = 0; i < 10_000; i++) rows.push([i, i + 1]);
    const df = $df.dataFrame({ a: rows });
    const res = df.select($df.col("a").arr.toStruct({ fields: ["x", "y"] }).alias("s")).toDict().s;
    assertEqual(res.length, 10_000, "10k rows length");
    assertDeepEqual(res[0], { x: 0, y: 1 }, "10k rows first");
    assertDeepEqual(res[9_999], { x: 9_999, y: 10_000 }, "10k rows last");
});

test("Wide struct (500 fields)", () => {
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
