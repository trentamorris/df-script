import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/arctanh.test.ts...");

/** 1. Valid Open Interval Domain (-1, 1), Zero & Null */
{
    const df1 = $df.dataFrame({
        val: [0, 0.5, -0.5, 0.99, -0.99, null]
    });
    const res1 = df1.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];

    if (res1[0].a !== 0) throw new Error("arctanh(0) should be 0");
    if (Math.abs(res1[1].a - Math.atanh(0.5)) > 1e-6) throw new Error("arctanh(0.5) failed");
    if (Math.abs(res1[2].a - Math.atanh(-0.5)) > 1e-6) throw new Error("arctanh(-0.5) failed");
    if (Math.abs(res1[3].a - Math.atanh(0.99)) > 1e-6) throw new Error("arctanh(0.99) failed");
    if (Math.abs(res1[4].a - Math.atanh(-0.99)) > 1e-6) throw new Error("arctanh(-0.99) failed");
    if (res1[5].a !== null) throw new Error("arctanh(null) should be null");
}

/** 2. Boundaries & Out-of-bounds (<= -1 or >= 1) -> Cleanly return null */
{
    const dfOob = $df.dataFrame({
        val: [1, -1, 1.0001, -1.0001, 10, -10, Infinity, -Infinity]
    });
    const resOob = dfOob.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    for (let i = 0; i < resOob.length; i++) {
        if (resOob[i].a !== null) throw new Error(`arctanh boundary/out-of-bounds at index ${i} expected null, got ${resOob[i].a}`);
    }
}

/** 3. NaN Input retains NaN */
{
    const dfNan = $df.dataFrame({ val: [NaN] });
    const resNan = dfNan.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(resNan[0].a)) throw new Error("arctanh(NaN) should be NaN");
}

/** 4. Empty DataFrame */
{
    const dfEmpty = $df.dataFrame({ val: [] });
    const resEmpty = dfEmpty.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    if (resEmpty.length !== 0) throw new Error("arctanh on empty dataframe should return empty result");
}

/** 5. Non-numeric coercion guards (strings, booleans, invalid Dates) */
{
    const df = $df.dataFrame({
        val: ["" as any, "-42" as any, false as any, true as any, new Date("invalid") as any]
    });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    for (let i = 0; i < 5; i++) {
        if (res[i].a !== null) throw new Error(`arctanh non-numeric guard failed at index ${i}`);
    }
}

/** 6. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, subnormals) */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, Number.MIN_VALUE, null] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(res[0].a)) throw new Error("arctanh(NaN) should be NaN");
    if (res[1].a !== null) throw new Error("arctanh(Infinity) should be null");
    if (res[2].a !== null) throw new Error("arctanh(-Infinity) should be null");
    if (res[3].a !== 0) throw new Error("arctanh(-0) should be 0");
    if (Math.abs(res[4].a - Number.MIN_VALUE) > 1e-12) throw new Error("arctanh(MIN_VALUE) failed");
    if (res[5].a !== null) throw new Error("arctanh(null) should be null");
}

/** 7. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([-0.5, 0, 0.5, 1]);
    const i32 = new Int32Array([0, 1, -1, 2]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").arctanh().alias("rf64"),
        $df.col("i32").arctanh().alias("ri32"),
    ]).toDicts() as any[];
    if (f64[0] !== -0.5 || i32[0] !== 0) throw new Error("Source TypedArray was mutated");
    if (Math.abs(res[0].rf64 - Math.atanh(-0.5)) > 1e-12) throw new Error("Float64Array arctanh(-0.5) failed");
    if (res[3].rf64 !== null || res[1].ri32 !== null) throw new Error("TypedArray out-of-domain failed");
}

/** 8. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("Empty DataFrame should return 0 rows");
}

/** 9. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ val: [[-0.5, 0, 1, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arctanh()).alias("a")]).toDicts() as any[];
    if (Math.abs(res[0].a[0] - Math.atanh(-0.5)) > 1e-12) throw new Error("arr.eval arctanh(-0.5) failed");
    if (res[0].a[1] !== 0) throw new Error("arr.eval arctanh(0) failed");
    if (res[0].a[2] !== null || res[0].a[3] !== null) throw new Error("arr.eval out-of-domain/null failed");
    if (!Array.isArray(res[1].a) || res[1].a.length !== 0) throw new Error("Empty array should stay []");
    if (res[2].a !== null) throw new Error("Null array cell should stay null");
}

/** 10. Missing column throws */
{
    const df = $df.dataFrame({ val: [0, 0.5] });
    let threw = false;
    try {
        df.select([$df.col("missing").arctanh()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing column in arctanh() to throw");
}
