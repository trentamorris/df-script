import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/hypot.test.ts...");

/** 1. hypot basic behavior */
{
    const df = $df.dataFrame([{ a: 3, b: 4 }, { a: null, b: 4 }]);
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    if (res[0].h !== 5 || res[1].h !== null) throw new Error("hypot failed");
}

/** 2. Non-numeric coercion guards (LHS and RHS) */
{
    const bad = ["", "-42", false, true, new Date("invalid"), null];
    const dfLhs = $df.dataFrame({ a: bad, b: bad.map(() => 4) });
    const resLhs = dfLhs.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < resLhs.length; i++) {
        if (resLhs[i].h !== null) throw new Error(`hypot LHS coercion guard ${i} should be null, got ${resLhs[i].h}`);
    }
    const dfRhs = $df.dataFrame({ a: bad.map(() => 3), b: bad });
    const resRhs = dfRhs.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < resRhs.length; i++) {
        if (resRhs[i].h !== null) throw new Error(`hypot RHS coercion guard ${i} should be null, got ${resRhs[i].h}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ a: [NaN, Infinity, -Infinity, -0, null], b: [4, 4, 4, -0, 4] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    if (res[0].h !== null && !Number.isNaN(res[0].h)) throw new Error(`hypot(NaN, 4) unexpected: ${res[0].h}`);
    if (res[1].h !== null && res[1].h !== Infinity) throw new Error(`hypot(Infinity, 4) unexpected: ${res[1].h}`);
    if (res[2].h !== null && res[2].h !== Infinity) throw new Error(`hypot(-Infinity, 4) unexpected: ${res[2].h}`);
    if (res[3].h !== 0) throw new Error(`hypot(-0, -0) should be 0, got ${res[3].h}`);
    if (res[4].h !== null) throw new Error(`hypot(null, 4) should be null, got ${res[4].h}`);
}

/** 4. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([3, 5]);
    const i32 = new Int32Array([4, 12]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").hypot($df.col("i32")).alias("h")]).toDicts() as any[];
    if (res[0].h !== 5 || res[1].h !== 13) throw new Error("hypot TypedArray failed");
    if (f64[0] !== 3 || f64[1] !== 5 || i32[0] !== 4 || i32[1] !== 12) throw new Error("hypot mutated source TypedArray");
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame({ a: [], b: [] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("hypot on empty DataFrame should return empty array");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[3, 0], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().hypot(4)).alias("h")]).toDicts() as any[];
    if (res[0].h[0] !== 5 || res[0].h[1] !== 4) throw new Error("hypot arr.eval failed");
    if (!Array.isArray(res[1].h) || res[1].h.length !== 0) throw new Error("hypot arr.eval empty array failed");
    if (res[2].h !== null) throw new Error("hypot arr.eval null failed");
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ a: [3] });
    let threw = false;
    try {
        df.select([$df.col("missing").hypot($df.col("a"))]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("hypot on missing column should throw");
}
