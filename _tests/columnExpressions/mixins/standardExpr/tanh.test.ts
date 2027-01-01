import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic & exact values", () => {
    const df = $df.dataFrame([
        { val: 0 },
        { val: 1 },
        { val: -1 },
        { val: -5.5 },
        { val: 4.88 },
        { val: null }
    ]);
    const res = df.select([$df.col("val").tanh().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, 0, "tanh(0) === 0");
    assertApproxEqual(res[1].t, Math.tanh(1), 1e-12, "tanh(1)");
    assertApproxEqual(res[2].t, Math.tanh(-1), 1e-12, "tanh(-1)");
    assertApproxEqual(res[3].t, Math.tanh(-5.5), 1e-12, "tanh(-5.5)");
    assertApproxEqual(res[4].t, Math.tanh(4.88), 1e-12, "tanh(4.88)");
    assertEqual(res[5].t, null, "tanh(null) === null");
});

test("Odd symmetry: tanh(-x) === -tanh(x)", () => {
    const inputs = [0.1, 0.5, 1.0, 2.5, 5.0, 10.0];
    const df = $df.dataFrame({ x: inputs });
    const res = df.select([
        $df.col("x").tanh().alias("pos"),
        $df.col("x").mul(-1).tanh().alias("neg")
    ]).toDicts() as any[];
    for (let i = 0; i < inputs.length; i++) {
        assertApproxEqual(res[i].neg, -res[i].pos, 1e-12, `odd symmetry at x=${inputs[i]}`);
    }
});

test("Hyperbolic identity: tanh(x) ≈ sinh(x) / cosh(x)", () => {
    const xs = [-3.0, -1.5, -0.5, 0, 0.5, 1.5, 3.0];
    const df = $df.dataFrame({ x: xs });
    const res = df.select([
        $df.col("x").tanh().alias("t"),
        $df.col("x").sinh().div($df.col("x").cosh()).alias("ratio")
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].t, res[i].ratio, 1e-12, `tanh(x) ≈ sinh(x)/cosh(x) at x=${xs[i]}`);
    }
});

test("Asymptotic saturation to ±1", () => {
    const df = $df.dataFrame({
        x: [20, -20, 100, -100, 1000, -1000, Infinity, -Infinity]
    });
    const res = df.select([$df.col("x").tanh().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, 1, "tanh(20) === 1");
    assertEqual(res[1].t, -1, "tanh(-20) === -1");
    assertEqual(res[2].t, 1, "tanh(100) === 1");
    assertEqual(res[3].t, -1, "tanh(-100) === -1");
    assertEqual(res[4].t, 1, "tanh(1000) === 1");
    assertEqual(res[5].t, -1, "tanh(-1000) === -1");
    assert(res[6].t === null || res[6].t === 1, `tanh(Infinity) unexpected: ${res[6].t}`);
    assert(res[7].t === null || res[7].t === -1, `tanh(-Infinity) unexpected: ${res[7].t}`);
});

test("IEEE-754 special floats", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, +0, null, undefined] });
    const res = df.select([$df.col("val").tanh().alias("t")]).toDicts() as any[];
    assert(res[0].t === null || Number.isNaN(res[0].t), `tanh(NaN) unexpected: ${res[0].t}`);
    assert(res[1].t === null || res[1].t === 1, `tanh(Infinity) unexpected: ${res[1].t}`);
    assert(res[2].t === null || res[2].t === -1, `tanh(-Infinity) unexpected: ${res[2].t}`);
    assertEqual(res[3].t, -0, "tanh(-0) === -0");
    assertEqual(res[4].t, 0, "tanh(+0) === 0");
    assertEqual(res[5].t, null, "tanh(null) === null");
    assertEqual(res[6].t, null, "tanh(undefined) === null");
});

test("Very small / subnormal magnitudes", () => {
    const df = $df.dataFrame({ val: [1e-10, -1e-10, Number.MIN_VALUE] });
    const res = df.select([$df.col("val").tanh().alias("t")]).toDicts() as any[];
    assertApproxEqual(res[0].t, 1e-10, 1e-18, "tanh(1e-10) ≈ 1e-10");
    assertApproxEqual(res[1].t, -1e-10, 1e-18, "tanh(-1e-10) ≈ -1e-10");
    assertEqual(res[2].t, Math.tanh(Number.MIN_VALUE), "tanh(MIN_VALUE)");
});

test("Non-numeric coercion guards", () => {
    const sym = Symbol("x");
    const df = $df.dataFrame({
        val: ["", "-42", "3.14", false, true, new Date("invalid"), new Date(0), {}, [1], sym, null, undefined]
    });
    const res = df.select([$df.col("val").tanh().alias("t")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].t, null, `tanh coercion guard ${i} should be null`);
    }
});

test("All 8 TypedArray inputs & source buffer immutability", () => {
    const f64 = new Float64Array([0, 1]);
    const f32 = new Float32Array([0, 1]);
    const i32 = new Int32Array([0, 1]);
    const u32 = new Uint32Array([0, 1]);
    const i16 = new Int16Array([0, 1]);
    const u16 = new Uint16Array([0, 1]);
    const i8 = new Int8Array([0, 1]);
    const u8 = new Uint8Array([0, 1]);
    const df = $df.dataFrame({ f64, f32, i32, u32, i16, u16, i8, u8 });
    const res = df.select([
        $df.col("f64").tanh().alias("t_f64"),
        $df.col("f32").tanh().alias("t_f32"),
        $df.col("i32").tanh().alias("t_i32"),
        $df.col("u32").tanh().alias("t_u32"),
        $df.col("i16").tanh().alias("t_i16"),
        $df.col("u16").tanh().alias("t_u16"),
        $df.col("i8").tanh().alias("t_i8"),
        $df.col("u8").tanh().alias("t_u8")
    ]).toDicts() as any[];
    const expected1 = Math.tanh(1);
    const keys = ["t_f64", "t_f32", "t_i32", "t_u32", "t_i16", "t_u16", "t_i8", "t_u8"];
    for (let i = 0; i < keys.length; i++) {
        assertEqual(res[0][keys[i]], 0, `tanh ${keys[i]} at 0`);
        assertApproxEqual(res[1][keys[i]], expected1, 1e-6, `tanh ${keys[i]} at 1`);
    }
    const buffers = [f64, f32, i32, u32, i16, u16, i8, u8];
    for (let i = 0; i < buffers.length; i++) {
        assert(buffers[i][0] === 0 && buffers[i][1] === 1, `source TypedArray ${i} must not be mutated`);
    }
});

test("Empty, single-row, all-null, and mixed DataFrames", () => {
    const emptyRes = $df.dataFrame({ val: [] }).select([$df.col("val").tanh().alias("t")]).toDicts() as any[];
    assertEqual(emptyRes.length, 0, "empty DataFrame");

    const singleRes = $df.dataFrame({ val: [0.5] }).select([$df.col("val").tanh().alias("t")]).toDicts() as any[];
    assertApproxEqual(singleRes[0].t, Math.tanh(0.5), 1e-12, "single-row DataFrame");

    const allNullRes = $df.dataFrame({ val: [null, null, null] }).select([$df.col("val").tanh().alias("t")]).toDicts() as any[];
    assertDeepEqual(allNullRes.map(r => r.t), [null, null, null], "all-null DataFrame");

    const mixedRes = $df.dataFrame({ val: [0, "bad", null, 1, undefined] }).select([$df.col("val").tanh().alias("t")]).toDicts() as any[];
    assertDeepEqual(mixedRes.map(r => r.t), [null, null, null, null, null], "mixed-type column returns null");
});

test("withColumns()", () => {
    const df = $df.dataFrame({ a: [0, 1] });
    const res = df.withColumns({ t: $df.col("a").tanh() }).toDicts() as any[];
    assertEqual(res[0].t, 0, "withColumns row 0");
    assertApproxEqual(res[1].t, Math.tanh(1), 1e-12, "withColumns row 1");
    assertEqual(res[0].a, 0, "withColumns preserves original column");
});

test("Window function .over()", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B", "B"],
        x: [0, 1, 0, -1]
    });
    const res = df.select([
        $df.col("g"),
        $df.col("x").tanh().sum().over("g").alias("group_tanh_sum")
    ]).sort({ by: "g" }).toDicts() as any[];
    assertApproxEqual(res[0].group_tanh_sum, Math.tanh(1), 1e-12, "over group A sum");
    assertApproxEqual(res[2].group_tanh_sum, Math.tanh(-1), 1e-12, "over group B sum");
});

test("groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B"],
        x: [0, 1, -1]
    });
    const res = df.groupBy("g").agg({
        t_sum: $df.col("x").tanh().sum()
    }).sort({ by: "g" }).toDicts() as any[];
    assertApproxEqual(res[0].t_sum, Math.tanh(1), 1e-12, "groupBy A");
    assertApproxEqual(res[1].t_sum, Math.tanh(-1), 1e-12, "groupBy B");
});

test("filter()", () => {
    const df = $df.dataFrame({ x: [-1, 0, 1] });
    const res = df.filter($df.col("x").tanh().gt(0)).toDicts() as any[];
    assertEqual(res.length, 1, "filter tanh(x) > 0 length");
    assertEqual(res[0].x, 1, "filter tanh(x) > 0 value");
});

test("Chaining & nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ x: [0, 20] });
    const chained = df.select([
        $df.col("x").tanh().add(1).mul(2).alias("c")
    ]).toDicts() as any[];
    assertApproxEqual(chained[0].c, 2, 1e-12, "chained[0]");
    assertApproxEqual(chained[1].c, 4, 1e-12, "chained[1]");

    const arrDf = $df.dataFrame({ arr: [[0, 1], [], null] });
    const arrRes = arrDf.select([$df.col("arr").arr.eval($df.element().tanh()).alias("t")]).toDicts() as any[];
    assertEqual(arrRes[0].t[0], 0, "arr.eval[0]");
    assertApproxEqual(arrRes[0].t[1], Math.tanh(1), 1e-12, "arr.eval[1]");
    assertDeepEqual(arrRes[1].t, [], "arr.eval empty");
    assertEqual(arrRes[2].t, null, "arr.eval null");
});

test("10,000-row stress test", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = ((i % 200) - 100) * 0.05;
    }
    const df = $df.dataFrame({ x: vals });
    const res = df.select([$df.col("x").tanh().alias("t")]).toDicts() as any[];
    assertEqual(res.length, n, "stress test row count");
    assertApproxEqual(res[0].t, Math.tanh(vals[0]), 1e-12, "stress test first row");
    assertApproxEqual(res[n - 1].t, Math.tanh(vals[n - 1]), 1e-12, "stress test last row");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").tanh()]);
    } catch {
        threw = true;
    }
    assert(threw, "tanh on missing column should throw");
});
