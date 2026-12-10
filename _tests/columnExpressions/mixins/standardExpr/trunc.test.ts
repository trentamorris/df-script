import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/trunc.test.ts...");

/** 1. trunc basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    if (res[0].t !== -5 || res[1].t !== 4 || res[2].t !== null) throw new Error("trunc failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].t !== null) throw new Error(`trunc non-numeric ${i} should be null, got ${res[i].t}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    if (!Number.isNaN(res[0].t) || res[1].t !== Infinity || res[2].t !== -Infinity || res[3].t !== 0 || res[4].t !== null) {
        throw new Error(`trunc IEEE-754 special floats failed: ${JSON.stringify(res)}`);
    }
}

/** 4. TypedArray inputs and source buffer immutability */
{
    const f64 = new Float64Array([1.8, -3.7]);
    const i32 = new Int32Array([4, -5]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").trunc().alias("f"), $df.col("i32").trunc().alias("i")]).toDicts() as any[];
    if (res[0].f !== 1 || res[1].f !== -3 || res[0].i !== 4 || res[1].i !== -5) {
        throw new Error("trunc TypedArray failed");
    }
    if (f64[0] !== 1.8 || f64[1] !== -3.7 || i32[0] !== 4 || i32[1] !== -5) {
        throw new Error("trunc mutated TypedArray source buffer");
    }
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame([{ val: 1.5 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts();
    if (res.length !== 0) throw new Error("trunc empty DataFrame failed");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[1.8, -3.7], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().trunc()).alias("t")]).toDicts() as any[];
    if (res[0].t[0] !== 1 || res[0].t[1] !== -3 || res[1].t.length !== 0 || res[2].t !== null) {
        throw new Error("trunc arr.eval failed");
    }
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").trunc()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("trunc missing column should throw");
}
