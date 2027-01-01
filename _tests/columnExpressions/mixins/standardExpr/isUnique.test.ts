import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("All unique values", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, true, true, true], "all unique");
});

test("All duplicate values", () => {
    const df = $df.dataFrame({ a: [7, 7, 7, 7] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, false], "all duplicates");
});

test("Mixed unique and duplicate values", () => {
    const df = $df.dataFrame({ a: [10, 20, 10, 30, 20, 40] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, true, false, true], "mixed duplicates");
});

test("Zero and negative zero equality", () => {
    const df = $df.dataFrame({ a: [0, -0, 1] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, true], "0 and -0 treated as equal by Map/SameValueZero");
});

test("NaN and +/-Infinity", () => {
    const df = $df.dataFrame({ a: [NaN, NaN, Infinity, -Infinity, Infinity] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, true, false], "NaN and +/-Infinity");
});

test("Multiple nulls and undefined", () => {
    const df = $df.dataFrame({ a: [null, null, 1, undefined] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, true, false], "nulls and undefined grouped together");
});

test("Single null is unique", () => {
    const df = $df.dataFrame({ a: [null, 1, 2] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, true, true], "single null is unique");
});

test("All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false], "all-null duplicates");
});

test("Falsy non-null values (\"\", false, 0)", () => {
    const df = $df.dataFrame({ a: ["", false, 0, ""] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, true, false], "falsy non-null values distinct by type");
});

test("String values including \"null\", \"undefined\", \"__proto__\"", () => {
    const df = $df.dataFrame({ a: ["null", "undefined", "__proto__", "__proto__", "constructor", "toString"] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, true, false, false, true, true], "prototype and sentinel string keys");
});

test("Distinct Date instances with same timestamp", () => {
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const d2 = new Date("2025-01-01T00:00:00.000Z");
    const d3 = new Date("2025-01-02T00:00:00.000Z");
    const df = $df.dataFrame({ a: [d1, d2, d3] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, true], "distinct Date instances with same timestamp treated as equal");
});

test("Invalid Date instances", () => {
    const inv1 = new Date("invalid");
    const inv2 = new Date("invalid");
    const df = $df.dataFrame({ a: [inv1, inv1, inv2] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false], "all invalid Date instances treated as duplicates");
});

test("BigInt values", () => {
    const df = $df.dataFrame({ a: [1n, 2n, 1n, 0n] });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false, true], "BigInt values");
});

test("Sparse arrays", () => {
    const sparse: (number | null)[] = [];
    sparse[0] = 1;
    sparse[2] = 2;
    sparse.length = 4;
    const df = $df.dataFrame({ a: sparse });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, false, true, false], "sparse array holes treated as duplicate nulls");
});

test("Int32Array input", () => {
    const arr = new Int32Array([1, 2, 1, 3]);
    const df = $df.dataFrame({ a: arr }, { a: DataTypeRegistry.Int32 });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false, true], "Int32Array values");
});

test("Float64Array input with NaN and -0", () => {
    const arr = new Float64Array([0, -0, NaN, NaN, 1.5]);
    const df = $df.dataFrame({ a: arr }, { a: DataTypeRegistry.Float64 });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, false, true], "Float64Array values");
});

test("Float32Array input", () => {
    const arr = new Float32Array([1.5, 2.5, 1.5]);
    const df = $df.dataFrame({ a: arr }, { a: DataTypeRegistry.Float32 });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false], "Float32Array values");
});

test("TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Float64Array([10, 20, 20, 30, 10]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub }, { a: DataTypeRegistry.Float64 });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, true], "subarray values");
    assertDeepEqual(Array.from(backing), [10, 20, 20, 30, 10], "backing buffer untouched");
});

test("0-row DataFrame schema check", () => {
    const df = $df.dataFrame({ a: [] as (number | null)[] }, { a: DataTypeRegistry.Float64 });
    const outDf = df.select($df.col("a").isUnique().alias("out"));
    assertEqual(outDf.height, 0, "0-row height");
    assertEqual(outDf.schema.out, DataTypeRegistry.Boolean, "0-row schema is Boolean");
});

test("1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [42] });
    assertDeepEqual(df.select($df.col("a").isUnique().alias("out")).toDict().out, [true], "1-row is always unique");
});

test("slice() before isUnique()", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 1, 2] }).slice(1, 4);
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, true, true], "slice(1, 4) contains [2, 3, 1], all unique");
});

test("Empty filter() result", () => {
    const df = $df.dataFrame({ a: [1, 1, 2] }).filter($df.col("a").gt(100));
    const outDf = df.select($df.col("a").isUnique().alias("out"));
    assertEqual(outDf.height, 0, "empty filter height");
    assertEqual(outDf.schema.out, DataTypeRegistry.Boolean, "empty filter schema is Boolean");
});

test("groupBy().agg() with interleaved and null keys", () => {
    const df = $df.dataFrame({ g: ["b", null, "a", "b", null, "a"], a: [1, 5, 2, 1, 6, 3] });
    const res = df.groupBy("g").agg($df.col("a").isUnique().alias("out")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 3, "3 groups including null");
    const gMap = new Map(res.map(r => [r.g, r.out]));
    assertDeepEqual(gMap.get(null), [true, true], "null group unique");
    assertDeepEqual(gMap.get("a"), [true, true], "group a unique");
    assertDeepEqual(gMap.get("b"), [false, false], "group b duplicates");
});

test("over(\"g\") single-column window", () => {
    const df = $df.dataFrame({ g: ["a", "b", "a", "b"], a: [1, 1, 1, 2] });
    const res = df.select($df.col("a").isUnique().over("g").alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false, true], "over single column");
});

test("over([\"g1\", \"g2\"]) multi-column window", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "b", "b"],
        g2: [1, 2, 1, 1],
        a: [10, 10, 20, 20]
    });
    const res = df.select($df.col("a").isUnique().over(["g1", "g2"]).alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, true, false, false], "over multi column");
});

test("arr.eval() element-wise", () => {
    const df = $df.dataFrame({ a: [[1, 2, 1], [3, 4], []] });
    const res = df.select($df.col("a").arr.eval($df.element().isUnique()).alias("out")).toDict().out as boolean[][];
    assertDeepEqual(res, [[false, true, false], [true, true], []], "arr.eval with isUnique");
});

test("withColumns() overwrite existing column", () => {
    const df = $df.dataFrame({ a: [1, 2, 1] });
    const res = df.withColumns($df.col("a").isUnique().alias("a"));
    assertDeepEqual(res.toDict().a, [false, true, false], "withColumns overwrite");
    assertEqual(res.schema.a, DataTypeRegistry.Boolean, "overwritten schema is Boolean");
});

test("withColumns() append new column", () => {
    const df = $df.dataFrame({ a: [1, 2, 1] });
    const res = df.withColumns($df.col("a").isUnique().alias("is_uniq"));
    assertDeepEqual(res.toDict().a, [1, 2, 1], "original column preserved");
    assertDeepEqual(res.toDict().is_uniq, [false, true, false], "appended column values");
});

test("Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [1, 2, 1] });
    const res = df.select($df.col("a").isUnique());
    assertDeepEqual(res.toDict().a, [false, true, false], "default unaliased name matches input column");
});

test("Missing column error cites \"missing\"", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing").isUnique());
    } catch (err: any) {
        threw = true;
        assert(String(err.message).includes("missing"), `error must cite "missing", got: ${err.message}`);
    }
    assert(threw, "should throw on missing column");
});

test("Cross-DF expression reuse", () => {
    const expr = $df.col("a").isUnique().alias("out");
    const df1 = $df.dataFrame({ a: [1, 1] });
    const df2 = $df.dataFrame({ a: [1, 2, 3] });
    assertDeepEqual(df1.select(expr).toDict().out, [false, false], "df1 reuse");
    assertDeepEqual(df2.select(expr).toDict().out, [true, true, true], "df2 reuse");
});

test("Materialized source immutability", () => {
    const src = [1, 2, 1];
    const df = $df.dataFrame({ a: src });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false], "result correct");
    assertDeepEqual(src, [1, 2, 1], "source array unchanged");
    assertDeepEqual(df.toDict().a, [1, 2, 1], "source DataFrame unchanged");
});

test("Full 10,000-row loop", () => {
    const N = 10000;
    const data: number[] = new Array(N);
    for (let i = 0; i < N; i++) {
        data[i] = i % 2 === 0 ? 0 : i;
    }
    const df = $df.dataFrame({ a: data });
    const res = df.select($df.col("a").isUnique().alias("out")).toDict().out as boolean[];
    assertEqual(res.length, N, "10k length");
    for (let i = 0; i < N; i++) {
        assertEqual(res[i], i % 2 !== 0, `10k row ${i}`);
    }
});

