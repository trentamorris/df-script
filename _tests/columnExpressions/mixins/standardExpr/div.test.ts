import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/div.test.ts...");

/** 1. div basic behavior */
{
    const df = $df.dataFrame([{ a: 10, b: 2 }, { a: -20, b: 5 }, { a: 10, b: 0 }, { a: null, b: 5 }]);
    const res = df.select([$df.col("a").div($df.col("b")).alias("c")]).toDicts() as any[];
    if (res[0].c !== 5 || res[1].c !== -4 || res[2].c !== null || res[3].c !== null) throw new Error("div failed");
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
    const res = df.select([$df.col("a").div($df.col("b")).alias("c")]).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        if (res[i].c !== null) throw new Error(`div non-numeric guard failed at index ${i}`);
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
    const resNum = dfNum.select([$df.col("a").div($df.col("b")).alias("c")]).toDicts() as any[];
    if (!Number.isNaN(resNum[0].c)) throw new Error("div(NaN, 1) should be NaN");
    if (resNum[1].c !== Infinity) throw new Error("div(Infinity, 2) should be Infinity");
    if (resNum[2].c !== -Infinity) throw new Error("div(-Infinity, 2) should be -Infinity");
    if (!Object.is(resNum[3].c, -0)) throw new Error("div(-0, 2) should be -0");
    if (resNum[4].c !== null) throw new Error("div(1, null) should be null");
}

/** 4. Method-specific edge cases (division by 0 / -0 -> null, Infinity / Infinity -> NaN) */
{
    const df = $df.dataFrame([
        { a: 10, b: 0 },
        { a: 0, b: 0 },
        { a: 10, b: -0 },
        { a: Infinity, b: Infinity },
    ]);
    const res = df.select([$df.col("a").div($df.col("b")).alias("c")]).toDicts() as any[];
    if (res[0].c !== null || res[1].c !== null || res[2].c !== null) {
        throw new Error("div by zero should be null");
    }
    if (!Number.isNaN(res[3].c)) throw new Error("div(Infinity, Infinity) should be NaN");
}

/** 5. TypedArray inputs (Float64Array, Int32Array) & source buffer immutability */
{
    const f64 = new Float64Array([9.0, -10.0]);
    const i32 = new Int32Array([2, 4]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").div($df.col("b")).alias("c")]).toDicts() as any[];
    if (res[0].c !== 4.5 || res[1].c !== -2.5) throw new Error("div TypedArray failed");
    if (f64[0] !== 9.0 || i32[0] !== 2) throw new Error("div mutated source TypedArray");
}

/** 6. Empty DataFrame */
{
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").div($df.col("b")).alias("c")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("div empty DataFrame failed");
}

/** 7. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[10, -4], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().div(2)).alias("c")]).toDicts() as any[];
    if (res[0].c[0] !== 5 || res[0].c[1] !== -2) throw new Error("div arr.eval failed");
    if (!Array.isArray(res[1].c) || res[1].c.length !== 0) throw new Error("div arr.eval empty array failed");
    if (res[2].c !== null) throw new Error("div arr.eval null failed");
}

/** 8. Missing column throws */
{
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").div(2)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("div missing column should throw");
}
