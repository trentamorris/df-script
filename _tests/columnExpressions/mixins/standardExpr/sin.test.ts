import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("sin basic behavior", () => {
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").sin().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, Math.sin(-5.5), 1e-12, "sin(-5.5)");
    assertApproxEqual(res[1].s, Math.sin(4.88), 1e-12, "sin(4.88)");
    assertEqual(res[2].s, null, "sin(null)");
});

test("Non-numeric coercion guards (including symbols)", () => {
    const df = $df.dataFrame({ val: ["", "-42", "0", "3.14", false, true, new Date("invalid"), new Date(0), {}, [], Symbol("s"), null] });
    const res = df.select([$df.col("val").sin().alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, null, `sin coercion guard ${i} should be null`);
    }
});

test("IEEE-754 special floats (NaN, +-Infinity, -0, +0, null, undefined)", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, +0, null, undefined] });
    const res = df.select([$df.col("val").sin().alias("s")]).toDicts() as any[];
    assert(res[0].s === null || Number.isNaN(res[0].s), `sin(NaN) unexpected: ${res[0].s}`);
    assert(res[1].s === null || Number.isNaN(res[1].s), `sin(Infinity) unexpected: ${res[1].s}`);
    assert(res[2].s === null || Number.isNaN(res[2].s), `sin(-Infinity) unexpected: ${res[2].s}`);
    assertEqual(res[3].s, -0, "sin(-0) should be -0");
    assertEqual(res[4].s, 0, "sin(+0) should be 0");
    assertEqual(res[5].s, null, "sin(null) should be null");
    assertEqual(res[6].s, null, "sin(undefined) should be null");
});

test("All TypedArray inputs & source buffer immutability", () => {
    const i8 = new Int8Array([-1, 0, 1]);
    const u8 = new Uint8Array([0, 1, 2]);
    const i16 = new Int16Array([-1, 0, 1]);
    const u16 = new Uint16Array([0, 1, 2]);
    const i32 = new Int32Array([-1, 0, 1]);
    const u32 = new Uint32Array([0, 1, 2]);
    const f32 = new Float32Array([-1, 0, 1]);
    const f64 = new Float64Array([-1, 0, 1]);
    const df = $df.dataFrame({ i8, u8, i16, u16, i32, u32, f32, f64 });
    const res = df.select([
        $df.col("i8").sin().alias("s_i8"),
        $df.col("u8").sin().alias("s_u8"),
        $df.col("i16").sin().alias("s_i16"),
        $df.col("u16").sin().alias("s_u16"),
        $df.col("i32").sin().alias("s_i32"),
        $df.col("u32").sin().alias("s_u32"),
        $df.col("f32").sin().alias("s_f32"),
        $df.col("f64").sin().alias("s_f64")
    ]).toDicts() as any[];
    for (const key of ["i8", "i16", "i32", "f32", "f64"]) {
        assertApproxEqual(res[0][`s_${key}`], Math.sin(-1), 1e-6, `sin ${key} -1`);
        assertEqual(res[1][`s_${key}`], 0, `sin ${key} 0`);
        assertApproxEqual(res[2][`s_${key}`], Math.sin(1), 1e-6, `sin ${key} 1`);
    }
    for (const key of ["u8", "u16", "u32"]) {
        assertEqual(res[0][`s_${key}`], 0, `sin ${key} 0`);
        assertApproxEqual(res[1][`s_${key}`], Math.sin(1), 1e-12, `sin ${key} 1`);
        assertApproxEqual(res[2][`s_${key}`], Math.sin(2), 1e-12, `sin ${key} 2`);
    }
    assertDeepEqual(Array.from(i8), [-1, 0, 1], "i8 source buffer immutable");
    assertDeepEqual(Array.from(u8), [0, 1, 2], "u8 source buffer immutable");
    assertDeepEqual(Array.from(i16), [-1, 0, 1], "i16 source buffer immutable");
    assertDeepEqual(Array.from(u16), [0, 1, 2], "u16 source buffer immutable");
    assertDeepEqual(Array.from(i32), [-1, 0, 1], "i32 source buffer immutable");
    assertDeepEqual(Array.from(u32), [0, 1, 2], "u32 source buffer immutable");
    assertDeepEqual(Array.from(f32), [-1, 0, 1], "f32 source buffer immutable");
    assertDeepEqual(Array.from(f64), [-1, 0, 1], "f64 source buffer immutable");
});

test("Empty DataFrame preserves schema", () => {
    const df = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    const out = df.select([$df.col("val").sin().alias("s")]);
    assertEqual(out.height, 0, "empty DataFrame height");
    assertEqual(out.schema.s, DataTypeRegistry.Float64, "empty DataFrame schema is Float64");
});

test("Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 1, Math.PI / 2], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().sin()).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s[0], 0, "sin arr.eval [0]");
    assertApproxEqual(res[0].s[1], Math.sin(1), 1e-12, "sin arr.eval [1]");
    assertApproxEqual(res[0].s[2], 1, 1e-12, "sin arr.eval [pi/2]");
    assertDeepEqual(res[1].s, [], "sin arr.eval empty array");
    assertEqual(res[2].s, null, "sin arr.eval null");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").sin()]);
    } catch {
        threw = true;
    }
    assert(threw, "sin on missing column should throw");
});

test("Multiples of pi/6, pi/4, pi/3, pi/2, pi, 2*pi, odd symmetry, periodicity & phase identity", () => {
    const angles = [
        0, Math.PI / 6, Math.PI / 4, Math.PI / 3, Math.PI / 2,
        Math.PI, (3 * Math.PI) / 2, 2 * Math.PI,
        -Math.PI / 6, -Math.PI / 4, -Math.PI / 3, -Math.PI / 2, -Math.PI, -2 * Math.PI
    ];
    const df = $df.dataFrame({ a: angles });
    const res = df.select([
        $df.col("a").sin().alias("pos"),
        $df.col("a").mul(-1).sin().alias("neg"),
        $df.col("a").add(2 * Math.PI).sin().alias("period"),
        $df.col("a").cos().alias("c")
    ]).toDicts() as any[];
    for (let i = 0; i < angles.length; i++) {
        assertApproxEqual(res[i].pos, Math.sin(angles[i]), 1e-12, `sin(angle ${i})`);
        assertApproxEqual(res[i].neg, -res[i].pos, 1e-12, `sin(-x) === -sin(x) at ${i}`);
        assertApproxEqual(res[i].period, res[i].pos, 1e-12, `sin(x + 2*pi) === sin(x) at ${i}`);
        assertApproxEqual(res[i].pos * res[i].pos + res[i].c * res[i].c, 1, 1e-12, `sin^2+cos^2=1 at ${i}`);
    }
});

test("Single row, all-null column, and mixed null/undefined/NaN/valid", () => {
    const dfSingle = $df.dataFrame([{ val: Math.PI / 6 }]);
    const resSingle = dfSingle.select([$df.col("val").sin().alias("s")]).toDicts() as any[];
    assertApproxEqual(resSingle[0].s, 0.5, 1e-12, "single row sin(pi/6)");

    const dfNulls = $df.dataFrame({ val: [null, null, null] });
    const outNulls = dfNulls.select([$df.col("val").sin().alias("s")]);
    assertEqual(outNulls.schema.s, DataTypeRegistry.Float64, "all-null schema is Float64");
    const resNulls = outNulls.toDicts() as any[];
    assertDeepEqual(resNulls.map(r => r.s), [null, null, null], "all-null rows");

    const dfMixed = $df.dataFrame({ val: [null, 0, undefined, Math.PI / 2, NaN, -Math.PI / 2] });
    const resMixed = dfMixed.select([$df.col("val").sin().alias("s")]).toDicts() as any[];
    assertEqual(resMixed[0].s, null, "mixed null");
    assertEqual(resMixed[1].s, 0, "mixed 0");
    assertEqual(resMixed[2].s, null, "mixed undefined");
    assertApproxEqual(resMixed[3].s, 1, 1e-12, "mixed pi/2");
    assert(resMixed[4].s === null || Number.isNaN(resMixed[4].s), "mixed NaN");
    assertApproxEqual(resMixed[5].s, -1, 1e-12, "mixed -pi/2");
});

test("Very small, subnormal, and very large numbers", () => {
    const smallVals = [1e-10, -1e-10, 1e-15, Number.EPSILON, Number.MIN_VALUE, -Number.MIN_VALUE];
    const largeVals = [1e6, 1e10, -1e10, 1e15, Number.MAX_SAFE_INTEGER, Number.MAX_VALUE, -Number.MAX_VALUE];
    const vals = [...smallVals, ...largeVals];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").sin().alias("s")]).toDicts() as any[];
    for (let i = 0; i < smallVals.length; i++) {
        assertApproxEqual(res[i].s, smallVals[i], 1e-15, `small sin(x) ≈ x for ${smallVals[i]}`);
    }
    for (let i = 0; i < vals.length; i++) {
        assertApproxEqual(res[i].s, Math.sin(vals[i]), 1e-15, `extreme value ${vals[i]}`);
    }
});

test("Chaining before/after sin() with alias, add, mul, abs, round, sin().sin()", () => {
    const df = $df.dataFrame({ val: [0, Math.PI / 2, Math.PI, -Math.PI / 2] });
    const out = df.select([
        $df.col("val").sin().add(1).alias("shifted"),
        $df.col("val").mul(2).sin().abs().round(6).alias("absRound"),
        $df.col("val").sin().sin().alias("nestedSin")
    ]);
    assertEqual(out.schema.shifted, DataTypeRegistry.Float64, "chained output dtype is Float64");
    const res = out.toDicts() as any[];
    assertApproxEqual(res[0].shifted, 1, 1e-12, "sin(0) + 1");
    assertApproxEqual(res[1].shifted, 2, 1e-12, "sin(pi/2) + 1");
    assertApproxEqual(res[2].shifted, 1, 1e-12, "sin(pi) + 1");
    assertApproxEqual(res[3].shifted, 0, 1e-12, "sin(-pi/2) + 1");
    assertEqual(res[0].absRound, 0, "absRound 0");
    assertApproxEqual(res[1].nestedSin, Math.sin(1), 1e-12, "sin(sin(pi/2))");
});

test("Undefined values and unaliased column name preservation", () => {
    const df = $df.dataFrame({ val: [undefined, 0, Math.PI / 2, undefined] });
    const res = df.select([$df.col("val").sin()]).toDicts() as any[];
    assertEqual(res[0].val, null, "sin(undefined) row 0");
    assertEqual(res[1].val, 0, "sin(0) row 1");
    assertApproxEqual(res[2].val, 1, 1e-12, "sin(pi/2) row 2");
    assertEqual(res[3].val, null, "sin(undefined) row 3");
});

test("df.withColumns(), .over() windowing, groupBy().agg(), and filter()", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [0, Math.PI / 2, Math.PI, -Math.PI / 2]
    });
    const wc = df.withColumns({ s: $df.col("val").sin() }).toDicts() as any[];
    assertApproxEqual(wc[1].s, 1, 1e-12, "withColumns sin(pi/2)");

    const overRes = df.select([$df.col("val").sin().over("g").alias("ws")]).toDicts() as any[];
    assertEqual(overRes.length, 4, "over row count");
    assertApproxEqual(overRes[1].ws, 1, 1e-12, "over sin(pi/2)");
    assertApproxEqual(overRes[3].ws, -1, 1e-12, "over sin(-pi/2)");

    const gbRes = df.groupBy("g").agg([$df.col("val").sin().mean().alias("meanSin")]).toDicts() as any[];
    const gA = gbRes.find(r => r.g === "a");
    const gB = gbRes.find(r => r.g === "b");
    assertApproxEqual(gA.meanSin, 0.5, 1e-12, "groupBy mean sin a");
    assertApproxEqual(gB.meanSin, -0.5, 1e-12, "groupBy mean sin b");

    const fRes = df.filter($df.col("val").sin().gt(0.5)).toDicts() as any[];
    assertEqual(fRes.length, 1, "filter sin > 0.5 count");
    assertApproxEqual(fRes[0].val, Math.PI / 2, 1e-12, "filter sin > 0.5 row");
});

test("Large column stress test (10,000 rows)", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = (i - n / 2) * 0.01;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").sin().alias("s")]).toDicts() as any[];
    assertEqual(res.length, n, "stress test row count");
    assertApproxEqual(res[0].s, Math.sin(vals[0]), 1e-12, "stress test first row");
    assertApproxEqual(res[n / 2].s, Math.sin(vals[n / 2]), 1e-12, "stress test mid row");
    assertApproxEqual(res[n - 1].s, Math.sin(vals[n - 1]), 1e-12, "stress test last row");
});
