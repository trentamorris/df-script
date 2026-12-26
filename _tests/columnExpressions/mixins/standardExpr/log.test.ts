import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/log.test.ts...");

/** 1. standard positive values, negative values, null, and undefined */
{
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

    if (Math.abs(res[0].ln - Math.log(10)) > 1e-6 || Math.abs(res[0].l10 - 1) > 1e-6 || Math.abs(res[0].l2 - Math.log2(10)) > 1e-6) {
        throw new Error("Standard positive log test failed");
    }
    if (!Number.isNaN(res[1].ln) || !Number.isNaN(res[1].l10) || !Number.isNaN(res[1].l2)) throw new Error("Negative value should produce NaN");
    if (res[2].ln !== null || res[2].l10 !== null || res[2].l2 !== null) throw new Error("null value should produce null");
    if (res[3].ln !== null || res[3].l10 !== null || res[3].l2 !== null) throw new Error("undefined value should produce null");
}

/** 2. zero and negative zero */
{
    const dfZero = $df.dataFrame([{ val: 0 }, { val: -0 }]);
    const resZero = dfZero.select([
        $df.col("val").log().alias("ln"),
        $df.col("val").log(10).alias("l10")
    ]).toDicts() as any[];

    if (resZero[0].ln !== -Infinity || resZero[0].l10 !== -Infinity) throw new Error("Zero must return -Infinity");
    if (resZero[1].ln !== -Infinity || resZero[1].l10 !== -Infinity) throw new Error("-0 must return -Infinity");
}

/** 3. input value 1 (log_b(1) should always be 0 for any valid base) */
{
    const dfOne = $df.dataFrame([{ val: 1 }]);
    const resOne = dfOne.select([
        $df.col("val").log().alias("ln_1"),
        $df.col("val").log(10).alias("l10_1"),
        $df.col("val").log(2).alias("l2_1"),
        $df.col("val").log(0.5).alias("lhalf_1"),
        $df.col("val").log(100).alias("l100_1")
    ]).toDicts() as any[];

    if (resOne[0].ln_1 !== 0) throw new Error("log(1) must be 0");
    if (resOne[0].l10_1 !== 0) throw new Error("log10(1) must be 0");
    if (resOne[0].l2_1 !== 0) throw new Error("log2(1) must be 0");
    if (resOne[0].lhalf_1 !== 0) throw new Error("log_0.5(1) must be 0");
    if (resOne[0].l100_1 !== 0) throw new Error("log100(1) must be 0");
}

/** 4. fractional inputs (0 < v < 1) */
{
    const dfFrac = $df.dataFrame([{ val: 0.5 }, { val: 0.1 }, { val: 0.001 }]);
    const resFrac = dfFrac.select([
        $df.col("val").log().alias("ln"),
        $df.col("val").log(10).alias("l10"),
        $df.col("val").log(2).alias("l2")
    ]).toDicts() as any[];

    if (Math.abs(resFrac[0].ln - Math.log(0.5)) > 1e-6) throw new Error("log(0.5) failed");
    if (Math.abs(resFrac[1].l10 - (-1)) > 1e-6) throw new Error("log10(0.1) should be -1");
    if (Math.abs(resFrac[2].l10 - (-3)) > 1e-6) throw new Error("log10(0.001) should be -3");
    if (Math.abs(resFrac[0].l2 - (-1)) > 1e-6) throw new Error("log2(0.5) should be -1");
}

/** 5. fractional base (e.g., base 0.5) */
{
    const dfBaseFrac = $df.dataFrame([{ val: 2 }, { val: 4 }, { val: 8 }, { val: 0.5 }]);
    const resBaseFrac = dfBaseFrac.select([
        $df.col("val").log(0.5).alias("l_half")
    ]).toDicts() as any[];

    if (Math.abs(resBaseFrac[0].l_half - (-1)) > 1e-6) throw new Error("log_0.5(2) should be -1");
    if (Math.abs(resBaseFrac[1].l_half - (-2)) > 1e-6) throw new Error("log_0.5(4) should be -2");
    if (Math.abs(resBaseFrac[2].l_half - (-3)) > 1e-6) throw new Error("log_0.5(8) should be -3");
    if (Math.abs(resBaseFrac[3].l_half - 1) > 1e-6) throw new Error("log_0.5(0.5) should be 1");
}

/** 6. base equal to value (log_b(b) === 1) */
{
    const dfSame = $df.dataFrame([{ val: 7 }]);
    const resSame = dfSame.select([$df.col("val").log(7).alias("same")]).toDicts() as any[];
    if (Math.abs(resSame[0].same - 1) > 1e-6) throw new Error("log_b(b) should be 1");
}

/** 7. Infinity and -Infinity */
{
    const dfInf = $df.dataFrame([{ val: Infinity }, { val: -Infinity }]);
    const resInf = dfInf.select([
        $df.col("val").log().alias("ln")
    ]).toDicts() as any[];

    if (resInf[0].ln !== Infinity) throw new Error("log(Infinity) should be Infinity");
    if (!Number.isNaN(resInf[1].ln)) throw new Error("log(-Infinity) should be NaN");
}

/** 8. NaN handling */
{
    const dfNan = $df.dataFrame([{ val: NaN }]);
    const resNan = dfNan.select([
        $df.col("val").log().alias("ln")
    ]).toDicts() as any[];

    // NaN <= 0 is false in JS, Math.log(NaN) is NaN
    if (!Number.isNaN(resNan[0].ln)) throw new Error("log(NaN) should be NaN");
}

/** 9. Large numbers / Powers of 10 and 2 */
{
    const dfPowers = $df.dataFrame([
        { val: 1000 },
        { val: 1000000 },
        { val: 1024 }
    ]);
    const resPowers = dfPowers.select([
        $df.col("val").log(10).alias("l10"),
        $df.col("val").log(2).alias("l2")
    ]).toDicts() as any[];

    if (Math.abs(resPowers[0].l10 - 3) > 1e-6) throw new Error("log10(1000) should be 3");
    if (Math.abs(resPowers[1].l10 - 6) > 1e-6) throw new Error("log10(1000000) should be 6");
    if (Math.abs(resPowers[2].l2 - 10) > 1e-6) throw new Error("log2(1024) should be 10");
}

/** 10. Base = Math.E default parameter behavior */
{
    const dfE = $df.dataFrame([{ val: Math.E }, { val: Math.E * Math.E }]);
    const resE = dfE.select([
        $df.col("val").log().alias("ln_default"),
        $df.col("val").log(Math.E).alias("ln_explicit")
    ]).toDicts() as any[];

    if (Math.abs(resE[0].ln_default - 1) > 1e-6) throw new Error("log(e) should be 1");
    if (Math.abs(resE[0].ln_explicit - 1) > 1e-6) throw new Error("log(e, e) should be 1");
    if (Math.abs(resE[1].ln_default - 2) > 1e-6) throw new Error("log(e^2) should be 2");
}

/** 11. Chaining with arithmetic operations (.log().round(2)) */
{
    const dfChain = $df.dataFrame([{ val: 20 }]);
    const resChain = dfChain.select([
        $df.col("val").log(10).round(2).alias("rounded_log")
    ]).toDicts() as any[];

    // log10(20) ~ 1.30103 -> round(2) -> 1.3
    if (resChain[0].rounded_log !== 1.3) throw new Error("Chaining log().round() failed");
}

/** 12. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].l !== null) throw new Error(`log coercion guard ${i} should be null, got ${res[i].l}`);
    }
}

/** 13. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    if (res[0].l !== null && !Number.isNaN(res[0].l)) throw new Error(`log(NaN) unexpected: ${res[0].l}`);
    if (res[1].l !== null && res[1].l !== Infinity) throw new Error(`log(Infinity) unexpected: ${res[1].l}`);
    if (!Number.isNaN(res[2].l)) throw new Error(`log(-Infinity) should be NaN, got ${res[2].l}`);
    if (res[3].l !== -Infinity) throw new Error(`log(-0) should be -Infinity, got ${res[3].l}`);
    if (res[4].l !== null) throw new Error(`log(null) should be null, got ${res[4].l}`);
}

/** 14. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([1, Math.E]);
    const i32 = new Int32Array([1, 10]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").log().alias("l_f64"),
        $df.col("i32").log(10).alias("l_i32")
    ]).toDicts() as any[];
    if (res[0].l_f64 !== 0 || Math.abs(res[1].l_f64 - 1) > 1e-6) throw new Error("log Float64Array failed");
    if (res[0].l_i32 !== 0 || Math.abs(res[1].l_i32 - 1) > 1e-6) throw new Error("log Int32Array failed");
    if (f64[0] !== 1 || f64[1] !== Math.E || i32[0] !== 1 || i32[1] !== 10) throw new Error("log mutated source TypedArray");
}

/** 15. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").log().alias("l")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("log on empty DataFrame should return empty array");
}

/** 16. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[1, Math.E], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().log()).alias("l")]).toDicts() as any[];
    if (res[0].l[0] !== 0 || Math.abs(res[0].l[1] - 1) > 1e-6) throw new Error("log arr.eval failed");
    if (!Array.isArray(res[1].l) || res[1].l.length !== 0) throw new Error("log arr.eval empty array failed");
    if (res[2].l !== null) throw new Error("log arr.eval null failed");
}

/** 17. Missing column throws */
{
    const df = $df.dataFrame({ val: [1] });
    let threw = false;
    try {
        df.select([$df.col("missing").log()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("log on missing column should throw");
}
