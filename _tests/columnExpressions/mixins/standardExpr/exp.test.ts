import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/exp.test.ts...");

/** 1. Standard values (0, 1, -1, Math.LN2) */
test("1. Standard values (0, 1, -1, Math.LN2)", () => {
    const df = $df.dataFrame({ val: [0, 1, -1, Math.LN2] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res[0].e, 1, "exp(0) should be 1");
    assertApproxEqual(res[1].e, Math.E, 1e-12, "exp(1) should be e");
    assertApproxEqual(res[2].e, 1 / Math.E, 1e-12, "exp(-1) should be 1/e");
    assertApproxEqual(res[3].e, 2, 1e-12, "exp(Math.LN2) should be 2");
});

/** 2. Negative zero (-0) yields +1 */
test("2. Negative zero (-0) yields +1", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assert(Object.is(res[0].e, 1), `exp(-0) should be +1, got ${res[0].e}`);
});

/** 3. Overflow exact bracket (709 finite vs 710 Infinity) */
test("3. Overflow exact bracket (709 finite vs 710 Infinity)", () => {
    const df = $df.dataFrame({ val: [709, 710, 711] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assert(Number.isFinite(res[0].e) && res[0].e === Math.exp(709), `exp(709) should be finite ${Math.exp(709)}, got ${res[0].e}`);
    assertEqual(res[1].e, Infinity, "exp(710) should overflow to Infinity");
    assertEqual(res[2].e, Infinity, "exp(711) should overflow to Infinity");
});

/** 4. Underflow exact bracket (-745 subnormal vs -746 +0) */
test("4. Underflow exact bracket (-745 subnormal vs -746 +0)", () => {
    const df = $df.dataFrame({ val: [-745, -746] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assert(res[0].e > 0 && res[0].e === Math.exp(-745), `exp(-745) should be subnormal positive, got ${res[0].e}`);
    assert(Object.is(res[1].e, 0), `exp(-746) should underflow to +0, got ${res[1].e}`);
});

/** 5. IEEE-754 special floats (NaN, Infinity, -Infinity) */
test("5. IEEE-754 special floats (NaN, Infinity, -Infinity)", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assert(Number.isNaN(res[0].e), `exp(NaN) should be NaN, got ${res[0].e}`);
    assertEqual(res[1].e, Infinity, "exp(Infinity) should be Infinity");
    assert(Object.is(res[2].e, 0), `exp(-Infinity) should be +0, got ${res[2].e}`);
});

/** 6. null and undefined inputs evaluate to null */
test("6. null and undefined inputs evaluate to null", () => {
    const df = $df.dataFrame({ val: [null, undefined, 0] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number | null }[];
    assertEqual(res[0].e, null, "exp(null) should be null");
    assertEqual(res[1].e, null, "exp(undefined) should be null");
    assertEqual(res[2].e, 1, "exp(0) should be 1");
});

/** 7. All-null column preserves nulls */
test("7. All-null column preserves nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number | null }[];
    assertDeepEqual(res.map(r => r.e), [null, null, null], "all-null exp should return all nulls");
});

/** 8. Extended non-numeric coercion guards */
test("8. Extended non-numeric coercion guards", () => {
    const df = $df.dataFrame({
        val: ["", "-42", "0", "Infinity", "NaN", "__proto__", false, true, new Date(0), new Date("invalid"), { valueOf: () => 0 }, {}, [], null]
    });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number | null }[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].e, null, `exp coercion guard at index ${i} should be null`);
    }
});

/** 9. BigInt inputs are handled */
test("9. BigInt inputs are handled", () => {
    const df = $df.dataFrame({ val: [0n, 1n, -1n] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res[0].e, 1, "exp(0n) should be 1");
    assertApproxEqual(res[1].e, Math.E, 1e-12, "exp(1n) should be e");
    assertApproxEqual(res[2].e, 1 / Math.E, 1e-12, "exp(-1n) should be 1/e");
});

/** 10. Sparse array input */
test("10. Sparse array input", () => {
    const sparse: (number | undefined)[] = [0, , 1];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number | null }[];
    assertEqual(res[0].e, 1, "exp(sparse[0]) should be 1");
    assertEqual(res[1].e, null, "exp(sparse hole) should be null");
    assertApproxEqual(res[2].e as number, Math.E, 1e-12, "exp(sparse[2]) should be e");
});

/** 11. TypedArray inputs (Int32Array, Float64Array, Float32Array) */
test("11. TypedArray inputs (Int32Array, Float64Array, Float32Array)", () => {
    const i32 = new Int32Array([0, 1, -1]);
    const f64 = new Float64Array([0, 1, Math.LN2]);
    const f32 = new Float32Array([0, 1, -1]);
    const df = $df.dataFrame({ i32, f64, f32 });
    const res = df.select([
        $df.col("i32").exp().alias("e_i32"),
        $df.col("f64").exp().alias("e_f64"),
        $df.col("f32").exp().alias("e_f32")
    ]).toDicts() as { e_i32: number; e_f64: number; e_f32: number }[];
    assertEqual(res[0].e_i32, 1, "exp i32[0]");
    assertApproxEqual(res[1].e_i32, Math.E, 1e-12, "exp i32[1]");
    assertApproxEqual(res[2].e_i32, 1 / Math.E, 1e-12, "exp i32[2]");
    assertEqual(res[0].e_f64, 1, "exp f64[0]");
    assertApproxEqual(res[1].e_f64, Math.E, 1e-12, "exp f64[1]");
    assertApproxEqual(res[2].e_f64, 2, 1e-12, "exp f64[2]");
    assertEqual(res[0].e_f32, 1, "exp f32[0]");
    assertApproxEqual(res[1].e_f32, Math.E, 1e-6, "exp f32[1]");
});

/** 12. TypedArray subarray with non-zero byteOffset & backing buffer immutability */
test("12. TypedArray subarray with non-zero byteOffset & backing buffer immutability", () => {
    const backing = new Float64Array([99, 0, 1, 88]);
    const sub = backing.subarray(1, 3);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, 2, "subarray length should be 2");
    assertEqual(res[0].e, 1, "exp(sub[0]) should be 1");
    assertApproxEqual(res[1].e, Math.E, 1e-12, "exp(sub[1]) should be e");
    assertDeepEqual(Array.from(backing), [99, 0, 1, 88], "backing buffer must not be mutated");
});

/** 13. 0-row DataFrame preserves Float64 schema */
test("13. 0-row DataFrame preserves Float64 schema", () => {
    const df = $df.dataFrame({ val: [] }, { val: DataTypeRegistry.Float64 });
    const out = df.select([$df.col("val").exp().alias("e")]);
    assertEqual(out.height, 0, "0-row DF height should be 0");
    assertEqual(out.schema.e, DataTypeRegistry.Float64, "0-row exp output schema should be Float64");
});

/** 14. 1-row DataFrame */
test("14. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, 1, "1-row DF length should be 1");
    assertApproxEqual(res[0].e, Math.E, 1e-12, "exp(1) on 1-row DF");
});

/** 15. slice() before exp() */
test("15. slice() before exp()", () => {
    const df = $df.dataFrame({ val: [10, 0, 1, 20] }).slice(1, 3);
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, 2, "sliced length should be 2");
    assertEqual(res[0].e, 1, "sliced exp(0)");
    assertApproxEqual(res[1].e, Math.E, 1e-12, "sliced exp(1)");
});

/** 16. Empty filter() result */
test("16. Empty filter() result", () => {
    const df = $df.dataFrame({ val: [0, 1, 2] }).filter($df.col("val").gt(100));
    const out = df.select([$df.col("val").exp().alias("e")]);
    assertEqual(out.height, 0, "empty filtered DF should have 0 rows");
    assertEqual(out.schema.e, DataTypeRegistry.Float64, "empty filtered schema should be Float64");
});

/** 17. Interleaved and null-key groupBy().agg() */
test("17. Interleaved and null-key groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["b", "a", null, "b", "a", null], val: [0, 1, 0, 0, 1, 0] });
    const res = df
        .groupBy("g")
        .agg($df.col("val").exp().sum().alias("s"))
        .sort({ by: "g" })
        .toDicts() as { g: string | null; s: number }[];
    assertEqual(res.length, 3, "should have 3 groups");
    const byKey = new Map(res.map(r => [r.g, r.s]));
    assertApproxEqual(byKey.get("a") as number, 2 * Math.E, 1e-12, "group a sum of exp");
    assertEqual(byKey.get("b"), 2, "group b sum of exp");
    assertEqual(byKey.get(null), 2, "null group sum of exp");
});

/** 18. Interleaved and null-key .over("g") window */
test("18. Interleaved and null-key .over(\"g\") window", () => {
    const df = $df.dataFrame({ g: ["b", "a", null, "b", "a"], val: [0, 1, 0, 0, 1] });
    const res = df
        .withColumns($df.col("val").exp().sum().over("g").alias("ws"))
        .toDicts() as { g: string | null; ws: number }[];
    assertEqual(res[0].ws, 2, "row 0 group b window sum");
    assertApproxEqual(res[1].ws, 2 * Math.E, 1e-12, "row 1 group a window sum");
    assertEqual(res[2].ws, 1, "row 2 null group window sum");
    assertEqual(res[3].ws, 2, "row 3 group b window sum");
    assertApproxEqual(res[4].ws, 2 * Math.E, 1e-12, "row 4 group a window sum");
});

/** 19. Multi-column .over(["g1", "g2"]) window */
test("19. Multi-column .over([\"g1\", \"g2\"]) window", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [0, 0, 1, 0]
    });
    const res = df
        .withColumns($df.col("val").exp().sum().over(["g1", "g2"]).alias("ws"))
        .toDicts() as { ws: number }[];
    assertEqual(res[0].ws, 2, "group (a,1) row 0");
    assertEqual(res[1].ws, 2, "group (a,1) row 1");
    assertApproxEqual(res[2].ws, Math.E, 1e-12, "group (a,2) row 2");
    assertEqual(res[3].ws, 1, "group (b,1) row 3");
});

/** 20. Nested array evaluation with arr.eval() */
test("20. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 1], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().exp()).alias("e")]).toDicts() as { e: number[] | null }[];
    assertEqual(res[0].e![0], 1, "arr.eval exp(0)");
    assertApproxEqual(res[0].e![1], Math.E, 1e-12, "arr.eval exp(1)");
    assertDeepEqual(res[1].e, [], "arr.eval empty array");
    assertEqual(res[2].e, null, "arr.eval null");
});

/** 21. $df.lit().exp() */
test("21. $df.lit().exp()", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.select([$df.lit(1).exp().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, 1, "lit exp collapses to 1 row in select()");
    assertApproxEqual(res[0].e, Math.E, 1e-12, "lit(1).exp() row 0");
});

/** 22. withColumns() overwrite in place */
test("22. withColumns() overwrite in place", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    const res = df.withColumns($df.col("val").exp()).toDicts() as { val: number }[];
    assertEqual(res[0].val, 1, "withColumns overwrite row 0");
    assertApproxEqual(res[1].val, Math.E, 1e-12, "withColumns overwrite row 1");
});

/** 23. Default unaliased column name preserved */
test("23. Default unaliased column name preserved", () => {
    const df = $df.dataFrame({ val: [0] });
    const out = df.select([$df.col("val").exp()]);
    assertDeepEqual(out.columns, ["val"], "unaliased exp should keep column name 'val'");
});

/** 24. Missing column error cites "missing" */
test("24. Missing column error cites \"missing\"", () => {
    const df = $df.dataFrame({ val: [0] });
    let errMsg = "";
    try {
        df.select([$df.col("missing").exp()]);
    } catch (e: any) {
        errMsg = String(e?.message ?? e);
    }
    assert(errMsg.includes("missing"), `error should cite "missing", got: ${errMsg}`);
});

/** 25. Cross-DataFrame expression reuse */
test("25. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").exp().alias("e");
    const df1 = $df.dataFrame({ val: [0] });
    const df2 = $df.dataFrame({ val: [1] });
    const r1 = df1.select([expr]).toDicts() as { e: number }[];
    const r2 = df2.select([expr]).toDicts() as { e: number }[];
    assertEqual(r1[0].e, 1, "reused expr on df1");
    assertApproxEqual(r2[0].e, Math.E, 1e-12, "reused expr on df2");
});

/** 26. Materialized source immutability */
test("26. Materialized source immutability", () => {
    const src = [0, 1, -1];
    const df = $df.dataFrame({ val: src });
    df.select([$df.col("val").exp().alias("e")]).toDicts();
    assertDeepEqual(src, [0, 1, -1], "source array must remain unchanged");
    assertDeepEqual(df.toDicts(), [{ val: 0 }, { val: 1 }, { val: -1 }], "source DataFrame must remain unchanged");
});

/** 27. Full 10,000-row loop */
test("27. Full 10,000-row loop", () => {
    const n = 10_000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = (i % 10) * 0.5;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res.length, n, "10k-row length should match");
    for (let i = 0; i < n; i++) {
        assertApproxEqual(res[i].e, Math.exp(vals[i]), 1e-12, `10k-row mismatch at ${i}`);
    }
});

/** 28. Inverse identity log(exp(x)) ≈ x */
test("28. Inverse identity log(exp(x)) ≈ x", () => {
    const vals = [-5, -1, 0, 1, 5];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").exp().log().alias("roundtrip")]).toDicts() as { roundtrip: number }[];
    for (let i = 0; i < vals.length; i++) {
        assertApproxEqual(res[i].roundtrip, vals[i], 1e-12, `log(exp(${vals[i]})) roundtrip`);
    }
});

/** 29. Non-finite and -0 inside Float64Array / Float32Array */
test("29. Non-finite and -0 inside Float64Array / Float32Array", () => {
    const f64 = new Float64Array([NaN, Infinity, -Infinity, -0]);
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ f64, f32 });
    const res = df.select([
        $df.col("f64").exp().alias("e64"),
        $df.col("f32").exp().alias("e32")
    ]).toDicts() as { e64: number; e32: number }[];
    assert(Number.isNaN(res[0].e64) && Number.isNaN(res[0].e32), "NaN in TypedArrays");
    assertEqual(res[1].e64, Infinity, "Infinity in f64");
    assertEqual(res[1].e32, Infinity, "Infinity in f32");
    assert(Object.is(res[2].e64, 0) && Object.is(res[2].e32, 0), "-Infinity in TypedArrays -> +0");
    assert(Object.is(res[3].e64, 1) && Object.is(res[3].e32, 1), "-0 in TypedArrays -> +1");
});

/** 30. Empty TypedArrays preserve Float64 schema */
test("30. Empty TypedArrays preserve Float64 schema", () => {
    const df = $df.dataFrame({ f64: new Float64Array(0), i32: new Int32Array(0) });
    const out = df.select([
        $df.col("f64").exp().alias("e64"),
        $df.col("i32").exp().alias("ei32")
    ]);
    assertEqual(out.height, 0, "empty TypedArray height should be 0");
    assertEqual(out.schema.e64, DataTypeRegistry.Float64, "empty f64 exp schema");
    assertEqual(out.schema.ei32, DataTypeRegistry.Float64, "empty i32 exp schema");
});

/** 31. 4-byte Int32Array.subarray() */
test("31. 4-byte Int32Array.subarray()", () => {
    const backing = new Int32Array([99, 0, 1, 88]);
    const sub = backing.subarray(1, 3);
    assertEqual(sub.byteOffset, 4, "Int32Array subarray should have 4-byte offset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").exp().alias("e")]).toDicts() as { e: number }[];
    assertEqual(res[0].e, 1, "i32 sub exp(0)");
    assertApproxEqual(res[1].e, Math.E, 1e-12, "i32 sub exp(1)");
});

/** 32. filter() on exp() result */
test("32. filter() on exp() result", () => {
    const df = $df.dataFrame({ val: [-1, 0, 1, 2] });
    const res = df.filter($df.col("val").exp().gt(2)).toDicts() as { val: number }[];
    assertDeepEqual(res.map(r => r.val), [1, 2], "filter on exp() > 2");
});

/** 33. Empty slice(2, 2) preserves Float64 schema */
test("33. Empty slice(2, 2) preserves Float64 schema", () => {
    const df = $df.dataFrame({ val: [0, 1, 2, 3] }).slice(2, 2);
    const out = df.select([$df.col("val").exp().alias("e")]);
    assertEqual(out.height, 0, "empty slice height should be 0");
    assertEqual(out.schema.e, DataTypeRegistry.Float64, "empty slice exp schema");
});

/** 34. 0-row .over("g") window */
test("34. 0-row .over(\"g\") window", () => {
    const df = $df.dataFrame({ g: [], val: [] }, { g: DataTypeRegistry.Utf8, val: DataTypeRegistry.Float64 });
    const out = df.withColumns($df.col("val").exp().sum().over("g").alias("ws"));
    assertEqual(out.height, 0, "0-row over() height should be 0");
    assertEqual(out.schema.ws, DataTypeRegistry.Float64, "0-row over() schema should be Float64");
});

/** 35. Multiple exp() calls in one select */
test("35. Multiple exp() calls in one select", () => {
    const df = $df.dataFrame({ a: [0], b: [1] });
    const res = df.select([
        $df.col("a").exp().alias("ea"),
        $df.col("b").exp().alias("eb")
    ]).toDicts() as { ea: number; eb: number }[];
    assertEqual(res[0].ea, 1, "first exp in select");
    assertApproxEqual(res[0].eb, Math.E, 1e-12, "second exp in select");
});

/** 36. Pre-alias preservation before .exp() */
test("36. Pre-alias preservation before .exp()", () => {
    const df = $df.dataFrame({ val: [1] });
    const out = df.select([$df.col("val").alias("pre").exp()]);
    assertDeepEqual(out.columns, ["pre"], "pre-alias should be preserved through .exp()");
    assertApproxEqual((out.toDicts()[0] as { pre: number }).pre, Math.E, 1e-12, "pre-aliased exp value");
});

console.log("exp.test.ts passed!");
