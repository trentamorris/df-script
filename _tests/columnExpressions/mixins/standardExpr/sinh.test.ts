import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/sinh.test.ts...");

/** 1. sinh basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    if (Math.abs(res[0].s - Math.sinh(-5.5)) > 1e-6 || Math.abs(res[1].s - Math.sinh(4.88)) > 1e-6 || res[2].s !== null) throw new Error("sinh failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].s !== null) throw new Error(`sinh coercion guard ${i} should be null, got ${res[i].s}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    if (res[0].s !== null && !Number.isNaN(res[0].s)) throw new Error(`sinh(NaN) unexpected: ${res[0].s}`);
    if (res[1].s !== null && res[1].s !== Infinity) throw new Error(`sinh(Infinity) unexpected: ${res[1].s}`);
    if (res[2].s !== null && res[2].s !== -Infinity) throw new Error(`sinh(-Infinity) unexpected: ${res[2].s}`);
    if (res[3].s !== 0) throw new Error(`sinh(-0) should be 0, got ${res[3].s}`);
    if (res[4].s !== null) throw new Error(`sinh(null) should be null, got ${res[4].s}`);
}

/** 4. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([0, 1]);
    const i32 = new Int32Array([0, 1]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").sinh().alias("s_f64"),
        $df.col("i32").sinh().alias("s_i32")
    ]).toDicts() as any[];
    if (res[0].s_f64 !== 0 || Math.abs(res[1].s_f64 - Math.sinh(1)) > 1e-6) throw new Error("sinh Float64Array failed");
    if (res[0].s_i32 !== 0 || Math.abs(res[1].s_i32 - Math.sinh(1)) > 1e-6) throw new Error("sinh Int32Array failed");
    if (f64[0] !== 0 || f64[1] !== 1 || i32[0] !== 0 || i32[1] !== 1) throw new Error("sinh mutated source TypedArray");
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").sinh().alias("s")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("sinh on empty DataFrame should return empty array");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[0, 1], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().sinh()).alias("s")]).toDicts() as any[];
    if (res[0].s[0] !== 0 || Math.abs(res[0].s[1] - Math.sinh(1)) > 1e-6) throw new Error("sinh arr.eval failed");
    if (!Array.isArray(res[1].s) || res[1].s.length !== 0) throw new Error("sinh arr.eval empty array failed");
    if (res[2].s !== null) throw new Error("sinh arr.eval null failed");
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").sinh()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("sinh on missing column should throw");
}
