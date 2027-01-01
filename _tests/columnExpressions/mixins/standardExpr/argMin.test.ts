import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("argMin basic positive numbers", () => {
    const df = $df.dataFrame({ val: [50, 10, 20, 35] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res.length, 1, "basic argMin row count");
    assertEqual(res[0].idx, 1, "basic argMin index");
});

test("argMin ties return first index", () => {
    const df = $df.dataFrame({ val: [5, 1, 1, 3, 1] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "ties should return first min index");
});

test("argMin negative numbers", () => {
    const df = $df.dataFrame({ val: [-5, -100, -50, -10] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "negative numbers argMin should return index of -100");
});

test("argMin -0 vs 0 returns first index", () => {
    const df = $df.dataFrame({ val: [-0, 0, 5] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 0, "-0 vs 0 are equal so first index should be returned");
});

test("argMin NaN handling", () => {
    const df = $df.dataFrame({ val: [NaN, 30, 10, NaN, 20] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 2, "NaN should be skipped when valid numbers exist");
});

test("argMin all NaN", () => {
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, null, "all NaN should return null");
});

test("argMin Infinity and -Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity, 1000, -Infinity, 500] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 2, "-Infinity should be min");
});

test("argMin skips null and undefined", () => {
    const df = $df.dataFrame({ val: [null, undefined, 9, null, 2, undefined, 4] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 4, "null and undefined should be skipped");
});

test("argMin all-null column returns null", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, null, "all-null column should return null");
});

test("argMin empty 0-row DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res.length, 1, "empty DF argMin returns 1 row");
    assertEqual(res[0].idx, null, "empty DF argMin returns null");
});

test("argMin 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 0, "1-row DF argMin should return 0");
});

test("argMin strings", () => {
    const df = $df.dataFrame({ val: ["zebra", "apple", "mango", "apple"] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "string argMin should return first index of lexicographical min");
});

test("argMin booleans", () => {
    const df = $df.dataFrame({ val: [true, false, false, true] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "boolean argMin should return first index of false");
});

test("argMin BigInt", () => {
    const df = $df.dataFrame({ val: [50n, -9007199254740993n, 10n, -9007199254740993n] });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "BigInt argMin should return first index of min BigInt");
});

test("argMin Dates including invalid Date", () => {
    const df = $df.dataFrame({
        val: [
            new Date("2025-01-01"),
            new Date("invalid"),
            new Date("2020-06-15"),
            new Date("2023-03-10"),
        ],
    });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 2, "Date argMin should ignore invalid Date and return earliest Date index");
});

test("argMin Int32Array", () => {
    const arr = new Int32Array([50, -99, 10, -99]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "Int32Array argMin");
});

test("argMin Float64Array", () => {
    const arr = new Float64Array([1.5, -2.75, -2.75, 0.0]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "Float64Array argMin");
});

test("argMin Float32Array", () => {
    const arr = new Float32Array([3.25, 1.5, 2.0]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "Float32Array argMin");
});

test("argMin TypedArray subarray with non-zero byteOffset", () => {
    const raw = new Float64Array([-999, 10, 20, 5, 8, -100]);
    const sub = raw.subarray(2, 5); // [20, 5, 8]
    assert(sub.byteOffset > 0, "subarray byteOffset must be > 0");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "subarray with non-zero byteOffset argMin should return relative index 1");
});

test("argMin after slice()", () => {
    const df = $df.dataFrame({ val: [-100, 40, 10, 20, -200] }).slice(1, 3); // [40, 10, 20]
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "slice() argMin should return index relative to sliced DF");
});

test("argMin after empty filter()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] }).filter($df.col("val").gt(100));
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res.length, 1, "empty filter() argMin row count");
    assertEqual(res[0].idx, null, "empty filter() argMin returns null");
});

test("argMin in groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b", "a"],
        val: [10, 1, 2, 50, 3],
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").argMin().alias("idx"))
        .sort("g")
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g: "a", idx: 1 },
            { g: "b", idx: 0 },
        ],
        "groupBy().agg() argMin should return group-relative index"
    );
});

test("argMin interleaved and null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", null, "b", "a", null, "b"],
        val: [9, 2, 20, 1, 10, 5],
    });
    const res = df
        .select($df.col("val").argMin().over("g").alias("idx"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.idx),
        [1, 0, 1, 1, 0, 1],
        "interleaved & null-key .over('g') argMin"
    );
});

test("argMin multi-column .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [15, 5, 7, 3],
    });
    const res = df
        .select($df.col("val").argMin().over(["g1", "g2"]).alias("idx"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.idx),
        [1, 1, 0, 0],
        "multi-column .over(['g1', 'g2']) argMin"
    );
});

test("argMin default unaliased column name", () => {
    const df = $df.dataFrame({ val: [9, 3, 6] });
    const res = df.select($df.col("val").argMin());
    assertDeepEqual(res.columns, ["val"], "default unaliased name should be 'val'");
});

test("argMin schema dtype", () => {
    const df = $df.dataFrame({ val: [9, 3, 6] });
    const res = df.select($df.col("val").argMin().alias("idx"));
    assert(res.schema.idx !== undefined, "schema should contain output column 'idx'");
});

test("argMin missing column throws error", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let threw = false;
    try {
        df.select($df.col("missing").argMin());
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw an error");
});

test("argMin cross-DF expression reuse", () => {
    const expr = $df.col("val").argMin().alias("idx");
    const df1 = $df.dataFrame({ val: [5, 1, 2] });
    const df2 = $df.dataFrame({ val: [10, 20, -99, 4] });
    assertEqual((df1.select(expr).toDicts() as any[])[0].idx, 1, "reuse expr on df1");
    assertEqual((df2.select(expr).toDicts() as any[])[0].idx, 2, "reuse expr on df2");
});

test("argMin source array immutability", () => {
    const src = [50, 10, 20, 40];
    const snapshot = src.slice();
    const df = $df.dataFrame({ val: src });
    df.select($df.col("val").argMin().alias("idx")).toDicts();
    assertDeepEqual(src, snapshot, "source array must not be mutated");
});

test("argMin 10k-row exhaustive check", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    const targetIdx = 7654;
    for (let i = 0; i < n; i++) {
        vals[i] = i === targetIdx ? -999999 : i % 1000;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").argMin().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, targetIdx, "10k-row argMin should find exact target index");
});

