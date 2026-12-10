import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/floor.test.ts...");

/** 1. floor basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    if (res[0].f !== -6 || res[1].f !== 4 || res[2].f !== null) throw new Error("floor failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].f !== null) throw new Error(`floor non-numeric ${i} should be null, got ${res[i].f}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    if (!Number.isNaN(res[0].f) || res[1].f !== Infinity || res[2].f !== -Infinity || res[3].f !== 0 || res[4].f !== null) {
        throw new Error(`floor IEEE-754 special floats failed: ${JSON.stringify(res)}`);
    }
}

/** 4. TypedArray inputs and source buffer immutability */
{
    const f64 = new Float64Array([1.8, -3.2]);
    const i32 = new Int32Array([4, -5]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").floor().alias("f"), $df.col("i32").floor().alias("i")]).toDicts() as any[];
    if (res[0].f !== 1 || res[1].f !== -4 || res[0].i !== 4 || res[1].i !== -5) {
        throw new Error("floor TypedArray failed");
    }
    if (f64[0] !== 1.8 || f64[1] !== -3.2 || i32[0] !== 4 || i32[1] !== -5) {
        throw new Error("floor mutated TypedArray source buffer");
    }
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame([{ val: 1.5 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts();
    if (res.length !== 0) throw new Error("floor empty DataFrame failed");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[1.8, -3.2], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().floor()).alias("f")]).toDicts() as any[];
    if (res[0].f[0] !== 1 || res[0].f[1] !== -4 || res[1].f.length !== 0 || res[2].f !== null) {
        throw new Error("floor arr.eval failed");
    }
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").floor()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("floor missing column should throw");
}
