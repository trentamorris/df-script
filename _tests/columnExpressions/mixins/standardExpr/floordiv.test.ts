import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/floordiv.test.ts...");

/** 1. floordiv basic behavior */
{
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: -20, b: 5 }, { a: 10, b: 0 }]);
    const res = df.select([$df.col("a").floordiv($df.col("b")).alias("f")]).toDicts() as any[];
    if (res[0].f !== 3 || res[1].f !== -4 || res[2].f !== null) throw new Error("floordiv failed");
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
    const res = df.select([$df.col("a").floordiv($df.col("b")).alias("f")]).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        if (res[i].f !== null) throw new Error(`floordiv non-numeric guard failed at index ${i}`);
    }
}

/** 3. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, null) */
{
    const dfNum = $df.dataFrame([
        { a: NaN, b: 1 },
        { a: Infinity, b: 2 },
        { a: -Infinity, b: 2 },
        { a: -0, b: 2 },
        { a: null, b: 2 },
    ]);
    const resNum = dfNum.select([$df.col("a").floordiv($df.col("b")).alias("f")]).toDicts() as any[];
    if (!Number.isNaN(resNum[0].f)) throw new Error("floordiv(NaN, 1) should be NaN");
    if (resNum[1].f !== Infinity) throw new Error("floordiv(Infinity, 2) should be Infinity");
    if (resNum[2].f !== -Infinity) throw new Error("floordiv(-Infinity, 2) should be -Infinity");
    if (!Object.is(resNum[3].f, -0)) throw new Error("floordiv(-0, 2) should be -0");
    if (resNum[4].f !== null) throw new Error("floordiv(null, 2) should be null");
}

/** 4. Method-specific edge cases (division by 0 -> null, negative floor rounding) */
{
    const df = $df.dataFrame([
        { a: 10, b: 0 },
        { a: -7, b: 3 },
        { a: 7, b: -3 },
    ]);
    const res = df.select([$df.col("a").floordiv($df.col("b")).alias("f")]).toDicts() as any[];
    if (res[0].f !== null) throw new Error("floordiv by 0 should be null");
    if (res[1].f !== -3 || res[2].f !== -3) throw new Error("floordiv negative rounding failed");
}

/** 5. TypedArray inputs (Float64Array, Int32Array) & source buffer immutability */
{
    const f64 = new Float64Array([7.5, -7.5]);
    const i32 = new Int32Array([2, 2]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").floordiv($df.col("b")).alias("f")]).toDicts() as any[];
    if (res[0].f !== 3 || res[1].f !== -4) throw new Error("floordiv TypedArray failed");
    if (f64[0] !== 7.5 || i32[0] !== 2) throw new Error("floordiv mutated source TypedArray");
}

/** 6. Empty DataFrame */
{
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").floordiv($df.col("b")).alias("f")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("floordiv empty DataFrame failed");
}

/** 7. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[7, -7], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().floordiv(2)).alias("f")]).toDicts() as any[];
    if (res[0].f[0] !== 3 || res[0].f[1] !== -4) throw new Error("floordiv arr.eval failed");
    if (!Array.isArray(res[1].f) || res[1].f.length !== 0) throw new Error("floordiv arr.eval empty array failed");
    if (res[2].f !== null) throw new Error("floordiv arr.eval null failed");
}

/** 8. Missing column throws */
{
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").floordiv(2)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("floordiv missing column should throw");
}
