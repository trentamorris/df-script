import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/mod.test.ts...");

/** 1. mod basic behavior */
{
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: 10, b: 0 }, { a: null, b: 3 }]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    if (res[0].m !== 1 || res[1].m !== null || res[2].m !== null) throw new Error("mod failed");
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
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        if (res[i].m !== null) throw new Error(`mod non-numeric guard failed at index ${i}`);
    }
}

/** 3. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, null) */
{
    const dfNum = $df.dataFrame([
        { a: NaN, b: 1 },
        { a: Infinity, b: 2 },
        { a: -Infinity, b: 2 },
        { a: -0, b: 2 },
        { a: 1, b: null },
    ]);
    const resNum = dfNum.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    if (!Number.isNaN(resNum[0].m)) throw new Error("mod(NaN, 1) should be NaN");
    if (!Number.isNaN(resNum[1].m)) throw new Error("mod(Infinity, 2) should be NaN");
    if (!Number.isNaN(resNum[2].m)) throw new Error("mod(-Infinity, 2) should be NaN");
    if (!Object.is(resNum[3].m, -0)) throw new Error("mod(-0, 2) should be -0");
    if (resNum[4].m !== null) throw new Error("mod(1, null) should be null");
}

/** 4. Method-specific edge cases (modulo by 0 -> null, negative operands) */
{
    const df = $df.dataFrame([
        { a: 10, b: 0 },
        { a: -7, b: 3 },
        { a: 7, b: -3 },
    ]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    if (res[0].m !== null) throw new Error("mod by 0 should be null");
    if (res[1].m !== -1 || res[2].m !== 1) throw new Error("mod negative operand failed");
}

/** 5. TypedArray inputs (Float64Array, Int32Array) & source buffer immutability */
{
    const f64 = new Float64Array([10.5, 7.0]);
    const i32 = new Int32Array([3, 4]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    if (res[0].m !== 1.5 || res[1].m !== 3) throw new Error("mod TypedArray failed");
    if (f64[0] !== 10.5 || i32[0] !== 3) throw new Error("mod mutated source TypedArray");
}

/** 6. Empty DataFrame */
{
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("mod empty DataFrame failed");
}

/** 7. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[10, 7], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().mod(3)).alias("m")]).toDicts() as any[];
    if (res[0].m[0] !== 1 || res[0].m[1] !== 1) throw new Error("mod arr.eval failed");
    if (!Array.isArray(res[1].m) || res[1].m.length !== 0) throw new Error("mod arr.eval empty array failed");
    if (res[2].m !== null) throw new Error("mod arr.eval null failed");
}

/** 8. Missing column throws */
{
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").mod(2)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("mod missing column should throw");
}
