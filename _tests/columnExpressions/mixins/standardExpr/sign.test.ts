import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/sign.test.ts...");

/** 1. sign basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: 0 }, { val: null }]);
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    if (res[0].s !== -1 || res[1].s !== 1 || res[2].s !== 0 || res[3].s !== null) throw new Error("sign failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].s !== null) throw new Error(`sign non-numeric ${i} should be null, got ${res[i].s}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    if (!Number.isNaN(res[0].s) || res[1].s !== 1 || res[2].s !== -1 || res[3].s !== 0 || res[4].s !== null) {
        throw new Error(`sign IEEE-754 special floats failed: ${JSON.stringify(res)}`);
    }
}

/** 4. TypedArray inputs and source buffer immutability */
{
    const f64 = new Float64Array([1.8, -3.2]);
    const i32 = new Int32Array([4, -5]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").sign().alias("f"), $df.col("i32").sign().alias("i")]).toDicts() as any[];
    if (res[0].f !== 1 || res[1].f !== -1 || res[0].i !== 1 || res[1].i !== -1) {
        throw new Error("sign TypedArray failed");
    }
    if (f64[0] !== 1.8 || f64[1] !== -3.2 || i32[0] !== 4 || i32[1] !== -5) {
        throw new Error("sign mutated TypedArray source buffer");
    }
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame([{ val: 1.5 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts();
    if (res.length !== 0) throw new Error("sign empty DataFrame failed");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[1.8, -3.2, 0], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().sign()).alias("s")]).toDicts() as any[];
    if (res[0].s[0] !== 1 || res[0].s[1] !== -1 || res[0].s[2] !== 0 || res[1].s.length !== 0 || res[2].s !== null) {
        throw new Error("sign arr.eval failed");
    }
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").sign()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("sign missing column should throw");
}
