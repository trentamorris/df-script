import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cbrt.test.ts...");

/** 1. Positive perfect cubes */
test("1. Positive perfect cubes", () => {
    const df = $df.dataFrame({ val: [1, 8, 27, 64, 125, 1000] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 1, 1e-12, "cbrt(1)");
    assertApproxEqual(res[1].c, 2, 1e-12, "cbrt(8)");
    assertApproxEqual(res[2].c, 3, 1e-12, "cbrt(27)");
    assertApproxEqual(res[3].c, 4, 1e-12, "cbrt(64)");
    assertApproxEqual(res[4].c, 5, 1e-12, "cbrt(125)");
    assertApproxEqual(res[5].c, 10, 1e-12, "cbrt(1000)");
});

/** 2. Negative perfect cubes */
test("2. Negative perfect cubes", () => {
    const df = $df.dataFrame({ val: [-1, -8, -27, -64, -125, -1000] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, -1, 1e-12, "cbrt(-1)");
    assertApproxEqual(res[1].c, -2, 1e-12, "cbrt(-8)");
    assertApproxEqual(res[2].c, -3, 1e-12, "cbrt(-27)");
    assertApproxEqual(res[3].c, -4, 1e-12, "cbrt(-64)");
    assertApproxEqual(res[4].c, -5, 1e-12, "cbrt(-125)");
    assertApproxEqual(res[5].c, -10, 1e-12, "cbrt(-1000)");
});

/** 3. Non-perfect cubes */
test("3. Non-perfect cubes", () => {
    const vals = [2, 10, 144, -9, -50];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertApproxEqual(res[i].c, Math.cbrt(vals[i]), 1e-12, `cbrt(${vals[i]})`);
    }
});

/** 4. Fractional values */
test("4. Fractional values", () => {
    const vals = [0.125, -0.008, 1 / 27, -1 / 64, 0.5];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertApproxEqual(res[i].c, Math.cbrt(vals[i]), 1e-12, `cbrt(${vals[i]})`);
    }
});

/** 5. Positive zero preserves +0 sign via Object.is */
test("5. Positive zero preserves +0 sign via Object.is", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, 0), `cbrt(0) should be +0, got ${Object.is(res[0].c, -0) ? "-0" : String(res[0].c)}`);
});

/** 6. Negative zero preserves -0 sign via Object.is */
test("6. Negative zero preserves -0 sign via Object.is", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `cbrt(-0) should be -0, got ${Object.is(res[0].c, 0) ? "+0" : String(res[0].c)}`);
});

/** 7. NaN returns NaN */
test("7. NaN returns NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assert(Number.isNaN(res[0].c), `cbrt(NaN) should be NaN, got ${String(res[0].c)}`);
});

/** 8. Infinity returns Infinity */
test("8. Infinity returns Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Infinity, "cbrt(Infinity)");
});

/** 9. -Infinity returns -Infinity */
test("9. -Infinity returns -Infinity", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -Infinity, "cbrt(-Infinity)");
});

/** 10. Subnormal positive and negative (Number.MIN_VALUE, relative error) */
test("10. Subnormal positive and negative (Number.MIN_VALUE, relative error)", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, -Number.MIN_VALUE] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    const expPos = Math.cbrt(Number.MIN_VALUE);
    const expNeg = Math.cbrt(-Number.MIN_VALUE);
    assert(Math.abs(res[0].c - expPos) <= 1e-12 * Math.abs(expPos), `cbrt(Number.MIN_VALUE): got ${res[0].c}, expected ${expPos}`);
    assert(Math.abs(res[1].c - expNeg) <= 1e-12 * Math.abs(expNeg), `cbrt(-Number.MIN_VALUE): got ${res[1].c}, expected ${expNeg}`);
});

/** 11. Number.MAX_VALUE and -Number.MAX_VALUE (relative error) */
test("11. Number.MAX_VALUE and -Number.MAX_VALUE (relative error)", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, -Number.MAX_VALUE] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    const expPos = Math.cbrt(Number.MAX_VALUE);
    const expNeg = Math.cbrt(-Number.MAX_VALUE);
    assert(Math.abs(res[0].c - expPos) <= 1e-12 * Math.abs(expPos), `cbrt(Number.MAX_VALUE): got ${res[0].c}, expected ${expPos}`);
    assert(Math.abs(res[1].c - expNeg) <= 1e-12 * Math.abs(expNeg), `cbrt(-Number.MAX_VALUE): got ${res[1].c}, expected ${expNeg}`);
});

/** 12. null returns null */
test("12. null returns null", () => {
    const df = $df.dataFrame({ val: [8, null, -27] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 2, 1e-12, "cbrt(8)");
    assertEqual(res[1].c, null, "cbrt(null)");
    assertApproxEqual(res[2].c, -3, 1e-12, "cbrt(-27)");
});

/** 13. undefined returns null */
test("13. undefined returns null", () => {
    const df = $df.dataFrame({ val: [undefined, 27] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "cbrt(undefined)");
    assertApproxEqual(res[1].c, 3, 1e-12, "cbrt(27)");
});

/** 14. All-null column returns all null */
test("14. All-null column returns all null", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [null, null, null], "cbrt all-null");
});

/** 15. Non-numeric string coercion guards */
test("15. Non-numeric string coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "abc", "-42", "8", "0"] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].c, null, `cbrt string index ${i} should be null`);
    }
});

/** 16. Boolean coercion guards */
test("16. Boolean coercion guards", () => {
    const df = $df.dataFrame({ val: [true, false] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "cbrt(true) should be null");
    assertEqual(res[1].c, null, "cbrt(false) should be null");
});

/** 17. Plain object and array coercion guards */
test("17. Plain object and array coercion guards", () => {
    const df = $df.dataFrame({ val: [{}, [], { valueOf: () => 8 }] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].c, null, `cbrt object index ${i} should be null`);
    }
});

/** 18. Invalid Date coercion guard */
test("18. Invalid Date coercion guard", () => {
    const df = $df.dataFrame({ val: [new Date("invalid")] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "cbrt(invalid Date) should be null");
});

/** 19. BigInt inputs */
test("19. BigInt inputs", () => {
    const df = $df.dataFrame({ val: [8n, -27n, 0n] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 2, 1e-12, "cbrt(8n)");
    assertApproxEqual(res[1].c, -3, 1e-12, "cbrt(-27n)");
    assertEqual(res[2].c, 0, "cbrt(0n)");
});

/** 20. Int32Array TypedArray input */
test("20. Int32Array TypedArray input", () => {
    const i32 = new Int32Array([64, -1, 0, 27]);
    const df = $df.dataFrame({ val: i32 });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 4, 1e-12, "Int32Array[0]");
    assertApproxEqual(res[1].c, -1, 1e-12, "Int32Array[1]");
    assertEqual(res[2].c, 0, "Int32Array[2]");
    assertApproxEqual(res[3].c, 3, 1e-12, "Int32Array[3]");
});

/** 21. Float64Array TypedArray input */
test("21. Float64Array TypedArray input", () => {
    const f64 = new Float64Array([8, -27, 0.125]);
    const df = $df.dataFrame({ val: f64 });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 2, 1e-12, "Float64Array[0]");
    assertApproxEqual(res[1].c, -3, 1e-12, "Float64Array[1]");
    assertApproxEqual(res[2].c, 0.5, 1e-12, "Float64Array[2]");
});

/** 22. Float32Array TypedArray input */
test("22. Float32Array TypedArray input", () => {
    const f32 = new Float32Array([8, -64, 125]);
    const df = $df.dataFrame({ val: f32 });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 2, 1e-6, "Float32Array[0]");
    assertApproxEqual(res[1].c, -4, 1e-6, "Float32Array[1]");
    assertApproxEqual(res[2].c, 5, 1e-6, "Float32Array[2]");
});

/** 23. TypedArray subarray with non-zero byteOffset */
test("23. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([999, 8, -27, 64, 888]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 3, "subarray length");
    assertApproxEqual(res[0].c, 2, 1e-12, "subarray[0]");
    assertApproxEqual(res[1].c, -3, 1e-12, "subarray[1]");
    assertApproxEqual(res[2].c, 4, 1e-12, "subarray[2]");
});

/** 24. Source array and TypedArray buffer immutability */
test("24. Source array and TypedArray buffer immutability", () => {
    const arr = [8, -27, 64];
    const f64 = new Float64Array([8, -27, 64]);
    const i32 = new Int32Array([64, -1, 8]);
    const df = $df.dataFrame({ a: arr, f64, i32 });
    df.select([
        $df.col("a").cbrt().alias("ca"),
        $df.col("f64").cbrt().alias("cf"),
        $df.col("i32").cbrt().alias("ci"),
    ]).toDicts();
    assertDeepEqual(arr, [8, -27, 64], "source array mutated");
    assertDeepEqual(Array.from(f64), [8, -27, 64], "Float64Array mutated");
    assertDeepEqual(Array.from(i32), [64, -1, 8], "Int32Array mutated");
});

/** 25. 0-row DataFrame produces 0 rows and Float64 schema */
test("25. 0-row DataFrame produces 0 rows and Float64 schema", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const out = df.select([$df.col("val").cbrt().alias("c")]);
    assertEqual(out.height, 0, "0-row DF height");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "0-row DF schema should be Float64");
});

/** 26. 1-row DataFrame */
test("26. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [27] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 1, "1-row DF length");
    assertApproxEqual(res[0].c, 3, 1e-12, "1-row DF value");
});

/** 27. slice(1, 3) before cbrt() (end-exclusive) */
test("27. slice(1, 3) before cbrt() (end-exclusive)", () => {
    const df = $df.dataFrame({ val: [1, 8, 27, 64, 125] }).slice(1, 3);
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 2, "sliced DF length");
    assertApproxEqual(res[0].c, 2, 1e-12, "slice[0]");
    assertApproxEqual(res[1].c, 3, 1e-12, "slice[1]");
});

/** 28. Empty filter() before cbrt() */
test("28. Empty filter() before cbrt()", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 8 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts();
    assertEqual(res.length, 0, "empty filter() result length");
});

/** 29. groupBy().agg() with interleaved keys and distinct values per group */
test("29. groupBy().agg() with interleaved keys and distinct values per group", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], val: [27, 8, 125, 64] });
    const res = df.groupBy("g").agg([$df.col("val").cbrt().mean().alias("mc")]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy length");
    assertApproxEqual(res[0].mc, 3, 1e-12, "group a mean cbrt of [8, 64]");
    assertApproxEqual(res[1].mc, 4, 1e-12, "group b mean cbrt of [27, 125]");
});

/** 30. .over("g") with interleaved group keys */
test("30. .over(\"g\") with interleaved group keys", () => {
    const df = $df.dataFrame({ g: ["a", "b", "a", "b"], val: [8, 27, 64, 125] });
    const res = df.select([$df.col("val").cbrt().mean().over("g").alias("ov")]).toDicts() as any[];
    assertApproxEqual(res[0].ov, 3, 1e-12, "over group a row 0");
    assertApproxEqual(res[1].ov, 4, 1e-12, "over group b row 1");
    assertApproxEqual(res[2].ov, 3, 1e-12, "over group a row 2");
    assertApproxEqual(res[3].ov, 4, 1e-12, "over group b row 3");
});

/** 31. .over("g") with null group key */
test("31. .over(\"g\") with null group key", () => {
    const df = $df.dataFrame({ g: [null, "a", null, "a"], val: [8, 27, 64, 125] });
    const res = df.select([$df.col("val").cbrt().mean().over("g").alias("ov")]).toDicts() as any[];
    assertApproxEqual(res[0].ov, 3, 1e-12, "over null group row 0");
    assertApproxEqual(res[1].ov, 4, 1e-12, "over group a row 1");
    assertApproxEqual(res[2].ov, 3, 1e-12, "over null group row 2");
    assertApproxEqual(res[3].ov, 4, 1e-12, "over group a row 3");
});

/** 32. Nested array evaluation with arr.eval() */
test("32. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ a: [[8, -27], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().cbrt()).alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c[0], 2, 1e-12, "arr.eval[0][0]");
    assertApproxEqual(res[0].c[1], -3, 1e-12, "arr.eval[0][1]");
    assertEqual(res[1].c.length, 0, "arr.eval empty array");
    assertEqual(res[2].c, null, "arr.eval null");
});

/** 33. Default unaliased column name */
test("33. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [8] });
    const out = df.select([$df.col("val").cbrt()]);
    assertDeepEqual(out.columns, ["val"], "Default unaliased column name must be ['val']");
});

/** 34. Missing column throws error referencing 'missing' */
test("34. Missing column throws error referencing 'missing'", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").cbrt()]);
    } catch (e: any) {
        threw = String(e?.message ?? e).includes("missing");
    }
    assert(threw, "cbrt on missing column should throw referencing 'missing'");
});

/** 35. Cross-DataFrame expression reuse */
test("35. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").cbrt().alias("c");
    const df1 = $df.dataFrame({ val: [8, 27] });
    const df2 = $df.dataFrame({ val: [-64, 125] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertApproxEqual(r1[0].c, 2, 1e-12, "cross-DF r1[0]");
    assertApproxEqual(r1[1].c, 3, 1e-12, "cross-DF r1[1]");
    assertApproxEqual(r2[0].c, -4, 1e-12, "cross-DF r2[0]");
    assertApproxEqual(r2[1].c, 5, 1e-12, "cross-DF r2[1]");
});

/** 36. $df.lit() literal with cbrt() */
test("36. $df.lit() literal with cbrt()", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select([$df.lit(27).cbrt().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(27).cbrt() collapses to 1 row in select");
    assertApproxEqual(res[0].c, 3, 1e-12, "lit(27).cbrt() row 0");
});

/** 37. Exhaustive 10k-row correctness check */
test("37. Exhaustive 10k-row correctness check", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i - 5000;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDict()["c"];
    assertEqual(res.length, n, "10k-row count");
    for (let i = 0; i < n; i++) {
        const expected = Math.cbrt(vals[i]);
        assert(Math.abs(res[i] - expected) <= 1e-12 * Math.max(1, Math.abs(expected)), `10k-row mismatch at ${i}`);
    }
});

/** 38. Odd-function symmetry: cbrt(-x) === -cbrt(x) via Object.is */
test("38. Odd-function symmetry: cbrt(-x) === -cbrt(x) via Object.is", () => {
    const inputs = [0, 1, 2, 8, 0.125, Number.MIN_VALUE, Number.MAX_VALUE, Infinity];
    const pos = $df.dataFrame({ val: inputs }).select($df.col("val").cbrt().alias("c")).toDict()["c"];
    const neg = $df.dataFrame({ val: inputs.map(x => -x) }).select($df.col("val").cbrt().alias("c")).toDict()["c"];
    for (let i = 0; i < inputs.length; i++) {
        assert(Object.is(neg[i], -pos[i]), `Odd symmetry failed at ${inputs[i]}: got ${neg[i]}, expected ${-pos[i]}`);
    }
});

/** 39. Monotonicity across extreme range */
test("39. Monotonicity across extreme range", () => {
    const inputs = [-1e100, -1000, -1, -Number.MIN_VALUE, -0, 0, Number.MIN_VALUE, 1, 1000, 1e100];
    const res = $df.dataFrame({ val: inputs }).select($df.col("val").cbrt().alias("c")).toDict()["c"];
    for (let i = 1; i < res.length; i++) {
        assert(res[i] >= res[i - 1], `Monotonicity violated at index ${i}: ${res[i - 1]} > ${res[i]}`);
    }
});

/** 40. Valid Date coerces to epoch ms timestamp before cbrt */
test("40. Valid Date coerces to epoch ms timestamp before cbrt", () => {
    const isoDate = new Date("2026-01-01T00:00:00.000Z");
    const df = $df.dataFrame({ val: [new Date(8), isoDate] });
    const res = df.select($df.col("val").cbrt().alias("c")).toDict()["c"];
    assertApproxEqual(res[0], 2, 1e-12, "cbrt(new Date(8)) should be 2");
    assertEqual(res[1], Math.cbrt(isoDate.getTime()), "cbrt(ISO Date) should match Math.cbrt(getTime())");
});

/** 41. Sparse JS array holes become strict null */
test("41. Sparse JS array holes become strict null", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [8, , -27];
    const res = $df.dataFrame({ val: sparse }).select($df.col("val").cbrt().alias("c")).toDict()["c"];
    assertEqual(res.length, 3, "sparse length");
    assertApproxEqual(res[0], 2, 1e-12, "sparse[0]");
    assert(Object.is(res[1], null), "sparse hole must be strict null");
    assertApproxEqual(res[2], -3, 1e-12, "sparse[2]");
});

/** 42. Cross-DF dtype reuse (0-row -> Int32Array -> Float64Array -> all-null -> 0-row) */
test("42. Cross-DF dtype reuse (0-row -> Int32Array -> Float64Array -> all-null -> 0-row)", () => {
    const expr = $df.col("val").cbrt().alias("c");
    assertEqual($df.dataFrame({ val: [] as number[] }).select(expr).height, 0, "empty #1");
    const i32Res = $df.dataFrame({ val: new Int32Array([8, -27]) }).select(expr).toDict()["c"] as number[];
    assertApproxEqual(i32Res[0], 2, 1e-12, "Int32Array[0]");
    assertApproxEqual(i32Res[1], -3, 1e-12, "Int32Array[1]");
    const f64Res = $df.dataFrame({ val: new Float64Array([64, 125]) }).select(expr).toDict()["c"] as number[];
    assertApproxEqual(f64Res[0], 4, 1e-12, "Float64Array[0]");
    assertApproxEqual(f64Res[1], 5, 1e-12, "Float64Array[1]");
    assertDeepEqual($df.dataFrame({ val: [null, null] }).select(expr).toDict()["c"], [null, null], "all-null");
    assertEqual($df.dataFrame({ val: [] as number[] }).select(expr).height, 0, "empty #2");
});

console.log("Passed columnExpressions/mixins/standardExpr/cbrt.test.ts (42 tests)!");
