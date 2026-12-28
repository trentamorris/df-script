import { $df, DataTypeRegistry } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/count.test.ts...");

/** 1. Default includeNulls: false skips nulls */
test("1. Default includeNulls: false skips nulls", () => {
    const df = $df.dataFrame({ val: [10, null, 30, null, 50] });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "default count should exclude nulls");
});

/** 2. Explicit includeNulls: false skips nulls */
test("2. Explicit includeNulls: false skips nulls", () => {
    const df = $df.dataFrame({ val: [10, null, 30, null, 50] });
    const res = df.select($df.col("val").count({ includeNulls: false }).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "includeNulls: false should exclude nulls");
});

/** 3. Explicit includeNulls: true counts nulls */
test("3. Explicit includeNulls: true counts nulls", () => {
    const df = $df.dataFrame({ val: [10, null, 30, null, 50] });
    const res = df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 5, "includeNulls: true should include nulls");
});

/** 4. All-null column with includeNulls: false returns 0 */
test("4. All-null column with includeNulls: false returns 0", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 0, "all-null column should count 0 by default");
});

/** 5. All-null column with includeNulls: true returns row count */
test("5. All-null column with includeNulls: true returns row count", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "all-null column with includeNulls: true should count 3");
});

/** 6. Undefined values are treated as nullish by count */
test("6. Undefined values are treated as nullish by count", () => {
    const df = $df.dataFrame({ val: [1, undefined, 3, undefined] });
    const resDefault = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    const resAll = df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[];
    assertEqual(resDefault[0].c, 2, "undefined should be excluded by default");
    assertEqual(resAll[0].c, 4, "undefined should be included when includeNulls: true");
});

/** 7. NaN and Infinity handling */
test("7. NaN and Infinity handling", () => {
    const df = $df.dataFrame({ val: [1, NaN, Infinity, -Infinity, null] });
    const cDefault = (df.select($df.col("val").count().alias("c")).toDicts() as any[])[0].c as number;
    const cAll = (df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c as number;
    assertEqual(cAll, 5, "includeNulls: true counts NaN/Infinity/null");
    assertEqual(cDefault, 3, "default count excludes NaN and null");
});

/** 8. Empty strings are counted as non-null */
test("8. Empty strings are counted as non-null", () => {
    const df = $df.dataFrame({ val: ["", "a", null, ""] });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "empty strings are non-null");
});

/** 9. Boolean values (true and false) are counted as non-null */
test("9. Boolean values (true and false) are counted as non-null", () => {
    const df = $df.dataFrame({ val: [true, false, null, false] });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "booleans including false are non-null");
});

/** 10. Date values are counted as non-null */
test("10. Date values are counted as non-null", () => {
    const df = $df.dataFrame({ val: [new Date("2025-01-01"), null, new Date("2026-01-01")] });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 2, "Date values are non-null");
});

/** 11. BigInt values including 0n are counted as non-null */
test("11. BigInt values including 0n are counted as non-null", () => {
    const df = $df.dataFrame({ val: [0n, 10n, null, -5n] });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "BigInt values including 0n are non-null");
});

/** 12. Object values are counted as non-null */
test("12. Object values are counted as non-null", () => {
    const df = $df.dataFrame({ val: [{ a: 1 }, null, {}, { b: 2 }] });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "objects are non-null");
});

/** 13. Sparse array handling */
test("13. Sparse array handling", () => {
    const sparse: (number | null | undefined)[] = [1, , 3, , 5];
    const df = $df.dataFrame({ val: sparse });
    const resDefault = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    const resAll = df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[];
    assertEqual(resDefault[0].c, 3, "sparse holes excluded by default");
    assertEqual(resAll[0].c, 5, "sparse holes included when includeNulls: true");
});

/** 14. Int32Array input */
test("14. Int32Array input", () => {
    const df = $df.dataFrame({ val: new Int32Array([10, 20, 30, 40]) });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 4, "Int32Array count");
});

/** 15. Float64Array input */
test("15. Float64Array input", () => {
    const df = $df.dataFrame({ val: new Float64Array([1.5, NaN, 3.5, 4.5]) });
    const resAll = df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[];
    assertEqual(resAll[0].c, 4, "Float64Array count with includeNulls: true");
});

/** 16. TypedArray subarray with non-zero byteOffset */
test("16. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([99, 1, 2, 3, 88]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "subarray count respects offset and length");
});

/** 17. 0-row DataFrame — BUG: returns null instead of 0; schema is Int32 */
test("17. 0-row DataFrame — BUG: returns null instead of 0; schema is Int32", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").count().alias("c"));
    assertEqual(res.height, 1, "aggregation on 0-row DF produces 1 row");
    assertEqual((res.toDicts() as any[])[0].c, null, "current behavior: 0-row DF count is null");
    assertEqual(res.schema.c, DataTypeRegistry.Int32, "output schema is Int32");
});

/** 18. 1-row DataFrame */
test("18. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 1, "1-row DF count is 1");
});

/** 19. slice() before count */
test("19. slice() before count", () => {
    const df = $df.dataFrame({ val: [1, null, 3, 4, null, 6] });
    const res = df.slice(1, 5).select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 2, "sliced DF count should exclude nulls inside [1, 5)");
});

/** 20. Empty filter() result before count — BUG: returns null instead of 0 */
test("20. Empty filter() result before count — BUG: returns null instead of 0", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.filter($df.col("val").gt(100)).select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "current behavior: empty filtered DF count is null");
});

/** 21. Interleaved groupBy().agg() with null keys */
test("21. Interleaved groupBy().agg() with null keys", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a", "b"],
        val: [1, null, 2, null, 5, 6, 7]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").count().alias("c"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.c),
        [2, 2, 1],
        "groupBy agg counts per group with null key"
    );
});

/** 22. Window .over("g") with interleaved and null keys */
test("22. Window .over(\"g\") with interleaved and null keys", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a"],
        val: [1, null, 2, 3, 5, null]
    });
    const res = df.withColumns($df.col("val").count().over("g").alias("c")).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.c),
        [2, 1, 1, 2, 1, 1],
        "over('g') broadcasts group count"
    );
});

/** 23. $df.lit().count() */
test("23. $df.lit().count()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.lit(10).count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 3, "lit().count() counts DF rows");
});

/** 24. Default unaliased column name */
test("24. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const res = df.select($df.col("val").count());
    assertEqual(res.columns.length, 1, "single output column");
    assert(res.columns[0].length > 0, "default column name is non-empty");
    const row = (res.toDicts() as any[])[0];
    assertEqual(row[res.columns[0]], 2, "unaliased count value is 2");
});

/** 25. Missing column throws error citing "missing" */
test("25. Missing column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select($df.col("missing").count().alias("c"));
    } catch (err) {
        threw = true;
        const msg = err instanceof Error ? err.message : String(err);
        assert(msg.toLowerCase().includes("missing"), `error should mention "missing", got: ${msg}`);
    }
    assert(threw, "missing column should throw");
});

/** 26. Cross-DataFrame expression reuse */
test("26. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").count().alias("c");
    const df1 = $df.dataFrame({ val: [1, null, 3] });
    const df2 = $df.dataFrame({ val: [10, 20, 30, 40] });
    assertEqual((df1.select(expr).toDicts() as any[])[0].c, 2, "reused expr on df1");
    assertEqual((df2.select(expr).toDicts() as any[])[0].c, 4, "reused expr on df2");
});

/** 27. Source DataFrame immutability */
test("27. Source DataFrame immutability", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const before = df.toDicts();
    df.select($df.col("val").count().alias("c"));
    assertDeepEqual(df.toDicts(), before, "source DataFrame remains unchanged");
});

/** 28. Large 10,000-row DataFrame check */
test("28. Large 10,000-row DataFrame check", () => {
    const n = 10_000;
    const vals: (number | null)[] = new Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i % 5 === 0 ? null : i;
    }
    const df = $df.dataFrame({ val: vals });
    assertEqual((df.select($df.col("val").count().alias("c")).toDicts() as any[])[0].c, 8_000, "10k-row count excluding nulls");
    assertEqual(
        (df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c,
        10_000,
        "10k-row count including nulls"
    );
});

/** 29. Zero, -0, subnormals, and extreme finite numbers are all counted */
test("29. Zero, -0, subnormals, and extreme finite numbers are all counted", () => {
    const df = $df.dataFrame({
        val: [0, -0, Number.MIN_VALUE, -Number.MIN_VALUE, Number.MAX_VALUE, -Number.MAX_VALUE],
    });
    const res = df.select($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 6, "0, -0, subnormals, and MAX_VALUE must all be counted");
});

/** 30. Float64Array default count excludes NaN */
test("30. Float64Array default count excludes NaN", () => {
    const df = $df.dataFrame({ val: new Float64Array([1.5, NaN, Infinity, -Infinity, -0, 4.5]) });
    const cDef = (df.select($df.col("val").count().alias("c")).toDicts() as any[])[0].c;
    const cAll = (df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c;
    assertEqual(cDef, 5, "Float64Array default count excludes NaN");
    assertEqual(cAll, 6, "Float64Array includeNulls: true keeps all 6");
});

/** 31. Float32Array with NaN, +-Infinity, -0, and 0 */
test("31. Float32Array with NaN, +-Infinity, -0, and 0", () => {
    const df = $df.dataFrame({ val: new Float32Array([0, -0, 2.5, NaN, Infinity, -Infinity]) });
    const cDef = (df.select($df.col("val").count().alias("c")).toDicts() as any[])[0].c;
    const cAll = (df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c;
    assertEqual(cDef, 5, "Float32Array default count excludes NaN");
    assertEqual(cAll, 6, "Float32Array includeNulls: true keeps all 6");
});

/** 32. Remaining integer TypedArrays (including 0 and boundary values) */
test("32. Remaining integer TypedArrays (including 0 and boundary values)", () => {
    const df = $df.dataFrame({
        i8: new Int8Array([-128, 0, 127]),
        u8: new Uint8Array([0, 128, 255]),
        u8c: new Uint8ClampedArray([0, 127, 255]),
        i16: new Int16Array([-32768, 0, 32767]),
        u16: new Uint16Array([0, 32768, 65535]),
        u32: new Uint32Array([0, 2147483648, 4294967295]),
    });
    const row = (df.select([
        $df.col("i8").count().alias("i8"),
        $df.col("u8").count().alias("u8"),
        $df.col("u8c").count().alias("u8c"),
        $df.col("i16").count().alias("i16"),
        $df.col("u16").count().alias("u16"),
        $df.col("u32").count().alias("u32"),
    ]).toDicts() as any[])[0];
    assertDeepEqual(row, { i8: 3, u8: 3, u8c: 3, i16: 3, u16: 3, u32: 3 }, "All integer TypedArrays count 3");
});

/** 33. Discriminating subarrays (4-byte and 8-byte stride) + backing immutability */
test("33. Discriminating subarrays (4-byte and 8-byte stride) + backing immutability", () => {
    const rawF64 = new Float64Array([NaN, 1, 2, 3, NaN]);
    const subF64 = rawF64.subarray(1, 4);
    const rawI32 = new Int32Array([99, 10, 0, 30, 88]);
    const subI32 = rawI32.subarray(1, 4);
    assert(subF64.byteOffset === 8, "subF64 byteOffset must be 8");
    assert(subI32.byteOffset === 4, "subI32 byteOffset must be 4");

    const df = $df.dataFrame({ f: subF64, i: subI32 });
    const row = (df.select([
        $df.col("f").count().alias("fc"),
        $df.col("f").count({ includeNulls: true }).alias("fa"),
        $df.col("i").count().alias("ic"),
    ]).toDicts() as any[])[0];
    assertDeepEqual(row, { fc: 3, fa: 3, ic: 3 }, "Subarray counts honor byteOffset and length");
    assertDeepEqual(Array.from(rawI32), [99, 10, 0, 30, 88], "Int32Array backing buffer unchanged");
    assert(Number.isNaN(rawF64[0]) && rawF64[1] === 1 && Number.isNaN(rawF64[4]), "Float64Array backing buffer unchanged");
});

/** 34. Empty options object and explicit undefined default to includeNulls: false */
test("34. Empty options object and explicit undefined default to includeNulls: false", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const rEmpty = (df.select($df.col("val").count({}).alias("c")).toDicts() as any[])[0].c;
    const rUndef = (df.select($df.col("val").count({ includeNulls: undefined }).alias("c")).toDicts() as any[])[0].c;
    assertEqual(rEmpty, 2, "count({}) defaults to includeNulls: false");
    assertEqual(rUndef, 2, "count({ includeNulls: undefined }) defaults to includeNulls: false");
});

/** 35. Duplicate / constant values are all counted (not nUnique) */
test("35. Duplicate / constant values are all counted (not nUnique)", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7] });
    assertEqual((df.select($df.col("val").count().alias("c")).toDicts() as any[])[0].c, 4, "Duplicates all counted");
});

/** 36. Single-element edge cases (0, null, undefined, NaN, Infinity) */
test("36. Single-element edge cases (0, null, undefined, NaN, Infinity)", () => {
    assertEqual(($df.dataFrame({ v: [0] }).select($df.col("v").count().alias("c")).toDicts() as any[])[0].c, 1, "[0]");
    assertEqual(($df.dataFrame({ v: [null] }).select($df.col("v").count().alias("c")).toDicts() as any[])[0].c, 0, "[null] default");
    assertEqual(($df.dataFrame({ v: [null] }).select($df.col("v").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c, 1, "[null] includeNulls");
    assertEqual(($df.dataFrame({ v: [undefined] }).select($df.col("v").count().alias("c")).toDicts() as any[])[0].c, 0, "[undefined] default");
    assertEqual(($df.dataFrame({ v: [undefined] }).select($df.col("v").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c, 1, "[undefined] includeNulls");
    assertEqual(($df.dataFrame({ v: [NaN] }).select($df.col("v").count().alias("c")).toDicts() as any[])[0].c, 0, "[NaN] default");
    assertEqual(($df.dataFrame({ v: [NaN] }).select($df.col("v").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c, 1, "[NaN] includeNulls");
    assertEqual(($df.dataFrame({ v: [Infinity] }).select($df.col("v").count().alias("c")).toDicts() as any[])[0].c, 1, "[Infinity] default");
    assertEqual(($df.dataFrame({ v: [Infinity] }).select($df.col("v").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c, 1, "[Infinity] includeNulls");
});

/** 37. Boolean, Date, and BigInt with includeNulls: true */
test("37. Boolean, Date, and BigInt with includeNulls: true", () => {
    assertEqual(
        ($df.dataFrame({ v: [true, false, null, false] }).select($df.col("v").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c,
        4,
        "Boolean includeNulls: true"
    );
    assertEqual(
        ($df.dataFrame({ v: [new Date("2025-01-01"), null, new Date("2026-01-01")] }).select($df.col("v").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c,
        3,
        "Date includeNulls: true"
    );
    assertEqual(
        ($df.dataFrame({ v: [0n, 10n, null, -5n] }).select($df.col("v").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c,
        4,
        "BigInt includeNulls: true"
    );
});

/** 38. slice() with includeNulls: true */
test("38. slice() with includeNulls: true", () => {
    const df = $df.dataFrame({ val: [1, null, 3, 4, null, 6] });
    const sliced = df.slice(1, 5);
    assertEqual((sliced.select($df.col("val").count().alias("c")).toDicts() as any[])[0].c, 2, "slice default");
    assertEqual((sliced.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c, 4, "slice includeNulls: true");
});

/** 39. Non-empty filter() before count() */
test("39. Non-empty filter() before count()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4, 5], val: [10, null, 20, null, 30] });
    const filtered = df.filter($df.col("id").gt(1));
    assertEqual((filtered.select($df.col("val").count().alias("c")).toDicts() as any[])[0].c, 2, "filtered default");
    assertEqual((filtered.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c, 4, "filtered includeNulls: true");
});

/** 40. groupBy().agg() with all-null group, distinct counts, null key, and includeNulls: true */
test("40. groupBy().agg() with all-null group, distinct counts, null key, and includeNulls: true", () => {
    const df = $df.dataFrame({
        g: ["b", "all_null", "a", "b", "all_null", "a", null],
        val: [1, null, 2, null, null, 6, 5],
    });
    const rows = df.groupBy("g").agg([
        $df.col("val").count().alias("c_def"),
        $df.col("val").count({ includeNulls: true }).alias("c_all"),
    ]).toDicts() as any[];

    const a = rows.find(r => r.g === "a");
    const b = rows.find(r => r.g === "b");
    const allNull = rows.find(r => r.g === "all_null");
    const nullKey = rows.find(r => r.g === null);

    assertDeepEqual({ d: a.c_def, a: a.c_all }, { d: 2, a: 2 }, "group 'a'");
    assertDeepEqual({ d: b.c_def, a: b.c_all }, { d: 1, a: 2 }, "group 'b'");
    assertDeepEqual({ d: allNull.c_def, a: allNull.c_all }, { d: 0, a: 2 }, "all-null group returns 0 (not null)");
    assertDeepEqual({ d: nullKey.c_def, a: nullKey.c_all }, { d: 1, a: 1 }, "null key group");
});

/** 41. groupBy() on 0-row DataFrame returns 0 rows */
test("41. groupBy() on 0-row DataFrame returns 0 rows", () => {
    const emptyDf = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = emptyDf.groupBy("g").agg($df.col("val").count().alias("c"));
    assertEqual(res.height, 0, "0-row groupBy height must be 0");
});

/** 42. groupBy() keeps null, 'null', and '' keys distinct */
test("42. groupBy() keeps null, 'null', and '' keys distinct", () => {
    const df = $df.dataFrame({
        g: [null, "null", "", null, "null"],
        val: [1, 2, 3, 4, 5],
    });
    const rows = df.groupBy("g").agg($df.col("val").count().alias("c")).toDicts() as any[];
    assertEqual(rows.length, 3, "null, 'null', and '' must form 3 distinct groups");
    assertEqual(rows.find(r => r.g === null).c, 2, "null group count");
    assertEqual(rows.find(r => r.g === "null").c, 2, "'null' string group count");
    assertEqual(rows.find(r => r.g === "").c, 1, "empty string group count");
});

/** 43. Multi-column .over(["g1", "g2"]) discriminating both keys + includeNulls: true */
test("43. Multi-column .over([\"g1\", \"g2\"]) discriminating both keys + includeNulls: true", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 2, 1, 1],
        val: [10, null, 20, 50],
    });
    const res = df.select([
        $df.col("val").count().over(["g1", "g2"]).alias("c_def"),
        $df.col("val").count({ includeNulls: true }).over(["g1", "g2"]).alias("c_all"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c_def), [2, 0, 2, 1], "multi-col over default count");
    assertDeepEqual(res.map(r => r.c_all), [2, 1, 2, 1], "multi-col over includeNulls: true");
});

/** 44. Window .over("g") with all-null group and includeNulls: true */
test("44. Window .over(\"g\") with all-null group and includeNulls: true", () => {
    const df = $df.dataFrame({
        g: ["x", "y", "x", "y"],
        val: [null, 1, null, null],
    });
    const res = df.select([
        $df.col("val").count().over("g").alias("c_def"),
        $df.col("val").count({ includeNulls: true }).over("g").alias("c_all"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c_def), [0, 1, 0, 1], "over() all-null group yields 0");
    assertDeepEqual(res.map(r => r.c_all), [2, 2, 2, 2], "over() includeNulls: true yields group size");
});

/** 45. withColumns() broadcast without over(), overwrite order, and immutability */
test("45. withColumns() broadcast without over(), overwrite order, and immutability", () => {
    const df = $df.dataFrame({ a: [1, 2], val: [10, null] });
    const added = df.withColumns($df.col("val").count().alias("c"));
    assertDeepEqual(added.columns, ["a", "val", "c"], "withColumns appends column");
    assertDeepEqual(added.toArray("c"), [1, 1], "withColumns broadcasts count across rows");
    assertDeepEqual(df.columns, ["a", "val"], "source columns unchanged");
    assertDeepEqual(df.toArray("val"), [10, null], "source values unchanged");

    const overwritten = df.withColumns($df.col("val").count().alias("val"));
    assertDeepEqual(overwritten.columns, ["a", "val"], "overwrite preserves column order");
    assertDeepEqual(overwritten.toArray("val"), [1, 1], "overwrite replaces column values");
});

/** 46. Multiple count() expressions with different options and columns in one select */
test("46. Multiple count() expressions with different options and columns in one select", () => {
    const df = $df.dataFrame({ a: [1, null, 3, null], b: [null, null, 5, 6] });
    const out = df.select([
        $df.col("a").count().alias("a_def"),
        $df.col("a").count({ includeNulls: true }).alias("a_all"),
        $df.col("b").count().alias("b_def"),
        $df.col("b").count({ includeNulls: true }).alias("b_all"),
    ]).toDicts() as any[];
    assertDeepEqual(out[0], { a_def: 2, a_all: 4, b_def: 2, b_all: 4 }, "no shared state across sibling count() calls");
});

/** 47. Chaining before and after count() */
test("47. Chaining before and after count()", () => {
    const df = $df.dataFrame({ val: [5, 20, null, 30] });
    assertEqual((df.select($df.col("val").isNull().count().alias("c")).toDicts() as any[])[0].c, 4, "isNull().count() counts 4 booleans");
    assertEqual((df.select($df.col("val").gt(10).count().alias("c")).toDicts() as any[])[0].c, 3, "gt(10).count() excludes null, includes false/true");
    assertEqual((df.select($df.col("val").count().add(10).alias("c")).toDicts() as any[])[0].c, 13, "count().add(10) on 3 non-nulls");
    assertEqual((df.select($df.col("val").count().count().alias("c")).toDicts() as any[])[0].c, 1, "count().count() reduces to 1");
});

/** 48. Pre-count alias preserved and exact unaliased column name */
test("48. Pre-count alias preserved and exact unaliased column name", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const preAliased = df.select($df.col("val").alias("x").count());
    assertDeepEqual(preAliased.columns, ["x"], "alias before count() preserved");
    assertEqual((preAliased.toDicts() as any[])[0].x, 2, "alias before count() value");

    const unaliased = df.select($df.col("val").count());
    assertDeepEqual(unaliased.columns, ["val"], "unaliased count() keeps source column name");
});

/** 49. Output schema is Int32 across input types and execution contexts */
test("49. Output schema is Int32 across input types and execution contexts", () => {
    assertEqual($df.dataFrame({ v: [1, null, 3] }).select($df.col("v").count().alias("c")).schema.c, DataTypeRegistry.Int32, "number[] schema");
    assertEqual($df.dataFrame({ v: [null, null] }).select($df.col("v").count().alias("c")).schema.c, DataTypeRegistry.Int32, "all-null schema");
    assertEqual($df.dataFrame({ v: [true, false] }).select($df.col("v").count().alias("c")).schema.c, DataTypeRegistry.Int32, "Boolean schema");
    assertEqual($df.dataFrame({ v: new Float64Array([1, NaN]) }).select($df.col("v").count().alias("c")).schema.c, DataTypeRegistry.Int32, "Float64Array schema");
    assertEqual(
        $df.dataFrame({ g: ["a", "b"], v: [1, 2] }).groupBy("g").agg($df.col("v").count().alias("c")).schema.c,
        DataTypeRegistry.Int32,
        "groupBy agg schema"
    );
    assertEqual(
        $df.dataFrame({ g: ["a", "b"], v: [1, 2] }).select($df.col("v").count().over("g").alias("c")).schema.c,
        DataTypeRegistry.Int32,
        "over() schema"
    );
});

/** 50. Cross-DF reuse toggling all-null -> valid -> all-null and includeNulls: true */
test("50. Cross-DF reuse toggling all-null -> valid -> all-null and includeNulls: true", () => {
    const exprDef = $df.col("val").count().alias("c");
    const exprAll = $df.col("val").count({ includeNulls: true }).alias("c");
    assertEqual(($df.dataFrame({ val: [null, null] }).select(exprDef).toDicts() as any[])[0].c, 0, "all-null #1");
    assertEqual(($df.dataFrame({ val: [1, 2, 3] }).select(exprDef).toDicts() as any[])[0].c, 3, "valid");
    assertEqual(($df.dataFrame({ val: [null] }).select(exprDef).toDicts() as any[])[0].c, 0, "all-null #2");
    assertEqual(($df.dataFrame({ val: [null, 1] }).select(exprAll).toDicts() as any[])[0].c, 2, "includeNulls df1");
    assertEqual(($df.dataFrame({ val: [null, null, null] }).select(exprAll).toDicts() as any[])[0].c, 3, "includeNulls df2");
});

/** 51. Strict primitive integer return type (Object.is check, no -0/BigInt/undefined) */
test("51. Strict primitive integer return type (Object.is check, no -0/BigInt/undefined)", () => {
    const cZero = ($df.dataFrame({ v: [null, null] }).select($df.col("v").count().alias("c")).toDicts() as any[])[0].c;
    const cPos = ($df.dataFrame({ v: [1, 2, 3] }).select($df.col("v").count().alias("c")).toDicts() as any[])[0].c;
    assert(Object.is(cZero, 0), `Expected strict +0, got ${String(cZero)}`);
    assert(Object.is(cPos, 3) && Number.isInteger(cPos), `Expected strict integer 3, got ${String(cPos)}`);
});

/** 52. Materialized source JS array and TypedArray immutability */
test("52. Materialized source JS array and TypedArray immutability", () => {
    const jsArr = [1, null, 3];
    const f64 = new Float64Array([1.5, NaN, 2.5]);
    const df = $df.dataFrame({ a: jsArr, f: f64 });
    df.select([$df.col("a").count().alias("ca"), $df.col("f").count().alias("cf")]).toDicts();
    assertDeepEqual(jsArr, [1, null, 3], "source JS array unchanged");
    assert(f64[0] === 1.5 && Number.isNaN(f64[1]) && f64[2] === 2.5, "source Float64Array unchanged");
});

/** 53. 10,000-row Float64Array with NaN, +-Infinity, and -0 */
test("53. 10,000-row Float64Array with NaN, +-Infinity, and -0", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        const m = i % 4;
        vals[i] = m === 0 ? NaN : m === 1 ? Infinity : m === 2 ? -Infinity : -0;
    }
    const df = $df.dataFrame({ val: vals });
    assertEqual((df.select($df.col("val").count().alias("c")).toDicts() as any[])[0].c, 7_500, "10k Float64Array excludes NaN");
    assertEqual(
        (df.select($df.col("val").count({ includeNulls: true }).alias("c")).toDicts() as any[])[0].c,
        10_000,
        "10k Float64Array includeNulls: true counts all 10k"
    );
});

console.log("Passed columnExpressions/mixins/standardExpr/count.test.ts (53 tests)!");
