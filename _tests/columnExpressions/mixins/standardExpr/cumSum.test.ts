declare const process: any;
import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, assertApproxEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cumSum.test.ts...");

/** 1. Basic cumulative sum */
test("1. Basic cumulative sum", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [10, 30, 60], "basic cumSum");
});

/** 2. Reverse cumulative sum (reverse: true) */
test("2. Reverse cumulative sum (reverse: true)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").cumSum(true).alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [60, 50, 30], "reverse cumSum");
});

/** 3. Explicit reverse: false */
test("3. Explicit reverse: false", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").cumSum(false).alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [10, 30, 60], "explicit reverse false cumSum");
});

/** 4. Negative numbers */
test("4. Negative numbers", () => {
    const df = $df.dataFrame({ val: [10, -15, 5, -2] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [10, -5, 0, -2], "negative numbers");
});

/** 5. Negative zero (-0) vs positive zero (0) */
test("5. Negative zero (-0) vs positive zero (0)", () => {
    const df = $df.dataFrame({ val: [-0, -0, 0] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assert(Object.is(res[0].c, 0), "0 + -0 is +0");
    assert(Object.is(res[1].c, 0), "stays +0");
    assert(Object.is(res[2].c, 0), "stays +0");
});

/** 6. NaN propagation */
test("6. NaN propagation", () => {
    const df = $df.dataFrame({ val: [1, NaN, 3] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertEqual(res[0].c, 1, "before NaN");
    assert(Number.isNaN(res[1].c), "at NaN");
    assert(Number.isNaN(res[2].c), "after NaN");
});

/** 7. Infinity and -Infinity */
test("7. Infinity and -Infinity", () => {
    const df = $df.dataFrame({ val: [1, Infinity, 5] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertEqual(res[0].c, 1, "before Infinity");
    assertEqual(res[1].c, Infinity, "at Infinity");
    assertEqual(res[2].c, Infinity, "after Infinity");
});

/** 8. Infinity + (-Infinity) produces NaN */
test("8. Infinity + (-Infinity) produces NaN", () => {
    const df = $df.dataFrame({ val: [Infinity, -Infinity, 1] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertEqual(res[0].c, Infinity, "first Infinity");
    assert(Number.isNaN(res[1].c), "Infinity + -Infinity is NaN");
    assert(Number.isNaN(res[2].c), "NaN propagates");
});

/** 9. Leading null and undefined */
test("9. Leading null and undefined", () => {
    const df = $df.dataFrame({ val: [null, undefined, 10, 20] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [0, 0, 10, 30], "leading nulls");
});

/** 10. Internal null and undefined */
test("10. Internal null and undefined", () => {
    const df = $df.dataFrame({ val: [10, null, 20, undefined, 30] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [10, 10, 30, 30, 60], "internal nulls");
});

/** 11. Trailing null and undefined */
test("11. Trailing null and undefined", () => {
    const df = $df.dataFrame({ val: [10, 20, null, undefined] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [10, 30, 30, 30], "trailing nulls");
});

/** 12. All-null column */
test("12. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [0, 0, 0], "all null");
});

/** 13. BigInt column throws TypeError (cannot mix BigInt and number accumulator) */
test("13. BigInt column throws TypeError (cannot mix BigInt and number accumulator)", () => {
    const df = $df.dataFrame({ val: [10n, 20n, 30n] });
    let isTypeError = false;
    let caught = "";
    try {
        df.select([$df.col("val").cumSum().alias("c")]).toDicts();
    } catch (e) {
        isTypeError = e instanceof TypeError;
        caught = e instanceof Error ? e.message : String(e);
    }
    assert(isTypeError, `expected TypeError instance, got: ${caught}`);
    assert(caught.includes("BigInt"), `expected BigInt TypeError, got: ${caught}`);
});

/** 14. Non-numeric coercion (current behavior: raw JS addition concatenates strings) */
test("14. Non-numeric coercion (current behavior: raw JS addition concatenates strings)", () => {
    const df = $df.dataFrame({ val: ["", false, "5", true, new Date("invalid"), 10] as any[] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: string }[];
    assertDeepEqual(
        res.map((r) => r.c),
        ["0", "0false", "0false5", "0false5true", "0false5trueInvalid Date", "0false5trueInvalid Date10"],
        "non-numeric string concatenation"
    );
});

/** 15. Sparse array with null and undefined */
test("15. Sparse array with null and undefined", () => {
    const arr: (number | null | undefined)[] = [10, , 20, null, 30];
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [10, 10, 30, 30, 60], "sparse array");
});

/** 16. TypedArray Int32Array */
test("16. TypedArray Int32Array", () => {
    const df = $df.dataFrame({ val: new Int32Array([10, 20, 30]) });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [10, 30, 60], "Int32Array");
});

/** 17. TypedArray Float64Array */
test("17. TypedArray Float64Array", () => {
    const df = $df.dataFrame({ val: new Float64Array([0.1, 0.2, 0.3]) });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertApproxEqual(res[0].c, 0.1, 1e-12, "Float64Array[0]");
    assertApproxEqual(res[1].c, 0.3, 1e-12, "Float64Array[1]");
    assertApproxEqual(res[2].c, 0.6, 1e-12, "Float64Array[2]");
});

/** 18. TypedArray Float32Array */
test("18. TypedArray Float32Array", () => {
    const df = $df.dataFrame({ val: new Float32Array([1.5, 2.5, 4.0]) });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [1.5, 4, 8], "Float32Array");
});

/** 19. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("19. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Float64Array([99, 10, 20, 30, 99]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [10, 30, 60], "subarray cumSum");
    assertDeepEqual(Array.from(backing), [99, 10, 20, 30, 99], "backing buffer immutable");
});

/** 20. Empty 0-row DataFrame preserves schema */
test("20. Empty 0-row DataFrame preserves schema", () => {
    const df = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    const res = df.select([$df.col("val").cumSum().alias("c")]);
    assertEqual(res.height, 0, "0-row height");
    assertEqual(res.width, 1, "0-row width");
    assertDeepEqual(res.columns, ["c"], "0-row columns");
    assertEqual(res.schema.c, DataTypeRegistry.Float64, "0-row schema dtype");
});

/** 21. Single 1-row DataFrame */
test("21. Single 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [42], "1-row cumSum");
});

/** 22. slice() before cumSum */
test("22. slice() before cumSum", () => {
    const df = $df.dataFrame({ val: [100, 10, 20, 30, 100] }).slice(1, 4);
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [10, 30, 60], "slice before cumSum");
});

/** 23. Empty filter() before cumSum */
test("23. Empty filter() before cumSum", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] }).filter($df.col("val").gt(100));
    const res = df.select([$df.col("val").cumSum().alias("c")]);
    assertEqual(res.height, 0, "empty filter height");
});

/** 24. Interleaved and null-key over("g") */
test("24. Interleaved and null-key over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "b", null, "a", "b", null],
        val: [1, 10, 100, 2, 20, 200],
    });
    const res = df.withColumns($df.col("val").cumSum().over("g").alias("c")).toDicts() as { g: string | null; c: number }[];
    assertDeepEqual(res.map((r) => r.c), [1, 10, 100, 3, 30, 300], "interleaved and null-key over");
});

/** 25. Multi-column over(["g1", "g2"]) */
test("25. Multi-column over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 2, 1, 1],
        val: [10, 20, 30, 40],
    });
    const res = df.withColumns($df.col("val").cumSum().over(["g1", "g2"]).alias("c")).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [10, 20, 40, 40], "multi-column over");
});

/** 26. $df.lit() with cumSum (current behavior: evaluates to length 1 in select) */
test("26. $df.lit() with cumSum (current behavior: evaluates to length 1 in select)", () => {
    const df = $df.dataFrame({ id: [1, 2, 3] });
    const res = df.select([$df.lit(5).cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [5], "lit cumSum");
});

/** 27. withColumns() overwrite existing column */
test("27. withColumns() overwrite existing column", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.withColumns($df.col("val").cumSum().alias("val")).toDicts() as { val: number }[];
    assertDeepEqual(res.map((r) => r.val), [10, 30, 60], "withColumns overwrite");
});

/** 28. Default unaliased column name */
test("28. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").cumSum()]);
    assertDeepEqual(res.columns, ["val"], "default unaliased name");
});

/** 29. Missing column throws error citing "missing" */
test("29. Missing column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let caught = "";
    try {
        df.select([$df.col("missing").cumSum().alias("c")]).toDicts();
    } catch (e) {
        caught = e instanceof Error ? e.message : String(e);
    }
    assert(caught.includes("missing"), `error should cite "missing", got: ${caught}`);
});

/** 30. Cross-DataFrame expression reuse */
test("30. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").cumSum().alias("c");
    const df1 = $df.dataFrame({ val: [1, 2] });
    const df2 = $df.dataFrame({ val: [10, 20] });
    assertDeepEqual(df1.select([expr]).toDicts().map((r: any) => r.c), [1, 3], "reuse df1");
    assertDeepEqual(df2.select([expr]).toDicts().map((r: any) => r.c), [10, 30], "reuse df2");
});

/** 31. Source DataFrame immutability */
test("31. Source DataFrame immutability", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const before = df.toDicts();
    df.withColumns($df.col("val").cumSum().alias("c")).toDicts();
    const after = df.toDicts();
    assertDeepEqual(after, before, "source immutability");
});

/** 32. Large 10,000-row DataFrame check */
test("32. Large 10,000-row DataFrame check", () => {
    const n = 10000;
    const vals = new Array<number>(n).fill(1);
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertEqual(res.length, n, "10k row count");
    assertEqual(res[0].c, 1, "10k first row");
    assertEqual(res[4999].c, 5000, "10k mid row");
    assertEqual(res[9999].c, 10000, "10k last row");
});

/** 33. reverse: true with nulls and all-null */
test("33. reverse: true with nulls and all-null", () => {
    const df = $df.dataFrame({ val: [null, 10, null, 20, null] });
    const res = df.select([$df.col("val").cumSum(true).alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [30, 30, 20, 20, 0], "reverse with nulls");

    const allNull = $df.dataFrame({ val: [null, null, null] });
    const resAllNull = allNull.select([$df.col("val").cumSum(true).alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(resAllNull.map((r) => r.c), [0, 0, 0], "reverse all-null");
});

/** 34. reverse: true with NaN, ±Infinity, and -0 */
test("34. reverse: true with NaN, ±Infinity, and -0", () => {
    const dfNan = $df.dataFrame({ val: [1, NaN, 3] });
    const resNan = dfNan.select([$df.col("val").cumSum(true).alias("c")]).toDicts() as { c: number }[];
    assert(Number.isNaN(resNan[0].c), "reverse NaN propagates to 0");
    assert(Number.isNaN(resNan[1].c), "reverse NaN at 1");
    assertEqual(resNan[2].c, 3, "reverse NaN trailing value");

    const dfInf = $df.dataFrame({ val: [1, -Infinity, 5] });
    const resInf = dfInf.select([$df.col("val").cumSum(true).alias("c")]).toDicts() as { c: number }[];
    assertEqual(resInf[0].c, -Infinity, "reverse -Infinity at 0");
    assertEqual(resInf[1].c, -Infinity, "reverse -Infinity at 1");
    assertEqual(resInf[2].c, 5, "reverse -Infinity trailing value");

    const dfNegZero = $df.dataFrame({ val: [0, -0, -0] });
    const resNegZero = dfNegZero.select([$df.col("val").cumSum(true).alias("c")]).toDicts() as { c: number }[];
    assert(Object.is(resNegZero[0].c, 0), "reverse +0 at 0");
    assert(Object.is(resNegZero[1].c, 0), "reverse +0 at 1");
    assert(Object.is(resNegZero[2].c, 0), "reverse +0 at 2");
});

/** 35. reverse: true with subarray, over("g"), 0-row, 1-row, and slice() */
test("35. reverse: true with subarray, over(\"g\"), 0-row, 1-row, and slice()", () => {
    const backing = new Float64Array([99, 10, 20, 30, 99]);
    const dfSub = $df.dataFrame({ val: backing.subarray(1, 4) });
    assertDeepEqual(
        dfSub.select([$df.col("val").cumSum(true).alias("c")]).toDicts().map((r: any) => r.c),
        [60, 50, 30],
        "reverse subarray"
    );

    const dfOver = $df.dataFrame({ g: ["a", "b", "a", "b"], val: [1, 10, 2, 20] });
    assertDeepEqual(
        dfOver.withColumns($df.col("val").cumSum(true).over("g").alias("c")).toDicts().map((r: any) => r.c),
        [3, 30, 2, 20],
        "reverse over(g)"
    );

    const dfEmpty = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    assertEqual(dfEmpty.select([$df.col("val").cumSum(true).alias("c")]).height, 0, "reverse 0-row");

    const dfOne = $df.dataFrame({ val: [42] });
    assertDeepEqual(
        dfOne.select([$df.col("val").cumSum(true).alias("c")]).toDicts().map((r: any) => r.c),
        [42],
        "reverse 1-row"
    );

    const dfSlice = $df.dataFrame({ val: [100, 10, 20, 30, 100] }).slice(1, 4);
    assertDeepEqual(
        dfSlice.select([$df.col("val").cumSum(true).alias("c")]).toDicts().map((r: any) => r.c),
        [60, 50, 30],
        "reverse slice()"
    );
});

/** 36. Overflow (1e308) and floating-point cancellation ([1e16, 1, -1e16]) */
test("36. Overflow (1e308) and floating-point cancellation ([1e16, 1, -1e16])", () => {
    const dfOver = $df.dataFrame({ val: [1e308, 1e308, 1] });
    const resOver = dfOver.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertEqual(resOver[0].c, 1e308, "1e308");
    assertEqual(resOver[1].c, Infinity, "overflow to Infinity");
    assertEqual(resOver[2].c, Infinity, "stays Infinity");

    const dfCancel = $df.dataFrame({ val: [1e16, 1, -1e16] });
    const resCancel = dfCancel.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(resCancel.map((r) => r.c), [1e16, 1e16, 0], "cancellation loses +1");
});

/** 37. TypedArray Uint8Array and Int16Array */
test("37. TypedArray Uint8Array and Int16Array", () => {
    const dfU8 = $df.dataFrame({ val: new Uint8Array([10, 20, 30]) });
    assertDeepEqual(
        dfU8.select([$df.col("val").cumSum().alias("c")]).toDicts().map((r: any) => r.c),
        [10, 30, 60],
        "Uint8Array"
    );

    const dfI16 = $df.dataFrame({ val: new Int16Array([10, -25, 30]) });
    assertDeepEqual(
        dfI16.select([$df.col("val").cumSum().alias("c")]).toDicts().map((r: any) => r.c),
        [10, -15, 15],
        "Int16Array"
    );
});

/** 38. Chaining cumSum with add */
test("38. Chaining cumSum with add", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    assertDeepEqual(
        df.select([$df.col("val").add(1).cumSum().alias("c")]).toDicts().map((r: any) => r.c),
        [11, 32, 63],
        "col.add(1).cumSum()"
    );
    assertDeepEqual(
        df.select([$df.col("val").cumSum().add(1).alias("c")]).toDicts().map((r: any) => r.c),
        [11, 31, 61],
        "col.cumSum().add(1)"
    );
});

/** 39. Single 1-row DataFrame with null and NaN */
test("39. Single 1-row DataFrame with null and NaN", () => {
    const dfNull = $df.dataFrame({ val: [null] as (number | null)[] });
    assertDeepEqual(
        dfNull.select([$df.col("val").cumSum().alias("c")]).toDicts().map((r: any) => r.c),
        [0],
        "1-row null"
    );

    const dfNan = $df.dataFrame({ val: [NaN] });
    const resNan = dfNan.select([$df.col("val").cumSum().alias("c")]).toDicts() as { c: number }[];
    assert(Number.isNaN(resNan[0].c), "1-row NaN");
});

console.log("PASS: columnExpressions/mixins/standardExpr/cumSum.test.ts (39 tests)");
