import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/tan.test.ts...");

/** 1. tan basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").tan().alias("t")]).toDicts() as any[];
    if (Math.abs(res[0].t - Math.tan(-5.5)) > 1e-6 || Math.abs(res[1].t - Math.tan(4.88)) > 1e-6 || res[2].t !== null) throw new Error("tan failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").tan().alias("t")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].t !== null) throw new Error(`tan coercion guard ${i} should be null, got ${res[i].t}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").tan().alias("t")]).toDicts() as any[];
    if (res[0].t !== null && !Number.isNaN(res[0].t)) throw new Error(`tan(NaN) unexpected: ${res[0].t}`);
    if (res[1].t !== null && !Number.isNaN(res[1].t)) throw new Error(`tan(Infinity) unexpected: ${res[1].t}`);
    if (res[2].t !== null && !Number.isNaN(res[2].t)) throw new Error(`tan(-Infinity) unexpected: ${res[2].t}`);
    if (res[3].t !== 0) throw new Error(`tan(-0) should be 0, got ${res[3].t}`);
    if (res[4].t !== null) throw new Error(`tan(null) should be null, got ${res[4].t}`);
}

/** 4. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([0, 1]);
    const i32 = new Int32Array([0, 1]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").tan().alias("t_f64"),
        $df.col("i32").tan().alias("t_i32")
    ]).toDicts() as any[];
    if (res[0].t_f64 !== 0 || Math.abs(res[1].t_f64 - Math.tan(1)) > 1e-6) throw new Error("tan Float64Array failed");
    if (res[0].t_i32 !== 0 || Math.abs(res[1].t_i32 - Math.tan(1)) > 1e-6) throw new Error("tan Int32Array failed");
    if (f64[0] !== 0 || f64[1] !== 1 || i32[0] !== 0 || i32[1] !== 1) throw new Error("tan mutated source TypedArray");
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").tan().alias("t")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("tan on empty DataFrame should return empty array");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[0, 1], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().tan()).alias("t")]).toDicts() as any[];
    if (res[0].t[0] !== 0 || Math.abs(res[0].t[1] - Math.tan(1)) > 1e-6) throw new Error("tan arr.eval failed");
    if (!Array.isArray(res[1].t) || res[1].t.length !== 0) throw new Error("tan arr.eval empty array failed");
    if (res[2].t !== null) throw new Error("tan arr.eval null failed");
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").tan()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("tan on missing column should throw");
}
