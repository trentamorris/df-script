import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/roundSigFigs.test.ts...");

/** 1. roundSigFigs basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([
        $df.col("val").roundSigFigs(2).alias("r2"),
        $df.col("val").roundSigFigs(1).alias("r1")
    ]).toDicts() as any[];
    if (res[0].r2 !== -5.5 || res[0].r1 !== -6) throw new Error("roundSigFigs 0 failed");
    if (res[1].r2 !== 4.9 || res[1].r1 !== 5) throw new Error("roundSigFigs 1 failed");
    if (res[2].r2 !== null) throw new Error("roundSigFigs null failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").roundSigFigs(2).alias("r")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].r !== null) throw new Error(`roundSigFigs non-numeric ${i} should be null, got ${res[i].r}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").roundSigFigs(2).alias("r")]).toDicts() as any[];
    if (!Number.isNaN(res[0].r) || res[1].r !== Infinity || res[2].r !== -Infinity || res[3].r !== 0 || res[4].r !== null) {
        throw new Error(`roundSigFigs IEEE-754 special floats failed: ${JSON.stringify(res)}`);
    }
}

/** 4. TypedArray inputs and source buffer immutability */
{
    const f64 = new Float64Array([12.34, -3.789]);
    const i32 = new Int32Array([42, -55]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").roundSigFigs(2).alias("f"), $df.col("i32").roundSigFigs(2).alias("i")]).toDicts() as any[];
    if (res[0].f !== 12 || res[1].f !== -3.8 || res[0].i !== 42 || res[1].i !== -55) {
        throw new Error("roundSigFigs TypedArray failed");
    }
    if (f64[0] !== 12.34 || f64[1] !== -3.789 || i32[0] !== 42 || i32[1] !== -55) {
        throw new Error("roundSigFigs mutated TypedArray source buffer");
    }
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame([{ val: 1.5 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").roundSigFigs(2).alias("r")]).toDicts();
    if (res.length !== 0) throw new Error("roundSigFigs empty DataFrame failed");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[12.34, -3.789], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().roundSigFigs(2)).alias("r")]).toDicts() as any[];
    if (res[0].r[0] !== 12 || res[0].r[1] !== -3.8 || res[1].r.length !== 0 || res[2].r !== null) {
        throw new Error("roundSigFigs arr.eval failed");
    }
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").roundSigFigs(2)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("roundSigFigs missing column should throw");
}
