import { $df, Object as ObjectType } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Empty array returns 0", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [0], "Empty array");
});

test("Single element array returns 1", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "Single element");
});

test("All unique elements", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4, 5]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [5], "All unique");
});

test("All identical elements", () => {
    const df = $df.dataFrame({ a: [[7, 7, 7, 7]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "All identical");
});

test("Array with duplicates", () => {
    const df = $df.dataFrame({ a: [[1, 2, 1, 3, 2, 3, 1]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Array with duplicates");
});

test("Inner null values counted as a unique value", () => {
    const df = $df.dataFrame({ a: [[1, null, 2, null, 1]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Inner nulls");
});

test("Inner undefined values counted as a unique value", () => {
    const df = $df.dataFrame({ a: [[1, undefined, 2, undefined, 1]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Inner undefineds");
});

test("All-null inner array", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "All-null inner array");
});

test("All-undefined inner array", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined, undefined]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "All-undefined inner array");
});

test("Mixed null and undefined inner values normalize to null (1 unique)", () => {
    const df = $df.dataFrame({ a: [[null, undefined, null, undefined]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "Mixed null and undefined");
});

test("Null row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], null, [3]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [2, null, 1], "Null row");
});

test("Undefined row propagates null", () => {
    const df = $df.dataFrame({ a: [[1, 2], undefined, [3]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [2, null, 1], "Undefined row");
});

test("Non-array scalar values return null", () => {
    const df = $df.dataFrame({ a: [[1, 2, 2], 42, "hello", true, { x: 1 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [2, null, null, null, null], "Non-array scalars");
});

test("Sparse array holes are treated as undefined by Array.from", () => {
    const sparse = [1, , , 2, undefined];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Sparse holes");
});

test("Frozen array works without mutation", () => {
    const frozen = Object.freeze([1, 2, 2, 3]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Frozen array");
});

test("0 and -0 are treated as equal (SameValueZero)", () => {
    const df = $df.dataFrame({ a: [[0, -0, 0, -0]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "0 vs -0");
});

test("Multiple NaNs collapse to a single unique value", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN, NaN]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "All NaN");
});

test("NaN mixed with numbers", () => {
    const df = $df.dataFrame({ a: [[1, NaN, 2, NaN, 1]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "NaN mixed with numbers");
});

test("Infinity and -Infinity are distinct", () => {
    const df = $df.dataFrame({ a: [[Infinity, -Infinity, Infinity, -Infinity, 0]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Infinity and -Infinity");
});

test("Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-1, -2, -1, 1, 2]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [4], "Negative numbers");
});

test("Floating point numbers", () => {
    const df = $df.dataFrame({ a: [[1.5, 2.5, 1.5, 0.1 + 0.2, 0.3]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [4], "Floating point numbers");
});

test("Strings are case-sensitive", () => {
    const df = $df.dataFrame({ a: [["a", "A", "a", "A", "b"]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Strings case sensitivity");
});

test("Empty string is distinct from whitespace", () => {
    const df = $df.dataFrame({ a: [["", " ", "", "  "]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Empty string vs whitespace");
});

test("Unicode and emoji strings", () => {
    const df = $df.dataFrame({ a: [["🚀", "🔥", "🚀", "café", "cafe\u0301"]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [4], "Unicode and emoji");
});

test("Booleans", () => {
    const df = $df.dataFrame({ a: [[true, false, true, false], [true, true], [false]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [2, 1, 1], "Booleans");
});

test("BigInt values", () => {
    const df = $df.dataFrame({ a: [[1n, 2n, 1n, 3n]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "BigInt values");
});

test("BigInt64Array and BigUint64Array", () => {
    const df = $df.dataFrame({
        a: [new BigInt64Array([-1n, 0n, -1n, 2n]), new BigUint64Array([1n, 1n, 2n])]
    });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3, 2], "BigInt64Array and BigUint64Array");
});

test("Int32Array and Float64Array", () => {
    const df = $df.dataFrame({
        a: [new Int32Array([1, 2, 1, 3]), new Float64Array([1.5, NaN, NaN, 1.5])]
    });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3, 2], "Int32Array and Float64Array");
});

test("TypedArray subarray with non-zero byteOffset", () => {
    const base = new Int32Array([99, 1, 2, 1, 88]);
    const sub = base.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [2], "Non-zero byteOffset subarray");
});

test("Empty TypedArray returns 0", () => {
    const df = $df.dataFrame({ a: [new Int32Array(0)] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [0], "Empty TypedArray");
});

test("Date objects compared by reference in default mode", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2025-01-01T00:00:00Z");
    const df = $df.dataFrame({ a: [[d1, d1, d2]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [2], "Date objects default mode");
});

test("Date objects deduplicated in strict mode", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2025-01-01T00:00:00Z");
    const df = $df.dataFrame({ a: [[d1, d1, d2]] });
    const res = df.select($df.col("a").arr.nUnique({ strict: true }).alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "Date objects strict mode");
});

test("Plain objects compared by reference in default mode", () => {
    const o1 = { k: 1 };
    const o2 = { k: 1 };
    const df = $df.dataFrame({ a: [[o1, o1, o2]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [2], "Plain objects default mode");
});

test("Plain objects deduplicated in strict mode", () => {
    const o1 = { k: 1 };
    const o2 = { k: 1 };
    const df = $df.dataFrame({ a: [[o1, o1, o2]] });
    const res = df.select($df.col("a").arr.nUnique({ strict: true }).alias("nu")).toDict().nu;
    assertDeepEqual(res, [1], "Plain objects strict mode");
});

test("Nested arrays cloned by DataFrame are distinct in default mode", () => {
    const inner = [1, 2];
    const df = $df.dataFrame({ a: [[inner, inner, [1, 2]]] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [3], "Nested arrays default mode");
});

test("Nested arrays deduplicated in strict mode", () => {
    const df = $df.dataFrame({ a: [[[1, 2], [1, 2], [2, 1]]] });
    const res = df.select($df.col("a").arr.nUnique({ strict: true }).alias("nu")).toDict().nu;
    assertDeepEqual(res, [2], "Nested arrays strict mode");
});

test("Custom keySelector option with strict mode", () => {
    const df = $df.dataFrame({
        a: [[{ id: 1, name: "a" }, { id: 1, name: "b" }, { id: 2, name: "c" }]]
    });
    const res = df.select(
        $df.col("a").arr.nUnique({
            strict: true,
            keySelector: (v: unknown) => String((v as { id: number }).id)
        }).alias("nu")
    ).toDict().nu;
    assertDeepEqual(res, [2], "Custom keySelector");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [], "0-row DataFrame");
});

test("All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [null, null, null], "All-null column");
});

test("All-empty arrays column", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [0, 0, 0], "All-empty column");
});

test("Works after df.slice(start, end) (end exclusive)", () => {
    const df = $df.dataFrame({ a: [[1, 1], [1, 2], [1, 2, 3], [4]] }).slice(1, 3);
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertDeepEqual(res, [2, 3], "df.slice(1, 3)");
});

test("Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2, 2]] });
    const dict = df.select($df.col("a").arr.nUnique()).toDict();
    assertDeepEqual(dict.a, [2], "Default column name");
});

test("Works inside withColumns", () => {
    const df = $df.dataFrame({ a: [[1, 2, 2], [3, 3, 3]] });
    const dict = df.withColumns($df.col("a").arr.nUnique().alias("nu")).toDict();
    assertDeepEqual(dict.nu, [2, 1], "withColumns");
});

test("Works inside filter", () => {
    const df = $df.dataFrame({ a: [[1, 1], [1, 2, 3], [5]] });
    const dict = df.filter($df.col("a").arr.nUnique().gt(1)).toDict();
    assertDeepEqual(dict.a, [[1, 2, 3]], "filter");
});

test("Works inside groupBy agg", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2, 2], [3, 3, 3], [1, 2, 3]] });
    const dict = df.groupBy("g").agg($df.col("a").arr.nUnique().sum().alias("totalNu")).sort({ by: "g" }).toDict();
    assertDeepEqual(dict.g, ["x", "y"], "groupBy keys");
    assertDeepEqual(dict.totalNu, [3, 3], "groupBy totalNu");
});

test("Works with window .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2, 2], [3, 3, 3], [4, 5]] });
    const dict = df.withColumns($df.col("a").arr.nUnique().sum().over("g").alias("grpNu")).toDict();
    assertDeepEqual(dict.grpNu, [3, 3, 2], "window over()");
});

test("Chaining with arithmetic .add(1)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 2], [3, 3, 3]] });
    const res = df.select($df.col("a").arr.nUnique().add(1).alias("nuPlus1")).toDict().nuPlus1;
    assertDeepEqual(res, [3, 2], "Chaining .add(1)");
});

test("Large 100k+ element array", () => {
    const big = new Int32Array(120_000);
    for (let i = 0; i < big.length; i++) {
        big[i] = i % 500;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertEqual(res[0], 500, "Large 120k element array");
});

test("strict: true with NaN, Infinity, -Infinity, and null", () => {
    const df = $df.dataFrame({ a: [[NaN, Infinity, -Infinity, null]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.nUnique({ strict: true }).alias("nu")).toDict().nu;
    assertEqual(res[0], 4, "strict: true distinguishes NaN, Infinity, -Infinity, and null");
});

test("strict: true with BigInt", () => {
    const df = $df.dataFrame({ a: [[1n, 2n, 1n]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.nUnique({ strict: true }).alias("nu")).toDict().nu;
    assertEqual(res[0], 2, "strict: true handles BigInt without serialization error");
});

test("strict: true with multi-key objects in different key orders", () => {
    const df = $df.dataFrame({ a: [[{ a: 1, b: 2 }, { b: 2, a: 1 }]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.nUnique({ strict: true }).alias("nu")).toDict().nu;
    assertEqual(res[0], 1, "strict: true canonicalizes multi-key object key order");
});

test("Mixed-type non-collision (default mode)", () => {
    const df = $df.dataFrame({ a: [[1, "1", true, 1n, 0, false, ""]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertEqual(res[0], 7, "Default mode prevents mixed-type collisions");
});

test("Mixed-type non-collision (strict: true)", () => {
    const df = $df.dataFrame({ a: [[1, "1", true, 1n, 0, false, ""]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.nUnique({ strict: true }).alias("nu")).toDict().nu;
    assertEqual(res[0], 7, "strict: true prevents mixed-type collisions");
});

test("keySelector standalone (without strict: true)", () => {
    const df = $df.dataFrame({ a: [[{ id: 1, v: "x" }, { id: 1, v: "y" }, { id: 2, v: "z" }]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.nUnique({ keySelector: (x: any) => x.id }).alias("nu")).toDict().nu;
    assertEqual(res[0], 2, "keySelector deduplicates by extracted key even when strict is false/omitted");
});

test("keySelector error propagation", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    let threw = false;
    try {
        df.select($df.col("a").arr.nUnique({ strict: true, keySelector: () => { throw new Error("boom"); } }));
    } catch (err) {
        threw = err instanceof Error && err.message === "boom";
    }
    assertEqual(threw, true, "Throwing keySelector propagates its error");
});

test("BigUint64Array > Number.MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([18446744073709551614n, 18446744073709551615n])] });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertEqual(res[0], 2, "BigUint64Array preserves precision above MAX_SAFE_INTEGER");
});

test("Array-like plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ length: 2, 0: 1, 1: 2 }] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.nUnique().alias("nu")).toDict().nu;
    assertEqual(res[0], null, "Array-like plain object returns null");
});
