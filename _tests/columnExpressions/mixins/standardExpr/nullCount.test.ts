import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic nullCount with mixed numbers and nulls", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: null }, { val: 30 }, { val: null }]);
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res.length, 1, "should produce 1 summary row");
    assertEqual(res[0].nc, 2, "should count 2 nulls");
});

test("Empty DataFrame returns null (actual _deriveAgg behavior on empty input)", () => {
    const df = $df.dataFrame({ val: [] as (number | null)[] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res.length, 1, "empty df should produce 1 summary row");
    assertEqual(res[0].nc, null, "empty df nullCount returns null");
});

test("Single row with valid value returns 0", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 0, "single valid row should have nullCount 0");
});

test("Single row with null returns 1", () => {
    const df = $df.dataFrame({ val: [null] as (number | null)[] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 1, "single null row should have nullCount 1");
});

test("All-null column returns row count", () => {
    const df = $df.dataFrame({ val: [null, null, null, null] as (number | null)[] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 4, "all-null column should return full length");
});

test("All-undefined column returns row count", () => {
    const df = $df.dataFrame({ val: [undefined, undefined, undefined] as (number | undefined)[] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 3, "all-undefined column should return full length");
});

test("Mixed null, undefined, and valid values", () => {
    const df = $df.dataFrame({ val: [1, null, undefined, 2, null, undefined, 3] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 4, "should count both null and undefined");
});

test("NaN behavior in nullCount (actual implementation counts NaN in getArrayStats().nullCount)", () => {
    const df = $df.dataFrame({ val: [1, NaN, 2, NaN, null] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 3, "getArrayStats counts NaN alongside null");
});

test("Falsy numeric values (0 and -0) are NOT counted as null", () => {
    const df = $df.dataFrame({ val: [0, -0, 0, -0] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 0, "0 and -0 should not be counted as null");
});

test("Falsy empty string \"\" is NOT counted as null", () => {
    const df = $df.dataFrame({ val: ["", "a", "", null, undefined] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "empty string should not be counted as null");
});

test("Falsy boolean false is NOT counted as null", () => {
    const df = $df.dataFrame({ val: [false, true, false, null, undefined] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "false should not be counted as null");
});

test("String column with valid strings and nulls", () => {
    const df = $df.dataFrame({ s: ["alpha", null, "beta", undefined, "gamma"] });
    const res = df.select([$df.col("s").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "string column should count null and undefined");
});

test("Boolean column with no nulls returns 0", () => {
    const df = $df.dataFrame({ b: [true, false, true] });
    const res = df.select([$df.col("b").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 0, "boolean column without nulls should return 0");
});

test("Date column including Invalid Date", () => {
    const df = $df.dataFrame({
        d: [new Date("2024-01-01"), new Date("invalid"), null, undefined, new Date("2025-01-01")],
    });
    const res = df.select([$df.col("d").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "Date column should count only null/undefined (not Invalid Date)");
});

test("BigInt column with nulls and 0n", () => {
    const df = $df.dataFrame({ bi: [0n, 1n, null, undefined, 9007199254740993n] });
    const res = df.select([$df.col("bi").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "BigInt column should count null/undefined and not 0n");
});

test("TypedArray input does not mutate original array", () => {
    const typed = new Float64Array([1.5, NaN, 2.5, 0]);
    const snapshot = Array.from(typed);
    const df = $df.dataFrame({ val: typed });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 1, "TypedArray with one NaN counts 1");
    assertDeepEqual(
        Array.from(typed).map(x => (Number.isNaN(x) ? "NaN" : x)),
        snapshot.map(x => (Number.isNaN(x) ? "NaN" : x)),
        "TypedArray must remain unmutated"
    );
});

test("groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as (number | null)[] });
    const res = df.groupBy("g").agg([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res.length, 0, "groupBy empty df should produce 0 rows");
});

test("groupBy().agg() with an all-null group and a mixed group", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b", "b"],
        val: [null, null, 1, null, 3],
    });
    const res = df
        .groupBy("g")
        .agg([$df.col("val").nullCount().alias("nc")])
        .sort({ by: "g" })
        .toDicts() as Record<string, unknown>[];
    assertEqual(res.length, 2, "should have 2 groups");
    assertEqual(res[0].g, "a", "first group is a");
    assertEqual(res[0].nc, 2, "all-null group a should have nullCount 2");
    assertEqual(res[1].g, "b", "second group is b");
    assertEqual(res[1].nc, 1, "mixed group b should have nullCount 1");
});

test("groupBy().agg() with __proto__ group key", () => {
    const df = $df.dataFrame({
        g: ["__proto__", "__proto__", "normal"],
        val: [null, 1, null],
    });
    const res = df
        .groupBy("g")
        .agg([$df.col("val").nullCount().alias("nc")])
        .sort({ by: "g" })
        .toDicts() as Record<string, unknown>[];
    assertEqual(res.length, 2, "should safely group __proto__ key");
    assertEqual(res[0].g, "__proto__", "first sorted key is __proto__");
    assertEqual(res[0].nc, 1, "__proto__ group should have nullCount 1");
    assertEqual(res[1].g, "normal", "second sorted key is normal");
    assertEqual(res[1].nc, 1, "normal group should have nullCount 1");
});

test("Window .over() with interleaved groups", () => {
    const df = $df.dataFrame({
        g: ["x", "y", "x", "y", "x"],
        val: [1, null, null, null, 5],
    });
    const res = df
        .withColumns([$df.col("val").nullCount().over("g").alias("nc")])
        .toDicts() as Record<string, unknown>[];
    assertDeepEqual(
        res.map(r => r.nc),
        [1, 2, 1, 2, 1],
        "interleaved window nullCount should broadcast per group"
    );
});

test("Window .over() with null group key", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, "a"],
        val: [null, 1, 2, null],
    });
    const res = df
        .withColumns([$df.col("val").nullCount().over("g").alias("nc")])
        .toDicts() as Record<string, unknown>[];
    assertDeepEqual(
        res.map(r => r.nc),
        [1, 1, 1, 1],
        "null group key should form its own window partition"
    );
});

test("Window .over() with multiple partition columns", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [null, 10, null, 20],
    });
    const res = df
        .withColumns([$df.col("val").nullCount().over(["g1", "g2"]).alias("nc")])
        .toDicts() as Record<string, unknown>[];
    assertDeepEqual(
        res.map(r => r.nc),
        [1, 1, 1, 0],
        "multi-column window partition should compute nullCount per composite key"
    );
});

test("Predicate pushdown via filter() before nullCount()", () => {
    const df = $df.dataFrame({
        keep: [true, false, true, true, false],
        val: [null, null, 1, null, null],
    });
    const res = df
        .filter($df.col("keep").eq(true))
        .select([$df.col("val").nullCount().alias("nc")])
        .toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "filtered nullCount should only count rows passing predicate");
});

test("Expression reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").nullCount().alias("nc");
    const dfSmall = $df.dataFrame({ val: [1, null] });
    const dfLarge = $df.dataFrame({ val: [null, 2, null, 4, null] });
    const r1 = dfSmall.select([expr]).toDicts() as Record<string, unknown>[];
    const r2 = dfLarge.select([expr]).toDicts() as Record<string, unknown>[];
    assertEqual(r1[0].nc, 1, "reused expr on small df should return 1");
    assertEqual(r2[0].nc, 3, "reused expr on large df should return 3");
});

test("Idempotency across repeated calls", () => {
    const df = $df.dataFrame({ val: [1, null, 3, undefined, 5] });
    const r1 = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    const r2 = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(r1[0].nc, 2, "first evaluation should return 2");
    assertEqual(r2[0].nc, 2, "second evaluation should return 2");
});

test("Unaliased nullCount() preserves source column name", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const res = df.select([$df.col("val").nullCount()]).toDicts() as Record<string, unknown>[];
    assertDeepEqual(Object.keys(res[0]), ["val"], "unaliased nullCount should have only column 'val'");
    assertEqual(res[0].val, 1, "unaliased nullCount should keep column name 'val'");
});

test("Computed expression input before nullCount()", () => {
    const df = $df.dataFrame({ a: [1, null, 3], b: [10, 20, null] });
    const res = df.select([$df.col("a").add($df.col("b")).nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "computed expression with null propagation should count 2 nulls");
});

test("Special column names (spaces and dots)", () => {
    const colName = "my.special col";
    const df = $df.dataFrame({ [colName]: [1, null, null, 4] });
    const res = df.select([$df.col(colName).nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "special column name should work cleanly");
});

test("Missing column throws an error", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let caught: unknown;
    try {
        df.select([$df.col("does_not_exist").nullCount().alias("nc")]);
    } catch (err) {
        caught = err;
    }
    assert(caught instanceof Error, "missing column should throw an Error instance");
    assert(
        (caught as Error).message.includes("does_not_exist"),
        "error message should mention missing column name"
    );
});

test("Large 10,000-row dataset", () => {
    const n = 10_000;
    const vals: (number | null)[] = new Array(n);
    let expectedNulls = 0;
    for (let i = 0; i < n; i++) {
        if (i % 5 === 0) {
            vals[i] = null;
            expectedNulls++;
        } else {
            vals[i] = i;
        }
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, expectedNulls, "10k-row dataset should return exact null count");
});

test("Output dtype is Int32 for select() and groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], val: [1, null, 3] });
    const selected = df.select([$df.col("val").nullCount().alias("nc")]);
    assertEqual(selected.schema.nc.name, "Int32", "select() nullCount dtype should be Int32");
    const grouped = df.groupBy("g").agg([$df.col("val").nullCount().alias("nc")]);
    assertEqual(grouped.schema.nc.name, "Int32", "groupBy().agg() nullCount dtype should be Int32");
});

test("+Infinity and -Infinity are NOT counted as null", () => {
    const df = $df.dataFrame({ val: [Infinity, -Infinity, 1, null, undefined] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "±Infinity should not be counted as null");
});

test("Objects, empty arrays, and Symbols are NOT counted as null", () => {
    const sym = Symbol("x");
    const df = $df.dataFrame({ val: [{ a: 1 }, [], sym, null, undefined] });
    const res = df.select([$df.col("val").nullCount().alias("nc")]).toDicts() as Record<string, unknown>[];
    assertEqual(res[0].nc, 2, "objects, [], and Symbol should not be counted as null");
});

