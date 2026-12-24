import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/cbrt.test.ts...");

/** 1. cbrt basic behavior */
{
    const df = $df.dataFrame([{ val: 144 }, { val: -9 }, { val: null }]);
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    if (Math.abs(res[0].c - Math.cbrt(144)) > 1e-6 || Math.abs(res[1].c - Math.cbrt(-9)) > 1e-6 || res[2].c !== null) throw new Error("cbrt failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].c !== null) throw new Error(`cbrt non-numeric ${i} should be null, got ${res[i].c}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts() as any[];
    if (!Number.isNaN(res[0].c) || res[1].c !== Infinity || res[2].c !== -Infinity || res[3].c !== 0 || res[4].c !== null) {
        throw new Error(`cbrt IEEE-754 special floats failed: ${JSON.stringify(res)}`);
    }
}

/** 4. TypedArray inputs and source buffer immutability */
{
    const f64 = new Float64Array([8, -27]);
    const i32 = new Int32Array([64, -1]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").cbrt().alias("f"), $df.col("i32").cbrt().alias("i")]).toDicts() as any[];
    if (Math.abs(res[0].f - 2) > 1e-12 || Math.abs(res[1].f - -3) > 1e-12 || Math.abs(res[0].i - 4) > 1e-12 || Math.abs(res[1].i - -1) > 1e-12) {
        throw new Error("cbrt TypedArray failed");
    }
    if (f64[0] !== 8 || f64[1] !== -27 || i32[0] !== 64 || i32[1] !== -1) {
        throw new Error("cbrt mutated TypedArray source buffer");
    }
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame([{ val: 1 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").cbrt().alias("c")]).toDicts();
    if (res.length !== 0) throw new Error("cbrt empty DataFrame failed");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[8, -27], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().cbrt()).alias("c")]).toDicts() as any[];
    if (Math.abs(res[0].c[0] - 2) > 1e-12 || Math.abs(res[0].c[1] - (-3)) > 1e-12 || res[1].c.length !== 0 || res[2].c !== null) {
        throw new Error(`cbrt arr.eval failed: ${JSON.stringify(res)}`);
    }
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").cbrt()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("cbrt missing column should throw");
}
