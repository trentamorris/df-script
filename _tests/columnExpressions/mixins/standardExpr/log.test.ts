import { $df } from "df-script";
import { assert, assertApproxEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/log.test.ts...");

/** 1. standard positive values, negative values, null, and undefined */
test("1. standard positive values, negative values, null, and undefined", () => {
    const df = $df.dataFrame([
        { val: 10 },
        { val: -5 },
        { val: null },
        { val: undefined }
    ]);
    const res = df.select([
        $df.col("val").log().alias("ln"),
        $df.col("val").log(10).alias("l10"),
        $df.col("val").log(2).alias("l2")
    ]).toDicts() as any[];

    assertApproxEqual(res[0].ln, Math.log(10), 1e-6, "Standard positive log(10) failed");
    assertApproxEqual(res[0].l10, 1, 1e-6, "Standard positive log10(10) failed");
    assertApproxEqual(res[0].l2, Math.log2(10), 1e-6, "Standard positive log2(10) failed");
    assert(Number.isNaN(res[1].ln) && Number.isNaN(res[1].l10) && Number.isNaN(res[1].l2), "Negative value should produce NaN");
    assert(res[2].ln === null && res[2].l10 === null && res[2].l2 === null, "null value should produce null");
    assert(res[3].ln === null && res[3].l10 === null && res[3].l2 === null, "undefined value should produce null");
});

/** 2. zero and negative zero */
test("2. zero and negative zero", () => {
    const dfZero = $df.dataFrame([{ val: 0 }, { val: -0 }]);
    const resZero = dfZero.select([
        $df.col("val").log().alias("ln"),
        $df.col("val").log(10).alias("l10")
    ]).toDicts() as any[];

    assertEqual(resZero[0].ln, -Infinity, "Zero ln must return -Infinity");
    assertEqual(resZero[0].l10, -Infinity, "Zero l10 must return -Infinity");
    assertEqual(resZero[1].ln, -Infinity, "-0 ln must return -Infinity");
    assertEqual(resZero[1].l10, -Infinity, "-0 l10 must return -Infinity");
});

/** 3. input value 1 (log_b(1) should always be 0 for any valid base) */
test("3. input value 1 (log_b(1) should always be 0 for any valid base)", () => {
    const dfOne = $df.dataFrame([{ val: 1 }]);
    const resOne = dfOne.select([
        $df.col("val").log().alias("ln_1"),
        $df.col("val").log(10).alias("l10_1"),
        $df.col("val").log(2).alias("l2_1"),
        $df.col("val").log(0.5).alias("lhalf_1"),
        $df.col("val").log(100).alias("l100_1")
    ]).toDicts() as any[];

    assertEqual(resOne[0].ln_1, 0, "log(1) must be 0");
    assertEqual(resOne[0].l10_1, 0, "log10(1) must be 0");
    assertEqual(resOne[0].l2_1, 0, "log2(1) must be 0");
    assert(resOne[0].lhalf_1 === 0, "log_0.5(1) must be 0");
    assertEqual(resOne[0].l100_1, 0, "log100(1) must be 0");
});

/** 4. fractional inputs (0 < v < 1) */
test("4. fractional inputs (0 < v < 1)", () => {
    const dfFrac = $df.dataFrame([{ val: 0.5 }, { val: 0.1 }, { val: 0.001 }]);
    const resFrac = dfFrac.select([
        $df.col("val").log().alias("ln"),
        $df.col("val").log(10).alias("l10"),
        $df.col("val").log(2).alias("l2")
    ]).toDicts() as any[];

    assertApproxEqual(resFrac[0].ln, Math.log(0.5), 1e-6, "log(0.5) failed");
    assertApproxEqual(resFrac[1].l10, -1, 1e-6, "log10(0.1) should be -1");
    assertApproxEqual(resFrac[2].l10, -3, 1e-6, "log10(0.001) should be -3");
    assertApproxEqual(resFrac[0].l2, -1, 1e-6, "log2(0.5) should be -1");
});

/** 5. fractional base (e.g., base 0.5) */
test("5. fractional base (e.g., base 0.5)", () => {
    const dfBaseFrac = $df.dataFrame([{ val: 2 }, { val: 4 }, { val: 8 }, { val: 0.5 }]);
    const resBaseFrac = dfBaseFrac.select([
        $df.col("val").log(0.5).alias("l_half")
    ]).toDicts() as any[];

    assertApproxEqual(resBaseFrac[0].l_half, -1, 1e-6, "log_0.5(2) should be -1");
    assertApproxEqual(resBaseFrac[1].l_half, -2, 1e-6, "log_0.5(4) should be -2");
    assertApproxEqual(resBaseFrac[2].l_half, -3, 1e-6, "log_0.5(8) should be -3");
    assertApproxEqual(resBaseFrac[3].l_half, 1, 1e-6, "log_0.5(0.5) should be 1");
});

/** 6. base equal to value (log_b(b) === 1) */
test("6. base equal to value (log_b(b) === 1)", () => {
    const dfSame = $df.dataFrame([{ val: 7 }]);
    const resSame = dfSame.select([$df.col("val").log(7).alias("same")]).toDicts() as any[];
    assertApproxEqual(resSame[0].same, 1, 1e-6, "log_b(b) should be 1");
});

/** 7. Infinity and -Infinity */
test("7. Infinity and -Infinity", () => {
    const dfInf = $df.dataFrame([{ val: Infinity }, { val: -Infinity }]);
    const resInf = dfInf.select([
        $df.col("val").log().alias("ln")
    ]).toDicts() as any[];

    assertEqual(resInf[0].ln, Infinity, "log(Infinity) should be Infinity");
    assert(Number.isNaN(resInf[1].ln), "log(-Infinity) should be NaN");
});

/** 8. NaN handling */
test("8. NaN handling", () => {
    const dfNan = $df.dataFrame([{ val: NaN }]);
    const resNan = dfNan.select([
        $df.col("val").log().alias("ln")
    ]).toDicts() as any[];

    // NaN <= 0 is false in JS, Math.log(NaN) is NaN
    assert(Number.isNaN(resNan[0].ln), "log(NaN) should be NaN");
});

/** 9. Large numbers / Powers of 10 and 2 */
test("9. Large numbers / Powers of 10 and 2", () => {
    const dfPowers = $df.dataFrame([
        { val: 1000 },
        { val: 1000000 },
        { val: 1024 }
    ]);
    const resPowers = dfPowers.select([
        $df.col("val").log(10).alias("l10"),
        $df.col("val").log(2).alias("l2")
    ]).toDicts() as any[];

    assertApproxEqual(resPowers[0].l10, 3, 1e-6, "log10(1000) should be 3");
    assertApproxEqual(resPowers[1].l10, 6, 1e-6, "log10(1000000) should be 6");
    assertApproxEqual(resPowers[2].l2, 10, 1e-6, "log2(1024) should be 10");
});

/** 10. Base = Math.E default parameter behavior */
test("10. Base = Math.E default parameter behavior", () => {
    const dfE = $df.dataFrame([{ val: Math.E }, { val: Math.E * Math.E }]);
    const resE = dfE.select([
        $df.col("val").log().alias("ln_default"),
        $df.col("val").log(Math.E).alias("ln_explicit")
    ]).toDicts() as any[];

    assertApproxEqual(resE[0].ln_default, 1, 1e-6, "log(e) should be 1");
    assertApproxEqual(resE[0].ln_explicit, 1, 1e-6, "log(e, e) should be 1");
    assertApproxEqual(resE[1].ln_default, 2, 1e-6, "log(e^2) should be 2");
});

/** 11. Chaining with arithmetic operations (.log().round(2)) */
test("11. Chaining with arithmetic operations (.log().round(2))", () => {
    const dfChain = $df.dataFrame([{ val: 20 }]);
    const resChain = dfChain.select([
        $df.col("val").log(10).round(2).alias("rounded_log")
    ]).toDicts() as any[];

    // log10(20) ~ 1.30103 -> round(2) -> 1.3
    assertEqual(resChain[0].rounded_log, 1.3, "Chaining log().round() failed");
});

/** 12. Non-numeric coercion guards */
test("12. Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, null, `log coercion guard ${i} should be null`);
    }
});

/** 13. IEEE-754 special floats */
test("13. IEEE-754 special floats", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assert(res[0].l === null || Number.isNaN(res[0].l), `log(NaN) unexpected: ${res[0].l}`);
    assert(res[1].l === null || res[1].l === Infinity, `log(Infinity) unexpected: ${res[1].l}`);
    assert(Number.isNaN(res[2].l), `log(-Infinity) should be NaN, got ${res[2].l}`);
    assertEqual(res[3].l, -Infinity, "log(-0) should be -Infinity");
    assertEqual(res[4].l, null, "log(null) should be null");
});

/** 14. TypedArray inputs & source buffer immutability */
test("14. TypedArray inputs & source buffer immutability", () => {
    const f64 = new Float64Array([1, Math.E]);
    const i32 = new Int32Array([1, 10]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").log().alias("l_f64"),
        $df.col("i32").log(10).alias("l_i32")
    ]).toDicts() as any[];
    assertEqual(res[0].l_f64, 0, "log Float64Array [0] failed");
    assertApproxEqual(res[1].l_f64, 1, 1e-6, "log Float64Array [1] failed");
    assertEqual(res[0].l_i32, 0, "log Int32Array [0] failed");
    assertApproxEqual(res[1].l_i32, 1, 1e-6, "log Int32Array [1] failed");
    assert(f64[0] === 1 && f64[1] === Math.E && i32[0] === 1 && i32[1] === 10, "log mutated source TypedArray");
});

/** 15. Empty DataFrame */
test("15. Empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 0, "log on empty DataFrame should return empty array");
});

/** 16. Nested array evaluation with arr.eval() */
test("16. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[1, Math.E], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().log()).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l[0], 0, "log arr.eval [0][0] failed");
    assertApproxEqual(res[0].l[1], 1, 1e-6, "log arr.eval [0][1] failed");
    assert(Array.isArray(res[1].l) && res[1].l.length === 0, "log arr.eval empty array failed");
    assertEqual(res[2].l, null, "log arr.eval null failed");
});

/** 17. Missing column throws */
test("17. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1] });
    let threw = false;
    try {
        df.select([$df.col("missing").log()]);
    } catch {
        threw = true;
    }
    assert(threw, "log on missing column should throw");
});

/** 18. Degenerate and invalid bases (0, -0, negative, 1, NaN, Infinity, -Infinity) */
test("18. Degenerate and invalid bases (0, -0, negative, 1, NaN, Infinity, -Infinity)", () => {
    const df = $df.dataFrame({ val: [10, 0.5, 1] });
    const res = df.select([
        $df.col("val").log(0).alias("b0"),
        $df.col("val").log(-0).alias("bneg0"),
        $df.col("val").log(-2).alias("bneg"),
        $df.col("val").log(1).alias("b1"),
        $df.col("val").log(NaN).alias("bnan"),
        $df.col("val").log(Infinity).alias("binf"),
        $df.col("val").log(-Infinity).alias("bneginf")
    ]).toDicts() as any[];

    // base = 0 or -0: Math.log(base) === -Infinity -> finite / -Infinity === -0 or 0
    assertEqual(res[0].b0, -0, "log(10, 0) expected -0");
    assertEqual(res[0].bneg0, -0, "log(10, -0) expected -0");
    // base = -2: Math.log(-2) === NaN
    assert(Number.isNaN(res[0].bneg), "log(10, -2) should be NaN");
    // base = 1: Math.log(1) === 0 -> division by 0
    assertEqual(res[0].b1, Infinity, "log(10, 1) expected Infinity");
    assertEqual(res[1].b1, -Infinity, "log(0.5, 1) expected -Infinity");
    assert(Number.isNaN(res[2].b1), "log(1, 1) should be NaN");
    // base = NaN, -Infinity -> NaN
    assert(Number.isNaN(res[0].bnan), "log(10, NaN) should be NaN");
    assert(Number.isNaN(res[0].bneginf), "log(10, -Infinity) should be NaN");
    // base = Infinity: Math.log(Infinity) === Infinity -> finite / Infinity === 0
    assertEqual(res[0].binf, 0, "log(10, Infinity) expected 0");
});

/** 19. Extreme finite floats (Number.MIN_VALUE, Number.EPSILON, Number.MAX_VALUE) */
test("19. Extreme finite floats (Number.MIN_VALUE, Number.EPSILON, Number.MAX_VALUE)", () => {
    const df = $df.dataFrame({
        val: [Number.MIN_VALUE, Number.EPSILON, Number.MAX_VALUE]
    });
    const res = df.select([
        $df.col("val").log().alias("ln"),
        $df.col("val").log(10).alias("l10")
    ]).toDicts() as any[];

    assertApproxEqual(res[0].ln, Math.log(Number.MIN_VALUE), 1e-6, "log(Number.MIN_VALUE) failed");
    assertApproxEqual(res[1].ln, Math.log(Number.EPSILON), 1e-6, "log(Number.EPSILON) failed");
    assertApproxEqual(res[2].ln, Math.log(Number.MAX_VALUE), 1e-6, "log(Number.MAX_VALUE) failed");
    assertApproxEqual(res[2].l10, Math.log(Number.MAX_VALUE) / Math.log(10), 1e-6, "log10(Number.MAX_VALUE) failed");
});

/** 20. Single-row DataFrame */
test("20. Single-row DataFrame", () => {
    const df = $df.dataFrame({ val: [Math.E ** 3] });
    const res = df.select([$df.col("val").log().alias("ln")]).toDicts() as any[];
    assertEqual(res.length, 1, "Single-row log length failed");
    assertApproxEqual(res[0].ln, 3, 1e-6, "Single-row log value failed");
});

/** 21. Arbitrary irrational base (Math.PI, Math.SQRT2) */
test("21. Arbitrary irrational base (Math.PI, Math.SQRT2)", () => {
    const df = $df.dataFrame({ val: [Math.PI ** 2, 2] });
    const res = df.select([
        $df.col("val").log(Math.PI).alias("lpi"),
        $df.col("val").log(Math.SQRT2).alias("lsqrt2")
    ]).toDicts() as any[];

    assertApproxEqual(res[0].lpi, 2, 1e-6, "log_PI(PI^2) should be 2");
    assertApproxEqual(res[1].lsqrt2, 2, 1e-6, "log_SQRT2(2) should be 2");
});

/** 22. withColumns preserves sibling columns and original DataFrame */
test("22. withColumns preserves sibling columns and original DataFrame", () => {
    const df = $df.dataFrame({ id: [1, 2], val: [1, Math.E] });
    const out = df.withColumns([$df.col("val").log().alias("ln")]).toDicts() as any[];
    assert(out[0].id === 1 && out[0].val === 1 && out[0].ln === 0, "withColumns row 0 failed");
    assertEqual(out[1].id, 2, "withColumns row 1 id failed");
    assertApproxEqual(out[1].ln, 1, 1e-6, "withColumns row 1 ln failed");
    assert(!df.columns.includes("ln"), "withColumns mutated original DataFrame");
});

/** 23. Window context with over() */
test("23. Window context with over()", () => {
    const df = $df.dataFrame({ grp: ["a", "a", "b"], val: [1, Math.E, 10] });
    const res = df.withColumns([
        $df.col("val").log().over("grp").alias("ln_over")
    ]).toDicts() as any[];

    assertEqual(res[0].ln_over, 0, "log().over() row 0 failed");
    assertApproxEqual(res[1].ln_over, 1, 1e-6, "log().over() row 1 failed");
    assertApproxEqual(res[2].ln_over, Math.log(10), 1e-6, "log().over() row 2 failed");
});

// 24. log(0) -> -Infinity
{
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -Infinity, "log(0) must return -Infinity");
}

// 25. log(-0) -> -Infinity
{
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -Infinity, "log(-0) must return -Infinity");
}

// 26. log(1) -> 0
{
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 0, "log(1) must return 0");
}

// 27. log(-1) -> NaN
{
    const df = $df.dataFrame({ val: [-1] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(-1) must return NaN");
}

// 28. log(NaN) -> NaN
{
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(NaN) must return NaN");
}

// 29. log(Infinity) -> Infinity
{
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Infinity, "log(Infinity) must return Infinity");
}

// 30. log(-Infinity) -> NaN
{
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(-Infinity) must return NaN");
}

// 31. log(Number.MIN_VALUE)
{
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(Number.MIN_VALUE), 1e-6, "log(Number.MIN_VALUE) failed");
}

// 32. log(Number.MAX_VALUE)
{
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(Number.MAX_VALUE), 1e-6, "log(Number.MAX_VALUE) failed");
}

// 33. log(Number.EPSILON)
{
    const df = $df.dataFrame({ val: [Number.EPSILON] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(Number.EPSILON), 1e-6, "log(Number.EPSILON) failed");
}

// 34. log(1, base=0) -> -0
{
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").log(0).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -0, "log(1, 0) must return -0");
}

// 35. log(1, base=-0) -> -0
{
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").log(-0).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -0, "log(1, -0) must return -0");
}

// 36. log(1, base=1) -> NaN
{
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").log(1).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(1, 1) must return NaN");
}

// 37. log(10, base=1) -> Infinity
{
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(1).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Infinity, "log(10, 1) must return Infinity");
}

// 38. log(10, base=-2) -> NaN
{
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(-2).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(10, -2) must return NaN");
}

// 39. log(10, base=NaN) -> NaN
{
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(NaN).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(10, NaN) must return NaN");
}

// 40. log(10, base=Infinity) -> 0
{
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(Infinity).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 0, "log(10, Infinity) must return 0");
}

// 41. log(10, base=-Infinity) -> NaN
{
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(-Infinity).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(10, -Infinity) must return NaN");
}

// 42. log(10, base=Number.MIN_VALUE)
{
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(Number.MIN_VALUE).alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(10) / Math.log(Number.MIN_VALUE), 1e-6, "log(10, Number.MIN_VALUE) failed");
}

// 43. log(10, base=Number.MAX_VALUE)
{
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(Number.MAX_VALUE).alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(10) / Math.log(Number.MAX_VALUE), 1e-6, "log(10, Number.MAX_VALUE) failed");
}

// 44. withColumns immutability on source DataFrame
{
    const df = $df.dataFrame({ val: [1, Math.E] });
    const out = df.withColumns([$df.col("val").log().alias("ln")]);
    assert(!df.columns.includes("ln"), "withColumns must not add column to source DataFrame");
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].val, 1, "withColumns mutated source row 0");
    assertEqual(orig[1].val, Math.E, "withColumns mutated source row 1");
    assertEqual(out.columns.length, 2, "withColumns output must have 2 columns");
}

// 45. .alias() preservation on log expression
{
    const df = $df.dataFrame({ val: [100] });
    const out = df.select([$df.col("val").log(10).alias("custom_log_name")]);
    assertEqual(out.columns[0], "custom_log_name", ".alias() column name not preserved");
    const res = out.toDicts() as any[];
    assertApproxEqual(res[0].custom_log_name, 2, 1e-6, ".alias() value not preserved");
}

// 46. .over() with null values and null group keys
{
    const df = $df.dataFrame({ grp: ["a", "a", null, "b"], val: [1, null, 10, Math.E] });
    const res = df.withColumns([
        $df.col("val").log().over("grp").alias("ln_over")
    ]).toDicts() as any[];
    assertEqual(res[0].ln_over, 0, "log().over() row 0 failed");
    assertEqual(res[1].ln_over, null, "log().over() null value should return null");
    assertApproxEqual(res[2].ln_over, Math.log(10), 1e-6, "log().over() null group failed");
    assertApproxEqual(res[3].ln_over, 1, 1e-6, "log().over() row 3 failed");
}

// 47. Change-of-base identity: log(x, b) ≈ log(x) / log(b)
{
    const df = $df.dataFrame({ val: [7.5, 42, 0.25] });
    const base = 3.7;
    const res = df.select([
        $df.col("val").log(base).alias("lb"),
        $df.col("val").log().alias("ln")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertApproxEqual(res[i].lb, res[i].ln / Math.log(base), 1e-12, `Change-of-base identity failed at row ${i}`);
    }
}

// 48. Inverse identity with exp: log(exp(x)) ≈ x
{
    const xs = [-5, -0.5, 0, 1, 7.25, 20];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([$df.col("val").exp().log().alias("inv")]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].inv, xs[i], 1e-12, `log(exp(${xs[i]})) identity failed`);
    }
}

// 49. Product identity: log(a * b) ≈ log(a) + log(b)
{
    const a = 3.5;
    const b = 17.25;
    const df = $df.dataFrame({ prod: [a * b], a: [a], b: [b] });
    const res = df.select([
        $df.col("prod").log().alias("lp"),
        $df.col("a").log().alias("la"),
        $df.col("b").log().alias("lb")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].lp, res[0].la + res[0].lb, 1e-12, "Product identity log(a*b) = log(a)+log(b) failed");
}

// 50. Quotient identity: log(a / b) ≈ log(a) - log(b)
{
    const a = 19.75;
    const b = 4.2;
    const df = $df.dataFrame({ quot: [a / b], a: [a], b: [b] });
    const res = df.select([
        $df.col("quot").log().alias("lq"),
        $df.col("a").log().alias("la"),
        $df.col("b").log().alias("lb")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].lq, res[0].la - res[0].lb, 1e-12, "Quotient identity log(a/b) = log(a)-log(b) failed");
}

// 51. Power identity: log(x ** k) ≈ k * log(x)
{
    const x = 2.75;
    const k = 5.5;
    const df = $df.dataFrame({ p: [x ** k], x: [x] });
    const res = df.select([
        $df.col("p").log().alias("lp"),
        $df.col("x").log().alias("lx")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].lp, k * res[0].lx, 1e-12, "Power identity log(x^k) = k*log(x) failed");
}

// 52. log(1 + Number.EPSILON) precision
{
    const val = 1 + Number.EPSILON;
    const df = $df.dataFrame({ val: [val] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(val), 1e-20, "log(1 + Number.EPSILON) precision failed");
    assert(res[0].l > 0, "log(1 + Number.EPSILON) must be strictly positive");
}

// 53. log(0.9999999999999999) just below 1 (strictly negative)
{
    const val = 0.9999999999999999;
    const df = $df.dataFrame({ val: [val] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(val), 1e-20, "log(0.9999999999999999) precision failed");
    assert(res[0].l < 0, "log(0.9999999999999999) must be strictly negative");
}

// 54. log(1.0000000000000002) just above 1 (strictly positive)
{
    const val = 1.0000000000000002;
    const df = $df.dataFrame({ val: [val] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(val), 1e-20, "log(1.0000000000000002) precision failed");
    assert(res[0].l > 0, "log(1.0000000000000002) must be strictly positive");
}

// 55. log(Infinity, Infinity) -> NaN
{
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").log(Infinity).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(Infinity, Infinity) must return NaN");
}

// 56. log(Infinity, 0) -> matches Math.log(Infinity) / Math.log(0) (-Infinity)
{
    const expected = Math.log(Infinity) / Math.log(0);
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").log(0).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, expected, "log(Infinity, 0) must match Math.log(Infinity) / Math.log(0)");
}

// 57. log(0, 0.5) -> Infinity
{
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").log(0.5).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Infinity, "log(0, 0.5) must return Infinity");
}

// 58. log(10, 1 + Number.EPSILON) -> huge positive finite number
{
    const base = 1 + Number.EPSILON;
    const expected = Math.log(10) / Math.log(base);
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(base).alias("l")]).toDicts() as any[];
    assert(Number.isFinite(res[0].l) && res[0].l > 1e15, "log(10, 1 + Number.EPSILON) must be huge positive finite");
    assertApproxEqual(res[0].l, expected, 1e3, "log(10, 1 + Number.EPSILON) value mismatch");
}

// 59. Large dataset (10,000 rows) spot checks
{
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i + 1;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    assertEqual(res.length, n, "Large dataset length mismatch");
    assertEqual(res[0].l, 0, "Large dataset row 0 failed");
    assertApproxEqual(res[999].l, Math.log(1000), 1e-12, "Large dataset row 999 failed");
    assertApproxEqual(res[9999].l, Math.log(10000), 1e-12, "Large dataset row 9999 failed");
}

// 60. Idempotency: re-evaluating the same log expression yields identical results
{
    const df = $df.dataFrame({ val: [0.1, 1, Math.E, 10, 100] });
    const expr = $df.col("val").log(10).alias("l");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    assertEqual(r1.length, r2.length, "Idempotency length mismatch");
    for (let i = 0; i < r1.length; i++) {
        assertEqual(r1[i].l, r2[i].l, `Idempotency value mismatch at row ${i}`);
    }
}

// 61. Coercion guards for values that Number() silently turns into positive numbers
{
    const df = $df.dataFrame({
        val: ["10", " 100 ", "1e3", "Infinity", new Date(1000), [10], {}, { valueOf: () => 10 }] as any[],
    });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, null, `coercion leak at row ${i}: got ${res[i].l}`);
    }
}

// 62. Null column values must remain null even with degenerate/invalid bases
{
    const df = $df.dataFrame({ val: [null] as (number | null)[] });
    const res = df.select([
        $df.col("val").log(0).alias("b0"),
        $df.col("val").log(1).alias("b1"),
        $df.col("val").log(-2).alias("bneg"),
        $df.col("val").log(NaN).alias("bnan"),
        $df.col("val").log(Infinity).alias("binf"),
    ]).toDicts() as any[];
    for (const key of ["b0", "b1", "bneg", "bnan", "binf"]) {
        assertEqual(res[0][key], null, `null input with ${key} should stay null`);
    }
}

// 63. log(0, 0) should be NaN
{
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").log(0).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(0, 0) should be NaN");
}

// 64. log(0, Infinity) should be NaN
{
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").log(Infinity).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(0, Infinity) should be NaN");
}

// 65. log(0, 1) should be -Infinity
{
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").log(1).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -Infinity, "log(0, 1) should be -Infinity");
}

// 66. log(0, -2) should be NaN
{
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").log(-2).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(0, -2) should be NaN");
}

// 67. log(Infinity, 0.5) should be -Infinity
{
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").log(0.5).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -Infinity, "log(Infinity, 0.5) should be -Infinity");
}

// 68. log(Infinity, 1) should be Infinity
{
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").log(1).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Infinity, "log(Infinity, 1) should be Infinity");
}

// 69. log(Infinity, -2) should be NaN
{
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").log(-2).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "log(Infinity, -2) should be NaN");
}

// 70. log(0.5, 0) must be +0 (Object.is)
{
    const df = $df.dataFrame({ val: [0.5] });
    const res = df.select([$df.col("val").log(0).alias("l")]).toDicts() as any[];
    assertEqual(Object.is(res[0].l, +0), true, "log(0.5, 0) must be +0");
}

// 71. log(0.5, Infinity) must be -0 (Object.is)
{
    const df = $df.dataFrame({ val: [0.5] });
    const res = df.select([$df.col("val").log(Infinity).alias("l")]).toDicts() as any[];
    assertEqual(Object.is(res[0].l, -0), true, "log(0.5, Infinity) must be -0");
}

// 72. log(-Number.MIN_VALUE) must be NaN, not -Infinity
{
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").log().alias("ln")]).toDicts() as any[];
    assert(Number.isNaN(res[0].ln), "log(-Number.MIN_VALUE) must be NaN, not -Infinity");
}

// 73. log2(Number.MIN_VALUE) ≈ -1074 and log2(Number.MAX_VALUE) ≈ 1024
{
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, Number.MAX_VALUE] });
    const res = df.select([$df.col("val").log(2).alias("l2")]).toDicts() as any[];
    assertApproxEqual(res[0].l2, -1074, 1e-11, "log2(Number.MIN_VALUE)");
    assertApproxEqual(res[1].l2, 1024, 1e-11, "log2(Number.MAX_VALUE)");
}

// 74. log(10, 1 - Number.EPSILON / 2) is huge negative finite
{
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").log(1 - Number.EPSILON / 2).alias("lBelow1")]).toDicts() as any[];
    assert(Number.isFinite(res[0].lBelow1) && res[0].lBelow1 < -1e15, "log(10, 1 - EPS/2) should be huge negative finite");
}

// 75. log() on computed expression .mul(2) and inside filter()
{
    const df = $df.dataFrame({ val: [5, 50, 500] });
    const res = df.select([$df.col("val").mul(2).log(10).alias("exprLog")]).toDicts() as any[];
    assertApproxEqual(res[0].exprLog, 1, 1e-12, "mul(2).log(10) row 0");
    assertApproxEqual(res[1].exprLog, 2, 1e-12, "mul(2).log(10) row 1");
    assertApproxEqual(res[2].exprLog, 3, 1e-12, "mul(2).log(10) row 2");
    const filtered = df.filter($df.col("val").log(10).gt(1)).toDicts() as any[];
    assertEqual(filtered.length, 2, "filter with log10 > 1");
}

// 76. arr.eval() with nulls, zero, negative, and explicit base 10
{
    const df = $df.dataFrame({ arr: [[1, null, 0, -5, 100]] as (number | null)[][] });
    const res = df.select([$df.col("arr").arr.eval($df.element().log(10)).alias("arrLog10")]).toDicts() as any[];
    assertEqual(res[0].arrLog10[0], 0, "arr.eval log10(1)");
    assertEqual(res[0].arrLog10[1], null, "arr.eval log10(null)");
    assertEqual(res[0].arrLog10[2], -Infinity, "arr.eval log10(0)");
    assert(Number.isNaN(res[0].arrLog10[3]), "arr.eval log10(-5)");
    assertApproxEqual(res[0].arrLog10[4], 2, 1e-12, "arr.eval log10(100)");
}
