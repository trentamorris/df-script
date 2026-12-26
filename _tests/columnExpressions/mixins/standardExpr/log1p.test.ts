import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/log1p.test.ts...");

/** 1. log1p basic behavior */
{
    const df = $df.dataFrame([{ val: 0 }, { val: 2 }, { val: null }]);
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    if (res[0].l !== 0 || Math.abs(res[1].l - Math.log1p(2)) > 1e-6 || res[2].l !== null) throw new Error("log1p failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].l !== null) throw new Error(`log1p coercion guard ${i} should be null, got ${res[i].l}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    if (res[0].l !== null && !Number.isNaN(res[0].l)) throw new Error(`log1p(NaN) unexpected: ${res[0].l}`);
    if (res[1].l !== null && res[1].l !== Infinity) throw new Error(`log1p(Infinity) unexpected: ${res[1].l}`);
    if (!Number.isNaN(res[2].l)) throw new Error(`log1p(-Infinity) should be NaN, got ${res[2].l}`);
    if (res[3].l !== 0) throw new Error(`log1p(-0) should be 0, got ${res[3].l}`);
    if (res[4].l !== null) throw new Error(`log1p(null) should be null, got ${res[4].l}`);
}

/** 4. Domain edge cases: log1p(-1) -> -Infinity, log1p(< -1) -> NaN */
{
    const df = $df.dataFrame({ val: [-1, -2, -100] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    if (res[0].l !== -Infinity) throw new Error(`log1p(-1) should be -Infinity, got ${res[0].l}`);
    for (let i = 1; i < res.length; i++) {
        if (!Number.isNaN(res[i].l)) throw new Error(`log1p(<-1) at ${i} should be NaN, got ${res[i].l}`);
    }
}

/** 5. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([0, 2]);
    const i32 = new Int32Array([0, 2]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").log1p().alias("l_f64"),
        $df.col("i32").log1p().alias("l_i32")
    ]).toDicts() as any[];
    if (res[0].l_f64 !== 0 || Math.abs(res[1].l_f64 - Math.log1p(2)) > 1e-6) throw new Error("log1p Float64Array failed");
    if (res[0].l_i32 !== 0 || Math.abs(res[1].l_i32 - Math.log1p(2)) > 1e-6) throw new Error("log1p Int32Array failed");
    if (f64[0] !== 0 || f64[1] !== 2 || i32[0] !== 0 || i32[1] !== 2) throw new Error("log1p mutated source TypedArray");
}

/** 6. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("log1p on empty DataFrame should return empty array");
}

/** 7. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[0, 2], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().log1p()).alias("l")]).toDicts() as any[];
    if (res[0].l[0] !== 0 || Math.abs(res[0].l[1] - Math.log1p(2)) > 1e-6) throw new Error("log1p arr.eval failed");
    if (!Array.isArray(res[1].l) || res[1].l.length !== 0) throw new Error("log1p arr.eval empty array failed");
    if (res[2].l !== null) throw new Error("log1p arr.eval null failed");
}

/** 8. Missing column throws */
{
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").log1p()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("log1p on missing column should throw");
}
