import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("sinh basic behavior and exact values", () => {
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: 0 }, { val: Math.LN2 }, { val: null }]);
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, Math.sinh(-5.5), 1e-10, "sinh(-5.5)");
    assertApproxEqual(res[1].s, Math.sinh(4.88), 1e-10, "sinh(4.88)");
    assertEqual(res[2].s, 0, "sinh(0) === 0");
    assertApproxEqual(res[3].s, 0.75, 1e-12, "sinh(ln(2)) ≈ 0.75");
    assertEqual(res[4].s, null, "sinh(null)");
});

test("Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", "0", false, true, new Date("invalid"), {}, [], Symbol("s"), null] });
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, null, `sinh coercion guard ${i} should be null`);
    }
});

test("IEEE-754 special floats (NaN, +-Infinity, -0, +0, null)", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, +0, null] });
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    assert(res[0].s === null || Number.isNaN(res[0].s), `sinh(NaN) unexpected: ${res[0].s}`);
    assert(res[1].s === null || res[1].s === Infinity, `sinh(Infinity) unexpected: ${res[1].s}`);
    assert(res[2].s === null || res[2].s === -Infinity, `sinh(-Infinity) unexpected: ${res[2].s}`);
    assertEqual(res[3].s, -0, "sinh(-0) should be -0");
    assertEqual(res[4].s, 0, "sinh(+0) should be 0");
    assertEqual(res[5].s, null, "sinh(null) should be null");
});

test("All TypedArray inputs & source buffer immutability", () => {
    const i8 = new Int8Array([0, 1, -1]);
    const u8 = new Uint8Array([0, 1, 2]);
    const i16 = new Int16Array([0, 1, -1]);
    const u16 = new Uint16Array([0, 1, 2]);
    const i32 = new Int32Array([0, 1, -1]);
    const u32 = new Uint32Array([0, 1, 2]);
    const f32 = new Float32Array([0, 1, -1]);
    const f64 = new Float64Array([0, 1, -1]);
    const df = $df.dataFrame({ i8, u8, i16, u16, i32, u32, f32, f64 });
    const res = df.select([
        $df.col("i8").sinh().alias("s_i8"),
        $df.col("u8").sinh().alias("s_u8"),
        $df.col("i16").sinh().alias("s_i16"),
        $df.col("u16").sinh().alias("s_u16"),
        $df.col("i32").sinh().alias("s_i32"),
        $df.col("u32").sinh().alias("s_u32"),
        $df.col("f32").sinh().alias("s_f32"),
        $df.col("f64").sinh().alias("s_f64")
    ]).toDicts() as any[];

    const signedKeys = ["s_i8", "s_i16", "s_i32", "s_f32", "s_f64"];
    for (const k of signedKeys) {
        assertEqual(res[0][k], 0, `sinh ${k} 0`);
        assertApproxEqual(res[1][k], Math.sinh(1), 1e-6, `sinh ${k} 1`);
        assertApproxEqual(res[2][k], Math.sinh(-1), 1e-6, `sinh ${k} -1`);
    }
    const unsignedKeys = ["s_u8", "s_u16", "s_u32"];
    for (const k of unsignedKeys) {
        assertEqual(res[0][k], 0, `sinh ${k} 0`);
        assertApproxEqual(res[1][k], Math.sinh(1), 1e-12, `sinh ${k} 1`);
        assertApproxEqual(res[2][k], Math.sinh(2), 1e-12, `sinh ${k} 2`);
    }

    assertDeepEqual(Array.from(i8), [0, 1, -1], "i8 source buffer immutable");
    assertDeepEqual(Array.from(u8), [0, 1, 2], "u8 source buffer immutable");
    assertDeepEqual(Array.from(i16), [0, 1, -1], "i16 source buffer immutable");
    assertDeepEqual(Array.from(u16), [0, 1, 2], "u16 source buffer immutable");
    assertDeepEqual(Array.from(i32), [0, 1, -1], "i32 source buffer immutable");
    assertDeepEqual(Array.from(u32), [0, 1, 2], "u32 source buffer immutable");
    assertDeepEqual(Array.from(f32), [0, 1, -1], "f32 source buffer immutable");
    assertDeepEqual(Array.from(f64), [0, 1, -1], "f64 source buffer immutable");
});

test("Empty DataFrame preserves schema", () => {
    const df = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    const out = df.select([$df.col("val").sinh().alias("s")]);
    assertEqual(out.height, 0, "empty DataFrame height");
    assertEqual(out.schema.s, DataTypeRegistry.Float64, "empty DataFrame schema is Float64");
});

test("Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 1, -1], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().sinh()).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s[0], 0, "sinh arr.eval [0]");
    assertApproxEqual(res[0].s[1], Math.sinh(1), 1e-12, "sinh arr.eval [1]");
    assertApproxEqual(res[0].s[2], Math.sinh(-1), 1e-12, "sinh arr.eval [-1]");
    assertDeepEqual(res[1].s, [], "sinh arr.eval empty array");
    assertEqual(res[2].s, null, "sinh arr.eval null");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").sinh()]);
    } catch {
        threw = true;
    }
    assert(threw, "sinh on missing column should throw");
});

test("Overflow boundary for large magnitudes", () => {
    const df = $df.dataFrame({ val: [709, 710, 711, -711, 1000, -1000, Number.MAX_VALUE, -Number.MAX_VALUE] });
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, Math.sinh(709), 1e295, "sinh(709) finite");
    assertApproxEqual(res[1].s, Math.sinh(710), 1e295, "sinh(710) finite");
    assertEqual(res[2].s, Infinity, "sinh(711) overflows to Infinity");
    assertEqual(res[3].s, -Infinity, "sinh(-711) overflows to -Infinity");
    assertEqual(res[4].s, Infinity, "sinh(1000) overflows to Infinity");
    assertEqual(res[5].s, -Infinity, "sinh(-1000) overflows to -Infinity");
    assertEqual(res[6].s, Infinity, "sinh(MAX_VALUE) overflows to Infinity");
    assertEqual(res[7].s, -Infinity, "sinh(-MAX_VALUE) overflows to -Infinity");
});

test("Odd-function symmetry: sinh(-x) === -sinh(x)", () => {
    const vals = [0, 0.5, 1, 2, 5, 10, -3];
    const df = $df.dataFrame({ a: vals });
    const res = df.select([
        $df.col("a").sinh().alias("pos"),
        $df.col("a").mul(-1).sinh().alias("neg")
    ]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertApproxEqual(res[i].pos, Math.sinh(vals[i]), 1e-10, `sinh(${vals[i]})`);
        assertApproxEqual(res[i].neg, -res[i].pos, 1e-10, `sinh(-x) === -sinh(x) at ${i}`);
    }
});

test("Single row and all-null column", () => {
    const dfSingle = $df.dataFrame([{ val: 1 }]);
    const resSingle = dfSingle.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    assertApproxEqual(resSingle[0].s, Math.sinh(1), 1e-12, "single row sinh(1)");

    const dfNulls = $df.dataFrame({ val: [null, null, null] });
    const outNulls = dfNulls.select([$df.col("val").sinh().alias("s")]);
    assertEqual(outNulls.schema.s, DataTypeRegistry.Float64, "all-null schema is Float64");
    const resNulls = outNulls.toDicts() as any[];
    assertDeepEqual(resNulls.map(r => r.s), [null, null, null], "all-null rows");
});

test("Very small and subnormal numbers (sinh(x) ≈ x)", () => {
    const vals = [1e-10, -1e-10, 1e-15, Number.EPSILON, Number.MIN_VALUE, -Number.MIN_VALUE];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertApproxEqual(res[i].s, Math.sinh(vals[i]), 1e-15, `small value ${vals[i]}`);
        assertApproxEqual(res[i].s, vals[i], 1e-15, `sinh(x) ≈ x for ${vals[i]}`);
    }
});

test("Chaining with alias, add, mul, abs, round, undefined, and output dtype check", () => {
    const df = $df.dataFrame({ val: [undefined, 0, 1, undefined] });
    const out = df.select([
        $df.col("val").sinh().add(1).alias("shifted"),
        $df.col("val").add(1).sinh().mul(-1).abs().round(2).alias("chain")
    ]);
    assertEqual(out.schema.shifted, DataTypeRegistry.Float64, "chained output dtype is Float64");
    const res = out.toDicts() as any[];
    assertEqual(res[0].shifted, null, "sinh(undefined) + 1");
    assertEqual(res[1].shifted, 1, "sinh(0) + 1");
    assertApproxEqual(res[2].shifted, Math.sinh(1) + 1, 1e-12, "sinh(1) + 1");
    assertEqual(res[3].shifted, null, "sinh(undefined) + 1 row 3");
    assertEqual(res[0].chain, null, "chained undefined");
    assertApproxEqual(res[1].chain, Number(Math.abs(-Math.sinh(1)).toFixed(2)), 1e-12, "chained row 1");
    assertApproxEqual(res[2].chain, Number(Math.abs(-Math.sinh(2)).toFixed(2)), 1e-12, "chained row 2");
});

test("Hyperbolic identities: cosh(x)^2 - sinh(x)^2 ≈ 1 and sinh(x) ≈ (exp(x) - exp(-x)) / 2", () => {
    const vals = [-2, -0.5, 0, 0.5, 1, 2];
    const df = $df.dataFrame({ x: vals });
    const res = df.select([
        $df.col("x").sinh().alias("s"),
        $df.col("x").cosh().alias("c"),
        $df.col("x").exp().sub($df.col("x").mul(-1).exp()).div(2).alias("def")
    ]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        const identity = res[i].c * res[i].c - res[i].s * res[i].s;
        assertApproxEqual(identity, 1, 1e-10, `cosh^2 - sinh^2 === 1 at x=${vals[i]}`);
        assertApproxEqual(res[i].s, res[i].def, 1e-10, `sinh === (exp(x)-exp(-x))/2 at x=${vals[i]}`);
    }
});

test("withColumns(), unaliased column name preservation, and mixed null/undefined/NaN/valid", () => {
    const df = $df.dataFrame({ val: [null, undefined, NaN, 0, 1] });
    const unaliased = df.select([$df.col("val").sinh()]);
    assertDeepEqual(unaliased.columns, ["val"], "unaliased column name preserved");

    const withCol = df.withColumns({ s: $df.col("val").sinh() });
    const res = withCol.toDicts() as any[];
    assertEqual(res[0].s, null, "mixed null");
    assertEqual(res[1].s, null, "mixed undefined");
    assert(res[2].s === null || Number.isNaN(res[2].s), "mixed NaN");
    assertEqual(res[3].s, 0, "mixed 0");
    assertApproxEqual(res[4].s, Math.sinh(1), 1e-12, "mixed 1");
});

test(".over() windowing, groupBy().agg(), and filter()", () => {
    const df = $df.dataFrame({ grp: ["a", "a", "b", "b"], val: [0, 1, -1, 2] });
    const winRes = df.select([$df.col("val").sinh().over("grp").alias("w")]).toDicts() as any[];
    assertEqual(winRes[0].w, 0, "over() row 0");
    assertApproxEqual(winRes[1].w, Math.sinh(1), 1e-12, "over() row 1");
    assertApproxEqual(winRes[2].w, Math.sinh(-1), 1e-12, "over() row 2");
    assertApproxEqual(winRes[3].w, Math.sinh(2), 1e-12, "over() row 3");

    const aggRes = df.groupBy("grp").agg([$df.col("val").sinh().sum().alias("s")]).sort({ by: "grp" }).toDicts() as any[];
    assertApproxEqual(aggRes[0].s, Math.sinh(0) + Math.sinh(1), 1e-12, "groupBy().agg() group a");
    assertApproxEqual(aggRes[1].s, Math.sinh(-1) + Math.sinh(2), 1e-12, "groupBy().agg() group b");

    const filtered = df.filter($df.col("val").sinh().gt(0)).toDicts() as any[];
    assertEqual(filtered.length, 2, "filter() keeps positive sinh rows");
    assertEqual(filtered[0].val, 1, "filter() row 0");
    assertEqual(filtered[1].val, 2, "filter() row 1");
});

test("Large column stress test (10,000 rows)", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = (i - n / 2) * 0.001;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    assertEqual(res.length, n, "stress test length");
    assertApproxEqual(res[0].s, Math.sinh(vals[0]), 1e-10, "stress test first");
    assertApproxEqual(res[n / 2].s, 0, 1e-12, "stress test middle");
    assertApproxEqual(res[n - 1].s, Math.sinh(vals[n - 1]), 1e-10, "stress test last");
});
