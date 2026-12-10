import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/ceil.test.ts...");

/** 1. ceil basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").ceil().alias("c")]).toDicts() as any[];
    if (res[0].c !== -5 || res[1].c !== 5 || res[2].c !== null) throw new Error("ceil failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").ceil().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].c !== null) throw new Error(`ceil non-numeric ${i} should be null, got ${res[i].c}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").ceil().alias("c")]).toDicts() as any[];
    if (!Number.isNaN(res[0].c) || res[1].c !== Infinity || res[2].c !== -Infinity || res[3].c !== 0 || res[4].c !== null) {
        throw new Error(`ceil IEEE-754 special floats failed: ${JSON.stringify(res)}`);
    }
}

/** 4. TypedArray inputs and source buffer immutability */
{
    const f64 = new Float64Array([1.2, -3.7]);
    const i32 = new Int32Array([4, -5]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").ceil().alias("f"), $df.col("i32").ceil().alias("i")]).toDicts() as any[];
    if (res[0].f !== 2 || res[1].f !== -3 || res[0].i !== 4 || res[1].i !== -5) {
        throw new Error("ceil TypedArray failed");
    }
    if (f64[0] !== 1.2 || f64[1] !== -3.7 || i32[0] !== 4 || i32[1] !== -5) {
        throw new Error("ceil mutated TypedArray source buffer");
    }
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame([{ val: 1.5 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").ceil().alias("c")]).toDicts();
    if (res.length !== 0) throw new Error("ceil empty DataFrame failed");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[1.2, -3.7], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().ceil()).alias("c")]).toDicts() as any[];
    if (res[0].c[0] !== 2 || res[0].c[1] !== -3 || res[1].c.length !== 0 || res[2].c !== null) {
        throw new Error("ceil arr.eval failed");
    }
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").ceil()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("ceil missing column should throw");
}
