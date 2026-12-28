import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/first.test.ts...");

/** 1. Basic numeric values */
test("1. Basic numeric values", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res.length, 1, "should return 1 row");
    assertEqual(res[0].f, 10, "first of [10, 20, 30] should be 10");
});

/** 2. Leading null returns null */
test("2. Leading null returns null", () => {
    const df = $df.dataFrame({ val: [null, 20, 30] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, null, "first of [null, 20, 30] should be null");
});

/** 3. Leading undefined returns null */
test("3. Leading undefined returns null", () => {
    const df = $df.dataFrame({ val: [undefined, 20, 30] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, null, "first of [undefined, 20, 30] should be null");
});

/** 4. All-null column returns null */
test("4. All-null column returns null", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, null, "first of all-null column should be null");
});

/** 5. Leading NaN is preserved */
test("5. Leading NaN is preserved", () => {
    const df = $df.dataFrame({ val: [NaN, 1, 2] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assert(Number.isNaN(res[0].f), "first of [NaN, 1, 2] should be NaN");
});

/** 6. Leading +Infinity is preserved */
test("6. Leading +Infinity is preserved", () => {
    const df = $df.dataFrame({ val: [Infinity, 1, 2] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, Infinity, "first of [Infinity, 1, 2] should be Infinity");
});

/** 7. Leading -Infinity is preserved */
test("7. Leading -Infinity is preserved", () => {
    const df = $df.dataFrame({ val: [-Infinity, 1, 2] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, -Infinity, "first of [-Infinity, 1, 2] should be -Infinity");
});

/** 8. Leading -0 is preserved (Object.is) with Float64 schema */
test("8. Leading -0 is preserved (Object.is) with Float64 schema", () => {
    const df = $df.dataFrame({ val: [-0, 0, 1] }, { val: DataTypeRegistry.Float64 });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assert(Object.is(res[0].f, -0), "first of Float64 [-0, 0, 1] should preserve -0");
});

/** 9. String values (including empty string) */
test("9. String values (including empty string)", () => {
    const df = $df.dataFrame({ val: ["", "alpha", "beta"] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, "", "first empty string should not be coalesced to null");
});

/** 10. Boolean values (including false) */
test("10. Boolean values (including false)", () => {
    const df = $df.dataFrame({ val: [false, true, true] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, false, "first false should not be coalesced to null");
});

/** 11. Date values */
test("11. Date values", () => {
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const d2 = new Date("2026-06-15T12:00:00.000Z");
    const df = $df.dataFrame({ val: [d1, d2] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual((res[0].f as Date).getTime(), d1.getTime(), "first Date should match d1");
});

/** 12. BigInt values (including 0n) */
test("12. BigInt values (including 0n)", () => {
    const df = $df.dataFrame({ val: [0n, 42n, 99n] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, 0n, "first 0n should not be coalesced to null");
});

/** 13. Object values */
test("13. Object values", () => {
    const df = $df.dataFrame({ val: [{ a: 1 }, { a: 2 }] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertDeepEqual(res[0].f, { a: 1 }, "first object should match { a: 1 }");
});

/** 14. Nested array values */
test("14. Nested array values", () => {
    const df = $df.dataFrame({ val: [[1, 2], [3, 4]] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertDeepEqual(res[0].f, [1, 2], "first nested array should match [1, 2]");
});

/** 15. Sparse array with leading hole returns null */
test("15. Sparse array with leading hole returns null", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [, 10, 20];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, null, "first of sparse array with leading hole should be null");
});

/** 16. Int32Array input */
test("16. Int32Array input", () => {
    const arr = new Int32Array([7, 8, 9]);
    const df = $df.dataFrame({ val: arr }, { val: DataTypeRegistry.Int32 });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, 7, "first of Int32Array should be 7");
});

/** 17. Float64Array input */
test("17. Float64Array input", () => {
    const arr = new Float64Array([1.25, 2.5, 3.75]);
    const df = $df.dataFrame({ val: arr }, { val: DataTypeRegistry.Float64 });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, 1.25, "first of Float64Array should be 1.25");
});

/** 18. Float32Array input */
test("18. Float32Array input", () => {
    const arr = new Float32Array([1.5, 2.5, 3.5]);
    const df = $df.dataFrame({ val: arr }, { val: DataTypeRegistry.Float32 });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, 1.5, "first of Float32Array should be 1.5");
});

/** 19. TypedArray subarray with non-zero byteOffset does not mutate backing buffer */
test("19. TypedArray subarray with non-zero byteOffset does not mutate backing buffer", () => {
    const backing = new Float64Array([100, 200, 300, 400]);
    const sub = backing.subarray(2, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub }, { val: DataTypeRegistry.Float64 });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, 300, "first of subarray [300, 400] should be 300");
    assertDeepEqual(Array.from(backing), [100, 200, 300, 400], "backing buffer should be untouched");
});

/** 20. 0-row DataFrame returns null (note: schema falls back to Utf8) */
test("20. 0-row DataFrame returns null (note: schema falls back to Utf8)", () => {
    const df = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    const out = df.select([$df.col("val").first().alias("f")]);
    // BUG: outputType: "same" on a 0-row Float64 DF yields Utf8 instead of Float64
    assertEqual(out.schema.f, DataTypeRegistry.Float64, "0-row first() schema preserves Float64");
    const res = out.toDicts();
    assertEqual(res.length, 1, "aggregation on 0-row DF produces 1 row");
    assertEqual(res[0].f, null, "first of empty column should be null");
});

/** 21. 1-row DataFrame */
test("21. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, 42, "first of single-row DF should be 42");
});

/** 22. After slice(start, end) */
test("22. After slice(start, end)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] }).slice(1, 3);
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, 20, "first after slice(1, 3) should be 20");
});

/** 23. After empty filter() */
test("23. After empty filter()", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] }).filter($df.col("val").gt(100));
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res.length, 1, "aggregation on empty filtered DF produces 1 row");
    assertEqual(res[0].f, null, "first after empty filter should be null");
});

/** 24. Interleaved groupBy().agg() with null key */
test("24. Interleaved groupBy().agg() with null key", () => {
    const df = $df.dataFrame({
        g: ["b", "a", null, "b", "a", null],
        val: [10, 20, 30, 40, 50, 60]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").first().alias("f"))
        .sort({ by: "g" })
        .toDicts();
    assertEqual(res.length, 3, "should have 3 groups including null");
    assertEqual(res[0].g, "a", "group a should be first");
    assertEqual(res[0].f, 20, "first of group a should be 20");
    assertEqual(res[1].g, "b", "group b should be second");
    assertEqual(res[1].f, 10, "first of group b should be 10");
    assertEqual(res[2].g, null, "null group should be last");
    assertEqual(res[2].f, 30, "first of null group should be 30");
});

/** 25. Interleaved over("g") with null key */
test("25. Interleaved over(\"g\") with null key", () => {
    const df = $df.dataFrame({
        g: ["b", "a", null, "b", "a", null],
        val: [10, 20, 30, 40, 50, 60]
    });
    const res = df
        .withColumns($df.col("val").first().over("g").alias("f"))
        .toDicts();
    assertDeepEqual(
        res.map(r => r.f),
        [10, 20, 30, 10, 20, 30],
        "over('g') should broadcast each group's first value"
    );
});

/** 26. Multi-column over(["g1", "g2"]) */
test("26. Multi-column over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 2, 1, 1],
        val: [10, 20, 30, 40]
    });
    const res = df
        .withColumns($df.col("val").first().over(["g1", "g2"]).alias("f"))
        .toDicts();
    assertDeepEqual(
        res.map(r => r.f),
        [10, 20, 10, 40],
        "over(['g1', 'g2']) should broadcast each composite group's first value"
    );
});

/** 27. $df.lit() with first() */
test("27. $df.lit() with first()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.lit(99).first().alias("f")]).toDicts();
    assertEqual(res[0].f, 99, "first of lit(99) should be 99");
});

/** 28. withColumns() broadcast */
test("28. withColumns() broadcast", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.withColumns($df.col("val").first().alias("f")).toDicts();
    assertDeepEqual(
        res.map(r => r.f),
        [10, 10, 10],
        "withColumns should broadcast first value to all rows"
    );
});

/** 29. withColumns() overwrite existing column (BUG: collapses to 1 row instead of broadcasting) */
test("29. withColumns() overwrite existing column (BUG: collapses to 1 row instead of broadcasting)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.withColumns($df.col("val").first()).toDicts();
    // BUG: overwriting the only column with an agg expr in withColumns() returns [10] instead of [10, 10, 10]
    assertDeepEqual(
        res.map(r => r.val),
        [10],
        "current behavior: withColumns overwrite collapses to 1 row"
    );
});

/** 30. Default unaliased column name */
test("30. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").first()]).toDicts();
    assertEqual(res[0].val, 10, "unaliased first() should keep column name 'val'");
});

/** 31. Missing column throws error citing 'missing' */
test("31. Missing column throws error citing 'missing'", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").first()]);
    } catch (err: any) {
        threw = true;
        assert(
            String(err?.message ?? err).includes("missing"),
            `expected error citing 'missing', got: ${err?.message ?? err}`
        );
    }
    assert(threw, "selecting missing column should throw");
});

/** 32. Cross-DataFrame expression reuse */
test("32. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").first().alias("f");
    const df1 = $df.dataFrame({ val: [1, 2, 3] });
    const df2 = $df.dataFrame({ val: [100, 200] });
    assertEqual(df1.select([expr]).toDicts()[0].f, 1, "reuse on df1 should give 1");
    assertEqual(df2.select([expr]).toDicts()[0].f, 100, "reuse on df2 should give 100");
});

/** 33. Materialized source immutability */
test("33. Materialized source immutability", () => {
    const source = [5, 10, 15];
    const df = $df.dataFrame({ val: source });
    df.select([$df.col("val").first().alias("f")]).toDicts();
    assertDeepEqual(source, [5, 10, 15], "source array must remain unchanged");
    assertDeepEqual(df.toDicts().map(r => r.val), [5, 10, 15], "source DataFrame must remain unchanged");
});

/** 34. Full 10,000-row column */
test("34. Full 10,000-row column", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i + 50;
    const df = $df.dataFrame({ val: vals }, { val: DataTypeRegistry.Float64 });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res[0].f, 50, "first of 10k-row DF should be 50");
});

/** 35. Non-empty filter() before first() */
test("35. Non-empty filter() before first()", () => {
    const df = $df.dataFrame({ val: [5, 10, 20, 30] }).filter($df.col("val").gt(10));
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res.length, 1, "should return 1 row");
    assertEqual(res[0].f, 20, "first after filter(val > 10) should be 20");
});

/** 36. sort() before first() */
test("36. sort() before first()", () => {
    const df = $df.dataFrame({ val: [30, 10, 20] }).sort({ by: "val" });
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res.length, 1, "should return 1 row");
    assertEqual(res[0].f, 10, "first after ascending sort should be 10");
});

/** 37. Empty slice(2, 2) returns null */
test("37. Empty slice(2, 2) returns null", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] }).slice(2, 2);
    const res = df.select([$df.col("val").first().alias("f")]).toDicts();
    assertEqual(res.length, 1, "aggregation on empty slice produces 1 row");
    assertEqual(res[0].f, null, "first after empty slice(2, 2) should be null");
});

/** 38. 0-row groupBy().agg() */
test("38. 0-row groupBy().agg()", () => {
    const df = $df.dataFrame(
        { g: [] as string[], val: [] as number[] },
        { g: DataTypeRegistry.Utf8, val: DataTypeRegistry.Float64 }
    );
    const res = df.groupBy("g").agg($df.col("val").first().alias("f")).toDicts();
    assertEqual(res.length, 0, "groupBy on 0-row DF should produce 0 rows");
});

/** 39. 0-row over("g") */
test("39. 0-row over(\"g\")", () => {
    const df = $df.dataFrame(
        { g: [] as string[], val: [] as number[] },
        { g: DataTypeRegistry.Utf8, val: DataTypeRegistry.Float64 }
    );
    const res = df.withColumns($df.col("val").first().over("g").alias("f")).toDicts();
    assertEqual(res.length, 0, "over('g') on 0-row DF should produce 0 rows");
});

/** 40. null vs "null" vs "" group keys remain distinct */
test("40. null vs \"null\" vs \"\" group keys remain distinct", () => {
    const df = $df.dataFrame({
        g: [null, "null", "", null, "null", ""],
        val: [1, 2, 3, 10, 20, 30]
    });
    const res = df
        .withColumns($df.col("val").first().over("g").alias("f"))
        .toDicts();
    assertDeepEqual(
        res.map(r => r.f),
        [1, 2, 3, 1, 2, 3],
        "null, 'null', and '' must be treated as distinct group keys"
    );
});

/** 41. null inside composite over(["g1", "g2"]) */
test("41. null inside composite over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", null, null, "a"],
        g2: [null, 1, "x", null, null],
        val: [10, 20, 30, 40, 50]
    });
    const res = df
        .withColumns($df.col("val").first().over(["g1", "g2"]).alias("f"))
        .toDicts();
    assertDeepEqual(
        res.map(r => r.f),
        [10, 20, 30, 40, 10],
        "null inside composite over(['g1', 'g2']) should group consistently"
    );
});

/** 42. withColumns() append preserves all rows */
test("42. withColumns() append preserves all rows", () => {
    const df = $df.dataFrame({ a: [10, 20, 30], b: [1, 2, 3] });
    const res = df.withColumns($df.col("a").first().alias("first_a")).toDicts();
    assertEqual(res.length, 3, "withColumns append should preserve row count");
    assertDeepEqual(res.map(r => r.first_a), [10, 10, 10], "withColumns append should broadcast first value");
});

/** 43. Chaining first().add(1) */
test("43. Chaining first().add(1)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").first().add(1).alias("f")]).toDicts();
    assertEqual(res.length, 1, "should return 1 row");
    assertEqual(res[0].f, 11, "first().add(1) on [10, 20, 30] should be 11");
});

/** 44. Chaining first().first() */
test("44. Chaining first().first()", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").first().first().alias("f")]).toDicts();
    assertEqual(res.length, 1, "should return 1 row");
    assertEqual(res[0].f, 10, "first().first() on [10, 20, 30] should be 10");
});

/** 45. Pre-alias preservation */
test("45. Pre-alias preservation", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").alias("pre").first()]).toDicts();
    assertEqual(res.length, 1, "should return 1 row");
    assert("pre" in res[0], "pre-alias name 'pre' should be preserved");
    assertEqual(res[0].pre, 10, "value under pre-alias should be 10");
});

/** 46. Multiple first() calls in one select */
test("46. Multiple first() calls in one select", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: ["x", "y", "z"] });
    const res = df.select([
        $df.col("a").first().alias("fa"),
        $df.col("b").first().alias("fb")
    ]).toDicts();
    assertEqual(res.length, 1, "should return 1 row");
    assertEqual(res[0].fa, 1, "first of a should be 1");
    assertEqual(res[0].fb, "x", "first of b should be 'x'");
});

/** 47. Extended cross-DF reuse: 0-row -> all-null -> [1, 2] -> 0-row */
test("47. Extended cross-DF reuse: 0-row -> all-null -> [1, 2] -> 0-row", () => {
    const expr = $df.col("val").first().alias("f");
    const dfEmpty1 = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    const dfNulls = $df.dataFrame({ val: [null, null] });
    const dfVals = $df.dataFrame({ val: [1, 2] });
    const dfEmpty2 = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });

    assertEqual(dfEmpty1.select([expr]).toDicts()[0].f, null, "reuse #1 (0-row) should be null");
    assertEqual(dfNulls.select([expr]).toDicts()[0].f, null, "reuse #2 (all-null) should be null");
    assertEqual(dfVals.select([expr]).toDicts()[0].f, 1, "reuse #3 ([1, 2]) should be 1");
    assertEqual(dfEmpty2.select([expr]).toDicts()[0].f, null, "reuse #4 (0-row) should be null");
});

/** 48. Non-empty schema checks */
test("48. Non-empty schema checks", () => {
    const df = $df.dataFrame(
        {
            f64: new Float64Array([1.5, 2.5]),
            i32: new Int32Array([7, 8]),
            str: ["a", "b"],
            bool: [true, false]
        },
        {
            f64: DataTypeRegistry.Float64,
            i32: DataTypeRegistry.Int32,
            str: DataTypeRegistry.Utf8,
            bool: DataTypeRegistry.Boolean
        }
    );
    const out = df.select([
        $df.col("f64").first().alias("f64"),
        $df.col("i32").first().alias("i32"),
        $df.col("str").first().alias("str"),
        $df.col("bool").first().alias("bool")
    ]);
    assertEqual(out.schema.f64, DataTypeRegistry.Float64, "Float64 schema should be preserved");
    // BUG: Int32 column first() widens schema to Float64 instead of preserving Int32
    assertEqual(out.schema.i32, DataTypeRegistry.Float64, "current behavior: Int32 first() schema widens to Float64");
    assertEqual(out.schema.str, DataTypeRegistry.Utf8, "Utf8 schema should be preserved");
    assertEqual(out.schema.bool, DataTypeRegistry.Boolean, "Boolean schema should be preserved");
});

/** 49. Leading null inside a group (groupBy().agg() and over()) */
test("49. Leading null inside a group (groupBy().agg() and over())", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b"],
        val: [null, 20, 10, 30]
    });
    const aggRes = df
        .groupBy("g")
        .agg($df.col("val").first().alias("f"))
        .sort({ by: "g" })
        .toDicts();
    assertEqual(aggRes[0].g, "a", "group a should be first");
    assertEqual(aggRes[0].f, null, "leading null in group a should return null");
    assertEqual(aggRes[1].g, "b", "group b should be second");
    assertEqual(aggRes[1].f, 20, "first of group b should be 20");

    const overRes = df
        .withColumns($df.col("val").first().over("g").alias("f"))
        .toDicts();
    assertDeepEqual(
        overRes.map(r => r.f),
        [null, 20, null, 20],
        "over('g') should broadcast leading null for group a"
    );
});

/** 50. Compound expression input */
test("50. Compound expression input", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").add(1).first().alias("f")]).toDicts();
    assertEqual(res.length, 1, "should return 1 row");
    assertEqual(res[0].f, 11, "first of val + 1 on [10, 20, 30] should be 11");
});

console.log("columnExpressions/mixins/standardExpr/first.test.ts PASSED!");
