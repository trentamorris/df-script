import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/radians.test.ts...");

/** 1. radians basic behavior */
{
    const df = $df.dataFrame([{ val: 180 }, { val: null }]);
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    if (Math.abs(res[0].r - Math.PI) > 1e-6 || res[1].r !== null) throw new Error("radians failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].r !== null) throw new Error(`radians coercion guard ${i} should be null, got ${res[i].r}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    if (res[0].r !== null && !Number.isNaN(res[0].r)) throw new Error(`radians(NaN) unexpected: ${res[0].r}`);
    if (res[1].r !== null && res[1].r !== Infinity) throw new Error(`radians(Infinity) unexpected: ${res[1].r}`);
    if (res[2].r !== null && res[2].r !== -Infinity) throw new Error(`radians(-Infinity) unexpected: ${res[2].r}`);
    if (res[3].r !== 0) throw new Error(`radians(-0) should be 0, got ${res[3].r}`);
    if (res[4].r !== null) throw new Error(`radians(null) should be null, got ${res[4].r}`);
}

/** 4. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([0, 180]);
    const i32 = new Int32Array([0, 180]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").radians().alias("r_f64"),
        $df.col("i32").radians().alias("r_i32")
    ]).toDicts() as any[];
    if (res[0].r_f64 !== 0 || Math.abs(res[1].r_f64 - Math.PI) > 1e-6) throw new Error("radians Float64Array failed");
    if (res[0].r_i32 !== 0 || Math.abs(res[1].r_i32 - Math.PI) > 1e-6) throw new Error("radians Int32Array failed");
    if (f64[0] !== 0 || f64[1] !== 180 || i32[0] !== 0 || i32[1] !== 180) throw new Error("radians mutated source TypedArray");
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("radians on empty DataFrame should return empty array");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[0, 180], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().radians()).alias("r")]).toDicts() as any[];
    if (res[0].r[0] !== 0 || Math.abs(res[0].r[1] - Math.PI) > 1e-6) throw new Error("radians arr.eval failed");
    if (!Array.isArray(res[1].r) || res[1].r.length !== 0) throw new Error("radians arr.eval empty array failed");
    if (res[2].r !== null) throw new Error("radians arr.eval null failed");
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").radians()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("radians on missing column should throw");
}
