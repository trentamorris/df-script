import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/mul.test.ts...");

/** 1. mul basic behavior */
{
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: -20, b: 5 }, { a: null, b: 3 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    if (res[0].m !== 30 || res[1].m !== -100 || res[2].m !== null) throw new Error("mul failed");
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
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        if (res[i].m !== null) throw new Error(`mul non-numeric guard failed at index ${i}`);
    }
}

/** 3. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, null) */
{
    const dfNum = $df.dataFrame([
        { a: NaN, b: 1 },
        { a: Infinity, b: 2 },
        { a: -Infinity, b: 2 },
        { a: -0, b: 1 },
        { a: 1, b: null },
    ]);
    const resNum = dfNum.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    if (!Number.isNaN(resNum[0].m)) throw new Error("mul(NaN, 1) should be NaN");
    if (resNum[1].m !== Infinity) throw new Error("mul(Infinity, 2) should be Infinity");
    if (resNum[2].m !== -Infinity) throw new Error("mul(-Infinity, 2) should be -Infinity");
    if (!Object.is(resNum[3].m, -0)) throw new Error("mul(-0, 1) should be -0");
    if (resNum[4].m !== null) throw new Error("mul(1, null) should be null");
}

/** 4. Method-specific edge cases (Infinity * 0, -0 * -1, literal RHS) */
{
    const df = $df.dataFrame([
        { a: Infinity, b: 0 },
        { a: -0, b: -1 },
    ]);
    const res = df.select([
        $df.col("a").mul($df.col("b")).alias("m"),
        $df.col("b").mul(5).alias("lit"),
    ]).toDicts() as any[];
    if (!Number.isNaN(res[0].m)) throw new Error("mul(Infinity, 0) should be NaN");
    if (!Object.is(res[1].m, 0)) throw new Error("mul(-0, -1) should be 0");
    if (res[1].lit !== -5) throw new Error("mul literal failed");
}

/** 5. TypedArray inputs (Float64Array, Int32Array) & source buffer immutability */
{
    const f64 = new Float64Array([2.5, -3.0]);
    const i32 = new Int32Array([4, 5]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    if (res[0].m !== 10 || res[1].m !== -15) throw new Error("mul TypedArray failed");
    if (f64[0] !== 2.5 || i32[0] !== 4) throw new Error("mul mutated source TypedArray");
}

/** 6. Empty DataFrame */
{
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("mul empty DataFrame failed");
}

/** 7. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[3, -4], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().mul(2)).alias("m")]).toDicts() as any[];
    if (res[0].m[0] !== 6 || res[0].m[1] !== -8) throw new Error("mul arr.eval failed");
    if (!Array.isArray(res[1].m) || res[1].m.length !== 0) throw new Error("mul arr.eval empty array failed");
    if (res[2].m !== null) throw new Error("mul arr.eval null failed");
}

/** 8. Missing column throws */
{
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").mul(2)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("mul missing column should throw");
}
