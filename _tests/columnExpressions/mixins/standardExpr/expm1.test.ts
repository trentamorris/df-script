import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/expm1.test.ts...");

/** 1. expm1 basic behavior */
{
    const df = $df.dataFrame([{ val: 0 }, { val: 2 }, { val: null }]);
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as any[];
    if (res[0].e !== 0 || Math.abs(res[1].e - (Math.exp(2) - 1)) > 1e-6 || res[2].e !== null) throw new Error("expm1 failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].e !== null) throw new Error(`expm1 coercion guard ${i} should be null, got ${res[i].e}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as any[];
    if (res[0].e !== null && !Number.isNaN(res[0].e)) throw new Error(`expm1(NaN) unexpected: ${res[0].e}`);
    if (res[1].e !== null && res[1].e !== Infinity) throw new Error(`expm1(Infinity) unexpected: ${res[1].e}`);
    if (res[2].e !== null && res[2].e !== -1) throw new Error(`expm1(-Infinity) unexpected: ${res[2].e}`);
    if (res[3].e !== 0) throw new Error(`expm1(-0) should be 0, got ${res[3].e}`);
    if (res[4].e !== null) throw new Error(`expm1(null) should be null, got ${res[4].e}`);
}

/** 4. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([0, 2]);
    const i32 = new Int32Array([0, 2]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").expm1().alias("e_f64"),
        $df.col("i32").expm1().alias("e_i32")
    ]).toDicts() as any[];
    if (res[0].e_f64 !== 0 || Math.abs(res[1].e_f64 - Math.expm1(2)) > 1e-6) throw new Error("expm1 Float64Array failed");
    if (res[0].e_i32 !== 0 || Math.abs(res[1].e_i32 - Math.expm1(2)) > 1e-6) throw new Error("expm1 Int32Array failed");
    if (f64[0] !== 0 || f64[1] !== 2 || i32[0] !== 0 || i32[1] !== 2) throw new Error("expm1 mutated source TypedArray");
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").expm1().alias("e")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("expm1 on empty DataFrame should return empty array");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[0, 2], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().expm1()).alias("e")]).toDicts() as any[];
    if (res[0].e[0] !== 0 || Math.abs(res[0].e[1] - Math.expm1(2)) > 1e-6) throw new Error("expm1 arr.eval failed");
    if (!Array.isArray(res[1].e) || res[1].e.length !== 0) throw new Error("expm1 arr.eval empty array failed");
    if (res[2].e !== null) throw new Error("expm1 arr.eval null failed");
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").expm1()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("expm1 on missing column should throw");
}
