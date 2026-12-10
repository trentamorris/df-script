import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/cot.test.ts...");

/** 1. Standard Angles (Radians) & Precision */
{
    const df1 = $df.dataFrame({
        val: [1, 2, 3, Math.PI / 4, Math.PI / 6, Math.PI / 3, null]
    });
    const res1 = df1.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    if (Math.abs(res1[0].c - (1 / Math.tan(1))) > 1e-6) throw new Error("cot(1) failed");
    if (Math.abs(res1[1].c - (1 / Math.tan(2))) > 1e-6) throw new Error("cot(2) failed");
    if (Math.abs(res1[2].c - (1 / Math.tan(3))) > 1e-6) throw new Error("cot(3) failed");
    if (Math.abs(res1[3].c - 1) > 1e-6) throw new Error("cot(pi/4) should be 1");
    if (Math.abs(res1[4].c - Math.sqrt(3)) > 1e-6) throw new Error("cot(pi/6) should be sqrt(3)");
    if (Math.abs(res1[5].c - (1 / Math.sqrt(3))) > 1e-6) throw new Error("cot(pi/3) should be 1/sqrt(3)");
    if (res1[6].c !== null) throw new Error("cot(null) should be null");
}

/** 2. Negative Angles & Odd Symmetry: cot(-x) === -cot(x) */
{
    const dfNeg = $df.dataFrame({
        val: [-1, -2, -Math.PI / 4, -Math.PI / 6]
    });
    const resNeg = dfNeg.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    if (Math.abs(resNeg[0].c - (-1 / Math.tan(1))) > 1e-6) throw new Error("cot(-1) odd symmetry failed");
    if (Math.abs(resNeg[1].c - (-1 / Math.tan(2))) > 1e-6) throw new Error("cot(-2) odd symmetry failed");
    if (Math.abs(resNeg[2].c - (-1)) > 1e-6) throw new Error("cot(-pi/4) should be -1");
    if (Math.abs(resNeg[3].c - (-Math.sqrt(3))) > 1e-6) throw new Error("cot(-pi/6) should be -sqrt(3)");
}

/** 3. Exact Zero Singularity -> tan(0) === 0 -> returns null */
{
    const dfZero = $df.dataFrame({ val: [0, -0] });
    const resZero = dfZero.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    if (resZero[0].c !== null) throw new Error("cot(0) singularity should be null");
    if (resZero[1].c !== null) throw new Error("cot(-0) singularity should be null");
}

/** 4. Asymptotic Points near odd multiples of pi/2 (where tan(x) approaches infinity -> cot approaches 0) */
{
    const dfPiOver2 = $df.dataFrame({
        val: [Math.PI / 2, -Math.PI / 2, 3 * Math.PI / 2, -3 * Math.PI / 2]
    });
    const resPiOver2 = dfPiOver2.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    for (let i = 0; i < resPiOver2.length; i++) {
        if (Math.abs(resPiOver2[i].c) > 1e-6) {
            throw new Error(`cot near pi/2 multiple at index ${i} should be near 0, got ${resPiOver2[i].c}`);
        }
    }
}

/** 5. Very Large Angles / Wrap-around */
{
    const dfLarge = $df.dataFrame({ val: [1000, -1000, 1e6] });
    const resLarge = dfLarge.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    if (Math.abs(resLarge[0].c - (1 / Math.tan(1000))) > 1e-6) throw new Error("cot(1000) failed");
    if (Math.abs(resLarge[1].c - (1 / Math.tan(-1000))) > 1e-6) throw new Error("cot(-1000) failed");
    if (Math.abs(resLarge[2].c - (1 / Math.tan(1e6))) > 1e-6) throw new Error("cot(1e6) failed");
}

/** 6. NaN in pure numeric column */
{
    const dfNan = $df.dataFrame({ val: [NaN] });
    const resNan = dfNan.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    if (!Number.isNaN(resNan[0].c)) throw new Error("cot(NaN) should be NaN");
}

/** 7. Non-Finite Edge Cases (Infinity and -Infinity) */
{
    const dfInf = $df.dataFrame({ val: [Infinity, -Infinity] });
    const resInf = dfInf.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    if (resInf[0].c !== null) throw new Error("cot(Infinity) should be null");
    if (resInf[1].c !== null) throw new Error("cot(-Infinity) should be null");
}

/** 8. Empty DataFrame */
{
    const dfEmpty = $df.dataFrame({ val: [] });
    const resEmpty = dfEmpty.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    if (resEmpty.length !== 0) throw new Error("cot on empty DataFrame should return empty array");
}

/** 9. Grouped / Window Column Expression Context */
{
    const dfGrouped = $df.dataFrame({
        grp: ["A", "A", "B", "B"],
        val: [Math.PI / 4, 0, -Math.PI / 4, null]
    });
    const resGrouped = dfGrouped.withColumns($df.col("val").cot().alias("cot_val")).toDicts() as any[];
    if (Math.abs(resGrouped[0].cot_val - 1) > 1e-6) throw new Error("Grouped cot(pi/4) failed");
    if (resGrouped[1].cot_val !== null) throw new Error("Grouped cot(0) should be null");
    if (Math.abs(resGrouped[2].cot_val - (-1)) > 1e-6) throw new Error("Grouped cot(-pi/4) failed");
    if (resGrouped[3].cot_val !== null) throw new Error("Grouped cot(null) should be null");
}

/** 10. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].c !== null) throw new Error(`cot coercion guard ${i} should be null, got ${res[i].c}`);
    }
}

/** 11. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];
    if (res[0].c !== null && !Number.isNaN(res[0].c)) throw new Error(`cot(NaN) unexpected: ${res[0].c}`);
    if (res[1].c !== null) throw new Error(`cot(Infinity) should be null, got ${res[1].c}`);
    if (res[2].c !== null) throw new Error(`cot(-Infinity) should be null, got ${res[2].c}`);
    if (res[3].c !== null) throw new Error(`cot(-0) should be null, got ${res[3].c}`);
    if (res[4].c !== null) throw new Error(`cot(null) should be null, got ${res[4].c}`);
}

/** 12. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([1, Math.PI / 4]);
    const i32 = new Int32Array([1, 2]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").cot().alias("c_f64"),
        $df.col("i32").cot().alias("c_i32")
    ]).toDicts() as any[];
    if (Math.abs(res[0].c_f64 - (1 / Math.tan(1))) > 1e-6 || Math.abs(res[1].c_f64 - 1) > 1e-6) throw new Error("cot Float64Array failed");
    if (Math.abs(res[0].c_i32 - (1 / Math.tan(1))) > 1e-6 || Math.abs(res[1].c_i32 - (1 / Math.tan(2))) > 1e-6) throw new Error("cot Int32Array failed");
    if (f64[0] !== 1 || f64[1] !== Math.PI / 4 || i32[0] !== 1 || i32[1] !== 2) throw new Error("cot mutated source TypedArray");
}

/** 13. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[Math.PI / 4, 0], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().cot()).alias("c")]).toDicts() as any[];
    if (Math.abs(res[0].c[0] - 1) > 1e-6 || res[0].c[1] !== null) throw new Error("cot arr.eval failed");
    if (!Array.isArray(res[1].c) || res[1].c.length !== 0) throw new Error("cot arr.eval empty array failed");
    if (res[2].c !== null) throw new Error("cot arr.eval null failed");
}

/** 14. Missing column throws */
{
    const df = $df.dataFrame({ val: [1] });
    let threw = false;
    try {
        df.select([$df.col("missing").cot()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("cot on missing column should throw");
}
