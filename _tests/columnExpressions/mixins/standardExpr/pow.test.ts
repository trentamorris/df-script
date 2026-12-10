import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/pow.test.ts...");

/** 1. pow basic behavior */
{
    const df = $df.dataFrame([{ a: 2, b: 3 }, { a: 5, b: 2 }, { a: null, b: 2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    if (res[0].p !== 8 || res[1].p !== 25 || res[2].p !== null) throw new Error("pow failed");
}

/** 2. Non-numeric coercion guards */
{
    const df = $df.dataFrame([
        { a: "" as any, b: 1 },
        { a: "-42" as any, b: 1 },
        { a: false as any, b: 1 },
        { a: true as any, b: 1 },
        { a: new Date("invalid") as any, b: 1 },
        { a: 1, b: "" as any },
        { a: 1, b: "-42" as any },
        { a: 1, b: false as any },
        { a: 1, b: true as any },
        { a: 1, b: new Date("invalid") as any },
    ]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        if (res[i].p !== null) throw new Error(`pow non-numeric guard failed at index ${i}`);
    }
}

/** 3. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, null) */
{
    const dfNum = $df.dataFrame([
        { a: NaN, b: 2 },
        { a: Infinity, b: 2 },
        { a: -Infinity, b: 3 },
        { a: -0, b: 3 },
        { a: 2, b: null },
    ]);
    const resNum = dfNum.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    if (!Number.isNaN(resNum[0].p)) throw new Error("pow(NaN, 2) should be NaN");
    if (resNum[1].p !== Infinity) throw new Error("pow(Infinity, 2) should be Infinity");
    if (resNum[2].p !== -Infinity) throw new Error("pow(-Infinity, 3) should be -Infinity");
    if (!Object.is(resNum[3].p, -0)) throw new Error("pow(-0, 3) should be -0");
    if (resNum[4].p !== null) throw new Error("pow(2, null) should be null");
}

/** 4. Method-specific edge cases (0^0, negative base with fractional exponent, negative exponent) */
{
    const df = $df.dataFrame([
        { a: 0, b: 0 },
        { a: -2, b: 0.5 },
        { a: 2, b: -1 },
        { a: -2, b: 3 },
    ]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    if (res[0].p !== 1) throw new Error("pow(0, 0) should be 1");
    if (!Number.isNaN(res[1].p)) throw new Error("pow(-2, 0.5) should be NaN");
    if (res[2].p !== 0.5) throw new Error("pow(2, -1) should be 0.5");
    if (res[3].p !== -8) throw new Error("pow(-2, 3) should be -8");
}

/** 5. TypedArray inputs (Float64Array, Int32Array) & source buffer immutability */
{
    const f64 = new Float64Array([2.0, 9.0]);
    const i32 = new Int32Array([3, 0]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    if (res[0].p !== 8 || res[1].p !== 1) throw new Error("pow TypedArray failed");
    if (f64[0] !== 2.0 || i32[0] !== 3) throw new Error("pow mutated source TypedArray");
}

/** 6. Empty DataFrame */
{
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("pow empty DataFrame failed");
}

/** 7. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[2, 3], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().pow(2)).alias("p")]).toDicts() as any[];
    if (res[0].p[0] !== 4 || res[0].p[1] !== 9) throw new Error("pow arr.eval failed");
    if (!Array.isArray(res[1].p) || res[1].p.length !== 0) throw new Error("pow arr.eval empty array failed");
    if (res[2].p !== null) throw new Error("pow arr.eval null failed");
}

/** 8. Missing column throws */
{
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").pow(2)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("pow missing column should throw");
}
