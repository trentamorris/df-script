declare const process: any;
import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cumMax.test.ts...");

/** 1. Basic increasing values */
test("1. Basic increasing values", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [1, 2, 3, 4, 5], "cumMax on increasing values");
});

/** 2. Basic decreasing values */
test("2. Basic decreasing values", () => {
    const df = $df.dataFrame({ val: [5, 4, 3, 2, 1] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [5, 5, 5, 5, 5], "cumMax on decreasing values");
});

/** 3. Constant values */
test("3. Constant values", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [7, 7, 7, 7], "cumMax on constant values");
});

/** 4. Alternating values */
test("4. Alternating values", () => {
    const df = $df.dataFrame({ val: [10, 50, 20, 60, 30] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [10, 50, 50, 60, 60], "cumMax on alternating values");
});

/** 5. Reverse cumulative max (reverse: true) */
test("5. Reverse cumulative max (reverse: true)", () => {
    const df = $df.dataFrame({ val: [10, 50, 20, 40, 5] });
    const res = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [50, 50, 40, 40, 5], "cumMax(true) computes suffix max");
});

/** 6. Negative numbers */
test("6. Negative numbers", () => {
    const df = $df.dataFrame({ val: [-10, -5, -20, -1] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [-10, -5, -5, -1], "cumMax on negative numbers");
});

/** 7. Signed zero (-0 vs 0) with Float64Array */
test("7. Signed zero (-0 vs 0) with Float64Array", () => {
    const df = $df.dataFrame({ val: new Float64Array([-0, 0, -0]) });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), "signed zero row 0 preserves -0");
    assert(Object.is(res[1].c, -0), "signed zero row 1 preserves -0");
    assert(Object.is(res[2].c, -0), "signed zero row 2 preserves -0");
});

/** 8. NaN behavior (leading NaN sticks; internal NaN after valid is ignored) */
test("8. NaN behavior (leading NaN sticks; internal NaN after valid is ignored)", () => {
    const df1 = $df.dataFrame({ val: [NaN, 5, 10] });
    const res1 = df1.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assert(Number.isNaN(res1[0].c), "leading NaN stays NaN at 0");
    assert(Number.isNaN(res1[1].c), "leading NaN sticks at 1");
    assert(Number.isNaN(res1[2].c), "leading NaN sticks at 2");

    const df2 = $df.dataFrame({ val: [5, NaN, 10] });
    const res2 = df2.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res2.map((r) => r.c), [5, 5, 10], "internal NaN after valid is ignored");
});

/** 9. Infinity and -Infinity */
test("9. Infinity and -Infinity", () => {
    const df = $df.dataFrame({ val: [-Infinity, -100, 0, Infinity, 999] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [-Infinity, -100, 0, Infinity, Infinity], "cumMax handles -Infinity and Infinity");
});

/** 10. Leading, internal, and trailing null and undefined */
test("10. Leading, internal, and trailing null and undefined", () => {
    const df = $df.dataFrame({ val: [null, undefined, 5, null, 2, undefined, 9, null, undefined] as (number | null | undefined)[] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [null, null, 5, 5, 5, 5, 9, 9, 9], "cumMax skips null/undefined and carries forward");
});

/** 11. All-null and all-undefined columns */
test("11. All-null and all-undefined columns", () => {
    const df = $df.dataFrame({ val: [null, undefined, null] as (number | null | undefined)[] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [null, null, null], "all-null column produces all nulls");
});

/** 12. String values (lexicographical comparison) */
test("12. String values (lexicographical comparison)", () => {
    const df = $df.dataFrame({ val: ["b", "a", "d", "c"] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), ["b", "b", "d", "d"], "cumMax works lexicographically on strings");
});

/** 13. Date values */
test("13. Date values", () => {
    const d1 = new Date("2024-01-01T00:00:00Z");
    const d2 = new Date("2024-06-01T00:00:00Z");
    const d3 = new Date("2024-03-01T00:00:00Z");
    const df = $df.dataFrame({ val: [d1, d2, d3] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c.getTime(), d1.getTime(), "date cumMax row 0");
    assertEqual(res[1].c.getTime(), d2.getTime(), "date cumMax row 1");
    assertEqual(res[2].c.getTime(), d2.getTime(), "date cumMax row 2");
});

/** 14. BigInt values */
test("14. BigInt values", () => {
    const df = $df.dataFrame({ val: [10n, 30n, 20n, 50n] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [10n, 30n, 30n, 50n], "cumMax works on BigInt values");
});

/** 15. Sparse array with holes */
test("15. Sparse array with holes", () => {
    const arr: (number | null | undefined)[] = [1, , 3, , 7];
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [1, 1, 3, 3, 7], "cumMax handles sparse array with holes");
});

/** 16. TypedArray: Int32Array */
test("16. TypedArray: Int32Array", () => {
    const ta = new Int32Array([4, 1, 9, 2]);
    const df = $df.dataFrame({ val: ta });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [4, 4, 9, 9], "cumMax works on Int32Array");
});

/** 17. TypedArray: Float64Array */
test("17. TypedArray: Float64Array", () => {
    const ta = new Float64Array([1.5, 3.25, 2.0, 5.75]);
    const df = $df.dataFrame({ val: ta });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [1.5, 3.25, 3.25, 5.75], "cumMax works on Float64Array");
});

/** 18. TypedArray: Float32Array */
test("18. TypedArray: Float32Array", () => {
    const ta = new Float32Array([2.5, 1.0, 4.5, 3.0]);
    const df = $df.dataFrame({ val: ta });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2.5, 2.5, 4.5, 4.5], "cumMax works on Float32Array");
});

/** 19. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("19. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const base = new Int32Array([100, 2, 8, 5, 200]);
    const snapshot = Array.from(base);
    const sub = base.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray has non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2, 8, 8], "cumMax works on subarray");
    assertDeepEqual(Array.from(base), snapshot, "backing buffer remains unchanged");
});

/** 20. 0-row DataFrame schema check */
test("20. 0-row DataFrame schema check", () => {
    const df = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    const res = df.select([$df.col("val").cumMax().alias("c")]);
    assertEqual(res.height, 0, "0-row result has height 0");
    assertEqual((res.schema as Record<string, any>).c?.name, DataTypeRegistry.Float64.name, "0-row result preserves Float64 schema");
});

/** 21. 1-row DataFrame */
test("21. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [42], "1-row DataFrame cumMax");
});

/** 22. Slice before cumMax */
test("22. Slice before cumMax", () => {
    const df = $df.dataFrame({ val: [100, 2, 5, 1, 9, 200] }).slice(1, 5);
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2, 5, 5, 9], "cumMax operates on sliced window");
});

/** 23. Empty filter result before cumMax */
test("23. Empty filter result before cumMax", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] }).filter($df.col("val").gt(100));
    const res = df.select([$df.col("val").cumMax().alias("c")]);
    assertEqual(res.height, 0, "empty filter yields 0-row cumMax result");
});

/** 24. Interleaved and null-key window .over("g") */
test("24. Interleaved and null-key window .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", null, "b", null, "a"],
        val: [1, 10, 5, 3, 2, 7, 4],
    });
    const res = df.withColumns($df.col("val").cumMax().over("g").alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [1, 10, 5, 3, 10, 7, 5], "over(g) preserves unsorted row positions");
});

/** 25. Multi-column window .over(["g1", "g2"]) */
test("25. Multi-column window .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 2, 1, 1],
        val: [10, 20, 5, 30],
    });
    const res = df.withColumns($df.col("val").cumMax().over(["g1", "g2"]).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [10, 20, 10, 30], "multi-column over cumMax with cross-combinations");
});

/** 26. Literal expression $df.lit() */
test("26. Literal expression $df.lit()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.withColumns($df.lit(7).cumMax().alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [7, 7, 7], "cumMax on literal expression");
});

/** 27. withColumns() overwrite existing column */
test("27. withColumns() overwrite existing column", () => {
    const df = $df.dataFrame({ val: [3, 1, 4, 2], other: ["a", "b", "c", "d"] });
    const res = df.withColumns($df.col("val").cumMax());
    assertDeepEqual(res.columns, ["val", "other"], "withColumns preserves column order on overwrite");
    assertDeepEqual((res.toDicts() as any[]).map((r) => r.val), [3, 3, 4, 4], "withColumns overwrites original column");

    const appended = df.withColumns($df.col("val").cumMax().alias("cm"));
    assertDeepEqual(appended.columns, ["val", "other", "cm"], "withColumns appends new column at end");
});

/** 28. Default unaliased column name */
test("28. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [2, 5, 3] });
    const res = df.select([$df.col("val").cumMax()]);
    assertDeepEqual(res.columns, ["val"], "default unaliased name matches source column");
    assertDeepEqual((res.toDicts() as any[]).map((r) => r.val), [2, 5, 5], "default unaliased column values");
});

/** 29. Missing column throws error citing "missing" */
test("29. Missing column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    let msg = "";
    try {
        df.select([$df.col("missing").cumMax().alias("c")]).toDicts();
    } catch (e: any) {
        threw = true;
        msg = String(e?.message ?? e);
    }
    assert(threw, "missing column should throw");
    assert(msg.includes("missing"), `error message should cite "missing", got: ${msg}`);
});

/** 30. Cross-DF expression reuse */
test("30. Cross-DF expression reuse", () => {
    const expr = $df.col("val").cumMax().alias("c");
    const df1 = $df.dataFrame({ val: [1, 3, 2] });
    const df2 = $df.dataFrame({ val: [10, 5, 20] });
    assertDeepEqual((df1.select([expr]).toDicts() as any[]).map((r) => r.c), [1, 3, 3], "reused expr on df1");
    assertDeepEqual((df2.select([expr]).toDicts() as any[]).map((r) => r.c), [10, 10, 20], "reused expr on df2");
});

/** 31. Source DataFrame immutability */
test("31. Source DataFrame immutability", () => {
    const raw = [5, 2, 8, 1];
    const df = $df.dataFrame({ val: raw });
    const before = df.toDicts();
    df.withColumns($df.col("val").cumMax().alias("c")).toDicts();
    const after = df.toDicts();
    assertDeepEqual(after, before, "source DataFrame is immutable");
    assertDeepEqual(raw, [5, 2, 8, 1], "caller original JS array is unchanged");
});

/** 32. 10,000-row full check */
test("32. 10,000-row full check", () => {
    const n = 10_000;
    const vals = new Array<number>(n);
    const expected = new Array<number>(n);
    let running = -Infinity;
    for (let i = 0; i < n; i++) {
        const v = i === n - 1 ? 10_000 : (i * 37) % 1000;
        vals[i] = v;
        if (v > running) running = v;
        expected[i] = running;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "10k row count");
    for (let i = 0; i < n; i++) {
        assertEqual(res[i].c, expected[i], `10k row mismatch at index ${i}`);
    }
});

/** 33. reverse: true with leading, internal, and trailing nulls */
test("33. reverse: true with leading, internal, and trailing nulls", () => {
    const df = $df.dataFrame({ val: [null, 5, null, 9, 2, undefined] as (number | null | undefined)[] });
    const res = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [9, 9, 9, 9, 2, null], "cumMax(true) handles nulls");
});

/** 34. reverse: true with all-null column */
test("34. reverse: true with all-null column", () => {
    const df = $df.dataFrame({ val: [null, undefined, null] as (number | null | undefined)[] });
    const res = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [null, null, null], "cumMax(true) on all-null column");
});

/** 35. reverse: true with NaN */
test("35. reverse: true with NaN", () => {
    const df1 = $df.dataFrame({ val: [1, 5, NaN] });
    const res1 = df1.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertEqual(res1[0].c, 5, "trailing NaN ignored at 0 in reverse");
    assertEqual(res1[1].c, 5, "trailing NaN ignored at 1 in reverse");
    assert(Number.isNaN(res1[2].c), "trailing NaN stays NaN at 2 in reverse");

    const df2 = $df.dataFrame({ val: [1, NaN, 5] });
    const res2 = df2.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertEqual(res2[0].c, 5, "internal NaN row 0 in reverse");
    assert(Number.isNaN(res2[1].c), "internal NaN preserved at 1 in reverse");
    assertEqual(res2[2].c, 5, "internal NaN row 2 in reverse");
});

/** 36. reverse: true with Infinity and -Infinity */
test("36. reverse: true with Infinity and -Infinity", () => {
    const df = $df.dataFrame({ val: [999, Infinity, 0, -100, -Infinity] });
    const res = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [Infinity, Infinity, 0, -100, -Infinity], "cumMax(true) handles ±Infinity");
});

/** 37. reverse: true with signed zero (-0 vs 0) */
test("37. reverse: true with signed zero (-0 vs 0)", () => {
    const df = $df.dataFrame({ val: new Float64Array([-0, 0, -0]) });
    const res = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), "reverse signed zero row 0");
    assert(Object.is(res[1].c, 0), "reverse signed zero row 1");
    assert(Object.is(res[2].c, -0), "reverse signed zero row 2");
});

/** 38. reverse: true with TypedArray subarray */
test("38. reverse: true with TypedArray subarray", () => {
    const base = new Int32Array([100, 2, 8, 5, 200]);
    const snapshot = Array.from(base);
    const sub = base.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray has non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [8, 8, 5], "cumMax(true) works on subarray");
    assertDeepEqual(Array.from(base), snapshot, "backing buffer remains unchanged in reverse");
});

/** 39. reverse: true with .over("g") */
test("39. reverse: true with .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", null, "b", null, "a"],
        val: [1, 10, 5, 3, 2, 7, 4],
    });
    const res = df.withColumns($df.col("val").cumMax(true).over("g").alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [5, 10, 5, 7, 2, 7, 4], "cumMax(true).over(g) preserves row positions");
});

/** 40. reverse: true on 0-row DataFrame */
test("40. reverse: true on 0-row DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    const res = df.select([$df.col("val").cumMax(true).alias("c")]);
    assertEqual(res.height, 0, "0-row reverse result has height 0");
    assertEqual((res.schema as Record<string, any>).c?.name, DataTypeRegistry.Float64.name, "0-row reverse result preserves Float64 schema");
});

/** 41. reverse: true on 1-row DataFrame */
test("41. reverse: true on 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [42], "1-row DataFrame cumMax(true)");
});

/** 42. reverse: true after slice() */
test("42. reverse: true after slice()", () => {
    const df = $df.dataFrame({ val: [100, 2, 9, 1, 5, 200] }).slice(1, 5);
    const res = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [9, 9, 5, 5], "cumMax(true) operates on sliced window");
});

/** 43. Explicit reverse: false */
test("43. Explicit reverse: false", () => {
    const df = $df.dataFrame({ val: [10, 50, 20, 40, 5] });
    const res = df.select([$df.col("val").cumMax(false).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [10, 50, 50, 50, 50], "cumMax(false) computes prefix max");
});

/** 44. Boolean column */
test("44. Boolean column", () => {
    const df = $df.dataFrame({ val: [false, false, true, false, true] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [false, false, true, true, true], "cumMax on boolean column");
});

/** 45. Invalid Date */
test("45. Invalid Date", () => {
    const valid = new Date("2024-06-01T00:00:00Z");
    const invalid = new Date(NaN);
    const df = $df.dataFrame({ val: [valid, invalid, new Date("2024-01-01T00:00:00Z")] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c.getTime(), valid.getTime(), "valid date row 0");
    assertEqual(res[1].c.getTime(), valid.getTime(), "invalid date after valid is ignored");
    assertEqual(res[2].c.getTime(), valid.getTime(), "earlier valid date keeps max");
});

/** 46. TypedArray: Uint8Array and Int16Array */
test("46. TypedArray: Uint8Array and Int16Array", () => {
    const dfU8 = $df.dataFrame({ val: new Uint8Array([3, 1, 7, 4]) });
    const resU8 = dfU8.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(resU8.map((r) => r.c), [3, 3, 7, 7], "cumMax on Uint8Array");

    const dfI16 = $df.dataFrame({ val: new Int16Array([-5, -2, -10, 3]) });
    const resI16 = dfI16.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(resI16.map((r) => r.c), [-5, -2, -2, 3], "cumMax on Int16Array");
});

/** 47. Empty Float64Array(0) */
test("47. Empty Float64Array(0)", () => {
    const df = $df.dataFrame({ val: new Float64Array(0) });
    const res = df.select([$df.col("val").cumMax().alias("c")]);
    assertEqual(res.height, 0, "empty Float64Array yields 0 rows");
    assertEqual((res.schema as Record<string, any>).c?.name, DataTypeRegistry.Utf8.name, "empty Float64Array schema");
});

/** 48. Non-empty filter() before cumMax */
test("48. Non-empty filter() before cumMax", () => {
    const df = $df.dataFrame({ val: [4, 2, 8, 1, 9] }).filter($df.col("val").gt(3));
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [4, 8, 9], "cumMax on non-empty filtered DataFrame");
});

/** 49. Chaining: cumMax().cumMin() and cumMax().add(1) */
test("49. Chaining: cumMax().cumMin() and cumMax().add(1)", () => {
    const df = $df.dataFrame({ val: [2, 5, 3, 8, 1] });
    const res1 = df.select([$df.col("val").cumMax().cumMin().alias("c")]).toDicts() as any[];
    assertDeepEqual(res1.map((r) => r.c), [2, 2, 2, 2, 2], "cumMax().cumMin() composes both window steps");

    const res2 = df.select([$df.col("val").cumMax().add(1).alias("c")]).toDicts() as any[];
    assertDeepEqual(res2.map((r) => r.c), [3, 6, 6, 9, 9], "cumMax().add(1)");
});

/** 50. Schema checks on non-empty typed columns */
test("50. Schema checks on non-empty typed columns", () => {
    const df = $df.dataFrame({
        f: new Float64Array([1, 2, 3]),
        s: ["a", "b", "c"],
        b: [true, false, true],
    });
    const res = df.select([
        $df.col("f").cumMax().alias("cf"),
        $df.col("s").cumMax().alias("cs"),
        $df.col("b").cumMax().alias("cb"),
    ]);
    const schema = res.schema as Record<string, any>;
    assertEqual(schema.cf?.name, DataTypeRegistry.Int32.name, "Float64 integer-valued column currently yields Int32 schema");
    assertEqual(schema.cs?.name, DataTypeRegistry.Utf8.name, "Utf8 schema preserved");
    assertEqual(schema.cb?.name, DataTypeRegistry.Boolean.name, "Boolean schema preserved");
});

/** 51. Leading Invalid Date */
test("51. Leading Invalid Date", () => {
    const d1 = new Date("2024-01-01T00:00:00Z");
    const d2 = new Date("2024-06-01T00:00:00Z");
    const df = $df.dataFrame({ val: [new Date(NaN), d1, d2] });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assert(Number.isNaN(res[0].c.getTime()), "leading Invalid Date stays NaN at 0");
    assert(Number.isNaN(res[1].c.getTime()), "leading Invalid Date sticks at 1");
    assert(Number.isNaN(res[2].c.getTime()), "leading Invalid Date sticks at 2");
});

/** 52. All-NaN forward & reverse */
test("52. All-NaN forward & reverse", () => {
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const resFwd = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    const resRev = df.select([$df.col("val").cumMax(true).alias("c")]).toDicts() as any[];
    for (let i = 0; i < 3; i++) {
        assert(Number.isNaN(resFwd[i].c), `all-NaN forward row ${i}`);
        assert(Number.isNaN(resRev[i].c), `all-NaN reverse row ${i}`);
    }
});

/** 53. Negative numbers with -0 */
test("53. Negative numbers with -0", () => {
    const df = $df.dataFrame({ val: new Float64Array([-5, -0, -2]) });
    const res = df.select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -5), "row 0 is -5");
    assert(Object.is(res[1].c, 0) || Object.is(res[1].c, -0), "row 1 is zero");
    assert(Object.is(res[2].c, res[1].c), "row 2 preserves running max zero sign");
});

/** 54. Sparse array at index 0 & after a peak */
test("54. Sparse array at index 0 & after a peak", () => {
    const a1: (number | null | undefined)[] = [, 3, 7];
    const r1 = $df.dataFrame({ val: a1 }).select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(r1.map((r) => r.c), [null, 3, 7], "sparse array hole at index 0");

    const a2: (number | null | undefined)[] = [5, , 3];
    const r2 = $df.dataFrame({ val: a2 }).select([$df.col("val").cumMax().alias("c")]).toDicts() as any[];
    assertDeepEqual(r2.map((r) => r.c), [5, 5, 5], "sparse array hole after a peak");
});

/** 55. .arr.eval($df.element().cumMax()) including [] and outer null */
test("55. .arr.eval($df.element().cumMax()) including [] and outer null", () => {
    const df = $df.dataFrame({ a: [[1, 3, 2], [], null, [5, 2, 8]] as ((number[] | null)[]) });
    const res = df.select([$df.col("a").arr.eval($df.element().cumMax()).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [[1, 3, 3], [], null, [5, 5, 8]], "arr.eval cumMax");
});

/** 56. Empty slice(2, 2) and 0-row over("g") */
test("56. Empty slice(2, 2) and 0-row over(\"g\")", () => {
    const dfSliced = $df.dataFrame({ val: [1, 2, 3, 4] }).slice(2, 2);
    const resSliced = dfSliced.select([$df.col("val").cumMax().alias("c")]);
    assertEqual(resSliced.height, 0, "empty slice(2, 2) yields 0 rows");

    const dfEmpty = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const resOver = dfEmpty.withColumns($df.col("val").cumMax().over("g").alias("c"));
    assertEqual(resOver.height, 0, "0-row over(g) yields 0 rows");
});

/** 57. Extended cross-DF reuse */
test("57. Extended cross-DF reuse", () => {
    const expr = $df.col("val").cumMax().alias("c");
    const r1 = $df.dataFrame({ val: [NaN, 5] }).select([expr]).toDicts() as any[];
    assert(Number.isNaN(r1[0].c) && Number.isNaN(r1[1].c), "cross-DF reuse step 1 [NaN, 5]");

    const r2 = $df.dataFrame({ val: [1, 3, 2] }).select([expr]).toDicts() as any[];
    assertDeepEqual(r2.map((r) => r.c), [1, 3, 3], "cross-DF reuse step 2 [1, 3, 2]");

    const r3 = $df.dataFrame({ val: [null, null] as (number | null)[] }).select([expr]).toDicts() as any[];
    assertDeepEqual(r3.map((r) => r.c), [null, null], "cross-DF reuse step 3 [null, null]");

    const r4 = $df.dataFrame({ val: [] as number[] }).select([expr]);
    assertEqual(r4.height, 0, "cross-DF reuse step 4 0-row");
});

/** 58. Pre-alias preservation */
test("58. Pre-alias preservation", () => {
    const df = $df.dataFrame({ val: [2, 5, 3] });
    const res = df.select([$df.col("val").alias("x").cumMax()]);
    assertDeepEqual(res.columns, ["x"], "pre-alias name preserved after cumMax()");
    assertDeepEqual((res.toDicts() as any[]).map((r) => r.x), [2, 5, 5], "pre-alias values correct");
});

console.log("columnExpressions/mixins/standardExpr/cumMax.test.ts passed!");
