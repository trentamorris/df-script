import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic behavior: column vs column (positive, negative, zero, floats)", () => {
    const df = $df.dataFrame([
        { a: 10, b: 3 },
        { a: -20, b: 5 },
        { a: -20, b: -5 },
        { a: 0, b: 0 },
        { a: 3.5, b: 1.25 },
        { a: 100, b: 100 },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [7, -25, -15, 0, 2.25, 0], "sub col vs col");
});

test("Subtracting a column from itself always yields 0 for finite numbers", () => {
    const df = $df.dataFrame([
        { a: 0 },
        { a: 1 },
        { a: -1 },
        { a: 42.75 },
        { a: -99999.123 },
        { a: 1e100 },
        { a: 1e-100 },
    ]);
    const res = df.select([$df.col("a").sub($df.col("a")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [0, 0, 0, 0, 0, 0, 0], "sub self yields 0");
});

test("Scalar literal RHS: positive integer", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: 3 }, { a: 0 }, { a: -5 }]);
    const res = df.select([$df.col("a").sub(3).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [7, 0, -3, -8], "sub positive scalar");
});

test("Scalar literal RHS: negative integer", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: -4 }, { a: 0 }, { a: -5 }]);
    const res = df.select([$df.col("a").sub(-4).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [14, 0, 4, -1], "sub negative scalar");
});

test("Scalar literal RHS: zero (+0 and -0)", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: -5 }, { a: 0 }, { a: -0 }]);
    const res = df.select([
        $df.col("a").sub(0).alias("pos0"),
        $df.col("a").sub(-0).alias("neg0"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.pos0), [10, -5, 0, -0], "sub +0 scalar");
    assert(Object.is(res[2].pos0, 0), "0 - (+0) === +0");
    assert(Object.is(res[3].pos0, -0), "-0 - (+0) === -0");
    assert(Object.is(res[2].neg0, 0), "0 - (-0) === +0");
    assert(Object.is(res[3].neg0, 0), "-0 - (-0) === +0");
});

test("Scalar literal RHS: floating point", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: -5 }, { a: 0 }, { a: 0.5 }]);
    const res = df.select([
        $df.col("a").sub(0.5).alias("half"),
        $df.col("a").sub(-1.25).alias("negFloat"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.half), [9.5, -5.5, -0.5, 0], "sub 0.5 scalar");
    assertDeepEqual(res.map(r => r.negFloat), [11.25, -3.75, 1.25, 1.75], "sub -1.25 scalar");
});

test("Scalar literal RHS: Infinity and -Infinity", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: -10 }, { a: 0 }, { a: Infinity }, { a: -Infinity }]);
    const res = df.select([
        $df.col("a").sub(Infinity).alias("subInf"),
        $df.col("a").sub(-Infinity).alias("subNegInf"),
    ]).toDicts() as any[];
    assertEqual(res[0].subInf, -Infinity, "10 - Inf");
    assertEqual(res[1].subInf, -Infinity, "-10 - Inf");
    assertEqual(res[2].subInf, -Infinity, "0 - Inf");
    assert(Number.isNaN(res[3].subInf), "Inf - Inf is NaN");
    assertEqual(res[4].subInf, -Infinity, "-Inf - Inf");

    assertEqual(res[0].subNegInf, Infinity, "10 - (-Inf)");
    assertEqual(res[1].subNegInf, Infinity, "-10 - (-Inf)");
    assertEqual(res[2].subNegInf, Infinity, "0 - (-Inf)");
    assertEqual(res[3].subNegInf, Infinity, "Inf - (-Inf)");
    assert(Number.isNaN(res[4].subNegInf), "-Inf - (-Inf) is NaN");
});

test("Scalar literal RHS: NaN", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: 0 }, { a: -5 }, { a: Infinity }, { a: null }]);
    const res = df.select([$df.col("a").sub(NaN).alias("s")]).toDicts() as any[];
    assert(Number.isNaN(res[0].s), "10 - NaN");
    assert(Number.isNaN(res[1].s), "0 - NaN");
    assert(Number.isNaN(res[2].s), "-5 - NaN");
    assert(Number.isNaN(res[3].s), "Inf - NaN");
    assertEqual(res[4].s, null, "null - NaN should be null");
});

test("Scalar literal RHS: null", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: 0 }, { a: -5 }, { a: null }]);
    const res = df.select([$df.col("a").sub(null).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [null, null, null, null], "sub null scalar");
});

test("$df.lit() RHS: positive, negative, zero, -0, float", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: 2 }, { a: 0 }, { a: -3 }]);
    const res = df.select([
        $df.col("a").sub($df.lit(5)).alias("litPos"),
        $df.col("a").sub($df.lit(-5)).alias("litNeg"),
        $df.col("a").sub($df.lit(0)).alias("lit0"),
        $df.col("a").sub($df.lit(-0)).alias("litNeg0"),
        $df.col("a").sub($df.lit(1.5)).alias("litFlt"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.litPos), [5, -3, -5, -8], "sub lit(5)");
    assertDeepEqual(res.map(r => r.litNeg), [15, 7, 5, 2], "sub lit(-5)");
    assertDeepEqual(res.map(r => r.lit0), [10, 2, 0, -3], "sub lit(0)");
    assert(Object.is(res[2].lit0, 0), "0 - lit(0) === +0");
    assert(Object.is(res[2].litNeg0, 0), "0 - lit(-0) === +0");
    assertDeepEqual(res.map(r => r.litFlt), [8.5, 0.5, -1.5, -4.5], "sub lit(1.5)");
});

test("$df.lit() RHS: null, NaN, Infinity, -Infinity", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: -2 }, { a: null }]);
    const res = df.select([
        $df.col("a").sub($df.lit(null)).alias("litNull"),
        $df.col("a").sub($df.lit(NaN)).alias("litNaN"),
        $df.col("a").sub($df.lit(Infinity)).alias("litInf"),
        $df.col("a").sub($df.lit(-Infinity)).alias("litNegInf"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.litNull), [null, null, null], "sub lit(null)");
    assert(Number.isNaN(res[0].litNaN), "10 - lit(NaN)");
    assert(Number.isNaN(res[1].litNaN), "-2 - lit(NaN)");
    assertEqual(res[2].litNaN, null, "null - lit(NaN)");
    assertEqual(res[0].litInf, -Infinity, "10 - lit(Inf)");
    assertEqual(res[1].litInf, -Infinity, "-2 - lit(Inf)");
    assertEqual(res[2].litInf, null, "null - lit(Inf)");
    assertEqual(res[0].litNegInf, Infinity, "10 - lit(-Inf)");
    assertEqual(res[1].litNegInf, Infinity, "-2 - lit(-Inf)");
    assertEqual(res[2].litNegInf, null, "null - lit(-Inf)");
});

test("$df.lit() on LHS minus column", () => {
    const df = $df.dataFrame([{ a: 10 }, { a: -3 }, { a: 0 }, { a: null }]);
    const res = df.select([$df.lit(100).sub($df.col("a")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [90, 103, 100, null], "lit(100) - col");
});

test("$df.lit() minus $df.lit()", () => {
    const df = $df.dataFrame([{ a: 1 }, { a: 2 }, { a: 3 }]);
    const res = df.select([$df.lit(15).sub($df.lit(7)).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [8, 8, 8], "lit(15) - lit(7)");
});

test("Null propagation in all 4 combinations", () => {
    const df = $df.dataFrame([
        { a: 10, b: 3 },
        { a: 10, b: null },
        { a: null, b: 3 },
        { a: null, b: null },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [7, null, null, null], "sub null 4-combo");
});

test("Undefined propagation in all 4 combinations", () => {
    const df = $df.dataFrame([
        { a: 10, b: 3 },
        { a: 10, b: undefined as any },
        { a: undefined as any, b: 3 },
        { a: undefined as any, b: undefined as any },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [7, null, null, null], "sub undefined 4-combo");
});

test("Mixed null and undefined combinations", () => {
    const df = $df.dataFrame([
        { a: null, b: undefined as any },
        { a: undefined as any, b: null },
        { a: NaN, b: null },
        { a: null, b: NaN },
        { a: Infinity, b: null },
        { a: null, b: -Infinity },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, null, `sub mixed null/undefined/special at row ${i}`);
    }
});

test("All-null column minus valid column and vice versa", () => {
    const df = $df.dataFrame({
        n: [null, null, null, null] as (number | null)[],
        v: [1, 2, 3, 4],
    });
    const res = df.select([
        $df.col("n").sub($df.col("v")).alias("nv"),
        $df.col("v").sub($df.col("n")).alias("vn"),
        $df.col("n").sub($df.col("n")).alias("nn"),
        $df.col("n").sub(5).alias("n5"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.nv), [null, null, null, null], "all-null - valid");
    assertDeepEqual(res.map(r => r.vn), [null, null, null, null], "valid - all-null");
    assertDeepEqual(res.map(r => r.nn), [null, null, null, null], "all-null - all-null");
    assertDeepEqual(res.map(r => r.n5), [null, null, null, null], "all-null - scalar");
});

test("Non-numeric coercion guard: strings on LHS and RHS", () => {
    const df = $df.dataFrame([
        { a: "" as any, b: 1 },
        { a: " " as any, b: 1 },
        { a: "0" as any, b: 1 },
        { a: "-42" as any, b: 1 },
        { a: "3.14" as any, b: 1 },
        { a: "abc" as any, b: 1 },
        { a: 1, b: "" as any },
        { a: 1, b: " " as any },
        { a: 1, b: "0" as any },
        { a: 1, b: "-42" as any },
        { a: 1, b: "3.14" as any },
        { a: 1, b: "abc" as any },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, null, `sub string guard failed at index ${i}`);
    }
});

test("Non-numeric coercion guard: booleans on LHS and RHS", () => {
    const df = $df.dataFrame([
        { a: true as any, b: 1 },
        { a: false as any, b: 1 },
        { a: 1, b: true as any },
        { a: 1, b: false as any },
        { a: true as any, b: false as any },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, null, `sub boolean guard failed at index ${i}`);
    }
});

test("Non-numeric coercion guard: Date objects (valid and invalid)", () => {
    const df = $df.dataFrame([
        { a: new Date(0) as any, b: 1 },
        { a: new Date("2025-01-01") as any, b: 1 },
        { a: new Date("invalid") as any, b: 1 },
        { a: 1, b: new Date(0) as any },
        { a: 1, b: new Date("invalid") as any },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, null, `sub Date guard failed at index ${i}`);
    }
});

test("Non-numeric coercion guard: plain objects, arrays, symbols", () => {
    const sym = Symbol("x");
    const df = $df.dataFrame([
        { a: {} as any, b: 1 },
        { a: { valueOf: () => 5 } as any, b: 1 },
        { a: [] as any, b: 1 },
        { a: [5] as any, b: 1 },
        { a: sym as any, b: 1 },
        { a: 1, b: {} as any },
        { a: 1, b: [5] as any },
        { a: 1, b: sym as any },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, null, `sub object/array/symbol guard failed at index ${i}`);
    }
});

test("Complete IEEE-754 NaN matrix", () => {
    const df = $df.dataFrame([
        { a: NaN, b: 0 },
        { a: NaN, b: 1 },
        { a: NaN, b: -1 },
        { a: NaN, b: Infinity },
        { a: NaN, b: -Infinity },
        { a: 0, b: NaN },
        { a: 1, b: NaN },
        { a: -1, b: NaN },
        { a: Infinity, b: NaN },
        { a: -Infinity, b: NaN },
        { a: NaN, b: NaN },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Number.isNaN(res[i].s), `sub NaN matrix failed at row ${i}`);
    }
});

test("Complete IEEE-754 Infinity matrix", () => {
    const df = $df.dataFrame([
        { a: Infinity, b: 0 },
        { a: Infinity, b: 1 },
        { a: Infinity, b: -1 },
        { a: Infinity, b: 1e308 },
        { a: -Infinity, b: 0 },
        { a: -Infinity, b: 1 },
        { a: -Infinity, b: -1 },
        { a: -Infinity, b: -1e308 },
        { a: 0, b: Infinity },
        { a: 1, b: Infinity },
        { a: -1, b: Infinity },
        { a: 0, b: -Infinity },
        { a: 1, b: -Infinity },
        { a: -1, b: -Infinity },
        { a: Infinity, b: Infinity },
        { a: -Infinity, b: -Infinity },
        { a: Infinity, b: -Infinity },
        { a: -Infinity, b: Infinity },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, Infinity, "Inf - 0");
    assertEqual(res[1].s, Infinity, "Inf - 1");
    assertEqual(res[2].s, Infinity, "Inf - (-1)");
    assertEqual(res[3].s, Infinity, "Inf - 1e308");
    assertEqual(res[4].s, -Infinity, "-Inf - 0");
    assertEqual(res[5].s, -Infinity, "-Inf - 1");
    assertEqual(res[6].s, -Infinity, "-Inf - (-1)");
    assertEqual(res[7].s, -Infinity, "-Inf - (-1e308)");
    assertEqual(res[8].s, -Infinity, "0 - Inf");
    assertEqual(res[9].s, -Infinity, "1 - Inf");
    assertEqual(res[10].s, -Infinity, "-1 - Inf");
    assertEqual(res[11].s, Infinity, "0 - (-Inf)");
    assertEqual(res[12].s, Infinity, "1 - (-Inf)");
    assertEqual(res[13].s, Infinity, "-1 - (-Inf)");
    assert(Number.isNaN(res[14].s), "Inf - Inf is NaN");
    assert(Number.isNaN(res[15].s), "-Inf - (-Inf) is NaN");
    assertEqual(res[16].s, Infinity, "Inf - (-Inf)");
    assertEqual(res[17].s, -Infinity, "-Inf - Inf");
});

test("Signed zero matrix (+0 and -0)", () => {
    const df = $df.dataFrame([
        { a: 0, b: 0 },
        { a: 0, b: -0 },
        { a: -0, b: 0 },
        { a: -0, b: -0 },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assert(Object.is(res[0].s, 0), "(+0) - (+0) === +0");
    assert(Object.is(res[1].s, 0), "(+0) - (-0) === +0");
    assert(Object.is(res[2].s, -0), "(-0) - (+0) === -0");
    assert(Object.is(res[3].s, 0), "(-0) - (-0) === +0");
});

test("Extreme magnitudes: Number.MAX_VALUE overflow & cancellation", () => {
    const df = $df.dataFrame([
        { a: Number.MAX_VALUE, b: -Number.MAX_VALUE },
        { a: -Number.MAX_VALUE, b: Number.MAX_VALUE },
        { a: Number.MAX_VALUE, b: Number.MAX_VALUE },
        { a: -Number.MAX_VALUE, b: -Number.MAX_VALUE },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, Infinity, "MAX_VALUE - (-MAX_VALUE) overflows to +Inf");
    assertEqual(res[1].s, -Infinity, "-MAX_VALUE - MAX_VALUE overflows to -Inf");
    assertEqual(res[2].s, 0, "MAX_VALUE - MAX_VALUE === 0");
    assertEqual(res[3].s, 0, "-MAX_VALUE - (-MAX_VALUE) === 0");
});

test("Extreme magnitudes: Number.MIN_VALUE and subnormals", () => {
    const df = $df.dataFrame([
        { a: Number.MIN_VALUE, b: Number.MIN_VALUE },
        { a: Number.MIN_VALUE, b: 0 },
        { a: 0, b: Number.MIN_VALUE },
        { a: Number.MIN_VALUE * 4, b: Number.MIN_VALUE },
        { a: 1e-300, b: 1e-300 },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 0, "MIN_VALUE - MIN_VALUE");
    assertEqual(res[1].s, Number.MIN_VALUE, "MIN_VALUE - 0");
    assertEqual(res[2].s, -Number.MIN_VALUE, "0 - MIN_VALUE");
    assertEqual(res[3].s, Number.MIN_VALUE * 3, "4*MIN_VALUE - MIN_VALUE");
    assertEqual(res[4].s, 0, "1e-300 - 1e-300");
});

test("Safe integer boundaries & Number.EPSILON", () => {
    const df = $df.dataFrame([
        { a: Number.MAX_SAFE_INTEGER, b: 1 },
        { a: Number.MAX_SAFE_INTEGER, b: Number.MAX_SAFE_INTEGER },
        { a: Number.MIN_SAFE_INTEGER, b: -1 },
        { a: Number.MIN_SAFE_INTEGER, b: Number.MIN_SAFE_INTEGER },
        { a: 1 + Number.EPSILON, b: 1 },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, Number.MAX_SAFE_INTEGER - 1, "MAX_SAFE_INTEGER - 1");
    assertEqual(res[1].s, 0, "MAX_SAFE_INTEGER - MAX_SAFE_INTEGER");
    assertEqual(res[2].s, Number.MIN_SAFE_INTEGER + 1, "MIN_SAFE_INTEGER - (-1)");
    assertEqual(res[3].s, 0, "MIN_SAFE_INTEGER - MIN_SAFE_INTEGER");
    assertEqual(res[4].s, Number.EPSILON, "(1 + EPSILON) - 1");
});

test("Floating-point precision & catastrophic cancellation", () => {
    const df = $df.dataFrame([
        { a: 0.3, b: 0.1 },
        { a: 1.0, b: 0.9 },
        { a: 0.7, b: 0.4 },
        { a: 1e16 + 2, b: 1e16 },
        { a: 1e16 + 1, b: 1e16 },
    ]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 0.2, 1e-12, "0.3 - 0.1");
    assertApproxEqual(res[1].s, 0.1, 1e-12, "1.0 - 0.9");
    assertApproxEqual(res[2].s, 0.3, 1e-12, "0.7 - 0.4");
    assertEqual(res[3].s, 2, "(1e16 + 2) - 1e16");
    assertEqual(res[4].s, 0, "(1e16 + 1) - 1e16 precision loss matches IEEE-754");
});

test("TypedArray: Int8Array and Uint8Array + source buffer immutability", () => {
    const i8 = new Int8Array([-100, 0, 50, 127]);
    const u8 = new Uint8Array([10, 20, 30, 255]);
    const df = $df.dataFrame({ a: i8, b: u8 });
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [-110, -20, 20, -128], "sub Int8Array - Uint8Array");
    assertDeepEqual(Array.from(i8), [-100, 0, 50, 127], "Int8Array source unchanged");
    assertDeepEqual(Array.from(u8), [10, 20, 30, 255], "Uint8Array source unchanged");
});

test("TypedArray: Int16Array and Uint16Array + source buffer immutability", () => {
    const i16 = new Int16Array([-30000, 0, 32767]);
    const u16 = new Uint16Array([1000, 2000, 32767]);
    const df = $df.dataFrame({ a: i16, b: u16 });
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [-31000, -2000, 0], "sub Int16Array - Uint16Array");
    assertDeepEqual(Array.from(i16), [-30000, 0, 32767], "Int16Array source unchanged");
    assertDeepEqual(Array.from(u16), [1000, 2000, 32767], "Uint16Array source unchanged");
});

test("TypedArray: Int32Array and Uint32Array + source buffer immutability", () => {
    const i32 = new Int32Array([-1000000, 0, 2000000]);
    const u32 = new Uint32Array([500000, 1000000, 3000000]);
    const df = $df.dataFrame({ a: i32, b: u32 });
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [-1500000, -1000000, -1000000], "sub Int32Array - Uint32Array");
    assertDeepEqual(Array.from(i32), [-1000000, 0, 2000000], "Int32Array source unchanged");
    assertDeepEqual(Array.from(u32), [500000, 1000000, 3000000], "Uint32Array source unchanged");
});

test("TypedArray: Float32Array and Float64Array + source buffer immutability", () => {
    const f32 = new Float32Array([1.5, -2.5, 10.25]);
    const f64 = new Float64Array([0.5, 1.5, -0.75]);
    const df = $df.dataFrame({ a: f32, b: f64 });
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [1, -4, 11], "sub Float32Array - Float64Array");
    assertEqual(f32[0], 1.5, "Float32Array source unchanged");
    assertEqual(f64[0], 0.5, "Float64Array source unchanged");
});

test("TypedArray minus scalar literal", () => {
    const i32 = new Int32Array([10, 20, 30]);
    const df = $df.dataFrame({ a: i32 });
    const res = df.select([$df.col("a").sub(15).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [-5, 5, 15], "TypedArray - scalar");
    assertDeepEqual(Array.from(i32), [10, 20, 30], "TypedArray source unchanged after scalar sub");
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame([{ a: 42, b: 17 }]);
    const res = df.select([
        $df.col("a").sub($df.col("b")).alias("colCol"),
        $df.col("a").sub(10).alias("colLit"),
    ]).toDicts() as any[];
    assertDeepEqual(res, [{ colCol: 25, colLit: 32 }], "sub single row");
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([
        $df.col("a").sub($df.col("b")).alias("colCol"),
        $df.col("a").sub(5).alias("colLit"),
    ]).toDicts() as any[];
    assertEqual(res.length, 0, "sub empty DataFrame");
    assertDeepEqual(df.select([$df.col("a").sub($df.col("b")).alias("s")]).columns, ["s"], "empty df schema preserved");
});

test("Multi-step chaining: sub().sub().sub()", () => {
    const df = $df.dataFrame([{ a: 100 }, { a: 50 }, { a: 0 }, { a: null }]);
    const res = df.select([
        $df.col("a").sub(10).sub(5).sub(2).alias("chained"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.chained), [83, 33, -17, null], "chained sub().sub().sub()");
});

test("Mixed arithmetic chaining: add().sub(), sub().mul(), sub().abs(), sub().round()", () => {
    const df = $df.dataFrame([{ a: 10, b: 4 }, { a: 3, b: 7 }, { a: 5.75, b: 2.1 }]);
    const res = df.select([
        $df.col("a").add(5).sub($df.col("b")).alias("addSub"),
        $df.col("a").sub($df.col("b")).mul(2).alias("subMul"),
        $df.col("a").sub($df.col("b")).abs().alias("subAbs"),
        $df.col("a").sub($df.col("b")).round(1).alias("subRound"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.addSub), [11, 1, 8.65], "add().sub()");
    assertDeepEqual(res.map(r => r.subMul), [12, -8, 7.3], "sub().mul()");
    assertDeepEqual(res.map(r => r.subAbs), [6, 4, 3.65], "sub().abs()");
    assertDeepEqual(res.map(r => r.subRound), [6, -4, 3.7], "sub().round(1)");
});

test("Non-commutativity check: a.sub(b) !== b.sub(a)", () => {
    const df = $df.dataFrame([
        { a: 10, b: 3 },
        { a: -5, b: 8 },
        { a: 0, b: 4 },
    ]);
    const res = df.select([
        $df.col("a").sub($df.col("b")).alias("ab"),
        $df.col("b").sub($df.col("a")).alias("ba"),
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].ab, -res[i].ba, `sub anti-symmetry failed at row ${i}`);
    }
});

test("df.withColumns() preserves existing columns", () => {
    const df = $df.dataFrame([
        { a: 10, b: 4 },
        { a: 20, b: 7 },
    ]);
    const res = df.withColumns({ diff: $df.col("a").sub($df.col("b")) }).toDicts() as any[];
    assertDeepEqual(res, [
        { a: 10, b: 4, diff: 6 },
        { a: 20, b: 7, diff: 13 },
    ], "withColumns preserves existing columns");
});

test("Unaliased column name preservation (defaults to LHS column name)", () => {
    const df = $df.dataFrame([{ price: 100, discount: 15 }, { price: 50, discount: 5 }]);
    const res = df.select([$df.col("price").sub($df.col("discount"))]);
    assertDeepEqual(res.columns, ["price"], "unaliased sub preserves LHS column name");
    assertDeepEqual(res.toDicts(), [{ price: 85 }, { price: 45 }], "unaliased sub values");
});

test("groupBy().agg() + withColumns(): range = max - min", () => {
    const df = $df.dataFrame([
        { g: "A", x: 10 },
        { g: "A", x: 25 },
        { g: "A", x: 15 },
        { g: "B", x: -5 },
        { g: "B", x: 5 },
    ]);
    const res = df.groupBy("g").agg([
        $df.col("x").max().alias("hi"),
        $df.col("x").min().alias("lo"),
    ]).withColumns({
        range: $df.col("hi").sub($df.col("lo")),
    }).select(["g", "range"]).sort("g").toDicts() as any[];
    assertDeepEqual(res, [
        { g: "A", range: 15 },
        { g: "B", range: 10 },
    ], "groupBy agg max - min");
});

test("groupBy().agg() + withColumns(): mean - constant baseline", () => {
    const df = $df.dataFrame([
        { g: "A", x: 10 },
        { g: "A", x: 20 },
        { g: "B", x: 5 },
        { g: "B", x: 15 },
    ]);
    const res = df.groupBy("g").agg([
        $df.col("x").mean().alias("m"),
    ]).withColumns({
        meanDiff: $df.col("m").sub(10),
    }).select(["g", "meanDiff"]).sort("g").toDicts() as any[];
    assertDeepEqual(res, [
        { g: "A", meanDiff: 5 },
        { g: "B", meanDiff: 0 },
    ], "groupBy agg mean - 10");
});

test("Window .over(): demeaning col - mean(col).over(\"g\")", () => {
    const df = $df.dataFrame([
        { g: "A", x: 10 },
        { g: "A", x: 20 },
        { g: "B", x: 30 },
        { g: "B", x: 50 },
    ]);
    const res = df.select([
        $df.col("g"),
        $df.col("x").sub($df.col("x").mean().over("g")).alias("demeaned"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.demeaned), [-5, 5, -10, 10], "window demeaning with over()");
});

test("Window .over(): lag diff col - shift(1).over(\"g\")", () => {
    const df = $df.dataFrame([
        { g: "A", x: 10 },
        { g: "A", x: 13 },
        { g: "A", x: 20 },
        { g: "B", x: 5 },
        { g: "B", x: 4 },
    ]);
    const res = df.select([
        $df.col("x").sub($df.col("x").shift(1).over("g")).alias("diff"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.diff), [null, 3, 7, null, -1], "window lag diff with over()");
});

test("arr.eval() with sub() on nested arrays (including empty and null)", () => {
    const df = $df.dataFrame({
        arr: [[10, 2, -5], [0], [], null] as (number[] | null)[],
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().sub(2)).alias("s"),
    ]).toDicts() as any[];
    assertDeepEqual(res[0].s, [8, 0, -7], "sub arr.eval basic");
    assertDeepEqual(res[1].s, [-2], "sub arr.eval single element");
    assertDeepEqual(res[2].s, [], "sub arr.eval empty array");
    assertEqual(res[3].s, null, "sub arr.eval null");
});

test("arr.eval() with nulls inside nested arrays", () => {
    const df = $df.dataFrame({
        arr: [[10, null, 3, null]] as ((number | null)[] | null)[],
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().sub(5)).alias("s"),
    ]).toDicts() as any[];
    assertDeepEqual(res[0].s, [5, null, -2, null], "sub arr.eval preserves inner nulls");
});

test("Large column stress test (10,000 rows)", () => {
    const n = 10000;
    const a = new Array<number>(n);
    const b = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        a[i] = i * 3;
        b[i] = i;
    }
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    assertEqual(res.length, n, "stress test length");
    for (let i = 0; i < n; i++) {
        assertEqual(res[i].s, i * 2, `stress test mismatch at row ${i}`);
    }
});

test("Source DataFrame immutability after select/withColumns with sub()", () => {
    const df = $df.dataFrame([
        { a: 10, b: 3 },
        { a: 20, b: 7 },
    ]);
    df.select([$df.col("a").sub($df.col("b")).alias("s")]);
    df.withColumns({ a: $df.col("a").sub(100) });
    assertDeepEqual(df.toDicts(), [
        { a: 10, b: 3 },
        { a: 20, b: 7 },
    ], "original DataFrame must remain unchanged");
});

test("Filter using sub() result", () => {
    const df = $df.dataFrame([
        { a: 10, b: 4 },
        { a: 5, b: 5 },
        { a: 2, b: 9 },
        { a: 100, b: 1 },
    ]);
    const res = df.filter($df.col("a").sub($df.col("b")).gt(0)).toDicts() as any[];
    assertDeepEqual(res, [
        { a: 10, b: 4 },
        { a: 100, b: 1 },
    ], "filter on sub() > 0");
});

test("Sort by sub() result", () => {
    const df = $df.dataFrame([
        { id: 1, a: 10, b: 2 },
        { id: 2, a: 5, b: 9 },
        { id: 3, a: 7, b: 7 },
    ]);
    const res = df.withColumns({ diff: $df.col("a").sub($df.col("b")) }).sort("diff").toDicts() as any[];
    assertDeepEqual(res.map(r => r.diff), [8, -4, 0], "withColumns diff values");
});

test("Missing LHS column throws", () => {
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").sub(1)]);
    } catch {
        threw = true;
    }
    assert(threw, "sub missing LHS column should throw");
});

test("Missing RHS column throws", () => {
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("a").sub($df.col("missing"))]);
    } catch {
        threw = true;
    }
    assert(threw, "sub missing RHS column should throw");
});
