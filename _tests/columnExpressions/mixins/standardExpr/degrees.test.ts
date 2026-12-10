import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/degrees.test.ts...");

/** 1. degrees basic behavior */
{
    const df = $df.dataFrame([{ val: Math.PI }, { val: null }]);
    const res = df.select([$df.col("val").degrees().alias("d")]).toDicts() as any[];
    if (Math.abs(res[0].d - 180) > 1e-6 || res[1].d !== null) throw new Error("degrees failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").degrees().alias("d")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].d !== null) throw new Error(`degrees coercion guard ${i} should be null, got ${res[i].d}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").degrees().alias("d")]).toDicts() as any[];
    if (res[0].d !== null && !Number.isNaN(res[0].d)) throw new Error(`degrees(NaN) unexpected: ${res[0].d}`);
    if (res[1].d !== null && res[1].d !== Infinity) throw new Error(`degrees(Infinity) unexpected: ${res[1].d}`);
    if (res[2].d !== null && res[2].d !== -Infinity) throw new Error(`degrees(-Infinity) unexpected: ${res[2].d}`);
    if (res[3].d !== 0) throw new Error(`degrees(-0) should be 0, got ${res[3].d}`);
    if (res[4].d !== null) throw new Error(`degrees(null) should be null, got ${res[4].d}`);
}

/** 4. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([0, Math.PI]);
    const i32 = new Int32Array([0, 1]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").degrees().alias("d_f64"),
        $df.col("i32").degrees().alias("d_i32")
    ]).toDicts() as any[];
    if (res[0].d_f64 !== 0 || Math.abs(res[1].d_f64 - 180) > 1e-6) throw new Error("degrees Float64Array failed");
    if (res[0].d_i32 !== 0 || Math.abs(res[1].d_i32 - (180 / Math.PI)) > 1e-6) throw new Error("degrees Int32Array failed");
    if (f64[0] !== 0 || f64[1] !== Math.PI || i32[0] !== 0 || i32[1] !== 1) throw new Error("degrees mutated source TypedArray");
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").degrees().alias("d")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("degrees on empty DataFrame should return empty array");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[0, Math.PI], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().degrees()).alias("d")]).toDicts() as any[];
    if (res[0].d[0] !== 0 || Math.abs(res[0].d[1] - 180) > 1e-6) throw new Error("degrees arr.eval failed");
    if (!Array.isArray(res[1].d) || res[1].d.length !== 0) throw new Error("degrees arr.eval empty array failed");
    if (res[2].d !== null) throw new Error("degrees arr.eval null failed");
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").degrees()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("degrees on missing column should throw");
}
