import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cosh.test.ts...");

/** 1. Standard values */
test("1. Standard values", () => {
    const df = $df.dataFrame({ val: [0, 1, -1, 2, -5.5, 4.88] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "cosh(0) should be 1");
    assertApproxEqual(res[1].c, Math.cosh(1), 1e-12, "cosh(1)");
    assertApproxEqual(res[2].c, Math.cosh(-1), 1e-12, "cosh(-1)");
    assertApproxEqual(res[3].c, Math.cosh(2), 1e-12, "cosh(2)");
    assertApproxEqual(res[4].c, Math.cosh(-5.5), 1e-12, "cosh(-5.5)");
    assertApproxEqual(res[5].c, Math.cosh(4.88), 1e-12, "cosh(4.88)");
});

/** 2. Even-function symmetry: cosh(-x) === cosh(x) */
test("2. Even-function symmetry: cosh(-x) === cosh(x)", () => {
    const xs = [0.1, 0.7, 1.2345, 2.5, 10.5, -3.2];
    const df = $df.dataFrame({ pos: xs, neg: xs.map(x => -x) });
    const res = df.select([
        $df.col("pos").cosh().alias("cp"),
        $df.col("neg").cosh().alias("cn")
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertEqual(res[i].cp, res[i].cn, `cosh(-x) === cosh(x) at index ${i}`);
    }
});

/** 3. Zero and negative zero */
test("3. Zero and negative zero", () => {
    const df = $df.dataFrame({ val: [0, -0] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, 1), `cosh(0) should be 1, got ${res[0].c}`);
    assert(Object.is(res[1].c, 1), `cosh(-0) should be 1, got ${res[1].c}`);
});

/** 4. NaN, Infinity, -Infinity */
test("4. NaN, Infinity, -Infinity", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assert(Number.isNaN(res[0].c), `cosh(NaN) should be NaN, got ${res[0].c}`);
    assertEqual(res[1].c, Infinity, `cosh(Infinity) should be Infinity, got ${res[1].c}`);
    assertEqual(res[2].c, Infinity, `cosh(-Infinity) should be Infinity, got ${res[2].c}`);
});

/** 5. Overflow boundary: finite 710/710.47 vs Infinity at 710.48/711/MAX_VALUE */
test("5. Overflow boundary: finite 710/710.47 vs Infinity at 710.48/711/MAX_VALUE", () => {
    const finiteInputs = [710, -710, 710.47, -710.47];
    const infInputs = [710.48, -710.48, 711, -711, Number.MAX_VALUE, -Number.MAX_VALUE];
    const dfFinite = $df.dataFrame({ val: finiteInputs });
    const resFinite = dfFinite.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 0; i < finiteInputs.length; i++) {
        const got = resFinite[i].c;
        const exp = Math.cosh(finiteInputs[i]);
        assert(Number.isFinite(got), `cosh(${finiteInputs[i]}) should be finite, got ${got}`);
        assert(Math.abs(got - exp) / exp <= 1e-12, `cosh(${finiteInputs[i]}) rel error too high: got ${got}, exp ${exp}`);
    }
    const dfInf = $df.dataFrame({ val: infInputs });
    const resInf = dfInf.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 0; i < infInputs.length; i++) {
        assertEqual(resInf[i].c, Infinity, `cosh(${infInputs[i]}) should overflow to +Infinity`);
    }
});

/** 6. Subnormal value (Number.MIN_VALUE) */
test("6. Subnormal value (Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, -Number.MIN_VALUE] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "cosh(Number.MIN_VALUE) should be 1");
    assertEqual(res[1].c, 1, "cosh(-Number.MIN_VALUE) should be 1");
});

/** 7. null and undefined inputs */
test("7. null and undefined inputs", () => {
    const df = $df.dataFrame({ val: [0, null, undefined, 1] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "cosh(0) should be 1");
    assertEqual(res[1].c, null, "cosh(null) should be null");
    assertEqual(res[2].c, null, "cosh(undefined) should be null");
    assertApproxEqual(res[3].c, Math.cosh(1), 1e-12, "cosh(1)");
});

/** 8. All-null column */
test("8. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [null, null, null], "all-null column should yield all nulls");
});

/** 9. Non-numeric coercion guards */
test("9. Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "0", "-42", false, true, new Date("invalid"), {}, [], null] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `cosh coercion guard ${i} should be strictly null, got ${res[i].c}`);
    }
});

/** 10. BigInt input coerces to number before calling Math.cosh */
test("10. BigInt input coerces to number before calling Math.cosh", () => {
    const df = $df.dataFrame({ val: [0n, 1n, -1n, null] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "cosh(0n)");
    assertApproxEqual(res[1].c, Math.cosh(1), 1e-12, "cosh(1n)");
    assertApproxEqual(res[2].c, Math.cosh(-1), 1e-12, "cosh(-1n)");
    assertEqual(res[3].c, null, "cosh(null)");
});

/** 11. TypedArray inputs (Int32Array, Float64Array, Float32Array) */
test("11. TypedArray inputs (Int32Array, Float64Array, Float32Array)", () => {
    const i32 = new Int32Array([0, 1, -2]);
    const f64 = new Float64Array([0, 1, 2]);
    const f32 = new Float32Array([0, 0.5, -0.5]);
    const df = $df.dataFrame({ i32, f64, f32 });
    const res = df.select([
        $df.col("i32").cosh().alias("c_i32"),
        $df.col("f64").cosh().alias("c_f64"),
        $df.col("f32").cosh().alias("c_f32")
    ]).toDicts() as any[];
    assertEqual(res[0].c_i32, 1, "Int32Array cosh(0)");
    assertApproxEqual(res[1].c_i32, Math.cosh(1), 1e-12, "Int32Array cosh(1)");
    assertApproxEqual(res[2].c_i32, Math.cosh(-2), 1e-12, "Int32Array cosh(-2)");
    assertEqual(res[0].c_f64, 1, "Float64Array cosh(0)");
    assertApproxEqual(res[1].c_f64, Math.cosh(1), 1e-12, "Float64Array cosh(1)");
    assertApproxEqual(res[2].c_f64, Math.cosh(2), 1e-12, "Float64Array cosh(2)");
    assertEqual(res[0].c_f32, 1, "Float32Array cosh(0)");
    assertApproxEqual(res[1].c_f32, Math.cosh(0.5), 1e-6, "Float32Array cosh(0.5)");
    assertApproxEqual(res[2].c_f32, Math.cosh(-0.5), 1e-6, "Float32Array cosh(-0.5)");
});

/** 12. TypedArray subarray with non-zero byteOffset */
test("12. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([99, 0, 1, 2, 42]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 3, "subarray length should be 3");
    assertEqual(res[0].c, 1, "subarray cosh(0)");
    assertApproxEqual(res[1].c, Math.cosh(1), 1e-12, "subarray cosh(1)");
    assertApproxEqual(res[2].c, Math.cosh(2), 1e-12, "subarray cosh(2)");
    assertDeepEqual(Array.from(backing), [99, 0, 1, 2, 42], "subarray backing buffer unmodified");
});

/** 13. 0-row DataFrame verifies Float64 schema */
test("13. 0-row DataFrame verifies Float64 schema", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const out = df.select([$df.col("val").cosh().alias("c")]);
    assertEqual(out.height, 0, "0-row DataFrame height should be 0");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "0-row cosh schema should be Float64");
});

/** 14. 1-row DataFrame */
test("14. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 1, "1-row DataFrame length should be 1");
    assertApproxEqual(res[0].c, Math.cosh(1), 1e-12, "1-row cosh(1)");
});

/** 15. slice() interaction */
test("15. slice() interaction", () => {
    const df = $df.dataFrame({ val: [0, 1, 2, 3] });
    const res = df.slice(1, 3).select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) length should be 2");
    assertApproxEqual(res[0].c, Math.cosh(1), 1e-12, "sliced row 0 cosh(1)");
    assertApproxEqual(res[1].c, Math.cosh(2), 1e-12, "sliced row 1 cosh(2)");
});

/** 16. Empty filter() interaction */
test("16. Empty filter() interaction", () => {
    const df = $df.dataFrame({ val: [0, 1, 2] });
    const out = df.filter($df.col("val").gt(100)).select([$df.col("val").cosh().alias("c")]);
    assertEqual(out.height, 0, "empty filter height should be 0");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "empty filter cosh schema should be Float64");
});

/** 17. Interleaved groupBy().agg() */
test("17. Interleaved groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], val: [0, 1, 0, 1] });
    const res = df.groupBy("g").agg($df.col("val").cosh().sum().alias("s")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy should have 2 groups");
    assertEqual(res[0].g, "a", "first group sorted should be a");
    assertApproxEqual(res[0].s, 2 * Math.cosh(1), 1e-12, "group a sum");
    assertEqual(res[1].g, "b", "second group sorted should be b");
    assertApproxEqual(res[1].s, 2, 1e-12, "group b sum");
});

/** 18. Interleaved and null-key .over("g") */
test("18. Interleaved and null-key .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["b", null, "a", "b", null], val: [0, 1, 2, 0, 1] });
    const res = df.select([
        $df.col("g"),
        $df.col("val").cosh().sum().over("g").alias("win")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].win, 2, 1e-12, "group b window sum");
    assertApproxEqual(res[1].win, 2 * Math.cosh(1), 1e-12, "null group window sum");
    assertApproxEqual(res[2].win, Math.cosh(2), 1e-12, "group a window sum");
    assertApproxEqual(res[3].win, 2, 1e-12, "group b window sum row 3");
    assertApproxEqual(res[4].win, 2 * Math.cosh(1), 1e-12, "null group window sum row 4");
});

/** 19. Nested array evaluation with arr.eval() */
test("19. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 1], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().cosh()).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c[0], 1, "arr.eval cosh(0)");
    assertApproxEqual(res[0].c[1], Math.cosh(1), 1e-12, "arr.eval cosh(1)");
    assert(Array.isArray(res[1].c) && res[1].c.length === 0, "arr.eval empty array");
    assertEqual(res[2].c, null, "arr.eval null");
});

/** 20. Literal input via $df.lit() */
test("20. Literal input via $df.lit()", () => {
    const df = $df.dataFrame({ a: [10, 20] });
    const res = df.select([$df.lit(1).cosh().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(1).cosh() in select() returns 1 row");
    assertApproxEqual(res[0].c, Math.cosh(1), 1e-12, "lit(1).cosh() row 0");
});

/** 21. Default unaliased column name */
test("21. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [0] });
    const out = df.select([$df.col("val").cosh()]);
    assertDeepEqual(out.columns, ["val"], "default unaliased column name should be ['val']");
    assertEqual((out.toDicts() as any[])[0].val, 1, "default unaliased cosh(0) should be 1");
});

/** 22. Missing column throws error citing "missing" */
test("22. Missing column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [0] });
    let msg = "";
    try {
        df.select([$df.col("missing").cosh()]);
    } catch (err: any) {
        msg = String(err?.message ?? err);
    }
    assert(msg.includes("missing"), `expected error citing 'missing', got: ${msg}`);
});

/** 23. Cross-DataFrame expression reuse */
test("23. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").cosh().alias("c");
    const df1 = $df.dataFrame({ val: [0] });
    const df2 = $df.dataFrame({ val: [1] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].c, 1, "reused expr on df1");
    assertApproxEqual(r2[0].c, Math.cosh(1), 1e-12, "reused expr on df2");
});

/** 24. Source immutability */
test("24. Source immutability", () => {
    const f64 = new Float64Array([0, 1, 2]);
    const plain = [0, 1, 2];
    const df = $df.dataFrame({ f64, plain });
    df.select([$df.col("f64").cosh().alias("c1"), $df.col("plain").cosh().alias("c2")]).toDicts();
    assertDeepEqual(Array.from(f64), [0, 1, 2], "source Float64Array unchanged");
    assertDeepEqual(plain, [0, 1, 2], "source plain JS array unchanged");
    const orig = df.toDicts() as any[];
    assertDeepEqual(orig.map(r => r.f64), [0, 1, 2], "source df f64 column unchanged");
    assertDeepEqual(orig.map(r => r.plain), [0, 1, 2], "source df plain column unchanged");
});

/** 25. 10,000-row loop correctness */
test("25. 10,000-row loop correctness", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = (i - 5000) * 0.001;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "10k row length");
    for (let i = 0; i < n; i++) {
        assertApproxEqual(res[i].c, Math.cosh(vals[i]), 1e-12, `10k row ${i}`);
    }
});

/** 26. Lower-bound c >= 1 on finite inputs and +Infinity (never -Infinity) on overflow */
test("26. Lower-bound c >= 1 on finite inputs and +Infinity (never -Infinity) on overflow", () => {
    const xs = [-1000, -711, -100, -1, -1e-8, -0, 0, 1e-8, 1, 100, 711, 1000];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        const c = res[i].c;
        assert(c >= 1, `cosh(${xs[i]}) must be >= 1, got ${c}`);
        assert(c !== -Infinity, `cosh(${xs[i]}) must never be -Infinity`);
        if (!Number.isFinite(c)) {
            assertEqual(c, Infinity, `overflow cosh(${xs[i]}) must be +Infinity`);
        }
    }
});

/** 27. Small-angle precision */
test("27. Small-angle precision", () => {
    const xs = [1e-8, -1e-8, 1e-7, 1e-4];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].c, Math.cosh(xs[i]), 1e-15, `small-angle cosh(${xs[i]})`);
    }
});

/** 28. Relative tolerance for large finite inputs */
test("28. Relative tolerance for large finite inputs", () => {
    const xs = [20, 50, 100, 700, 710];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        const got = res[i].c;
        const exp = Math.cosh(xs[i]);
        assert(Number.isFinite(got), `cosh(${xs[i]}) should be finite`);
        assert(Math.abs(got - exp) / exp <= 1e-12, `cosh(${xs[i]}) rel error too high: got ${got}, exp ${exp}`);
    }
});

/** 29. Double-angle identity: cosh(2x) ≈ 2*cosh(x)^2 - 1 */
{
    const xs = [0.5, 1.5, 3];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([
        $df.col("val").cosh().alias("c1"),
        $df.col("val").mul(2).cosh().alias("c2")
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        const rhs = 2 * res[i].c1 * res[i].c1 - 1;
        assert(Math.abs(res[i].c2 - rhs) / rhs <= 1e-12, `double-angle identity failed for x=${xs[i]}`);
    }
}

/** 30. Monotonicity on non-negative inputs */
test("30. Monotonicity on non-negative inputs", () => {
    const xs = [0, 0.5, 1, 2, 10, 100, 710];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 1; i < xs.length; i++) {
        assert(res[i].c > res[i - 1].c, `cosh should be strictly increasing: ${xs[i - 1]} -> ${xs[i]}`);
    }
});

/** 31. Extended coercion guards */
test("31. Extended coercion guards", () => {
    const df = $df.dataFrame({
        val: [new Date(0), { valueOf: () => 0 }, "Infinity", "NaN", "1e3", "  0  ", "__proto__"]
    });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `extended coercion guard ${i} should be strictly null, got ${res[i].c}`);
    }
});

/** 32. Sparse JS array */
test("32. Sparse JS array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [0, , 1];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "sparse[0] cosh(0)");
    assert(Object.is(res[1].c, null), `sparse[1] hole should be null, got ${res[1].c}`);
    assertApproxEqual(res[2].c, Math.cosh(1), 1e-12, "sparse[2] cosh(1)");
});

/** 33. Non-finite values, -0, and 89/90 in Float64Array/Float32Array */
test("33. Non-finite values, -0, and 89/90 in Float64Array/Float32Array", () => {
    const f64 = new Float64Array([NaN, Infinity, -Infinity, -0, 89, 90]);
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0, 89, 90]);
    const df = $df.dataFrame({ f64, f32 });
    const res = df.select([
        $df.col("f64").cosh().alias("c64"),
        $df.col("f32").cosh().alias("c32")
    ]).toDicts() as any[];
    assert(Number.isNaN(res[0].c64), "f64 cosh(NaN)");
    assertEqual(res[1].c64, Infinity, "f64 cosh(Infinity)");
    assertEqual(res[2].c64, Infinity, "f64 cosh(-Infinity)");
    assert(Object.is(res[3].c64, 1), "f64 cosh(-0)");
    assert(Math.abs(res[4].c64 - Math.cosh(89)) / Math.cosh(89) <= 1e-12, "f64 cosh(89)");
    assert(Math.abs(res[5].c64 - Math.cosh(90)) / Math.cosh(90) <= 1e-12, "f64 cosh(90)");
    assert(Number.isNaN(res[0].c32), "f32 cosh(NaN)");
    assertEqual(res[1].c32, Infinity, "f32 cosh(Infinity)");
    assertEqual(res[2].c32, Infinity, "f32 cosh(-Infinity)");
    assert(Object.is(res[3].c32, 1), "f32 cosh(-0)");
    assert(Math.abs(res[4].c32 - Math.cosh(89)) / Math.cosh(89) <= 1e-6, "f32 cosh(89)");
    assert(Math.abs(res[5].c32 - Math.cosh(90)) / Math.cosh(90) <= 1e-6, "f32 cosh(90)");
});

/** 34. $df.lit() edge cases (711 and on 0-row DF) */
test("34. $df.lit() edge cases (711 and on 0-row DF)", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.lit(711).cosh().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(711).cosh() in select() returns 1 row");
    assertEqual(res[0].c, Infinity, "lit(711).cosh() row 0");
    const empty = $df.dataFrame({ a: [] as number[] });
    const outEmpty = empty.select([$df.lit(1).cosh().alias("c")]);
    assertEqual(outEmpty.height, 1, "lit(1).cosh() on 0-row DF height");
    assertEqual(outEmpty.schema.c, DataTypeRegistry.Float64, "lit(1).cosh() on 0-row DF schema");
});

/** 35. Empty slice df.slice(2, 2) and 0-row groupBy */
test("35. Empty slice df.slice(2, 2) and 0-row groupBy", () => {
    const df = $df.dataFrame({ g: ["a", "b", "c"], val: [0, 1, 2] });
    const sliced = df.slice(2, 2).select([$df.col("val").cosh().alias("c")]);
    assertEqual(sliced.height, 0, "slice(2, 2) height should be 0");
    assertEqual(sliced.schema.c, DataTypeRegistry.Float64, "slice(2, 2) schema should be Float64");
    const grouped = df.slice(2, 2).groupBy("g").agg($df.col("val").cosh().sum().alias("s"));
    assertEqual(grouped.height, 0, "0-row groupBy height should be 0");
});

/** 36. null group key in groupBy("g") and multi-column .over(["g1", "g2"]) */
test("36. null group key in groupBy(\"g\") and multi-column .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({ g: [null, "a", null, "a"], val: [0, 1, 0, 1] });
    const gRes = df.groupBy("g").agg($df.col("val").cosh().sum().alias("s")).toDicts() as any[];
    assertEqual(gRes.length, 2, "groupBy with null key should have 2 groups");
    const nullGroup = gRes.find(r => r.g === null);
    assertEqual(nullGroup.s, 2, "null group cosh sum should be 2");

    const df2 = $df.dataFrame({
        g1: ["a", "a", "b", "a"],
        g2: [1, 2, 1, 1],
        val: [0, 1, 2, 0]
    });
    const wRes = df2.select([$df.col("val").cosh().sum().over(["g1", "g2"]).alias("w")]).toDicts() as any[];
    assertEqual(wRes[0].w, 2, "multi-col over row 0");
    assertApproxEqual(wRes[1].w, Math.cosh(1), 1e-12, "multi-col over row 1");
    assertApproxEqual(wRes[2].w, Math.cosh(2), 1e-12, "multi-col over row 2");
    assertEqual(wRes[3].w, 2, "multi-col over row 3");
});

/** 37. .arr.eval() with inner null, undefined, NaN, Infinity, -Infinity, 711 */
test("37. .arr.eval() with inner null, undefined, NaN, Infinity, -Infinity, 711", () => {
    const df = $df.dataFrame({ arr: [[null, undefined, NaN, Infinity, -Infinity, 711]] });
    const res = df.select([$df.col("arr").arr.eval($df.element().cosh()).alias("c")]).toDicts() as any[];
    const row = res[0].c;
    assert(Object.is(row[0], null), `arr.eval null got ${row[0]}`);
    assert(Object.is(row[1], null), `arr.eval undefined got ${row[1]}`);
    assert(Number.isNaN(row[2]), `arr.eval NaN got ${row[2]}`);
    assertEqual(row[3], Infinity, "arr.eval Infinity");
    assertEqual(row[4], Infinity, "arr.eval -Infinity");
    assertEqual(row[5], Infinity, "arr.eval 711");
});

/** 38. withColumns() overwrite and filter() directly on cosh() */
test("38. withColumns() overwrite and filter() directly on cosh()", () => {
    const df = $df.dataFrame({ val: [0, 1, 2] });
    const overwritten = df.withColumns([$df.col("val").cosh().alias("val")]).toDicts() as any[];
    assertEqual(overwritten[0].val, 1, "withColumns overwrite row 0");
    assertApproxEqual(overwritten[1].val, Math.cosh(1), 1e-12, "withColumns overwrite row 1");
    const filtered = df.filter($df.col("val").cosh().gt(2)).toDicts() as any[];
    assertEqual(filtered.length, 1, "filter on cosh() > 2 should keep 1 row");
    assertEqual(filtered[0].val, 2, "filtered row should be val=2");
});

/** 39. Chaining and multiple .cosh() in one select */
test("39. Chaining and multiple .cosh() in one select", () => {
    const df = $df.dataFrame({ a: [0, 1], b: [2, -1] });
    const res = df.select([
        $df.col("a").cosh().cosh().alias("cc"),
        $df.col("a").add(1).cosh().alias("ac"),
        $df.col("a").cosh().mul(2).alias("cm"),
        $df.col("b").cosh().alias("bc")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].cc, Math.cosh(Math.cosh(0)), 1e-12, "cosh(cosh(0))");
    assertApproxEqual(res[0].ac, Math.cosh(1), 1e-12, "cosh(0+1)");
    assertEqual(res[0].cm, 2, "cosh(0)*2");
    assertApproxEqual(res[0].bc, Math.cosh(2), 1e-12, "second cosh col row 0");
    assertApproxEqual(res[1].bc, Math.cosh(-1), 1e-12, "second cosh col row 1");
});

/** 40. Cross-DF dtype reuse */
test("40. Cross-DF dtype reuse", () => {
    const expr = $df.col("val").cosh().alias("c");
    const dfs = [
        $df.dataFrame({ val: [] as number[] }),
        $df.dataFrame({ val: new Int32Array([0, 1]) }),
        $df.dataFrame({ val: new Float64Array([0, 2]) }),
        $df.dataFrame({ val: [null, null] }),
        $df.dataFrame({ val: [711] }),
        $df.dataFrame({ val: [] as number[] })
    ];
    const outs = dfs.map(d => d.select([expr]));
    assertEqual(outs[0].height, 0, "reuse 0-row start");
    assertEqual(outs[0].schema.c, DataTypeRegistry.Float64, "reuse 0-row schema start");
    assertApproxEqual((outs[1].toDicts() as any[])[1].c, Math.cosh(1), 1e-12, "reuse Int32Array");
    assertApproxEqual((outs[2].toDicts() as any[])[1].c, Math.cosh(2), 1e-12, "reuse Float64Array");
    assertDeepEqual((outs[3].toDicts() as any[]).map(r => r.c), [null, null], "reuse all-null");
    assertEqual((outs[4].toDicts() as any[])[0].c, Infinity, "reuse [711]");
    assertEqual(outs[5].height, 0, "reuse 0-row end");
    assertEqual(outs[5].schema.c, DataTypeRegistry.Float64, "reuse 0-row schema end");
});

console.log("cosh.test.ts passed!");
