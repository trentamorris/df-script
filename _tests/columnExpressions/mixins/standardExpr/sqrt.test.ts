import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Perfect squares, non-perfect squares, floats, 0, and 1", () => {
    const df = $df.dataFrame({ val: [0, 1, 4, 9, 144, 2, 0.25, 2.25, 0.0001] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 0, "sqrt(0) should be 0");
    assertEqual(res[1].s, 1, "sqrt(1) should be 1");
    assertEqual(res[2].s, 2, "sqrt(4) should be 2");
    assertEqual(res[3].s, 3, "sqrt(9) should be 3");
    assertEqual(res[4].s, 12, "sqrt(144) should be 12");
    assertApproxEqual(res[5].s, Math.SQRT2, 1e-15, "sqrt(2) should approximate SQRT2");
    assertEqual(res[6].s, 0.5, "sqrt(0.25) should be 0.5");
    assertEqual(res[7].s, 1.5, "sqrt(2.25) should be 1.5");
    assertApproxEqual(res[8].s, 0.01, 1e-15, "sqrt(0.0001) should be 0.01");
});

test("Negative domain edge cases -> NaN", () => {
    const df = $df.dataFrame({ val: [-1, -100, -1e-10, -Number.MIN_VALUE, -Number.MAX_VALUE, -Infinity] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Number.isNaN(res[i].s), `sqrt(<0) at ${i} should be NaN, got ${res[i].s}`);
    }
});

test("IEEE-754 special floats: NaN, +Infinity, -Infinity, -0, +0, null, undefined", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, +0, null, undefined] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    assert(res[0].s === null || Number.isNaN(res[0].s), `sqrt(NaN) unexpected: ${res[0].s}`);
    assertEqual(res[1].s, Infinity, "sqrt(Infinity) should be Infinity");
    assert(Number.isNaN(res[2].s), `sqrt(-Infinity) should be NaN, got ${res[2].s}`);
    assert(Object.is(res[3].s, -0), `sqrt(-0) should be -0, got ${res[3].s}`);
    assert(Object.is(res[4].s, 0), `sqrt(+0) should be +0, got ${res[4].s}`);
    assertEqual(res[5].s, null, "sqrt(null) should be null");
    assertEqual(res[6].s, null, "sqrt(undefined) should be null");
});

test("Extreme magnitudes & subnormals", () => {
    const df = $df.dataFrame({
        val: [
            Number.MAX_VALUE,
            Number.MIN_VALUE,
            Number.EPSILON,
            Number.MAX_SAFE_INTEGER,
            1e300,
            1e-300,
            1e-323
        ]
    });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, Math.sqrt(Number.MAX_VALUE), 1e140, "sqrt(MAX_VALUE)");
    assertEqual(res[1].s, Math.sqrt(Number.MIN_VALUE), "sqrt(MIN_VALUE)");
    assertApproxEqual(res[2].s, Math.sqrt(Number.EPSILON), 1e-15, "sqrt(EPSILON)");
    assertApproxEqual(res[3].s, Math.sqrt(Number.MAX_SAFE_INTEGER), 1e-7, "sqrt(MAX_SAFE_INTEGER)");
    assertApproxEqual(res[4].s, 1e150, 1e135, "sqrt(1e300)");
    assertApproxEqual(res[5].s, 1e-150, 1e-160, "sqrt(1e-300)");
    assertEqual(res[6].s, Math.sqrt(1e-323), "sqrt(1e-323)");
});

test("Round-trip precision: sqrt(x)^2 ≈ x and sqrt(x^2) === |x|", () => {
    const xs = [0, 0.5, 2, 3, 7, 13.37, 1000, 1e6];
    const df = $df.dataFrame({
        x: xs,
        x2: xs.map(x => x * x)
    });
    const res = df.select([
        $df.col("x").sqrt().pow(2).alias("rt1"),
        $df.col("x2").sqrt().alias("rt2")
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].rt1, xs[i], Math.max(1e-12, xs[i] * 1e-12), `sqrt(x)^2 ≈ x for ${xs[i]}`);
        assertEqual(res[i].rt2, Math.abs(xs[i]), `sqrt(x^2) === |x| for ${xs[i]}`);
    }
});

test("Non-numeric coercion guards", () => {
    const sym = Symbol("s");
    const df = $df.dataFrame({
        val: ["", "9", "-42", "abc", false, true, new Date("2020-01-01"), new Date("invalid"), {}, [], sym, null, undefined]
    });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, null, `sqrt coercion guard at ${i} should be null, got ${res[i].s}`);
    }
});

test("All TypedArray types & source buffer immutability", () => {
    const i8 = new Int8Array([0, 4, 16, 81]);
    const u8 = new Uint8Array([0, 4, 16, 225]);
    const i16 = new Int16Array([0, 9, 144, 1024]);
    const u16 = new Uint16Array([0, 9, 144, 1024]);
    const i32 = new Int32Array([0, 144, 10000, -4]);
    const u32 = new Uint32Array([0, 144, 10000, 1000000]);
    const f32 = new Float32Array([0, 2.25, 144, -9]);
    const f64 = new Float64Array([0, 2.25, 144, -9]);

    const df = $df.dataFrame({ i8, u8, i16, u16, i32, u32, f32, f64 });
    const res = df.select([
        $df.col("i8").sqrt().alias("s_i8"),
        $df.col("u8").sqrt().alias("s_u8"),
        $df.col("i16").sqrt().alias("s_i16"),
        $df.col("u16").sqrt().alias("s_u16"),
        $df.col("i32").sqrt().alias("s_i32"),
        $df.col("u32").sqrt().alias("s_u32"),
        $df.col("f32").sqrt().alias("s_f32"),
        $df.col("f64").sqrt().alias("s_f64")
    ]).toDicts() as any[];

    assertDeepEqual(res.map(r => r.s_i8), [0, 2, 4, 9], "sqrt Int8Array");
    assertDeepEqual(res.map(r => r.s_u8), [0, 2, 4, 15], "sqrt Uint8Array");
    assertDeepEqual(res.map(r => r.s_i16), [0, 3, 12, 32], "sqrt Int16Array");
    assertDeepEqual(res.map(r => r.s_u16), [0, 3, 12, 32], "sqrt Uint16Array");
    assertEqual(res[0].s_i32, 0, "sqrt Int32Array[0]");
    assertEqual(res[1].s_i32, 12, "sqrt Int32Array[1]");
    assertEqual(res[2].s_i32, 100, "sqrt Int32Array[2]");
    assert(Number.isNaN(res[3].s_i32), "sqrt Int32Array[-4] should be NaN");
    assertDeepEqual(res.map(r => r.s_u32), [0, 12, 100, 1000], "sqrt Uint32Array");
    assertEqual(res[0].s_f32, 0, "sqrt Float32Array[0]");
    assertEqual(res[1].s_f32, 1.5, "sqrt Float32Array[1]");
    assertEqual(res[2].s_f32, 12, "sqrt Float32Array[2]");
    assert(Number.isNaN(res[3].s_f32), "sqrt Float32Array[-9] should be NaN");
    assertEqual(res[0].s_f64, 0, "sqrt Float64Array[0]");
    assertEqual(res[1].s_f64, 1.5, "sqrt Float64Array[1]");
    assertEqual(res[2].s_f64, 12, "sqrt Float64Array[2]");
    assert(Number.isNaN(res[3].s_f64), "sqrt Float64Array[-9] should be NaN");

    // Verify immutability of source buffers
    assert(i8[3] === 81 && u8[3] === 225 && i16[3] === 1024 && u16[3] === 1024, "integer typed arrays unchanged");
    assert(i32[1] === 144 && u32[3] === 1000000 && f32[2] === 144 && f64[2] === 144, "wide typed arrays unchanged");
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 0, "sqrt on empty DataFrame should return empty array");
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame({ val: [25] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [5], "sqrt single row");
});

test("All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [null, null, null], "sqrt all nulls");
});

test("Mixed null / undefined / NaN / valid", () => {
    const df = $df.dataFrame({ val: [null, 16, undefined, NaN, 49] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "mixed[0] null");
    assertEqual(res[1].s, 4, "mixed[1] 16 -> 4");
    assertEqual(res[2].s, null, "mixed[2] undefined");
    assert(res[3].s === null || Number.isNaN(res[3].s), "mixed[3] NaN");
    assertEqual(res[4].s, 7, "mixed[4] 49 -> 7");
});

test("df.select(), df.withColumns(), alias(), and unaliased column name preservation", () => {
    const df = $df.dataFrame({ val: [4, 16, 64] });

    const unaliased = df.select([$df.col("val").sqrt()]).toDicts() as any[];
    assert("val" in unaliased[0], "unaliased sqrt() should preserve column name 'val'");
    assertDeepEqual(unaliased.map(r => r.val), [2, 4, 8], "unaliased sqrt values");

    const aliased = df.select([$df.col("val").sqrt().alias("root")]).toDicts() as any[];
    assert("root" in aliased[0], "aliased sqrt() should use alias 'root'");
    assertDeepEqual(aliased.map(r => r.root), [2, 4, 8], "aliased sqrt values");

    const withCols = df.withColumns({ root: $df.col("val").sqrt() }).toDicts() as any[];
    assertDeepEqual(withCols.map(r => r.val), [4, 16, 64], "withColumns keeps original column");
    assertDeepEqual(withCols.map(r => r.root), [2, 4, 8], "withColumns adds sqrt column");
});

test("Windowing with .over(), groupBy().agg(), and filter()", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [9, 16, 25, 36]
    });

    const overRes = df.withColumns({
        gSumSqrt: $df.col("val").sum().over("g").sqrt()
    }).toDicts() as any[];
    assertEqual(overRes[0].gSumSqrt, 5, "over() group a sqrt(9+16)=5");
    assertEqual(overRes[1].gSumSqrt, 5, "over() group a sqrt(9+16)=5");
    assertApproxEqual(overRes[2].gSumSqrt, Math.sqrt(61), 1e-12, "over() group b sqrt(61)");

    const aggRes = df.groupBy("g").agg([
        $df.col("val").sum().sqrt().alias("s")
    ]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(aggRes[0].s, 5, "groupBy().agg() group a");
    assertApproxEqual(aggRes[1].s, Math.sqrt(61), 1e-12, "groupBy().agg() group b");

    const filtered = df.filter($df.col("val").sqrt().gt(4)).toDicts() as any[];
    assertDeepEqual(filtered.map(r => r.val), [25, 36], "filter() with sqrt() > 4");
});

test("Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 144, 9], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().sqrt()).alias("s")]).toDicts() as any[];
    assertDeepEqual(res[0].s, [0, 12, 3], "sqrt arr.eval values");
    assertDeepEqual(res[1].s, [], "sqrt arr.eval empty array");
    assertEqual(res[2].s, null, "sqrt arr.eval null");
});

test("Chaining before and after sqrt()", () => {
    const df = $df.dataFrame({ val: [16, 81, 256], neg: [-4, -9, -16] });
    const res = df.select([
        $df.col("val").sqrt().sqrt().alias("fourth"),
        $df.col("neg").abs().sqrt().alias("abs_sqrt"),
        $df.col("val").sqrt().mul(2).alias("doubled"),
        $df.col("val").sqrt().round(0).alias("rounded")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.fourth), [2, 3, 4], "sqrt().sqrt()");
    assertDeepEqual(res.map(r => r.abs_sqrt), [2, 3, 4], "abs().sqrt()");
    assertDeepEqual(res.map(r => r.doubled), [8, 18, 32], "sqrt().mul(2)");
    assertDeepEqual(res.map(r => r.rounded), [4, 9, 16], "sqrt().round(0)");
});

test("Large column stress test (10,000 rows)", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i * i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    assertEqual(res.length, n, "large column length");
    assertEqual(res[0].s, 0, "large column first");
    assertEqual(res[1234].s, 1234, "large column middle");
    assertEqual(res[n - 1].s, n - 1, "large column last");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").sqrt()]);
    } catch {
        threw = true;
    }
    assert(threw, "sqrt on missing column should throw");
});
