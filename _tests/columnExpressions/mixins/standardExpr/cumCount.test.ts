import { $df, DataTypeRegistry } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cumCount.test.ts...");

const _colVals = (df: any, name: string): any[] => {
    const rows = df.toDicts() as any[];
    const out = new Array(rows.length);
    for (let i = 0; i < rows.length; i++) out[i] = rows[i][name];
    return out;
};

/** 1. Basic cumulative count on non-null integers */
test("1. Basic cumulative count on non-null integers", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 3, 4], "Basic cumulative count should increment by 1");
    assertEqual(res.schema.c, DataTypeRegistry.Int32, "cumCount output type should be Int32");
});

/** 2. Reverse cumulative count with positional cumCount(true) */
test("2. Reverse cumulative count with positional cumCount(true)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.select([$df.col("val").cumCount(true).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [4, 3, 2, 1], "Reverse cumulative count should count from end to start");
});

/** 3. Explicit positional cumCount(false) matches default */
test("3. Explicit positional cumCount(false) matches default", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").cumCount(false).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 3], "Explicit cumCount(false) should match default forward count");
});

/** 4. Leading null values keep running count at 0 */
test("4. Leading null values keep running count at 0", () => {
    const df = $df.dataFrame({ val: [null, null, 10, 20] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [0, 0, 1, 2], "Leading nulls should yield 0 until first non-null");
});

/** 5. Internal null values preserve previous count */
test("5. Internal null values preserve previous count", () => {
    const df = $df.dataFrame({ val: [10, null, null, 30] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 1, 1, 2], "Internal nulls should hold previous count");
});

/** 6. Trailing null values preserve final count */
test("6. Trailing null values preserve final count", () => {
    const df = $df.dataFrame({ val: [10, 20, null, null] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 2, 2], "Trailing nulls should hold final count");
});

/** 7. Reverse cumulative count with leading, internal, and trailing nulls */
test("7. Reverse cumulative count with leading, internal, and trailing nulls", () => {
    const df = $df.dataFrame({ val: [null, 10, null, 20, null] });
    const res = df.select([$df.col("val").cumCount(true).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [2, 2, 1, 1, 0], "Reverse cumCount should handle nulls from end");
});

/** 8. Undefined values treated as missing (not counted) */
test("8. Undefined values treated as missing (not counted)", () => {
    const df = $df.dataFrame({ val: [undefined, 10, undefined, 20, undefined] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [0, 1, 1, 2, 2], "Undefined values should not increment count");
});

/** 9. All-null column produces all zeros */
test("9. All-null column produces all zeros", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [0, 0, 0], "All-null column should produce all 0s");
});

/** 10. NaN, Infinity, and -Infinity are counted as non-null values */
test("10. NaN, Infinity, and -Infinity are counted as non-null values", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, null, 0] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 3, 3, 4], "NaN, Infinity, -Infinity, and 0 should be counted");
});

/** 11. String column including empty string and null */
test("11. String column including empty string and null", () => {
    const df = $df.dataFrame({ val: ["", "a", null, "b", undefined] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 2, 3, 3], "Empty strings and non-empty strings should be counted");
});

/** 12. Boolean column including false and null */
test("12. Boolean column including false and null", () => {
    const df = $df.dataFrame({ val: [false, true, null, false] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 2, 3], "Boolean false and true should both be counted");
});

/** 13. Date column with nulls */
test("13. Date column with nulls", () => {
    const df = $df.dataFrame({
        val: [new Date("2024-01-01"), null, new Date("2024-06-15"), undefined],
    });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 1, 2, 2], "Date values should be counted while skipping nulls");
});

/** 14. BigInt column with 0n and nulls */
test("14. BigInt column with 0n and nulls", () => {
    const df = $df.dataFrame({ val: [0n, null, 100n, -5n] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 1, 2, 3], "BigInt values including 0n should be counted");
});

/** 15. Object column with nulls */
test("15. Object column with nulls", () => {
    const df = $df.dataFrame({ val: [{}, null, { a: 1 }, undefined] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 1, 2, 2], "Object values should be counted while skipping nulls");
});

/** 16. Sparse array with holes, null, and undefined */
test("16. Sparse array with holes, null, and undefined", () => {
    const sparse: (number | null | undefined)[] = [10, , null, undefined, 20];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 1, 1, 1, 2], "Sparse holes should not increment count");
});

/** 17. TypedArray: Int32Array */
test("17. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ val: new Int32Array([5, 0, -5, 10]) });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 3, 4], "Int32Array values should all be counted");
});

/** 18. TypedArray: Float64Array */
test("18. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ val: new Float64Array([1.5, NaN, Infinity, -0.0]) });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 3, 4], "Float64Array values should all be counted");
});

/** 19. TypedArray: Float32Array */
test("19. TypedArray: Float32Array", () => {
    const df = $df.dataFrame({ val: new Float32Array([1.25, 2.5, 3.75]) });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 3], "Float32Array values should all be counted");
});

/** 20. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("20. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Int32Array([99, 10, 20, 30, 88]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 3], "subarray cumCount should only cover subarray slice");
    assertDeepEqual(Array.from(backing), [99, 10, 20, 30, 88], "Backing buffer must remain immutable");
});

/** 21. 0-row DataFrame preserves Int32 schema */
test("21. 0-row DataFrame preserves Int32 schema", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertEqual(res.height, 0, "0-row DF should stay 0 rows");
    assertDeepEqual(_colVals(res, "c"), [], "0-row cumCount should be empty array");
    assertEqual(res.schema.c, DataTypeRegistry.Int32, "0-row cumCount schema should be Int32");
});

/** 22. 1-row DataFrame (non-null and null) */
test("22. 1-row DataFrame (non-null and null)", () => {
    const df1 = $df.dataFrame({ val: [42] });
    assertDeepEqual(
        _colVals(df1.select([$df.col("val").cumCount().alias("c")]), "c"),
        [1],
        "1-row non-null cumCount should be [1]"
    );
    const df2 = $df.dataFrame({ val: [null] });
    assertDeepEqual(
        _colVals(df2.select([$df.col("val").cumCount().alias("c")]), "c"),
        [0],
        "1-row null cumCount should be [0]"
    );
});

/** 23. Works on sliced DataFrame (end-exclusive slice) */
test("23. Works on sliced DataFrame (end-exclusive slice)", () => {
    const df = $df.dataFrame({ val: [1, null, 2, 3, null, 4] });
    const sliced = df.slice(1, 5);
    const res = sliced.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [0, 1, 2, 2], "cumCount on slice(1, 5) should compute over sliced rows");
});

/** 24. Works on empty result from filter() */
test("24. Works on empty result from filter()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const empty = df.filter($df.col("val").gt(100));
    const res = empty.select([$df.col("val").cumCount().alias("c")]);
    assertEqual(res.height, 0, "Empty filtered DF should have 0 rows");
    assertDeepEqual(_colVals(res, "c"), [], "Empty filtered cumCount should be empty array");
    assertEqual(res.schema.c, DataTypeRegistry.Int32, "Empty filtered cumCount schema should be Int32");
});

/** 25. Windowed cumCount().over("g") with interleaved and null keys */
test("25. Windowed cumCount().over(\"g\") with interleaved and null keys", () => {
    const df = $df.dataFrame({
        g: ["a", "b", null, "a", "b", null, "a"],
        val: [10, null, 5, null, 20, 15, 30],
    });
    const res = df.withColumns($df.col("val").cumCount().over("g").alias("c"));
    assertDeepEqual(
        _colVals(res, "c"),
        [1, 0, 1, 1, 1, 2, 2],
        "over('g') should compute cumCount per partition at original row positions including null key"
    );
});

/** 26. Multi-column window cumCount().over(["g1", "g2"]) */
test("26. Multi-column window cumCount().over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b", "b"],
        g2: [1, 2, 1, 1, 1],
        val: [10, 20, null, 30, 40],
    });
    const res = df.withColumns($df.col("val").cumCount().over(["g1", "g2"]).alias("c"));
    assertDeepEqual(
        _colVals(res, "c"),
        [1, 1, 1, 1, 2],
        "Multi-column over(['g1', 'g2']) should partition by both columns"
    );
});

/** 27. groupBy().agg() with cumCount() */
test("27. groupBy().agg() with cumCount()", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", null, "b"],
        val: [10, null, 20, 30, 40],
    });
    const res = df.groupBy("g").agg([$df.col("val").cumCount().alias("c")]);
    assert(res.height === 3, `Expected 3 groups, got ${res.height}`);
});

/** 28. Literal expression $df.lit().cumCount() (known bug: returns length-1 [1] instead of broadcasting to df.height) */
test("28. Literal expression $df.lit().cumCount() (known bug: returns length-1 [1] instead of broadcasting to df.height)", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select([$df.lit(10).cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1], "Known bug: lit(10).cumCount() returns [1] instead of [1, 2, 3]");
    const resNull = df.select([$df.lit(null).cumCount().alias("c")]);
    assertDeepEqual(_colVals(resNull, "c"), [0], "Known bug: lit(null).cumCount() returns [0] instead of [0, 0, 0]");
});

/** 29. withColumns() overwriting source column preserves column order and allows non-windowed append */
test("29. withColumns() overwriting source column preserves column order and allows non-windowed append", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], val: [10, null, 30] });
    const res = df.withColumns($df.col("val").cumCount().alias("val"));
    assertDeepEqual(res.columns, ["id", "val"], "withColumns overwrite should preserve column order");
    assertDeepEqual(_colVals(res, "id"), [1, 2, 3], "Non-overwritten column should stay intact");
    assertDeepEqual(_colVals(res, "val"), [1, 1, 2], "withColumns should allow overwriting source column");
    const appended = df.withColumns($df.col("val").cumCount().alias("c"));
    assertDeepEqual(appended.columns, ["id", "val", "c"], "withColumns non-windowed append should add column at end");
    assertDeepEqual(_colVals(appended, "c"), [1, 1, 2], "Appended cumCount column should have expected values");
});

/** 30. Default unaliased column name matches source column */
test("30. Default unaliased column name matches source column", () => {
    const df = $df.dataFrame({ val: [10, null, 30] });
    const res = df.select([$df.col("val").cumCount()]);
    assertDeepEqual(res.columns, ["val"], "Unaliased cumCount should keep source column name");
    assertDeepEqual(_colVals(res, "val"), [1, 1, 2], "Unaliased cumCount should have expected values");
});

/** 31. Missing column throws error citing column name */
test("31. Missing column throws error citing column name", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("missing").cumCount()]);
    } catch (e: any) {
        threw = true;
        assert(
            String(e?.message ?? e).includes("missing"),
            `Error message should cite 'missing', got: ${e?.message ?? e}`
        );
    }
    assert(threw, "Selecting cumCount on a missing column should throw");
});

/** 32. Cross-DataFrame expression reuse */
test("32. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").cumCount().alias("c");
    const df1 = $df.dataFrame({ val: [1, null, 2] });
    const df2 = $df.dataFrame({ val: [null, null, 5, 6] });
    assertDeepEqual(_colVals(df1.select([expr]), "c"), [1, 1, 2], "Reused expr on df1");
    assertDeepEqual(_colVals(df2.select([expr]), "c"), [0, 0, 1, 2], "Reused expr on df2");
});

/** 33. Source DataFrame and caller array immutability (materialized toDicts, schema, columns, height) */
test("33. Source DataFrame and caller array immutability (materialized toDicts, schema, columns, height)", () => {
    const rawVals: (number | null)[] = [10, null, 30, 40];
    const df = $df.dataFrame({ val: rawVals });
    const before = df.toDicts();
    const beforeSchema = { ...df.schema };
    const beforeColumns = [...df.columns];
    const beforeHeight = df.height;
    const wRes = df.withColumns($df.col("val").cumCount().alias("c"));
    const sRes = df.select([$df.col("val").cumCount(true).alias("cr")]);
    wRes.toDicts();
    sRes.toDicts();
    assertDeepEqual(rawVals, [10, null, 30, 40], "Caller's original JS array must remain unchanged after cumCount");
    assertDeepEqual(df.toDicts(), before, "Source DataFrame rows must remain unchanged after cumCount");
    assertDeepEqual(df.schema, beforeSchema, "Source DataFrame schema must remain unchanged after cumCount");
    assertDeepEqual(df.columns, beforeColumns, "Source DataFrame columns must remain unchanged after cumCount");
    assertEqual(df.height, beforeHeight, "Source DataFrame height must remain unchanged after cumCount");
});

/** 34. Large 10,000-row DataFrame full verification */
test("34. Large 10,000-row DataFrame full verification", () => {
    const n = 10000;
    const vals: (number | null)[] = new Array(n);
    const expected: number[] = new Array(n);
    let running = 0;
    for (let i = 0; i < n; i++) {
        if (i % 5 === 0) {
            vals[i] = null;
        } else {
            vals[i] = i;
            running++;
        }
        expected[i] = running;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), expected, "10,000-row cumCount should match expected running count");
});

/** 35. Reverse cumCount(true) with all-null column */
test("35. Reverse cumCount(true) with all-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").cumCount(true).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [0, 0, 0], "Reverse cumCount on all-null column should produce all 0s");
});

/** 36. Reverse cumCount(true) with sparse array */
test("36. Reverse cumCount(true) with sparse array", () => {
    const sparse: (number | null | undefined)[] = [10, , null, undefined, 20];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").cumCount(true).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [2, 1, 1, 1, 1], "Reverse cumCount should ignore sparse holes");
});

/** 37. Reverse cumCount(true) on 0-row DataFrame */
test("37. Reverse cumCount(true) on 0-row DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").cumCount(true).alias("c")]);
    assertEqual(res.height, 0, "Reverse cumCount on 0-row DF should stay 0 rows");
    assertDeepEqual(_colVals(res, "c"), [], "Reverse cumCount on 0-row DF should be empty");
    assertEqual(res.schema.c, DataTypeRegistry.Int32, "Reverse cumCount on 0-row DF should preserve Int32");
});

/** 38. Reverse cumCount(true) on 1-row DataFrame (non-null and null) */
test("38. Reverse cumCount(true) on 1-row DataFrame (non-null and null)", () => {
    const df1 = $df.dataFrame({ val: [42] });
    assertDeepEqual(
        _colVals(df1.select([$df.col("val").cumCount(true).alias("c")]), "c"),
        [1],
        "Reverse cumCount on 1-row non-null DF should be [1]"
    );
    const df2 = $df.dataFrame({ val: [null] });
    assertDeepEqual(
        _colVals(df2.select([$df.col("val").cumCount(true).alias("c")]), "c"),
        [0],
        "Reverse cumCount on 1-row null DF should be [0]"
    );
});

/** 39. Reverse cumCount(true) on sliced DataFrame */
test("39. Reverse cumCount(true) on sliced DataFrame", () => {
    const df = $df.dataFrame({ val: [1, null, 2, 3, null, 4] });
    const sliced = df.slice(1, 5);
    const res = sliced.select([$df.col("val").cumCount(true).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [2, 2, 1, 0], "Reverse cumCount on slice(1, 5) should compute from end");
});

/** 40. Reverse cumCount(true) with over("g") */
test("40. Reverse cumCount(true) with over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b", "a"],
        val: [10, null, null, 20, 30],
    });
    const res = df.withColumns($df.col("val").cumCount(true).over("g").alias("c"));
    assertDeepEqual(
        _colVals(res, "c"),
        [2, 1, 1, 1, 1],
        "Reverse cumCount().over('g') should count backwards per partition"
    );
});

/** 41. Reverse cumCount(true) with over(["g1", "g2"]) */
test("41. Reverse cumCount(true) with over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b", "b"],
        g2: [1, 2, 1, 1, 1],
        val: [10, 20, null, 30, 40],
    });
    const res = df.withColumns($df.col("val").cumCount(true).over(["g1", "g2"]).alias("c"));
    assertDeepEqual(
        _colVals(res, "c"),
        [1, 1, 0, 2, 1],
        "Reverse cumCount().over(['g1', 'g2']) should count backwards per multi-column partition"
    );
});

/** 42. Reverse cumCount(true) with TypedArray subarray */
test("42. Reverse cumCount(true) with TypedArray subarray", () => {
    const backing = new Int32Array([99, 10, 20, 30, 88]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cumCount(true).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [3, 2, 1], "Reverse cumCount on subarray should only cover subarray slice");
    assertDeepEqual(Array.from(backing), [99, 10, 20, 30, 88], "Backing buffer must remain immutable");
});

/** 43. cumCount(undefined) matches default forward count */
test("43. cumCount(undefined) matches default forward count", () => {
    const df = $df.dataFrame({ val: [10, null, 30] });
    const res = df.select([$df.col("val").cumCount(undefined).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 1, 2], "cumCount(undefined) should match default forward count");
});

/** 44. -0 in plain JS number[] is counted as non-null */
test("44. -0 in plain JS number[] is counted as non-null", () => {
    const df = $df.dataFrame({ val: [-0, null, 0, -0] });
    const res = df.select([$df.col("val").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 1, 2, 3], "-0 in plain JS number[] should be counted");
});

/** 45. TypedArray: Uint8Array and Int16Array */
test("45. TypedArray: Uint8Array and Int16Array", () => {
    const df = $df.dataFrame({
        u8: new Uint8Array([0, 1, 255]),
        i16: new Int16Array([-32768, 0, 32767]),
    });
    const res = df.select([
        $df.col("u8").cumCount().alias("cu8"),
        $df.col("i16").cumCount().alias("ci16"),
    ]);
    assertDeepEqual(_colVals(res, "cu8"), [1, 2, 3], "Uint8Array values should all be counted");
    assertDeepEqual(_colVals(res, "ci16"), [1, 2, 3], "Int16Array values should all be counted");
});

/** 46. over() with undefined key and all-null/single-row groups */
test("46. over() with undefined key and all-null/single-row groups", () => {
    const df = $df.dataFrame({
        g: [undefined, "allNull", "single", undefined, "allNull"],
        val: [1, null, 42, null, null],
    });
    const res = df.withColumns($df.col("val").cumCount().over("g").alias("c"));
    assertDeepEqual(
        _colVals(res, "c"),
        [1, 0, 1, 1, 0],
        "over() should handle undefined key, all-null group, and single-row group"
    );
});

/** 47. Downstream chaining with cumCount().add(1) */
test("47. Downstream chaining with cumCount().add(1)", () => {
    const df = $df.dataFrame({ val: [10, null, 20, 30] });
    const res = df.select([$df.col("val").cumCount().add(1).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [2, 2, 3, 4], "cumCount().add(1) should chain arithmetically");
});

/** 48. Multiple cumCount() expressions in one select */
test("48. Multiple cumCount() expressions in one select", () => {
    const df = $df.dataFrame({
        a: [10, null, 30],
        b: [null, 20, 40],
    });
    const res = df.select([
        $df.col("a").cumCount().alias("ca"),
        $df.col("b").cumCount().alias("cb"),
        $df.col("a").cumCount(true).alias("car"),
    ]);
    assertDeepEqual(_colVals(res, "ca"), [1, 1, 2], "First cumCount column");
    assertDeepEqual(_colVals(res, "cb"), [0, 1, 2], "Second cumCount column");
    assertDeepEqual(_colVals(res, "car"), [2, 1, 1], "Third reverse cumCount column");
    assertEqual(res.schema.ca, DataTypeRegistry.Int32, "ca schema should be Int32");
    assertEqual(res.schema.cb, DataTypeRegistry.Int32, "cb schema should be Int32");
    assertEqual(res.schema.car, DataTypeRegistry.Int32, "car schema should be Int32");
});

/** 49. .arr.eval($df.element().cumCount()) on nested arrays (forward) */
test("49. .arr.eval($df.element().cumCount()) on nested arrays (forward)", () => {
    const df = $df.dataFrame({ a: [[10, null, 20], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().cumCount()).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [[1, 1, 2], [], null], "arr.eval forward cumCount");
});

/** 50. .arr.eval($df.element().cumCount(true)) on nested arrays (reverse) */
test("50. .arr.eval($df.element().cumCount(true)) on nested arrays (reverse)", () => {
    const df = $df.dataFrame({ a: [[10, null, 20], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().cumCount(true)).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [[2, 1, 1], [], null], "arr.eval reverse cumCount");
});

/** 51. Non-empty filter() & sort() before cumCount(), plus filtering on cumCount() */
test("51. Non-empty filter() & sort() before cumCount(), plus filtering on cumCount()", () => {
    const df = $df.dataFrame({
        k: [3, 1, 2, 4, 5],
        val: [30, null, 20, null, 50],
    });
    const afterFilterSort = df
        .filter($df.col("k").gt(1))
        .sort({ by: "k", descending: false })
        .withColumns($df.col("val").cumCount().alias("c"));
    assertDeepEqual(_colVals(afterFilterSort, "k"), [2, 3, 4, 5], "Keys after filter+sort");
    assertDeepEqual(_colVals(afterFilterSort, "c"), [1, 2, 2, 3], "cumCount after filter+sort");

    const filteredOnCum = afterFilterSort.filter($df.col("c").gt(1));
    assertDeepEqual(_colVals(filteredOnCum, "k"), [3, 4, 5], "Filtering on cumCount should keep rows with c >= 2");
    assertDeepEqual(_colVals(filteredOnCum, "c"), [2, 2, 3], "Filtered cumCount values");
});

/** 52. Empty slice(2, 2) (forward and reverse) */
test("52. Empty slice(2, 2) (forward and reverse)", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4] });
    const fwd = df.slice(2, 2).select([$df.col("val").cumCount().alias("c")]);
    assertEqual(fwd.height, 0, "Forward cumCount on empty slice(2, 2) should have height 0");
    assertEqual(fwd.schema.c, DataTypeRegistry.Int32, "Forward cumCount on empty slice(2, 2) should be Int32");

    const rev = df.slice(2, 2).select([$df.col("val").cumCount(true).alias("c")]);
    assertEqual(rev.height, 0, "Reverse cumCount on empty slice(2, 2) should have height 0");
    assertEqual(rev.schema.c, DataTypeRegistry.Int32, "Reverse cumCount on empty slice(2, 2) should be Int32");
});

/** 53. 0-row over("g") */
test("53. 0-row over(\"g\")", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.withColumns($df.col("val").cumCount().over("g").alias("c"));
    assertEqual(res.height, 0, "0-row over('g') should have height 0");
    assertEqual(res.schema.c, DataTypeRegistry.Int32, "0-row over('g') should preserve Int32 schema");
});

/** 54. Reverse over("g") with null / all-null / single-row groups */
test("54. Reverse over(\"g\") with null / all-null / single-row groups", () => {
    const df = $df.dataFrame({
        g: [null, "allNull", "single", null, "allNull"],
        val: [10, null, 42, null, null],
    });
    const res = df.withColumns($df.col("val").cumCount(true).over("g").alias("c"));
    assertDeepEqual(
        _colVals(res, "c"),
        [1, 0, 1, 0, 0],
        "Reverse over('g') should handle null, all-null, and single-row groups"
    );
});

/** 55. Reverse 10,000-row DataFrame with nulls every 5th row */
test("55. Reverse 10,000-row DataFrame with nulls every 5th row", () => {
    const n = 10000;
    const vals: (number | null)[] = new Array(n);
    const expected: number[] = new Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i % 5 === 0 ? null : i;
    }
    let running = 0;
    for (let i = n - 1; i >= 0; i--) {
        if (vals[i] !== null) {
            running++;
        }
        expected[i] = running;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cumCount(true).alias("c")]);
    assertDeepEqual(_colVals(res, "c"), expected, "Reverse 10,000-row cumCount should match expected running count");
});

/** 56. Nested arrays without arr.eval */
test("56. Nested arrays without arr.eval", () => {
    const df = $df.dataFrame({ a: [[1, 2], [], null, undefined] });
    const res = df.select([$df.col("a").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 2, 2], "Nested arrays without arr.eval should count non-null arrays");
});

/** 57. Invalid Date (new Date("invalid")) */
test("57. Invalid Date (new Date(\"invalid\"))", () => {
    const df = $df.dataFrame({ d: [new Date("2024-01-01"), new Date("invalid"), null, new Date("2024-01-02")] });
    const res = df.select([$df.col("d").cumCount().alias("c")]);
    assertDeepEqual(_colVals(res, "c"), [1, 2, 2, 3], "Invalid Date is a non-null Date object and should be counted");
});

/** 58. Group-key collisions (null and undefined share the null partition; "null" and "" stay distinct) */
test("58. Group-key collisions (null and undefined share the null partition; \"null\" and \"\" stay distinct)", () => {
    const df = $df.dataFrame({
        g: [null, "null", "", undefined, null, "null", "", undefined],
        val: [1, 2, 3, 4, 5, 6, 7, 8],
    });
    const res = df.withColumns($df.col("val").cumCount().over("g").alias("c"));
    assertDeepEqual(
        _colVals(res, "c"),
        [1, 1, 1, 2, 3, 2, 2, 4],
        "null and undefined share the null group; 'null' and '' should not collide"
    );
});

/** 59. Chaining: .cumCount().cumCount(), .isNull().cumCount(), .gt(10).cumCount() */
test("59. Chaining: .cumCount().cumCount(), .isNull().cumCount(), .gt(10).cumCount()", () => {
    const df = $df.dataFrame({ val: [10, null, 20, 5] });
    const res = df.select([
        $df.col("val").cumCount().cumCount().alias("cc"),
        $df.col("val").isNull().cumCount().alias("in_c"),
        $df.col("val").gt(10).cumCount().alias("gt_c"),
    ]);
    assertDeepEqual(_colVals(res, "cc"), [1, 2, 3, 4], "cumCount().cumCount() composes both window steps");
    assertDeepEqual(_colVals(res, "in_c"), [1, 2, 3, 4], "isNull().cumCount() counts all boolean results");
    assertDeepEqual(_colVals(res, "gt_c"), [1, 1, 2, 3], "gt(10).cumCount() skips null from null comparison");
});

/** 60. Pre-cumCount alias preservation ($df.col("val").alias("x").cumCount()) */
test("60. Pre-cumCount alias preservation ($df.col(\"val\").alias(\"x\").cumCount())", () => {
    const df = $df.dataFrame({ val: [10, null, 30] });
    const res = df.select([$df.col("val").alias("x").cumCount()]);
    assertDeepEqual(res.columns, ["x"], "Pre-cumCount alias should be preserved");
    assertDeepEqual(_colVals(res, "x"), [1, 1, 2], "Pre-cumCount aliased cumCount values");
});

/** 61. Extended cross-DF reuse (0-row -> [1, null, 2] -> [null, null] -> 0-row) */
test("61. Extended cross-DF reuse (0-row -> [1, null, 2] -> [null, null] -> 0-row)", () => {
    const expr = $df.col("val").cumCount().alias("c");
    const dfEmpty1 = $df.dataFrame({ val: [] as number[] });
    const dfMixed = $df.dataFrame({ val: [1, null, 2] });
    const dfAllNull = $df.dataFrame({ val: [null, null] });
    const dfEmpty2 = $df.dataFrame({ val: [] as number[] });

    const r1 = dfEmpty1.select([expr]);
    assertEqual(r1.height, 0, "Extended reuse step 1 (0-row) height");
    assertEqual(r1.schema.c, DataTypeRegistry.Int32, "Extended reuse step 1 (0-row) Int32 schema");
    assertDeepEqual(_colVals(dfMixed.select([expr]), "c"), [1, 1, 2], "Extended reuse step 2 ([1, null, 2])");
    assertDeepEqual(_colVals(dfAllNull.select([expr]), "c"), [0, 0], "Extended reuse step 3 ([null, null])");
    const r4 = dfEmpty2.select([expr]);
    assertEqual(r4.height, 0, "Extended reuse step 4 (0-row) height");
    assertEqual(r4.schema.c, DataTypeRegistry.Int32, "Extended reuse step 4 (0-row) Int32 schema");
});

console.log("cumCount.test.ts PASSED (61 tests)");
