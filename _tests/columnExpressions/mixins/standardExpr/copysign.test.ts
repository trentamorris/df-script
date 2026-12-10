import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/copysign.test.ts...");

/** 1. copysign basic behavior */
{
    const df = $df.dataFrame([{ a: -5.5, b: 10 }, { a: 4.88, b: -20 }, { a: null, b: 10 }]);
    const res = df.select([$df.col("a").copysign($df.col("b")).alias("c")]).toDicts() as any[];
    if (res[0].c !== 5.5 || res[1].c !== -4.88 || res[2].c !== null) throw new Error("copysign failed");
}

/** 2. Non-numeric coercion guards (LHS and RHS) */
{
    const bad = ["", "-42", false, true, new Date("invalid")];
    const dfLhs = $df.dataFrame({ a: bad, b: bad.map(() => 4) });
    const resLhs = dfLhs.select([$df.col("a").copysign($df.col("b")).alias("c")]).toDicts() as any[];
    for (let i = 0; i < resLhs.length; i++) {
        if (resLhs[i].c !== null) throw new Error(`copysign LHS non-numeric ${i} should be null, got ${resLhs[i].c}`);
    }
    const dfRhs = $df.dataFrame({ a: bad.map(() => 3), b: bad });
    const resRhs = dfRhs.select([$df.col("a").copysign($df.col("b")).alias("c")]).toDicts() as any[];
    for (let i = 0; i < resRhs.length; i++) {
        if (resRhs[i].c !== null) throw new Error(`copysign RHS non-numeric ${i} should be null, got ${resRhs[i].c}`);
    }
}

/** 3. IEEE-754 special floats */
{
    const df = $df.dataFrame({
        a: [NaN, Infinity, -Infinity, -0, null, 3, 3, 3, 3, 3],
        b: [1, 1, 1, 1, 1, NaN, Infinity, -Infinity, -0, null]
    });
    const res = df.select([$df.col("a").copysign($df.col("b")).alias("c")]).toDicts() as any[];
    if (
        !Number.isNaN(res[0].c) || res[1].c !== Infinity || res[2].c !== Infinity || res[3].c !== 0 || res[4].c !== null ||
        res[5].c !== 3 || res[6].c !== 3 || res[7].c !== -3 || res[8].c !== 3 || res[9].c !== null
    ) {
        throw new Error(`copysign IEEE-754 special floats failed: ${JSON.stringify(res)}`);
    }
}

/** 4. TypedArray inputs and source buffer immutability */
{
    const f64 = new Float64Array([-5.5, 4.5]);
    const i32 = new Int32Array([2, -3]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").copysign($df.col("i32")).alias("c")]).toDicts() as any[];
    if (res[0].c !== 5.5 || res[1].c !== -4.5) {
        throw new Error("copysign TypedArray failed");
    }
    if (f64[0] !== -5.5 || f64[1] !== 4.5 || i32[0] !== 2 || i32[1] !== -3) {
        throw new Error("copysign mutated TypedArray source buffer");
    }
}

/** 5. Empty DataFrame */
{
    const df = $df.dataFrame([{ a: 1, b: -1 }]).filter($df.col("a").eq(999));
    const res = df.select([$df.col("a").copysign($df.col("b")).alias("c")]).toDicts();
    if (res.length !== 0) throw new Error("copysign empty DataFrame failed");
}

/** 6. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[-5.5, 4.5], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().copysign(-1)).alias("c")]).toDicts() as any[];
    if (res[0].c[0] !== -5.5 || res[0].c[1] !== -4.5 || res[1].c.length !== 0 || res[2].c !== null) {
        throw new Error("copysign arr.eval failed");
    }
}

/** 7. Missing column throws */
{
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").copysign(1)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("copysign missing column should throw");
}
