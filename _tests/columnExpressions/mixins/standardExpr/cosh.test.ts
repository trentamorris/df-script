import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/cosh.test.ts...");

/** 1. cosh basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    if (Math.abs(res[0].c - Math.cosh(-5.5)) > 1e-6 || Math.abs(res[1].c - Math.cosh(4.88)) > 1e-6 || res[2].c !== null) throw new Error("cosh failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].c !== null) throw new Error(`cosh coercion guard ${i} should be null, got ${res[i].c}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    if (res[0].c !== null && !Number.isNaN(res[0].c)) throw new Error(`cosh(NaN) unexpected: ${res[0].c}`);
    if (res[1].c !== null && res[1].c !== Infinity) throw new Error(`cosh(Infinity) unexpected: ${res[1].c}`);
    if (res[2].c !== null && res[2].c !== Infinity) throw new Error(`cosh(-Infinity) unexpected: ${res[2].c}`);
    if (res[3].c !== 1) throw new Error(`cosh(-0) should be 1, got ${res[3].c}`);
    if (res[4].c !== null) throw new Error(`cosh(null) should be null, got ${res[4].c}`);
}

/** 4. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([0, 1]);
    const i32 = new Int32Array([0, 1]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").cosh().alias("c_f64"),
        $df.col("i32").cosh().alias("c_i32")
    ]).toDicts() as any[];
    if (res[0].c_f64 !== 1 || Math.abs(res[1].c_f64 - Math.cosh(1)) > 1e-6) throw new Error("cosh Float64Array failed");
    if (res[0].c_i32 !== 1 || Math.abs(res[1].c_i32 - Math.cosh(1)) > 1e-6) throw new Error("cosh Int32Array failed");
    if (f64[0] !== 0 || f64[1] !== 1 || i32[0] !== 0 || i32[1] !== 1) throw new Error("cosh mutated source TypedArray");
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("cosh on empty DataFrame should return empty array");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[0, 1], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().cosh()).alias("c")]).toDicts() as any[];
    if (res[0].c[0] !== 1 || Math.abs(res[0].c[1] - Math.cosh(1)) > 1e-6) throw new Error("cosh arr.eval failed");
    if (!Array.isArray(res[1].c) || res[1].c.length !== 0) throw new Error("cosh arr.eval empty array failed");
    if (res[2].c !== null) throw new Error("cosh arr.eval null failed");
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").cosh()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("cosh on missing column should throw");
}
