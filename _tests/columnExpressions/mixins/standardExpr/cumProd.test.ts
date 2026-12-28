import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, assertApproxEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cumProd.test.ts...");

/** 1. Basic cumulative product */
test("1. Basic cumulative product", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2, 6, 24], "basic cumProd");
});

/** 2. Reverse cumulative product (reverse: true) */
test("2. Reverse cumulative product (reverse: true)", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").cumProd(true).alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [24, 12, 4], "reverse cumProd");
});

/** 3. Explicit reverse: false */
test("3. Explicit reverse: false", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").cumProd(false).alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2, 6, 24], "explicit reverse false cumProd");
});

/** 4. Zero propagation */
test("4. Zero propagation", () => {
    const df = $df.dataFrame({ val: [2, 0, 5, 10] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2, 0, 0, 0], "zero propagation");
});

/** 5. Negative numbers and alternating signs */
test("5. Negative numbers and alternating signs", () => {
    const df = $df.dataFrame({ val: [-2, 3, -4, -5] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [-2, -6, 24, -120], "negative numbers");
});

/** 6. Negative zero (-0) vs positive zero (0) */
test("6. Negative zero (-0) vs positive zero (0)", () => {
    const df = $df.dataFrame({ val: [-1, 0, 2] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assert(Object.is(res[0].c, -1), "first element should be -1");
    assert(Object.is(res[1].c, -0), "second element should be -0");
    assert(Object.is(res[2].c, -0), "third element should be -0");
});

/** 7. NaN propagation */
test("7. NaN propagation", () => {
    const df = $df.dataFrame({ val: [2, NaN, 4] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertEqual(res[0].c, 2, "before NaN");
    assert(Number.isNaN(res[1].c), "at NaN");
    assert(Number.isNaN(res[2].c), "after NaN");
});

/** 8. Infinity and -Infinity */
test("8. Infinity and -Infinity", () => {
    const df = $df.dataFrame({ val: [2, Infinity, -1] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertEqual(res[0].c, 2, "before Infinity");
    assertEqual(res[1].c, Infinity, "at Infinity");
    assertEqual(res[2].c, -Infinity, "after -1 * Infinity");
});

/** 9. 0 * Infinity produces NaN */
{
    const df = $df.dataFrame({ val: [0, Infinity, 5] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertEqual(res[0].c, 0, "first element 0");
    assert(Number.isNaN(res[1].c), "0 * Infinity is NaN");
    assert(Number.isNaN(res[2].c), "NaN propagates");
}

/** 10. Overflow to Infinity */
test("10. Overflow to Infinity", () => {
    const df = $df.dataFrame({ val: [1e200, 1e200, 2] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertApproxEqual(res[0].c, 1e200, 1e185, "first element 1e200");
    assertEqual(res[1].c, Infinity, "overflow to Infinity");
    assertEqual(res[2].c, Infinity, "stays Infinity");
});

/** 11. Leading null and undefined */
test("11. Leading null and undefined", () => {
    const df = $df.dataFrame({ val: [null, undefined, 2, 3] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [null, null, 2, 6], "leading nulls");
});

/** 12. Internal null and undefined */
test("12. Internal null and undefined", () => {
    const df = $df.dataFrame({ val: [2, null, 3, undefined, 4] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [2, 2, 6, 6, 24], "internal nulls carry forward");
});

/** 13. Trailing null and undefined */
test("13. Trailing null and undefined", () => {
    const df = $df.dataFrame({ val: [2, 3, null, undefined] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [2, 6, 6, 6], "trailing nulls carry forward");
});

/** 14. All-null column */
test("14. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [null, null, null], "all null");
});

/** 15. BigInt column throws TypeError (cannot mix BigInt and number accumulator) */
test("15. BigInt column throws TypeError (cannot mix BigInt and number accumulator)", () => {
    const df = $df.dataFrame({ val: [2n, 3n, 4n] });
    let isTypeError = false;
    let caught = "";
    try {
        df.select([$df.col("val").cumProd().alias("c")]).toDicts();
    } catch (e) {
        isTypeError = e instanceof TypeError;
        caught = e instanceof Error ? e.message : String(e);
    }
    assert(isTypeError, `expected TypeError instance, got: ${caught}`);
    assert(caught.includes("BigInt"), `expected BigInt TypeError, got: ${caught}`);
});

/** 16. Non-numeric coercion (current behavior: raw JS multiplication, no guard) */
test("16. Non-numeric coercion (current behavior: raw JS multiplication, no guard)", () => {
    const df = $df.dataFrame({ val: ["", false, "3", true, new Date("invalid"), 2] as any[] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assertEqual(res[0].c, 0, "1 * '' === 0");
    assert(Number.isNaN(res[1].c), "index 1 is NaN");
    assert(Number.isNaN(res[2].c), "index 2 is NaN");
    assert(Number.isNaN(res[3].c), "index 3 is NaN");
    assert(Number.isNaN(res[4].c), "index 4 is NaN");
    assert(Number.isNaN(res[5].c), "NaN propagates to end");
});

/** 17. Sparse array with null and undefined */
test("17. Sparse array with null and undefined", () => {
    const arr: (number | null | undefined)[] = [2, , 3, null, 4];
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [2, 2, 6, 6, 24], "sparse array");
});

/** 18. TypedArray Int32Array */
test("18. TypedArray Int32Array", () => {
    const df = $df.dataFrame({ val: new Int32Array([2, 3, 4]) });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2, 6, 24], "Int32Array");
});

/** 19. TypedArray Float64Array */
test("19. TypedArray Float64Array", () => {
    const df = $df.dataFrame({ val: new Float64Array([0.1, 0.2, 0.3]) });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertApproxEqual(res[0].c, 0.1, 1e-12, "Float64Array[0]");
    assertApproxEqual(res[1].c, 0.02, 1e-12, "Float64Array[1]");
    assertApproxEqual(res[2].c, 0.006, 1e-12, "Float64Array[2]");
});

/** 20. TypedArray Float32Array */
test("20. TypedArray Float32Array", () => {
    const df = $df.dataFrame({ val: new Float32Array([0.1, 0.2, 0.3]) });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertApproxEqual(res[0].c, 0.1, 1e-6, "Float32Array[0]");
    assertApproxEqual(res[1].c, 0.02, 1e-6, "Float32Array[1]");
    assertApproxEqual(res[2].c, 0.006, 1e-6, "Float32Array[2]");
});

/** 21. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("21. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Float64Array([99, 2, 3, 4, 99]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2, 6, 24], "subarray cumProd");
    assertDeepEqual(Array.from(backing), [99, 2, 3, 4, 99], "backing buffer immutable");
});

/** 22. Empty 0-row DataFrame preserves schema */
test("22. Empty 0-row DataFrame preserves schema", () => {
    const df = $df.dataFrame({ val: [] as number[] }, { schema: { val: DataTypeRegistry.Float64 } });
    const res = df.select([$df.col("val").cumProd().alias("c")]);
    assertEqual(res.height, 0, "0-row height");
    assertEqual(res.width, 1, "0-row width");
    assertDeepEqual(res.columns, ["c"], "0-row columns");
    assertEqual(res.schema.c, DataTypeRegistry.Utf8, "0-row schema dtype (current behavior: Utf8)");
});

/** 23. Single 1-row DataFrame */
test("23. Single 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [7] });
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [7], "1-row cumProd");
});

/** 24. slice() before cumProd */
test("24. slice() before cumProd", () => {
    const df = $df.dataFrame({ val: [10, 2, 3, 4, 10] }).slice(1, 4);
    const res = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2, 6, 24], "slice before cumProd");
});

/** 25. Empty filter() before cumProd */
test("25. Empty filter() before cumProd", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] }).filter($df.col("val").gt(100));
    const res = df.select([$df.col("val").cumProd().alias("c")]);
    assertEqual(res.height, 0, "empty filter height");
    assertEqual(res.schema.c, DataTypeRegistry.Int32, "empty filter schema dtype");
});

/** 26. Interleaved and null-key over("g") */
test("26. Interleaved and null-key over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "b", null, "a", "b", null],
        val: [2, 3, 4, 5, 6, 7],
    });
    const res = df.withColumns($df.col("val").cumProd().over("g").alias("c")).toDicts() as { g: string | null; c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2, 3, 4, 10, 18, 28], "interleaved and null-key over");
});

/** 27. Multi-column over(["g1", "g2"]) */
test("27. Multi-column over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 2, 1, 1],
        val: [2, 3, 4, 5],
    });
    const res = df.withColumns($df.col("val").cumProd().over(["g1", "g2"]).alias("c")).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2, 3, 8, 5], "multi-column over");
});

/** 28. $df.lit() with cumProd (current behavior: evaluates to length 1 in select) */
test("28. $df.lit() with cumProd (current behavior: evaluates to length 1 in select)", () => {
    const df = $df.dataFrame({ id: [1, 2, 3] });
    const res = df.select([$df.lit(2).cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [2], "lit cumProd");
});

/** 29. withColumns() overwrite existing column and non-windowed append */
test("29. withColumns() overwrite existing column and non-windowed append", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], val: [2, 3, 4] });
    const overwritten = df.withColumns($df.col("val").cumProd().alias("val"));
    assertDeepEqual(overwritten.columns, ["id", "val"], "withColumns overwrite preserves column order");
    assertDeepEqual((overwritten.toDicts() as { val: number }[]).map((r) => r.val), [2, 6, 24], "withColumns overwrite values");

    const appended = df.withColumns($df.col("val").cumProd().alias("c"));
    assertDeepEqual(appended.columns, ["id", "val", "c"], "withColumns append column order");
    assertDeepEqual((appended.toDicts() as { c: number }[]).map((r) => r.c), [2, 6, 24], "withColumns append values");
});

/** 30. Default unaliased column name */
test("30. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").cumProd()]);
    assertDeepEqual(res.columns, ["val"], "default unaliased name");
    assertDeepEqual((res.toDicts() as { val: number }[]).map((r) => r.val), [2, 6, 24], "default unaliased values");
});

/** 31. Missing column throws error citing "missing" */
test("31. Missing column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let caught = "";
    try {
        df.select([$df.col("missing").cumProd().alias("c")]).toDicts();
    } catch (e) {
        caught = e instanceof Error ? e.message : String(e);
    }
    assert(caught.includes("missing"), `error should cite "missing", got: ${caught}`);
});

/** 32. Cross-DataFrame expression reuse */
test("32. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").cumProd().alias("c");
    const df1 = $df.dataFrame({ val: [2, 3] });
    const df2 = $df.dataFrame({ val: [4, 5] });
    assertDeepEqual(df1.select([expr]).toDicts().map((r: any) => r.c), [2, 6], "reuse df1");
    assertDeepEqual(df2.select([expr]).toDicts().map((r: any) => r.c), [4, 20], "reuse df2");
});

/** 33. Source DataFrame immutability */
test("33. Source DataFrame immutability", () => {
    const src = [2, 3, 4];
    const df = $df.dataFrame({ val: src });
    const before = df.toDicts();
    df.withColumns($df.col("val").cumProd().alias("c")).toDicts();
    const after = df.toDicts();
    assertDeepEqual(after, before, "source immutability");
    assertDeepEqual(src, [2, 3, 4], "caller original JS array immutable");
});

/** 34. Large 10,000-row DataFrame check (forward and reverse) */
test("34. Large 10,000-row DataFrame check (forward and reverse)", () => {
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i % 2 === 0 ? 2 : 0.5;
    }
    const df = $df.dataFrame({ val: vals });
    const resFwd = df.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertEqual(resFwd.length, n, "10k forward row count");
    for (let i = 0; i < n; i++) {
        assertEqual(resFwd[i].c, i % 2 === 0 ? 2 : 1, `10k forward row ${i}`);
    }

    const resRev = df.select([$df.col("val").cumProd(true).alias("c")]).toDicts() as { c: number }[];
    assertEqual(resRev.length, n, "10k reverse row count");
    for (let i = 0; i < n; i++) {
        assertEqual(resRev[i].c, i % 2 === 0 ? 1 : 0.5, `10k reverse row ${i}`);
    }
});

/** 35. reverse: true with nulls and all-null */
test("35. reverse: true with nulls and all-null", () => {
    const df = $df.dataFrame({ val: [null, 2, null, 3, null] });
    const res = df.select([$df.col("val").cumProd(true).alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(res.map((r) => r.c), [6, 6, 3, 3, null], "reverse with nulls");

    const allNull = $df.dataFrame({ val: [null, null, null] });
    const resAllNull = allNull.select([$df.col("val").cumProd(true).alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(resAllNull.map((r) => r.c), [null, null, null], "reverse all-null");
});

/** 36. reverse: true with NaN, ±Infinity, and -0 */
test("36. reverse: true with NaN, ±Infinity, and -0", () => {
    const dfNan = $df.dataFrame({ val: [2, NaN, 4] });
    const resNan = dfNan.select([$df.col("val").cumProd(true).alias("c")]).toDicts() as { c: number }[];
    assert(Number.isNaN(resNan[0].c), "reverse NaN propagates to 0");
    assert(Number.isNaN(resNan[1].c), "reverse NaN at 1");
    assertEqual(resNan[2].c, 4, "reverse NaN trailing value");

    const dfInf = $df.dataFrame({ val: [2, -Infinity, 3] });
    const resInf = dfInf.select([$df.col("val").cumProd(true).alias("c")]).toDicts() as { c: number }[];
    assertEqual(resInf[0].c, -Infinity, "reverse -Infinity at 0");
    assertEqual(resInf[1].c, -Infinity, "reverse -Infinity at 1");
    assertEqual(resInf[2].c, 3, "reverse -Infinity trailing value");

    const dfNegZero = $df.dataFrame({ val: [2, 0, -1] });
    const resNegZero = dfNegZero.select([$df.col("val").cumProd(true).alias("c")]).toDicts() as { c: number }[];
    assert(Object.is(resNegZero[0].c, -0), "reverse -0 at 0");
    assert(Object.is(resNegZero[1].c, -0), "reverse -0 at 1");
    assert(Object.is(resNegZero[2].c, -1), "reverse -1 at 2");
});

/** 37. reverse: true with subarray, over("g"), 0-row, 1-row, and slice() */
test("37. reverse: true with subarray, over(\"g\"), 0-row, 1-row, and slice()", () => {
    const backing = new Float64Array([99, 2, 3, 4, 99]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "reverse subarray should have non-zero byteOffset");
    const dfSub = $df.dataFrame({ val: sub });
    assertDeepEqual(
        dfSub.select([$df.col("val").cumProd(true).alias("c")]).toDicts().map((r: any) => r.c),
        [24, 12, 4],
        "reverse subarray"
    );
    assertDeepEqual(Array.from(backing), [99, 2, 3, 4, 99], "reverse backing buffer immutable");

    const dfOver = $df.dataFrame({ g: ["a", "b", "a", "b"], val: [2, 3, 4, 5] });
    assertDeepEqual(
        dfOver.withColumns($df.col("val").cumProd(true).over("g").alias("c")).toDicts().map((r: any) => r.c),
        [8, 15, 4, 5],
        "reverse over(g)"
    );

    const dfEmpty = $df.dataFrame({ val: [] as number[] }, { schema: { val: DataTypeRegistry.Float64 } });
    const resEmpty = dfEmpty.select([$df.col("val").cumProd(true).alias("c")]);
    assertEqual(resEmpty.height, 0, "reverse 0-row");
    assertEqual(resEmpty.schema.c, DataTypeRegistry.Utf8, "reverse 0-row schema dtype (current behavior: Utf8)");

    const dfOne = $df.dataFrame({ val: [7] });
    assertDeepEqual(
        dfOne.select([$df.col("val").cumProd(true).alias("c")]).toDicts().map((r: any) => r.c),
        [7],
        "reverse 1-row"
    );

    const dfSlice = $df.dataFrame({ val: [10, 2, 3, 4, 10] }).slice(1, 4);
    assertDeepEqual(
        dfSlice.select([$df.col("val").cumProd(true).alias("c")]).toDicts().map((r: any) => r.c),
        [24, 12, 4],
        "reverse slice()"
    );
});

/** 38. Underflow (1e-200), negative overflow (-1e200), and Infinity * -0 */
{
    const dfUnder = $df.dataFrame({ val: [1e-200, 1e-200, 2] });
    const resUnder = dfUnder.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertApproxEqual(resUnder[0].c, 1e-200, 1e-215, "1e-200");
    assert(Object.is(resUnder[1].c, 0), "underflow to +0");
    assert(Object.is(resUnder[2].c, 0), "stays +0");

    const dfNegOver = $df.dataFrame({ val: [-1e200, 1e200, 2] });
    const resNegOver = dfNegOver.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertEqual(resNegOver[1].c, -Infinity, "negative overflow to -Infinity");
    assertEqual(resNegOver[2].c, -Infinity, "stays -Infinity");

    const dfInfNegZero = $df.dataFrame({ val: [Infinity, -0] });
    const resInfNegZero = dfInfNegZero.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assert(Number.isNaN(resInfNegZero[1].c), "Infinity * -0 is NaN");
}

/** 39. TypedArray narrow-type widening (Uint8Array, Int8Array, Uint32Array) */
test("39. TypedArray narrow-type widening (Uint8Array, Int8Array, Uint32Array)", () => {
    const dfU8 = $df.dataFrame({ val: new Uint8Array([10, 10, 10]) });
    assertDeepEqual(
        dfU8.select([$df.col("val").cumProd().alias("c")]).toDicts().map((r: any) => r.c),
        [10, 100, 1000],
        "Uint8Array widening"
    );

    const dfI8 = $df.dataFrame({ val: new Int8Array([10, 10, 2]) });
    assertDeepEqual(
        dfI8.select([$df.col("val").cumProd().alias("c")]).toDicts().map((r: any) => r.c),
        [10, 100, 200],
        "Int8Array widening"
    );

    const dfU32 = $df.dataFrame({ val: new Uint32Array([65536, 65536]) });
    assertDeepEqual(
        dfU32.select([$df.col("val").cumProd().alias("c")]).toDicts().map((r: any) => r.c),
        [65536, 4294967296],
        "Uint32Array widening"
    );
});

/** 40. Chaining cumProd with add */
test("40. Chaining cumProd with add", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    assertDeepEqual(
        df.select([$df.col("val").cumProd().add(1).alias("c")]).toDicts().map((r: any) => r.c),
        [3, 7, 25],
        "col.cumProd().add(1)"
    );
    assertDeepEqual(
        df.select([$df.col("val").add(1).cumProd().alias("c")]).toDicts().map((r: any) => r.c),
        [3, 12, 60],
        "col.add(1).cumProd()"
    );
});

/** 41. Single 1-row DataFrame with null and NaN */
test("41. Single 1-row DataFrame with null and NaN", () => {
    const dfNull = $df.dataFrame({ val: [null] as (number | null)[] });
    assertDeepEqual(
        dfNull.select([$df.col("val").cumProd().alias("c")]).toDicts().map((r: any) => r.c),
        [null],
        "1-row null"
    );

    const dfNan = $df.dataFrame({ val: [NaN] });
    const resNan = dfNan.select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assert(Number.isNaN(resNan[0].c), "1-row NaN");
});

/** 42. 0 and NaN interaction */
test("42. 0 and NaN interaction", () => {
    const res1 = $df.dataFrame({ val: [0, NaN, 5] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertEqual(res1[0].c, 0, "[0, NaN, 5] index 0");
    assert(Number.isNaN(res1[1].c), "[0, NaN, 5] index 1");
    assert(Number.isNaN(res1[2].c), "[0, NaN, 5] index 2");

    const res2 = $df.dataFrame({ val: [NaN, 0, 5] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assert(Number.isNaN(res2[0].c), "[NaN, 0, 5] index 0");
    assert(Number.isNaN(res2[1].c), "[NaN, 0, 5] index 1");
    assert(Number.isNaN(res2[2].c), "[NaN, 0, 5] index 2");
});

/** 43. Leading edge values */
test("43. Leading edge values", () => {
    const resNan = $df.dataFrame({ val: [NaN, 2, 3] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assert(Number.isNaN(resNan[0].c) && Number.isNaN(resNan[1].c) && Number.isNaN(resNan[2].c), "[NaN, 2, 3]");

    const resInf = $df.dataFrame({ val: [Infinity, 2, 0] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertEqual(resInf[0].c, Infinity, "[Infinity, 2, 0] index 0");
    assertEqual(resInf[1].c, Infinity, "[Infinity, 2, 0] index 1");
    assert(Number.isNaN(resInf[2].c), "[Infinity, 2, 0] index 2");

    const resZero = $df.dataFrame({ val: [0, 2, 3] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(resZero.map((r) => r.c), [0, 0, 0], "[0, 2, 3]");
});

/** 44. null immediately after 0, NaN, or Infinity */
test("44. null immediately after 0, NaN, or Infinity", () => {
    const resZero = $df.dataFrame({ val: [0, null, 5] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(resZero.map((r) => r.c), [0, 0, 0], "[0, null, 5]");

    const resNan = $df.dataFrame({ val: [NaN, null, 5] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assert(Number.isNaN(resNan[0].c) && Number.isNaN(resNan[1].c) && Number.isNaN(resNan[2].c), "[NaN, null, 5]");

    const resInf = $df.dataFrame({ val: [Infinity, null, 2] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number | null }[];
    assertDeepEqual(resInf.map((r) => r.c), [Infinity, Infinity, Infinity], "[Infinity, null, 2]");
});

/** 45. Negative underflow */
test("45. Negative underflow", () => {
    const res = $df.dataFrame({ val: [-1e-200, 1e-200] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertApproxEqual(res[0].c, -1e-200, 1e-215, "negative underflow index 0");
    assert(Object.is(res[1].c, -0), "negative underflow produces -0 (current behavior: not normalized)");
});

/** 46. Fractional decay */
test("46. Fractional decay", () => {
    const res = $df.dataFrame({ val: [100, 0.5, 0.5, 0.5] }).select([$df.col("val").cumProd().alias("c")]).toDicts() as { c: number }[];
    assertDeepEqual(res.map((r) => r.c), [100, 50, 25, 12.5], "fractional decay");
});

/** 47. Multiple cumProd() calls (forward and reverse) in one select */
test("47. Multiple cumProd() calls (forward and reverse) in one select", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([
        $df.col("val").cumProd().alias("fwd"),
        $df.col("val").cumProd(true).alias("rev"),
    ]).toDicts() as { fwd: number; rev: number }[];
    assertDeepEqual(res.map((r) => r.fwd), [2, 6, 24], "multi select forward");
    assertDeepEqual(res.map((r) => r.rev), [24, 12, 4], "multi select reverse");
});

/** 48. Extended cross-DF reuse */
test("48. Extended cross-DF reuse", () => {
    const expr = $df.col("val").cumProd().alias("c");
    const r1 = $df.dataFrame({ val: [2, NaN, 3] }).select([expr]).toDicts() as { c: number }[];
    assertEqual(r1[0].c, 2, "reuse r1[0]");
    assert(Number.isNaN(r1[1].c) && Number.isNaN(r1[2].c), "reuse r1 NaN");

    const r2 = $df.dataFrame({ val: [2, 0, 4] }).select([expr]).toDicts() as { c: number }[];
    assertDeepEqual(r2.map((r) => r.c), [2, 0, 0], "reuse r2 zero");

    const r3 = $df.dataFrame({ val: [null, null] as (number | null)[] }).select([expr]).toDicts() as { c: number | null }[];
    assertDeepEqual(r3.map((r) => r.c), [null, null], "reuse r3 all-null");

    const r4 = $df.dataFrame({ val: [2, 3] }).select([expr]).toDicts() as { c: number }[];
    assertDeepEqual(r4.map((r) => r.c), [2, 6], "reuse r4 normal");

    const r5 = $df.dataFrame({ val: [] as number[] }, { schema: { val: DataTypeRegistry.Float64 } }).select([expr]);
    assertEqual(r5.height, 0, "reuse r5 0-row");
});

/** 49. Pre-cumProd alias preserved */
test("49. Pre-cumProd alias preserved", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").alias("x").cumProd()]);
    assertDeepEqual(res.columns, ["x"], "pre-cumProd alias preserved");
    assertDeepEqual((res.toDicts() as { x: number }[]).map((r) => r.x), [2, 6, 24], "pre-cumProd alias values");
});

/** 50. .arr.eval($df.element().cumProd()) */
test("50. .arr.eval($df.element().cumProd())", () => {
    const df = $df.dataFrame({ a: [[2, 3, 4], [2, null, 3], [], null] as any[] });
    const res = df.select([$df.col("a").arr.eval($df.element().cumProd()).alias("c")]).toDicts() as { c: (number | null)[] | null }[];
    assertDeepEqual(res.map((r) => r.c), [[2, 6, 24], [2, 2, 6], [], null], "arr.eval cumProd");
});

/** 51. Empty slice(2, 2) and 0-row over("g") */
test("51. Empty slice(2, 2) and 0-row over(\"g\")", () => {
    const dfSlice = $df.dataFrame({ val: [2, 3, 4] }).slice(2, 2);
    const resSlice = dfSlice.select([$df.col("val").cumProd().alias("c")]);
    assertEqual(resSlice.height, 0, "empty slice(2, 2) height");

    const dfEmpty = $df.dataFrame(
        { g: [] as string[], val: [] as number[] },
        { schema: { g: DataTypeRegistry.Utf8, val: DataTypeRegistry.Float64 } }
    );
    const resOver = dfEmpty.withColumns($df.col("val").cumProd().over("g").alias("c"));
    assertEqual(resOver.height, 0, "0-row over(g) height");
});

console.log("PASS: columnExpressions/mixins/standardExpr/cumProd.test.ts (51 tests)");
