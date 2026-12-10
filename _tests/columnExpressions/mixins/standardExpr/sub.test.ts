import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/sub.test.ts...");

/** 1. sub basic behavior */
{
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: -20, b: 5 }, { a: null, b: 3 }]);
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    if (res[0].s !== 7 || res[1].s !== -25 || res[2].s !== null) throw new Error("sub failed");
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
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        if (res[i].s !== null) throw new Error(`sub non-numeric guard failed at index ${i}`);
    }
}

/** 3. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, null) */
{
    const dfNum = $df.dataFrame([
        { a: NaN, b: 1 },
        { a: Infinity, b: 1 },
        { a: -Infinity, b: 1 },
        { a: -0, b: 0 },
        { a: 1, b: null },
    ]);
    const resNum = dfNum.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    if (!Number.isNaN(resNum[0].s)) throw new Error("sub(NaN, 1) should be NaN");
    if (resNum[1].s !== Infinity) throw new Error("sub(Infinity, 1) should be Infinity");
    if (resNum[2].s !== -Infinity) throw new Error("sub(-Infinity, 1) should be -Infinity");
    if (!Object.is(resNum[3].s, -0)) throw new Error("sub(-0, 0) should be -0");
    if (resNum[4].s !== null) throw new Error("sub(1, null) should be null");
}

/** 4. Method-specific edge cases (Infinity - Infinity, literal RHS) */
{
    const df = $df.dataFrame([
        { a: Infinity, b: Infinity },
        { a: 10, b: 0 },
    ]);
    const res = df.select([
        $df.col("a").sub($df.col("b")).alias("s"),
        $df.col("a").sub(3).alias("lit"),
    ]).toDicts() as any[];
    if (!Number.isNaN(res[0].s)) throw new Error("sub(Infinity, Infinity) should be NaN");
    if (res[1].s !== 10 || res[1].lit !== 7) throw new Error("sub literal/zero failed");
}

/** 5. TypedArray inputs (Float64Array, Int32Array) & source buffer immutability */
{
    const f64 = new Float64Array([10.5, -2.5]);
    const i32 = new Int32Array([3, 4]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    if (res[0].s !== 7.5 || res[1].s !== -6.5) throw new Error("sub TypedArray failed");
    if (f64[0] !== 10.5 || i32[0] !== 3) throw new Error("sub mutated source TypedArray");
}

/** 6. Empty DataFrame */
{
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").sub($df.col("b")).alias("s")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("sub empty DataFrame failed");
}

/** 7. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ arr: [[10, 2], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().sub(2)).alias("s")]).toDicts() as any[];
    if (res[0].s[0] !== 8 || res[0].s[1] !== 0) throw new Error("sub arr.eval failed");
    if (!Array.isArray(res[1].s) || res[1].s.length !== 0) throw new Error("sub arr.eval empty array failed");
    if (res[2].s !== null) throw new Error("sub arr.eval null failed");
}

/** 8. Missing column throws */
{
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").sub(1)]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("sub missing column should throw");
}
