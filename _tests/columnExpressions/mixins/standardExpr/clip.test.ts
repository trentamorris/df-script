import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/clip.test.ts...");

/** 1. clip basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: 10 }, { val: null }]);
    const res = df.select([
        $df.col("val").clip(-5, 5).alias("both"),
        $df.col("val").clip(-2, null).alias("lower"),
        $df.col("val").clip(null, 2).alias("upper")
    ]).toDicts() as any[];
    if (res[0].both !== -5 || res[0].lower !== -2 || res[0].upper !== -5.5) throw new Error("clip 0 failed");
    if (res[1].both !== 4.88 || res[1].lower !== 4.88 || res[1].upper !== 2) throw new Error("clip 1 failed");
    if (res[2].both !== 5) throw new Error("clip 2 failed");
    if (res[3].both !== null) throw new Error("clip null failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").clip(0, 10).alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].c !== null) throw new Error(`clip non-numeric ${i} should be null, got ${res[i].c}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").clip(0, 10).alias("c")]).toDicts() as any[];
    if (res[0].c !== 0 || res[1].c !== 10 || res[2].c !== 0 || res[3].c !== 0 || res[4].c !== null) {
        throw new Error(`clip IEEE-754 special floats failed: ${JSON.stringify(res)}`);
    }
}

/** 4. TypedArray inputs and source buffer immutability */
{
    const f64 = new Float64Array([-5.5, 15.5]);
    const i32 = new Int32Array([-3, 7]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").clip(0, 10).alias("f"), $df.col("i32").clip(0, 10).alias("i")]).toDicts() as any[];
    if (res[0].f !== 0 || res[1].f !== 10 || res[0].i !== 0 || res[1].i !== 7) {
        throw new Error("clip TypedArray failed");
    }
    if (f64[0] !== -5.5 || f64[1] !== 15.5 || i32[0] !== -3 || i32[1] !== 7) {
        throw new Error("clip mutated TypedArray source buffer");
    }
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame([{ val: 1 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").clip(0, 10).alias("c")]).toDicts();
    if (res.length !== 0) throw new Error("clip empty DataFrame failed");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[-5, 5, 15], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().clip(0, 10)).alias("c")]).toDicts() as any[];
    if (res[0].c[0] !== 0 || res[0].c[1] !== 5 || res[0].c[2] !== 10 || res[1].c.length !== 0 || res[2].c !== null) {
        throw new Error("clip arr.eval failed");
    }
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").clip(0, 10)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("clip missing column should throw");
}
