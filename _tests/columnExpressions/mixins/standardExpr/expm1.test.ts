import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/expm1.test.ts...");

/** 1. Standard values (0, 1, -1, Math.LN2) */
test("1. Standard values (0, 1, -1, Math.LN2)", () => {
    const df = $df.dataFrame({ val: [0, 1, -1, Math.LN2] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assert(Object.is(res[0].e, 0), `expm1(0) should be +0, got ${res[0].e}`);
    assertApproxEqual(res[1].e, Math.E - 1, 1e-12, "expm1(1) should be e - 1");
    assertApproxEqual(res[2].e, 1 / Math.E - 1, 1e-12, "expm1(-1) should be 1/e - 1");
    assertApproxEqual(res[3].e, 1, 1e-12, "expm1(Math.LN2) should be 1");
});

/** 2. Negative zero (-0) preserves -0 */
test("2. Negative zero (-0) preserves -0", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assert(Object.is(res[0].e, -0), `expm1(-0) should preserve -0, got ${res[0].e}`);
});

/** 3. Tiny values preserve precision (1e-10, -1e-10, 1e-15, 1e-16, -1e-16) */
test("3. Tiny values preserve precision (1e-10, -1e-10, 1e-15, 1e-16, -1e-16)", () => {
    const df = $df.dataFrame({ val: [1e-10, -1e-10, 1e-15, 1e-16, -1e-16] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assertApproxEqual(res[0].e, Math.expm1(1e-10), 1e-24, "expm1(1e-10)");
    assertApproxEqual(res[1].e, Math.expm1(-1e-10), 1e-24, "expm1(-1e-10)");
    assertApproxEqual(res[2].e, Math.expm1(1e-15), 1e-30, "expm1(1e-15)");
    assertEqual(res[3].e, Math.expm1(1e-16), "expm1(1e-16) exact");
    assert(res[3].e !== Math.exp(1e-16) - 1, "expm1(1e-16) avoids catastrophic cancellation vs exp(x) - 1");
    assertEqual(res[4].e, Math.expm1(-1e-16), "expm1(-1e-16) exact");
});

/** 4. Overflow exact bracket (709 finite vs 710 Infinity) */
test("4. Overflow exact bracket (709 finite vs 710 Infinity)", () => {
    const df = $df.dataFrame({ val: [709, 710, 711] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assert(Number.isFinite(res[0].e) && res[0].e === Math.expm1(709), `expm1(709) should be finite, got ${res[0].e}`);
    assertEqual(res[1].e, Infinity, "expm1(710) should overflow to Infinity");
    assertEqual(res[2].e, Infinity, "expm1(711) should overflow to Infinity");
});

/** 5. Underflow-to--1 exact bracket (-37 > -1 vs -38 === -1) */
test("5. Underflow-to--1 exact bracket (-37 > -1 vs -38 === -1)", () => {
    const df = $df.dataFrame({ val: [-37, -38] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assert(res[0].e > -1 && res[0].e === Math.expm1(-37), `expm1(-37) should be > -1, got ${res[0].e}`);
    assertEqual(res[1].e, -1, "expm1(-38) should round to -1");
});

/** 6. IEEE-754 special floats (NaN, Infinity, -Infinity) */
test("6. IEEE-754 special floats (NaN, Infinity, -Infinity)", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assert(Number.isNaN(res[0].e), `expm1(NaN) should be NaN, got ${res[0].e}`);
    assertEqual(res[1].e, Infinity, "expm1(Infinity) should be Infinity");
    assertEqual(res[2].e, -1, "expm1(-Infinity) should be -1");
});

/** 7. null and undefined inputs evaluate to null */
test("7. null and undefined inputs evaluate to null", () => {
    const df = $df.dataFrame({ val: [null, undefined, 0] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number | null }[];
    assertEqual(res[0].e, null, "expm1(null) should be null");
    assertEqual(res[1].e, null, "expm1(undefined) should be null");
    assertEqual(res[2].e, 0, "expm1(0) should be 0");
});

/** 8. All-null column preserves nulls */
test("8. All-null column preserves nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number | null }[];
    assertDeepEqual(res.map(r => r.e), [null, null, null], "all-null expm1 should return all nulls");
});

/** 9. Extended non-numeric coercion guards */
test("9. Extended non-numeric coercion guards", () => {
    const df = $df.dataFrame({
        val: ["", "-42", "0", "Infinity", "NaN", "__proto__", false, true, new Date(0), new Date("invalid"), { valueOf: () => 0 }, {}, [], null]
    });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number | null }[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].e, null, `expm1 coercion guard at index ${i} should be null`);
    }
});

/** 10. BigInt inputs are handled */
test("10. BigInt inputs are handled", () => {
    const df = $df.dataFrame({ val: [0n, 1n, -1n] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res[0].e, 0, "expm1(0n) should be 0");
    assertApproxEqual(res[1].e, Math.expm1(1), 1e-12, "expm1(1n)");
    assertApproxEqual(res[2].e, Math.expm1(-1), 1e-12, "expm1(-1n)");
});

/** 11. Sparse array input */
test("11. Sparse array input", () => {
    const sparse: (number | undefined)[] = [0, , 1];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number | null }[];
    assertEqual(res[0].e, 0, "expm1(sparse[0]) should be 0");
    assertEqual(res[1].e, null, "expm1(sparse hole) should be null");
    assertApproxEqual(res[2].e as number, Math.E - 1, 1e-12, "expm1(sparse[2]) should be e - 1");
});

/** 12. TypedArray inputs (Int32Array, Float64Array, Float32Array) */
test("12. TypedArray inputs (Int32Array, Float64Array, Float32Array)", () => {
    const i32 = new Int32Array([0, 1, -1]);
    const f64 = new Float64Array([0, 1, Math.LN2]);
    const f32 = new Float32Array([0, 1, -1]);
    const df = $df.dataFrame({ i32, f64, f32 });
    const res = df.select([
        $df.col("i32").expm1().alias("e_i32"),
        $df.col("f64").expm1().alias("e_f64"),
        $df.col("f32").expm1().alias("e_f32")
    ]).toDicts() as { e_i32: number; e_f64: number; e_f32: number }[];
    assertEqual(res[0].e_i32, 0, "expm1 i32[0]");
    assertApproxEqual(res[1].e_i32, Math.E - 1, 1e-12, "expm1 i32[1]");
    assertApproxEqual(res[2].e_i32, 1 / Math.E - 1, 1e-12, "expm1 i32[2]");
    assertEqual(res[0].e_f64, 0, "expm1 f64[0]");
    assertApproxEqual(res[1].e_f64, Math.E - 1, 1e-12, "expm1 f64[1]");
    assertApproxEqual(res[2].e_f64, 1, 1e-12, "expm1 f64[2]");
    assertEqual(res[0].e_f32, 0, "expm1 f32[0]");
    assertApproxEqual(res[1].e_f32, Math.E - 1, 1e-6, "expm1 f32[1]");
});

/** 13. TypedArray subarray with non-zero byteOffset & backing buffer immutability */
test("13. TypedArray subarray with non-zero byteOffset & backing buffer immutability", () => {
    const backing = new Float64Array([99, 0, 1, 88]);
    const sub = backing.subarray(1, 3);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, 2, "subarray length should be 2");
    assertEqual(res[0].e, 0, "expm1(sub[0]) should be 0");
    assertApproxEqual(res[1].e, Math.E - 1, 1e-12, "expm1(sub[1]) should be e - 1");
    assertDeepEqual(Array.from(backing), [99, 0, 1, 88], "backing buffer must not be mutated");
});

/** 14. 0-row DataFrame preserves Float64 schema */
test("14. 0-row DataFrame preserves Float64 schema", () => {
    const df = $df.dataFrame({ val: [] }, { val: DataTypeRegistry.Float64 });
    const out = df.select([$df.col("val").expm1().alias("e")]);
    assertEqual(out.height, 0, "0-row DF height should be 0");
    assertEqual(out.schema.e, DataTypeRegistry.Float64, "0-row expm1 output schema should be Float64");
});

/** 15. 1-row DataFrame */
test("15. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, 1, "1-row DF length should be 1");
    assertApproxEqual(res[0].e, Math.E - 1, 1e-12, "expm1(1) on 1-row DF");
});

/** 16. slice() before expm1() */
test("16. slice() before expm1()", () => {
    const df = $df.dataFrame({ val: [10, 0, 1, 20] }).slice(1, 3);
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, 2, "sliced length should be 2");
    assertEqual(res[0].e, 0, "sliced expm1(0)");
    assertApproxEqual(res[1].e, Math.E - 1, 1e-12, "sliced expm1(1)");
});

/** 17. Empty filter() result */
test("17. Empty filter() result", () => {
    const df = $df.dataFrame({ val: [0, 1, 2] }).filter($df.col("val").gt(100));
    const out = df.select([$df.col("val").expm1().alias("e")]);
    assertEqual(out.height, 0, "empty filtered DF should have 0 rows");
    assertEqual(out.schema.e, DataTypeRegistry.Float64, "empty filtered schema should be Float64");
});

/** 18. Interleaved and null-key groupBy().agg() */
test("18. Interleaved and null-key groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["b", "a", null, "b", "a", null], val: [0, 1, Math.LN2, 0, 1, Math.LN2] });
    const res = df
        .groupBy("g")
        .agg($df.col("val").expm1().sum().alias("s"))
        .sort({ by: "g" })
        .toDicts() as { g: string | null; s: number }[];
    assertEqual(res.length, 3, "should have 3 groups");
    const byKey = new Map(res.map(r => [r.g, r.s]));
    assertApproxEqual(byKey.get("a") as number, 2 * (Math.E - 1), 1e-12, "group a sum of expm1");
    assertEqual(byKey.get("b"), 0, "group b sum of expm1");
    assertApproxEqual(byKey.get(null) as number, 2, 1e-12, "null group sum of expm1");
});

/** 19. Interleaved and null-key .over("g") window */
test("19. Interleaved and null-key .over(\"g\") window", () => {
    const df = $df.dataFrame({ g: ["b", "a", null, "b", "a"], val: [0, 1, Math.LN2, 0, 1] });
    const res = df
        .withColumns($df.col("val").expm1().sum().over("g").alias("ws"))
        .toDicts() as { g: string | null; ws: number }[];
    assertEqual(res[0].ws, 0, "row 0 group b window sum");
    assertApproxEqual(res[1].ws, 2 * (Math.E - 1), 1e-12, "row 1 group a window sum");
    assertApproxEqual(res[2].ws, 1, 1e-12, "row 2 null group window sum");
    assertEqual(res[3].ws, 0, "row 3 group b window sum");
    assertApproxEqual(res[4].ws, 2 * (Math.E - 1), 1e-12, "row 4 group a window sum");
});

/** 20. Multi-column .over(["g1", "g2"]) window */
test("20. Multi-column .over([\"g1\", \"g2\"]) window", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [Math.LN2, Math.LN2, 1, 0]
    });
    const res = df
        .withColumns($df.col("val").expm1().sum().over(["g1", "g2"]).alias("ws"))
        .toDicts() as { ws: number }[];
    assertApproxEqual(res[0].ws, 2, 1e-12, "group (a,1) row 0");
    assertApproxEqual(res[1].ws, 2, 1e-12, "group (a,1) row 1");
    assertApproxEqual(res[2].ws, Math.E - 1, 1e-12, "group (a,2) row 2");
    assertEqual(res[3].ws, 0, "group (b,1) row 3");
});

/** 21. Nested array evaluation with arr.eval() */
test("21. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 1], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().expm1()).alias("e")]).toDicts() as { e: number[] | null }[];
    assertEqual(res[0].e![0], 0, "arr.eval expm1(0)");
    assertApproxEqual(res[0].e![1], Math.E - 1, 1e-12, "arr.eval expm1(1)");
    assertDeepEqual(res[1].e, [], "arr.eval empty array");
    assertEqual(res[2].e, null, "arr.eval null");
});

/** 22. $df.lit().expm1() */
test("22. $df.lit().expm1()", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.select([$df.lit(1).expm1().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, 1, "lit expm1 collapses to 1 row in select()");
    assertApproxEqual(res[0].e, Math.E - 1, 1e-12, "lit(1).expm1() row 0");
});

/** 23. withColumns() overwrite in place */
test("23. withColumns() overwrite in place", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    const res = df.withColumns($df.col("val").expm1()).toDicts() as { val: number }[];
    assertEqual(res[0].val, 0, "withColumns overwrite row 0");
    assertApproxEqual(res[1].val, Math.E - 1, 1e-12, "withColumns overwrite row 1");
});

/** 24. Default unaliased column name preserved */
test("24. Default unaliased column name preserved", () => {
    const df = $df.dataFrame({ val: [0] });
    const out = df.select([$df.col("val").expm1()]);
    assertDeepEqual(out.columns, ["val"], "unaliased expm1 should keep column name 'val'");
});

/** 25. Missing column error cites "missing" */
test("25. Missing column error cites \"missing\"", () => {
    const df = $df.dataFrame({ val: [0] });
    let errMsg = "";
    try {
        df.select([$df.col("missing").expm1()]);
    } catch (e: any) {
        errMsg = String(e?.message ?? e);
    }
    assert(errMsg.includes("missing"), `error should cite "missing", got: ${errMsg}`);
});

/** 26. Cross-DataFrame expression reuse */
test("26. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").expm1().alias("e");
    const df1 = $df.dataFrame({ val: [0] });
    const df2 = $df.dataFrame({ val: [1] });
    const r1 = df1.select([expr]).toDicts() as { e: number }[];
    const r2 = df2.select([expr]).toDicts() as { e: number }[];
    assertEqual(r1[0].e, 0, "reused expr on df1");
    assertApproxEqual(r2[0].e, Math.E - 1, 1e-12, "reused expr on df2");
});

/** 27. Materialized source immutability */
test("27. Materialized source immutability", () => {
    const src = [0, 1, -1];
    const df = $df.dataFrame({ val: src });
    df.select([$df.col("val").expm1().alias("e")]).toDicts();
    assertDeepEqual(src, [0, 1, -1], "source array must remain unchanged");
    assertDeepEqual(df.toDicts(), [{ val: 0 }, { val: 1 }, { val: -1 }], "source DataFrame must remain unchanged");
});

/** 28. Full 10,000-row loop */
test("28. Full 10,000-row loop", () => {
    const n = 10_000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = (i % 10) * 0.5;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, n, "10k-row length should match");
    for (let i = 0; i < n; i++) {
        assertApproxEqual(res[i].e, Math.expm1(vals[i]), 1e-12, `10k-row mismatch at ${i}`);
    }
});

/** 29. Inverse identity log1p(expm1(x)) ≈ x */
test("29. Inverse identity log1p(expm1(x)) ≈ x", () => {
    const vals = [-5, -1, -1e-16, 0, 1e-16, 1, 5];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").expm1().log1p().alias("roundtrip")]).toDicts() as { roundtrip: number }[];
    for (let i = 0; i < vals.length; i++) {
        const tol = Math.abs(vals[i]) === 1e-16 ? 1e-30 : 1e-12;
        assertApproxEqual(res[i].roundtrip, vals[i], tol, `log1p(expm1(${vals[i]})) roundtrip`);
    }
});

/** 30. Non-finite and -0 inside Float64Array / Float32Array */
test("30. Non-finite and -0 inside Float64Array / Float32Array", () => {
    const f64 = new Float64Array([NaN, Infinity, -Infinity, -0]);
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ f64, f32 });
    const res = df.select([
        $df.col("f64").expm1().alias("e64"),
        $df.col("f32").expm1().alias("e32")
    ]).toDicts() as { e64: number; e32: number }[];
    assert(Number.isNaN(res[0].e64) && Number.isNaN(res[0].e32), "NaN in TypedArrays");
    assertEqual(res[1].e64, Infinity, "Infinity in f64");
    assertEqual(res[1].e32, Infinity, "Infinity in f32");
    assertEqual(res[2].e64, -1, "-Infinity in f64 -> -1");
    assertEqual(res[2].e32, -1, "-Infinity in f32 -> -1");
    assert(Object.is(res[3].e64, -0) && Object.is(res[3].e32, -0), "-0 in TypedArrays preserves -0");
});

/** 31. Empty TypedArrays preserve Float64 schema */
test("31. Empty TypedArrays preserve Float64 schema", () => {
    const df = $df.dataFrame({ f64: new Float64Array(0), i32: new Int32Array(0) });
    const out = df.select([
        $df.col("f64").expm1().alias("e64"),
        $df.col("i32").expm1().alias("ei32")
    ]);
    assertEqual(out.height, 0, "empty TypedArray height should be 0");
    assertEqual(out.schema.e64, DataTypeRegistry.Float64, "empty f64 expm1 schema");
    assertEqual(out.schema.ei32, DataTypeRegistry.Float64, "empty i32 expm1 schema");
});

/** 32. 4-byte Int32Array.subarray() */
test("32. 4-byte Int32Array.subarray()", () => {
    const backing = new Int32Array([99, 0, 1, 88]);
    const sub = backing.subarray(1, 3);
    assertEqual(sub.byteOffset, 4, "Int32Array subarray should have 4-byte offset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res[0].e, 0, "i32 sub expm1(0)");
    assertApproxEqual(res[1].e, Math.E - 1, 1e-12, "i32 sub expm1(1)");
});

/** 33. filter() on expm1() result */
test("33. filter() on expm1() result", () => {
    const df = $df.dataFrame({ val: [-1, 0, 1, 2] });
    const res = df.filter($df.col("val").expm1().gt(1)).toDicts() as { val: number }[];
    assertDeepEqual(res.map(r => r.val), [1, 2], "filter on expm1() > 1");
});

/** 34. Empty slice(2, 2) preserves Float64 schema */
test("34. Empty slice(2, 2) preserves Float64 schema", () => {
    const df = $df.dataFrame({ val: [0, 1, 2, 3] }).slice(2, 2);
    const out = df.select([$df.col("val").expm1().alias("e")]);
    assertEqual(out.height, 0, "empty slice height should be 0");
    assertEqual(out.schema.e, DataTypeRegistry.Float64, "empty slice expm1 schema");
});

/** 35. 0-row .over("g") window */
test("35. 0-row .over(\"g\") window", () => {
    const df = $df.dataFrame({ g: [], val: [] }, { g: DataTypeRegistry.Utf8, val: DataTypeRegistry.Float64 });
    const out = df.withColumns($df.col("val").expm1().sum().over("g").alias("ws"));
    assertEqual(out.height, 0, "0-row over() height should be 0");
    assertEqual(out.schema.ws, DataTypeRegistry.Float64, "0-row over() schema should be Float64");
});

/** 36. Multiple expm1() calls in one select */
test("36. Multiple expm1() calls in one select", () => {
    const df = $df.dataFrame({ a: [0], b: [1] });
    const res = df.select([
        $df.col("a").expm1().alias("ea"),
        $df.col("b").expm1().alias("eb")
    ]).toDicts() as { ea: number; eb: number }[];
    assertEqual(res[0].ea, 0, "first expm1 in select");
    assertApproxEqual(res[0].eb, Math.E - 1, 1e-12, "second expm1 in select");
});

/** 37. Pre-alias preservation before .expm1() */
test("37. Pre-alias preservation before .expm1()", () => {
    const df = $df.dataFrame({ val: [1] });
    const out = df.select([$df.col("val").alias("pre").expm1()]);
    assertDeepEqual(out.columns, ["pre"], "pre-alias should be preserved through .expm1()");
    assertApproxEqual((out.toDicts()[0] as { pre: number }).pre, Math.E - 1, 1e-12, "pre-aliased expm1 value");
});

console.log("expm1.test.ts passed!");
