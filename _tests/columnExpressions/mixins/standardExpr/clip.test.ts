import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, assertApproxEqual, test } from "../../../testHelper";

declare const process: any;

console.log("Running columnExpressions/mixins/standardExpr/clip.test.ts...");

/** 1. Both bounds: below, inside, on boundary, and above */
test("1. Both bounds: below, inside, on boundary, and above", () => {
    const df = $df.dataFrame({ val: [-5.5, -5, 0, 4.88, 5, 10] });
    const res = df.select($df.col("val").clip(-5, 5).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-5, -5, 0, 4.88, 5, 5], "both bounds");
});

/** 2. Lower-only bound (upper = null) */
test("2. Lower-only bound (upper = null)", () => {
    const df = $df.dataFrame({ val: [-10, -2, 0, 5, 100] });
    const res = df.select($df.col("val").clip(-2, null).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-2, -2, 0, 5, 100], "lower-only bound");
});

/** 3. Upper-only bound (lower = null) */
test("3. Upper-only bound (lower = null)", () => {
    const df = $df.dataFrame({ val: [-100, -2, 0, 2, 10] });
    const res = df.select($df.col("val").clip(null, 2).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-100, -2, 0, 2, 2], "upper-only bound");
});

/** 4. Neither bound (no args) */
test("4. Neither bound (no args)", () => {
    const df = $df.dataFrame({ val: [-10, 0, 10, null] });
    const res = df.select($df.col("val").clip().alias("no_args")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.no_args), [-10, 0, 10, null], "no args");
});

/** 5. Neither bound (explicit null, null) */
test("5. Neither bound (explicit null, null)", () => {
    const df = $df.dataFrame({ val: [-10, 0, 10, null] });
    const res = df.select($df.col("val").clip(null, null).alias("both_null")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.both_null), [-10, 0, 10, null], "both null");
});

/** 6. Inverted bounds (lower > upper) */
test("6. Inverted bounds (lower > upper)", () => {
    const df = $df.dataFrame({ val: [-5, 0, 5, 10, 15] });
    const res = df.select($df.col("val").clip(10, 2).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [10, 10, 10, 10, 10], "inverted bounds clamp to lower");
});

/** 7. Equal bounds (lower === upper) */
test("7. Equal bounds (lower === upper)", () => {
    const df = $df.dataFrame({ val: [-5, 0, 3, 10] });
    const res = df.select($df.col("val").clip(3, 3).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [3, 3, 3, 3], "equal bounds");
});

/** 8. Negative numbers and negative bounds */
test("8. Negative numbers and negative bounds", () => {
    const df = $df.dataFrame({ val: [-100, -20, -10, -5, 0] });
    const res = df.select($df.col("val").clip(-20, -10).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-20, -20, -10, -10, -10], "negative bounds");
});

/** 9. -0 vs 0 handling */
test("9. -0 vs 0 handling", () => {
    const df = $df.dataFrame({ val: [-0, 0, -5, 5] });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, -0, "-0 clipped to [0, 10]");
    assertEqual(res[1].c, 0, "0 clipped to [0, 10]");
    assertEqual(res[2].c, 0, "-5 clipped to [0, 10]");
    assertEqual(res[3].c, 5, "5 clipped to [0, 10]");
    const inRange = $df.dataFrame({ val: [-0] }).select($df.col("val").clip(-5, 5).alias("c")).toDicts() as any[];
    assert(Object.is(inRange[0].c, -0), "-0 inside [-5, 5] preserves -0");
});

/** 10. NaN in value propagates NaN */
test("10. NaN in value propagates NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assert(Number.isNaN(res[0].c), `NaN clipped to [0, 10] must be NaN, got ${String(res[0].c)}`);
});

/** 11. Infinity and -Infinity in value */
test("11. Infinity and -Infinity in value", () => {
    const df = $df.dataFrame({ val: [-Infinity, Infinity] });
    const res = df.select([
        $df.col("val").clip(0, 10).alias("both"),
        $df.col("val").clip(null, null).alias("none")
    ]).toDicts() as any[];
    assertEqual(res[0].both, 0, "-Infinity clipped to [0, 10]");
    assertEqual(res[1].both, 10, "Infinity clipped to [0, 10]");
    assertEqual(res[0].none, -Infinity, "-Infinity unbounded");
    assertEqual(res[1].none, Infinity, "Infinity unbounded");
});

/** 12. (-Infinity, Infinity) bounds */
test("12. (-Infinity, Infinity) bounds", () => {
    const df = $df.dataFrame({ val: [-5, 5, 15] });
    const res = df.select($df.col("val").clip(-Infinity, Infinity).alias("inf_bounds")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.inf_bounds), [-5, 5, 15], "(-Infinity, Infinity) bounds");
});

/** 13. NaN lower bound */
test("13. NaN lower bound", () => {
    const df = $df.dataFrame({ val: [-5, 5, 15] });
    const res = df.select($df.col("val").clip(NaN, 10).alias("nan_lower")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.nan_lower), [-5, 5, 10], "NaN lower bound leaves lower unbounded");
});

/** 14. NaN upper bound */
test("14. NaN upper bound", () => {
    const df = $df.dataFrame({ val: [-5, 5, 15] });
    const res = df.select($df.col("val").clip(0, NaN).alias("nan_upper")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.nan_upper), [0, 5, 15], "NaN upper bound leaves upper unbounded");
});

/** 15. null and undefined in value */
test("15. null and undefined in value", () => {
    const df = $df.dataFrame({ val: [null, undefined, 5] });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "null stays null");
    assertEqual(res[1].c, null, "undefined becomes null");
    assertEqual(res[2].c, 5, "valid value unaffected");
});

/** 16. undefined lower bound uses default null */
test("16. undefined lower bound uses default null", () => {
    const df = $df.dataFrame({ val: [-5, 5, 15] });
    const res = df.select($df.col("val").clip(undefined, 10).alias("u_lower")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.u_lower), [-5, 5, 10], "undefined lower bound");
});

/** 17. undefined upper bound uses default null */
test("17. undefined upper bound uses default null", () => {
    const df = $df.dataFrame({ val: [-5, 5, 15] });
    const res = df.select($df.col("val").clip(0, undefined).alias("u_upper")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.u_upper), [0, 5, 15], "undefined upper bound");
});

/** 18. BigInt values clip to Float64 numbers */
test("18. BigInt values clip to Float64 numbers", () => {
    const df = $df.dataFrame({ val: [-5n, 3n, 15n, null] });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 0, "BigInt -5n clipped to 0");
    assertEqual(res[1].c, 3, "BigInt 3n stays 3");
    assertEqual(res[2].c, 10, "BigInt 15n clipped to 10");
    assertEqual(res[3].c, null, "BigInt null stays null");
});

/** 19. Int32Array input */
test("19. Int32Array input", () => {
    const i32 = new Int32Array([-3, 0, 7, 20]);
    const df = $df.dataFrame({ i32 });
    const res = df.select($df.col("i32").clip(0, 10).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [0, 0, 7, 10], "Int32Array clipped");
});

/** 20. Float64Array input */
test("20. Float64Array input", () => {
    const f64 = new Float64Array([-5.5, 4.25, 15.5]);
    const df = $df.dataFrame({ f64 });
    const res = df.select($df.col("f64").clip(0, 10).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [0, 4.25, 10], "Float64Array clipped");
});

/** 21. Float32Array input */
test("21. Float32Array input", () => {
    const f32 = new Float32Array([-2.5, 3.5, 12.5]);
    const df = $df.dataFrame({ f32 });
    const res = df.select($df.col("f32").clip(0, 10).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 0, 1e-6, "Float32Array [0]");
    assertApproxEqual(res[1].c, 3.5, 1e-6, "Float32Array [1]");
    assertApproxEqual(res[2].c, 10, 1e-6, "Float32Array [2]");
});

/** 22. TypedArray subarray with non-zero byteOffset */
test("22. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([999, -10, 5, 25, -999]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [0, 5, 10], "subarray clipped");
    assertDeepEqual(Array.from(backing), [999, -10, 5, 25, -999], "backing buffer unmodified");
});

/** 23. Non-numeric coercion guards */
test("23. Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [null, null, null, null, null], "non-numeric coerce to null");
});

/** 24. 0-row DataFrame schema check is Float64 */
test("24. 0-row DataFrame schema check is Float64", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const out = df.select($df.col("val").clip(0, 10).alias("c"));
    assertEqual(out.height, 0, "0-row DF height");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "0-row DF schema must be Float64");
});

/** 25. 1-row DataFrame */
test("25. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertEqual(res.length, 1, "1-row DF length");
    assertEqual(res[0].c, 10, "1-row DF clipped value");
});

/** 26. slice(start, end) end-exclusive */
test("26. slice(start, end) end-exclusive", () => {
    const df = $df.dataFrame({ val: [-5, 2, 8, 20] });
    const res = df.slice(1, 3).select($df.col("val").clip(0, 5).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [2, 5], "slice(1, 3) clipped");
});

/** 27. Empty filter() result */
test("27. Empty filter() result", () => {
    const df = $df.dataFrame([{ val: 1 }]).filter($df.col("val").eq(999));
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts();
    assertEqual(res.length, 0, "empty filter() result length");
});

/** 28. groupBy().agg() with clipped expression (interleaved with null group key) */
test("28. groupBy().agg() with clipped expression (interleaved with null group key)", () => {
    const df = $df.dataFrame({ g: ["a", null, "b", "a", null, "b"], val: [-10, -5, 20, 5, 4, 3] });
    const res = df
        .groupBy("g")
        .agg($df.col("val").clip(0, 10).sum().alias("s"))
        .toDicts() as any[];
    const byKey = new Map<any, number>();
    for (const r of res) byKey.set(r.g, r.s);
    assertEqual(byKey.size, 3, "groupBy().agg() group count");
    assertEqual(byKey.get("a"), 5, "groupBy().agg() group a");
    assertEqual(byKey.get("b"), 13, "groupBy().agg() group b");
    assertEqual(byKey.get(null), 4, "groupBy().agg() null group");
});

/** 29. Interleaved .over("g") */
test("29. Interleaved .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "b", "a", "b"], val: [-5, 20, 5, 2] });
    const res = df.withColumns(
        $df.col("val").clip(0, 10).sum().over("g").alias("s")
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [5, 12, 5, 12], "interleaved over(g)");
});

/** 30. Null-key .over("g") */
test("30. Null-key .over(\"g\")", () => {
    const df = $df.dataFrame({ g: [null, "a", null, "a"], val: [-5, 20, 4, 2] });
    const res = df.withColumns(
        $df.col("val").clip(0, 10).sum().over("g").alias("s")
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [4, 12, 4, 12], "null-key over(g)");
});

/** 31. Nested array evaluation with arr.eval() */
test("31. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ a: [[-5, 5, 15], [], null] });
    const res = df.select($df.col("a").arr.eval($df.element().clip(0, 10)).alias("c")).toDicts() as any[];
    assertDeepEqual(res[0].c, [0, 5, 10], "arr.eval non-empty array");
    assertDeepEqual(res[1].c, [], "arr.eval empty array");
    assertEqual(res[2].c, null, "arr.eval null array");
});

/** 32. Default unaliased column name */
test("32. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [-5, 5, 15] });
    const out = df.select($df.col("val").clip(0, 10));
    assertDeepEqual(out.columns, ["val"], "default unaliased column name");
    assertDeepEqual(out.toDicts().map((r: any) => r.val), [0, 5, 10], "default unaliased values");
});

/** 33. Missing column throws */
test("33. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let errMsg = "";
    try {
        df.select($df.col("missing").clip(0, 10));
    } catch (e: any) {
        errMsg = e?.message ?? String(e);
    }
    assert(errMsg.includes("missing"), `missing column error should cite "missing", got: ${errMsg}`);
});

/** 34. Cross-DF expression reuse */
test("34. Cross-DF expression reuse", () => {
    const expr = $df.col("val").clip(0, 10).alias("c");
    const df1 = $df.dataFrame({ val: [-5, 5] });
    const df2 = $df.dataFrame({ val: [2, 20] });
    assertDeepEqual(df1.select(expr).toDicts().map((r: any) => r.c), [0, 5], "cross-DF reuse df1");
    assertDeepEqual(df2.select(expr).toDicts().map((r: any) => r.c), [2, 10], "cross-DF reuse df2");
});

/** 35. Source immutability */
test("35. Source immutability", () => {
    const src = [-5, 5, 15];
    const df = $df.dataFrame({ val: src });
    const out = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertDeepEqual(out.map(r => r.c), [0, 5, 10], "clipped output materialized");
    assertDeepEqual(src, [-5, 5, 15], "source array not mutated");
});

/** 36. Large 10,000-row loop verification */
test("36. Large 10,000-row loop verification", () => {
    const n = 10000;
    const data = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        data[i] = i - 5000;
    }
    const df = $df.dataFrame({ val: data });
    const res = df.select($df.col("val").clip(-100, 100).alias("c")).toDicts() as any[];
    assertEqual(res.length, n, "10k row count");
    for (let i = 0; i < n; i++) {
        const expected = data[i] < -100 ? -100 : data[i] > 100 ? 100 : data[i];
        assertEqual(res[i].c, expected, `10k row ${i}`);
    }
});

/** 37. One-arg .clip(0) sets lower bound only */
test("37. One-arg .clip(0) sets lower bound only", () => {
    const df = $df.dataFrame({ val: [-5, 0, 5, 15] });
    const res = df.select($df.col("val").clip(0).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [0, 0, 5, 15], "one-arg clip(0)");
});

/** 38. Single-sided bounds with NaN and Infinity */
test("38. Single-sided bounds with NaN and Infinity", () => {
    const df = $df.dataFrame({ val: [-10, 0, 10] });
    const res = df.select([
        $df.col("val").clip(NaN).alias("nan_only"),
        $df.col("val").clip(-Infinity).alias("neg_inf_only"),
        $df.col("val").clip(Infinity).alias("pos_inf_only"),
        $df.col("val").clip(null, NaN).alias("null_nan"),
        $df.col("val").clip(null, Infinity).alias("null_pos_inf"),
        $df.col("val").clip(null, -Infinity).alias("null_neg_inf")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.nan_only), [-10, 0, 10], "clip(NaN)");
    assertDeepEqual(res.map(r => r.neg_inf_only), [-10, 0, 10], "clip(-Infinity)");
    assertDeepEqual(res.map(r => r.pos_inf_only), [Infinity, Infinity, Infinity], "clip(Infinity)");
    assertDeepEqual(res.map(r => r.null_nan), [-10, 0, 10], "clip(null, NaN)");
    assertDeepEqual(res.map(r => r.null_pos_inf), [-10, 0, 10], "clip(null, Infinity)");
    assertDeepEqual(res.map(r => r.null_neg_inf), [-Infinity, -Infinity, -Infinity], "clip(null, -Infinity)");
});

/** 39. Sparse JS array input */
test("39. Sparse JS array input", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [-5, , 15];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [0, null, 10], "sparse array clipped");
});

/** 40. Number.MIN_VALUE and Number.MAX_VALUE */
test("40. Number.MIN_VALUE and Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE, 0, Number.MIN_VALUE, Number.MAX_VALUE] });
    const res = df.select($df.col("val").clip(Number.MIN_VALUE, Number.MAX_VALUE).alias("c")).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.c),
        [Number.MIN_VALUE, Number.MIN_VALUE, Number.MIN_VALUE, Number.MAX_VALUE],
        "MIN_VALUE and MAX_VALUE bounds"
    );
});

/** 41. Valid Date coercion guard */
test("41. Valid Date coercion guard", () => {
    const df = $df.dataFrame({ val: [new Date("2025-01-01T00:00:00Z")] });
    const res = df.select($df.col("val").clip(0, 10).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 10, "valid Date coerces to epoch ms and clips to upper bound");
});

/** 42. Literal expression $df.lit(15).clip(0, 10) and on 0-row DF */
test("42. Literal expression $df.lit(15).clip(0, 10) and on 0-row DF", () => {
    const df = $df.dataFrame({ x: [1, 2, 3] });
    const res = df.select($df.lit(15).clip(0, 10).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [10], "lit(15).clip(0, 10) in select() returns 1 row");

    const empty = $df.dataFrame({ x: [] as number[] });
    const emptyOut = empty.select($df.lit(15).clip(0, 10).alias("c"));
    assertEqual(emptyOut.height, 1, "lit(15).clip(0, 10) on 0-row DF height");
    assertEqual(emptyOut.schema.c, DataTypeRegistry.Float64, "lit(15).clip(0, 10) on 0-row DF schema");
});

/** 43. withColumns() overwrite */
test("43. withColumns() overwrite", () => {
    const df = $df.dataFrame({ val: [-5, 5, 15] });
    const out = df.withColumns($df.col("val").clip(0, 10));
    assertDeepEqual(out.columns, ["val"], "withColumns overwrite keeps column name");
    assertDeepEqual(out.toDicts().map((r: any) => r.val), [0, 5, 10], "withColumns overwrite values");
});

/** 44. filter() directly on clipped result */
test("44. filter() directly on clipped result", () => {
    const df = $df.dataFrame({ val: [-5, 2, 8, 15] });
    const res = df.filter($df.col("val").clip(0, 10).eq(10)).toDicts() as any[];
    assertDeepEqual(res.map(r => r.val), [15], "filter directly on clipped result");
});

/** 45. Chaining .clip(0, 10).clip(2, 8) and .clip(2, 8).clip(0, 10) */
test("45. Chaining .clip(0, 10).clip(2, 8) and .clip(2, 8).clip(0, 10)", () => {
    const df = $df.dataFrame({ val: [-5, 1, 5, 9, 15] });
    const res = df.select([
        $df.col("val").clip(0, 10).clip(2, 8).alias("narrow_after"),
        $df.col("val").clip(2, 8).clip(0, 10).alias("wide_after")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.narrow_after), [2, 2, 5, 8, 8], "clip(0,10).clip(2,8)");
    assertDeepEqual(res.map(r => r.wide_after), [2, 2, 5, 8, 8], "clip(2,8).clip(0,10)");
});

/** 46. Multiple .clip() calls with different bounds in one select */
test("46. Multiple .clip() calls with different bounds in one select", () => {
    const df = $df.dataFrame({ val: [-10, 0, 5, 20] });
    const res = df.select([
        $df.col("val").clip(-5, 5).alias("c1"),
        $df.col("val").clip(0, 10).alias("c2"),
        $df.col("val").clip(2, 15).alias("c3")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c1), [-5, 0, 5, 5], "multi clip c1");
    assertDeepEqual(res.map(r => r.c2), [0, 0, 5, 10], "multi clip c2");
    assertDeepEqual(res.map(r => r.c3), [2, 2, 5, 15], "multi clip c3");
});

/** 47. Cross-DF reuse across 0-row -> Int32Array -> Float64Array -> all-null -> 0-row */
test("47. Cross-DF reuse across 0-row -> Int32Array -> Float64Array -> all-null -> 0-row", () => {
    const expr = $df.col("val").clip(0, 10).alias("c");
    const dfEmpty1 = $df.dataFrame({ val: [] as number[] });
    const dfI32 = $df.dataFrame({ val: new Int32Array([-5, 4, 15]) });
    const dfF64 = $df.dataFrame({ val: new Float64Array([-1.5, 6.5, 12.5]) });
    const dfNulls = $df.dataFrame({ val: [null, null] });
    const dfEmpty2 = $df.dataFrame({ val: [] as number[] });

    assertEqual(dfEmpty1.select(expr).height, 0, "reuse 0-row (1)");
    assertDeepEqual(dfI32.select(expr).toDicts().map((r: any) => r.c), [0, 4, 10], "reuse Int32Array");
    assertDeepEqual(dfF64.select(expr).toDicts().map((r: any) => r.c), [0, 6.5, 10], "reuse Float64Array");
    assertDeepEqual(dfNulls.select(expr).toDicts().map((r: any) => r.c), [null, null], "reuse all-null");
    assertEqual(dfEmpty2.select(expr).height, 0, "reuse 0-row (2)");
});

console.log("PASS: columnExpressions/mixins/standardExpr/clip.test.ts (47 tests)");
