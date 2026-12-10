import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/arcsinh.test.ts...");

/** 1. Valid Domain (-Infinity, +Infinity) Real Values & Null */
{
    const df1 = $df.dataFrame({
        val: [0, 1, -1, 5.5, -5.5, 100, -100, null]
    });
    const res1 = df1.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];

    if (res1[0].a !== 0) throw new Error("arcsinh(0) should be 0");
    if (Math.abs(res1[1].a - Math.asinh(1)) > 1e-6) throw new Error("arcsinh(1) failed");
    if (Math.abs(res1[2].a - Math.asinh(-1)) > 1e-6) throw new Error("arcsinh(-1) failed");
    if (Math.abs(res1[3].a - Math.asinh(5.5)) > 1e-6) throw new Error("arcsinh(5.5) failed");
    if (Math.abs(res1[4].a - Math.asinh(-5.5)) > 1e-6) throw new Error("arcsinh(-5.5) failed");
    if (Math.abs(res1[5].a - Math.asinh(100)) > 1e-6) throw new Error("arcsinh(100) failed");
    if (Math.abs(res1[6].a - Math.asinh(-100)) > 1e-6) throw new Error("arcsinh(-100) failed");
    if (res1[7].a !== null) throw new Error("arcsinh(null) should be null");
}

/** 2. Infinities and NaN */
{
    const dfInf = $df.dataFrame({
        val: [Infinity, -Infinity, NaN]
    });
    const resInf = dfInf.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    if (resInf[0].a !== Infinity) throw new Error("arcsinh(Infinity) should be Infinity");
    if (resInf[1].a !== -Infinity) throw new Error("arcsinh(-Infinity) should be -Infinity");
    if (!Number.isNaN(resInf[2].a)) throw new Error("arcsinh(NaN) should be NaN");
}

/** 3. Empty DataFrame */
{
    const dfEmpty = $df.dataFrame({ val: [] });
    const resEmpty = dfEmpty.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    if (resEmpty.length !== 0) throw new Error("arcsinh on empty dataframe should return empty result");
}

/** 4. Non-numeric coercion guards (strings, booleans, invalid Dates) */
{
    const df = $df.dataFrame({
        val: ["" as any, "-42" as any, false as any, true as any, new Date("invalid") as any]
    });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    for (let i = 0; i < 5; i++) {
        if (res[i].a !== null) throw new Error(`arcsinh non-numeric guard failed at index ${i}`);
    }
}

/** 5. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, subnormals) */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, Number.MIN_VALUE, null] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(res[0].a)) throw new Error("arcsinh(NaN) should be NaN");
    if (res[1].a !== Infinity) throw new Error("arcsinh(Infinity) should be Infinity");
    if (res[2].a !== -Infinity) throw new Error("arcsinh(-Infinity) should be -Infinity");
    if (res[3].a !== 0) throw new Error("arcsinh(-0) should be 0");
    if (Math.abs(res[4].a - Math.asinh(Number.MIN_VALUE)) > 1e-12) throw new Error("arcsinh(MIN_VALUE) failed");
    if (res[5].a !== null) throw new Error("arcsinh(null) should be null");
}

/** 6. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([-1, 0, 1]);
    const i32 = new Int32Array([-1, 0, 1]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").arcsinh().alias("rf64"),
        $df.col("i32").arcsinh().alias("ri32"),
    ]).toDicts() as any[];
    if (f64[0] !== -1 || i32[0] !== -1) throw new Error("Source TypedArray was mutated");
    if (Math.abs(res[0].rf64 - Math.asinh(-1)) > 1e-12) throw new Error("Float64Array arcsinh(-1) failed");
    if (res[1].ri32 !== 0) throw new Error("Int32Array arcsinh(0) failed");
}

/** 7. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("Empty DataFrame should return 0 rows");
}

/** 8. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ val: [[-1, 0, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arcsinh()).alias("a")]).toDicts() as any[];
    if (Math.abs(res[0].a[0] - Math.asinh(-1)) > 1e-12) throw new Error("arr.eval arcsinh(-1) failed");
    if (res[0].a[1] !== 0) throw new Error("arr.eval arcsinh(0) failed");
    if (res[0].a[2] !== null) throw new Error("arr.eval null failed");
    if (!Array.isArray(res[1].a) || res[1].a.length !== 0) throw new Error("Empty array should stay []");
    if (res[2].a !== null) throw new Error("Null array cell should stay null");
}

/** 9. Missing column throws */
{
    const df = $df.dataFrame({ val: [0, 1] });
    let threw = false;
    try {
        df.select([$df.col("missing").arcsinh()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing column in arcsinh() to throw");
}
