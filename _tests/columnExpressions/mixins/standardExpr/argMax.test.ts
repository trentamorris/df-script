import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/argMax.test.ts...");

/** 1. argMax basic positive numbers */
test("1. argMax basic positive numbers", () => {
    const df = $df.dataFrame({ val: [10, 50, 20, 35] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res.length, 1, "basic argMax row count");
    assertEqual(res[0].idx, 1, "basic argMax index");
});

/** 2. argMax ties return first index */
test("2. argMax ties return first index", () => {
    const df = $df.dataFrame({ val: [5, 10, 10, 3, 10] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "ties should return first max index");
});

/** 3. argMax negative numbers */
test("3. argMax negative numbers", () => {
    const df = $df.dataFrame({ val: [-100, -5, -50, -10] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "negative numbers argMax should return index of -5");
});

/** 4. argMax -0 vs 0 returns first index */
test("4. argMax -0 vs 0 returns first index", () => {
    const df = $df.dataFrame({ val: [-0, 0, -5] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 0, "-0 vs 0 are equal so first index should be returned");
});

/** 5. argMax NaN handling */
test("5. argMax NaN handling", () => {
    const df = $df.dataFrame({ val: [NaN, 10, 30, NaN, 20] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 2, "NaN should be skipped when valid numbers exist");
});

/** 6. argMax all NaN */
test("6. argMax all NaN", () => {
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, null, "all NaN should return null");
});

/** 7. argMax Infinity and -Infinity */
test("7. argMax Infinity and -Infinity", () => {
    const df = $df.dataFrame({ val: [-Infinity, 1000, Infinity, 500] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 2, "Infinity should be max");
});

/** 8. argMax skips null and undefined */
test("8. argMax skips null and undefined", () => {
    const df = $df.dataFrame({ val: [null, undefined, 4, null, 9, undefined, 2] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 4, "null and undefined should be skipped");
});

/** 9. argMax all-null column returns null */
test("9. argMax all-null column returns null", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, null, "all-null column should return null");
});

/** 10. argMax empty 0-row DataFrame */
test("10. argMax empty 0-row DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res.length, 1, "empty DF argMax returns 1 row");
    assertEqual(res[0].idx, null, "empty DF argMax returns null");
});

/** 11. argMax 1-row DataFrame */
test("11. argMax 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 0, "1-row DF argMax should return 0");
});

/** 12. argMax strings */
test("12. argMax strings", () => {
    const df = $df.dataFrame({ val: ["apple", "zebra", "mango", "zebra"] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "string argMax should return first index of lexicographical max");
});

/** 13. argMax booleans */
test("13. argMax booleans", () => {
    const df = $df.dataFrame({ val: [false, true, true, false] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "boolean argMax should return first index of true");
});

/** 14. argMax BigInt */
test("14. argMax BigInt", () => {
    const df = $df.dataFrame({ val: [10n, 9007199254740993n, 50n, 9007199254740993n] });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "BigInt argMax should return first index of max BigInt");
});

/** 15. argMax Dates including invalid Date */
test("15. argMax Dates including invalid Date", () => {
    const df = $df.dataFrame({
        val: [
            new Date("2020-01-01"),
            new Date("invalid"),
            new Date("2025-06-15"),
            new Date("2023-03-10"),
        ],
    });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 2, "Date argMax should ignore invalid Date and return latest Date index");
});

/** 16. argMax Int32Array */
test("16. argMax Int32Array", () => {
    const arr = new Int32Array([10, 99, 50, 99]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "Int32Array argMax");
});

/** 17. argMax Float64Array */
test("17. argMax Float64Array", () => {
    const arr = new Float64Array([-1.5, 2.75, 2.75, 0.0]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "Float64Array argMax");
});

/** 18. argMax Float32Array */
test("18. argMax Float32Array", () => {
    const arr = new Float32Array([1.25, 3.5, 2.0]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "Float32Array argMax");
});

/** 19. argMax TypedArray subarray with non-zero byteOffset */
test("19. argMax TypedArray subarray with non-zero byteOffset", () => {
    const raw = new Float64Array([999, 1, 5, 20, 8, -10]);
    const sub = raw.subarray(2, 5); // [5, 20, 8]
    assert(sub.byteOffset > 0, "subarray byteOffset must be > 0");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "subarray with non-zero byteOffset argMax should return relative index 1");
});

/** 20. argMax after slice() */
test("20. argMax after slice()", () => {
    const df = $df.dataFrame({ val: [100, 10, 40, 20, 200] }).slice(1, 3); // [10, 40, 20]
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, 1, "slice() argMax should return index relative to sliced DF");
});

/** 21. argMax after empty filter() */
test("21. argMax after empty filter()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] }).filter($df.col("val").gt(100));
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res.length, 1, "empty filter() argMax row count");
    assertEqual(res[0].idx, null, "empty filter() argMax returns null");
});

/** 22. argMax in groupBy().agg() */
test("22. argMax in groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b", "a"],
        val: [1, 100, 5, 50, 3],
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").argMax().alias("idx"))
        .sort("g")
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g: "a", idx: 1 },
            { g: "b", idx: 0 },
        ],
        "groupBy().agg() argMax should return group-relative index"
    );
});

/** 23. argMax interleaved and null-key .over("g") */
test("23. argMax interleaved and null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", null, "b", "a", null, "b"],
        val: [1, 10, 5, 9, 2, 20],
    });
    const res = df
        .select($df.col("val").argMax().over("g").alias("idx"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.idx),
        [1, 0, 1, 1, 0, 1],
        "interleaved & null-key .over('g') argMax"
    );
});

/** 24. argMax multi-column .over(["g1", "g2"]) */
test("24. argMax multi-column .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [5, 15, 7, 3],
    });
    const res = df
        .select($df.col("val").argMax().over(["g1", "g2"]).alias("idx"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.idx),
        [1, 1, 0, 0],
        "multi-column .over(['g1', 'g2']) argMax"
    );
});

/** 25. argMax default unaliased column name */
test("25. argMax default unaliased column name", () => {
    const df = $df.dataFrame({ val: [3, 9, 6] });
    const res = df.select($df.col("val").argMax());
    assertDeepEqual(res.columns, ["val"], "default unaliased name should be 'val'");
});

/** 26. argMax schema dtype */
test("26. argMax schema dtype", () => {
    const df = $df.dataFrame({ val: [3, 9, 6] });
    const res = df.select($df.col("val").argMax().alias("idx"));
    assert(res.schema.idx !== undefined, "schema should contain output column 'idx'");
});

/** 27. argMax missing column throws error */
test("27. argMax missing column throws error", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let threw = false;
    try {
        df.select($df.col("missing").argMax());
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw an error");
});

/** 28. argMax cross-DF expression reuse */
test("28. argMax cross-DF expression reuse", () => {
    const expr = $df.col("val").argMax().alias("idx");
    const df1 = $df.dataFrame({ val: [1, 5, 2] });
    const df2 = $df.dataFrame({ val: [10, 2, 99, 4] });
    assertEqual((df1.select(expr).toDicts() as any[])[0].idx, 1, "reuse expr on df1");
    assertEqual((df2.select(expr).toDicts() as any[])[0].idx, 2, "reuse expr on df2");
});

/** 29. argMax source array immutability */
test("29. argMax source array immutability", () => {
    const src = [10, 50, 20, 40];
    const snapshot = src.slice();
    const df = $df.dataFrame({ val: src });
    df.select($df.col("val").argMax().alias("idx")).toDicts();
    assertDeepEqual(src, snapshot, "source array must not be mutated");
});

/** 30. argMax 10k-row exhaustive check */
test("30. argMax 10k-row exhaustive check", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    const targetIdx = 7654;
    for (let i = 0; i < n; i++) {
        vals[i] = i === targetIdx ? 999999 : i % 1000;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").argMax().alias("idx")).toDicts() as any[];
    assertEqual(res[0].idx, targetIdx, "10k-row argMax should find exact target index");
});

console.log("Passed columnExpressions/mixins/standardExpr/argMax.test.ts (30 tests).");
