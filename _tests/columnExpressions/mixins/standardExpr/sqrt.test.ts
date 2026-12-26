import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/sqrt.test.ts...");

/** 1. sqrt basic behavior */
{
    const df = $df.dataFrame([{ val: 144 }, { val: -9 }, { val: null }]);
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    if (res[0].s !== 12 || !Number.isNaN(res[1].s) || res[2].s !== null) throw new Error("sqrt failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].s !== null) throw new Error(`sqrt coercion guard ${i} should be null, got ${res[i].s}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    if (res[0].s !== null && !Number.isNaN(res[0].s)) throw new Error(`sqrt(NaN) unexpected: ${res[0].s}`);
    if (res[1].s !== null && res[1].s !== Infinity) throw new Error(`sqrt(Infinity) unexpected: ${res[1].s}`);
    if (!Number.isNaN(res[2].s)) throw new Error(`sqrt(-Infinity) should be NaN, got ${res[2].s}`);
    if (res[3].s !== 0) throw new Error(`sqrt(-0) should be 0, got ${res[3].s}`);
    if (res[4].s !== null) throw new Error(`sqrt(null) should be null, got ${res[4].s}`);
}

/** 4. Domain edge cases: sqrt(< 0) -> NaN */
{
    const df = $df.dataFrame({ val: [-1, -100, -1e-10] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (!Number.isNaN(res[i].s)) throw new Error(`sqrt(<0) at ${i} should be NaN, got ${res[i].s}`);
    }
}

/** 5. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([0, 144]);
    const i32 = new Int32Array([0, 144]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").sqrt().alias("s_f64"),
        $df.col("i32").sqrt().alias("s_i32")
    ]).toDicts() as any[];
    if (res[0].s_f64 !== 0 || res[1].s_f64 !== 12) throw new Error("sqrt Float64Array failed");
    if (res[0].s_i32 !== 0 || res[1].s_i32 !== 12) throw new Error("sqrt Int32Array failed");
    if (f64[0] !== 0 || f64[1] !== 144 || i32[0] !== 0 || i32[1] !== 144) throw new Error("sqrt mutated source TypedArray");
}

/** 6. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("sqrt on empty DataFrame should return empty array");
}

/** 7. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[0, 144], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().sqrt()).alias("s")]).toDicts() as any[];
    if (res[0].s[0] !== 0 || res[0].s[1] !== 12) throw new Error("sqrt arr.eval failed");
    if (!Array.isArray(res[1].s) || res[1].s.length !== 0) throw new Error("sqrt arr.eval empty array failed");
    if (res[2].s !== null) throw new Error("sqrt arr.eval null failed");
}

/** 8. Missing column throws */
{
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").sqrt()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("sqrt on missing column should throw");
}
