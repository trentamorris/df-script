import { $df, Object as ObjectType } from "df-script";
import { assert, assertDeepEqual, test } from "../../../testHelper";


test("Empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[]], "empty array");
});

test("Single-element array", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[42]], "single element");
});

test("Even-length array", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[4, 3, 2, 1]], "even length");
});

test("Odd-length array", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[5, 4, 3, 2, 1]], "odd length");
});

test("Palindrome array", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 2, 1]] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[1, 2, 3, 2, 1]], "palindrome");
});

test("Duplicate elements", () => {
    const df = $df.dataFrame({ a: [[1, 1, 2, 1, 2]] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[2, 1, 2, 1, 1]], "duplicates");
});

test("Leading null and undefined inner elements", () => {
    const df = $df.dataFrame({ a: [[null, 1, 2], [undefined, 1, 2]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[2, 1, null], [2, 1, null]], "leading null/undefined");
});

test("Middle null and undefined inner elements", () => {
    const df = $df.dataFrame({ a: [[1, null, 2], [1, undefined, 2]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[2, null, 1], [2, null, 1]], "middle null/undefined");
});

test("Trailing null and undefined inner elements", () => {
    const df = $df.dataFrame({ a: [[1, 2, null], [1, 2, undefined]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[null, 2, 1], [null, 2, 1]], "trailing null/undefined");
});

test("All-null and all-undefined inner elements", () => {
    const df = $df.dataFrame({ a: [[null, null, null], [undefined, undefined]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[null, null, null], [null, null]], "all-null/undefined inner");
});

test("Null row", () => {
    const df = $df.dataFrame({ a: [null, [1, 2]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, [2, 1]], "null row");
});

test("Undefined row", () => {
    const df = $df.dataFrame({ a: [undefined, [1, 2]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, [2, 1]], "undefined row");
});

test("Non-array scalar rows", () => {
    const df = $df.dataFrame({ a: [123, "abc", true, false] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, null, null, null], "non-array scalars");
});

test("Array-like plain object", () => {
    const df = $df.dataFrame({ a: [{ 0: "a", 1: "b", length: 2 }] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [null], "array-like plain object");
});

test("Sparse array (holes)", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 3, ,];
    const df = $df.dataFrame({ a: [sparse] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"] as unknown[][];
    assertDeepEqual(out[0], [null, 3, null, 1], "sparse array holes");
});

test("Frozen array must not throw or mutate input", () => {
    const frozen = Object.freeze([1, 2, 3]);
    const df = $df.dataFrame({ a: [frozen] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[3, 2, 1]], "frozen array result");
    assertDeepEqual(frozen, [1, 2, 3], "frozen array unchanged");
});

test("Immutability of original input array", () => {
    const orig = ["x", "y", "z"];
    const df = $df.dataFrame({ a: [orig] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [["z", "y", "x"]], "reversed output");
    assertDeepEqual(orig, ["x", "y", "z"], "original input untouched");
});

test("Falsy values (0, -0, false, '', 0n)", () => {
    const df = $df.dataFrame({ a: [[0, -0, false, "", 0n]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0n, "", false, -0, 0]], "falsy values");
    assert(Object.is((out[0] as any)[3], -0), "preserves -0");
});

test("NaN, Infinity, -Infinity", () => {
    const df = $df.dataFrame({ a: [[Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 1]] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[1, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY, Number.NaN]], "special floats");
});

test("Strings, unicode, and emoji", () => {
    const df = $df.dataFrame({ a: [["a", "é", "🚀", "你好", "b"]] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [["b", "你好", "🚀", "é", "a"]], "unicode strings");
});

test("Date objects", () => {
    const d1 = new Date("2020-01-01T00:00:00.000Z");
    const d2 = new Date("2022-06-15T12:00:00.000Z");
    const d3 = new Date("2025-12-31T23:59:59.000Z");
    const df = $df.dataFrame({ a: [[d1, d2, d3]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[d3, d2, d1]], "Date objects");
});

test("Plain objects / structs", () => {
    const df = $df.dataFrame({ a: [[{ id: 1 }, { id: 2 }, { id: 3 }]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[{ id: 3 }, { id: 2 }, { id: 1 }]], "plain objects");
});

test("Nested 2D arrays (outer reverse only, inner untouched)", () => {
    const df = $df.dataFrame({ a: [[[1, 2], [3, 4], [5]]] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[[5], [3, 4], [1, 2]]], "nested 2D arrays");
});

test("Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, 2, 3, 4])] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"] as Int32Array[];
    assert(Array.isArray(out[0]), "Int32Array converted to plain Array");
    assertDeepEqual(out[0], [4, 3, 2, 1], "Int32Array");
});

test("Float64Array", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, Number.NaN, Number.POSITIVE_INFINITY, -2.5])] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"] as Float64Array[];
    assert(Array.isArray(out[0]), "Float64Array converted to plain Array");
    assertDeepEqual(out[0], [-2.5, Number.POSITIVE_INFINITY, Number.NaN, 1.5], "Float64Array");
});

test("BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([-10n, 0n, 42n])] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"] as BigInt64Array[];
    assert(Array.isArray(out[0]), "BigInt64Array converted to plain Array");
    assertDeepEqual(out[0], [42n, 0n, -10n], "BigInt64Array");
});

test("BigUint64Array", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([0n, 18446744073709551614n, 18446744073709551615n])] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"] as BigUint64Array[];
    assert(Array.isArray(out[0]), "BigUint64Array converted to plain Array");
    assertDeepEqual(out[0], [18446744073709551615n, 18446744073709551614n, 0n], "BigUint64Array");
});

test("Non-zero byteOffset TypedArray subarray", () => {
    const base = new Int32Array([10, 20, 30, 40, 50]);
    const sub = base.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"] as Int32Array[];
    assert(Array.isArray(out[0]), "subarray converted to plain Array");
    assertDeepEqual(out[0], [40, 30, 20], "subarray byteOffset");
    assertDeepEqual(base, [10, 20, 30, 40, 50], "base buffer untouched");
});

test("Empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int32Array(0)] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"] as Int32Array[];
    assertDeepEqual(out[0], [], "empty TypedArray");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [], "0-row DataFrame");
});

test("All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] }, { a: ObjectType });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, null, null], "all-null column");
});

test("All-empty-array column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[], [], []], "all-empty-array column");
});

test("df.slice(start, end) where end is exclusive", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6], [7, 8]] });
    const out = df.slice(1, 3).select($df.col("a").arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[4, 3], [6, 5]], "slice(1, 3)");
});

test("Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const out = df.select($df.col("a").arr.reverse()).toDict()["a"];
    assertDeepEqual(out, [[3, 2, 1]], "default column name");
});

test("Double reverse round-trip", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30, 40]] });
    const out = df.select($df.col("a").arr.reverse().arr.reverse().alias("r")).toDict()["r"];
    assertDeepEqual(out, [[10, 20, 30, 40]], "double reverse round-trip");
});

test("withColumns preserves existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[10, 20], [30, 40]] });
    const dict = df.withColumns($df.col("a").arr.reverse().alias("r")).toDict();
    assertDeepEqual(dict["id"], [1, 2], "withColumns id");
    assertDeepEqual(dict["a"], [[10, 20], [30, 40]], "withColumns original a");
    assertDeepEqual(dict["r"], [[20, 10], [40, 30]], "withColumns reversed r");
});

test("filter predicate using arr.reverse()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 2], [3, 4], [5, 6]] });
    const out = df.filter($df.col("a").arr.reverse().arr.first().gt(3)).toDict()["id"];
    assertDeepEqual(out, [2, 3], "filter + reverse predicate");
});

test("groupBy with arr.reverse()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2], [3, 4], [5, 6]] });
    const dict = df.groupBy("g").agg($df.col("a").first().arr.reverse().alias("r")).sort({ by: "g" }).toDict();
    assertDeepEqual(dict["g"], ["x", "y"], "groupBy keys");
    assertDeepEqual(dict["r"], [[2, 1], [6, 5]], "groupBy reverse");
});

test("Window .over() with arr.reverse()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2], [3, 4], [5, 6]] });
    const out = df.select($df.col("a").first().arr.reverse().over("g").alias("r")).toDict()["r"];
    assertDeepEqual(out, [[2, 1], [2, 1], [6, 5]], "over() window reverse");
});

test("Chaining arr.reverse().arr.first() and arr.reverse().arr.last()", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30], [100, 200]] });
    const dict = df.select(
        $df.col("a").arr.reverse().arr.first().alias("f"),
        $df.col("a").arr.reverse().arr.last().alias("l")
    ).toDict();
    assertDeepEqual(dict["f"], [30, 200], "reverse().first()");
    assertDeepEqual(dict["l"], [10, 100], "reverse().last()");
});

test("Large 100k+ element array", () => {
    const n = 100001;
    const big = new Array<number>(n);
    for (let i = 0; i < n; i++) big[i] = i;
    const df = $df.dataFrame({ a: [big] });
    const out = df.select($df.col("a").arr.reverse().alias("r")).toDict()["r"] as number[][];
    const r = out[0];
    assert(
        r.length === n && r[0] === n - 1 && r[n - 1] === 0 && r[50000] === 50000,
        `large array reverse failed: len=${r.length}, first=${r[0]}, mid=${r[50000]}, last=${r[n - 1]}`
    );
});

