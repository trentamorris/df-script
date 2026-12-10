import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/arccosh.test.ts...");

/** 1. Valid Domain [1, +Infinity) Boundaries, Values & Nulls */
{
    const df1 = $df.dataFrame({
        val: [1, 2.71828, 10, 100, null]
    });
    const res1 = df1.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];

    if (res1[0].a !== 0) throw new Error("arccosh(1) should be 0");
    if (Math.abs(res1[1].a - Math.acosh(2.71828)) > 1e-6) throw new Error("arccosh(e) failed");
    if (Math.abs(res1[2].a - Math.acosh(10)) > 1e-6) throw new Error("arccosh(10) failed");
    if (Math.abs(res1[3].a - Math.acosh(100)) > 1e-6) throw new Error("arccosh(100) failed");
    if (res1[4].a !== null) throw new Error("arccosh(null) should be null");
}

/** 2. Out-of-bounds Domain Inputs (< 1) -> Should cleanly return null */
{
    const dfOob = $df.dataFrame({
        val: [0.9999, 0, -0.5, -1, -100, -Infinity]
    });
    const resOob = dfOob.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    for (let i = 0; i < resOob.length; i++) {
        if (resOob[i].a !== null) throw new Error(`arccosh out-of-bounds at index ${i} expected null, got ${resOob[i].a}`);
    }
}

/** 3. Positive Infinity Edge Case */
{
    const dfInf = $df.dataFrame({ val: [Infinity] });
    const resInf = dfInf.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    if (resInf[0].a !== Infinity) throw new Error("arccosh(Infinity) should be Infinity");
}

/** 4. NaN Input retains NaN */
{
    const dfNan = $df.dataFrame({ val: [NaN] });
    const resNan = dfNan.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(resNan[0].a)) throw new Error("arccosh(NaN) should be NaN");
}

/** 5. Empty DataFrame */
{
    const dfEmpty = $df.dataFrame({ val: [] });
    const resEmpty = dfEmpty.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    if (resEmpty.length !== 0) throw new Error("arccosh on empty dataframe should return empty result");
}

/** 6. Non-numeric coercion guards (strings, booleans, invalid Dates) */
{
    const df = $df.dataFrame({
        val: ["" as any, "-42" as any, false as any, true as any, new Date("invalid") as any]
    });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    for (let i = 0; i < 5; i++) {
        if (res[i].a !== null) throw new Error(`arccosh non-numeric guard failed at index ${i}`);
    }
}

/** 7. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, subnormals) */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, Number.MIN_VALUE, null] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(res[0].a)) throw new Error("arccosh(NaN) should be NaN");
    if (res[1].a !== Infinity) throw new Error("arccosh(Infinity) should be Infinity");
    if (res[2].a !== null) throw new Error("arccosh(-Infinity) should be null");
    if (res[3].a !== null) throw new Error("arccosh(-0) should be null");
    if (res[4].a !== null) throw new Error("arccosh(MIN_VALUE) should be null");
    if (res[5].a !== null) throw new Error("arccosh(null) should be null");
}

/** 8. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([1, 2, 0, -1]);
    const i32 = new Int32Array([1, 2, 0, -1]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").arccosh().alias("rf64"),
        $df.col("i32").arccosh().alias("ri32"),
    ]).toDicts() as any[];
    if (f64[0] !== 1 || i32[0] !== 1) throw new Error("Source TypedArray was mutated");
    if (res[0].rf64 !== 0 || res[0].ri32 !== 0) throw new Error("TypedArray arccosh(1) failed");
    if (res[2].rf64 !== null || res[3].ri32 !== null) throw new Error("TypedArray out-of-domain failed");
}

/** 9. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("Empty DataFrame should return 0 rows");
}

/** 10. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ val: [[1, 2, 0, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arccosh()).alias("a")]).toDicts() as any[];
    if (res[0].a[0] !== 0) throw new Error("arr.eval arccosh(1) failed");
    if (Math.abs(res[0].a[1] - Math.acosh(2)) > 1e-12) throw new Error("arr.eval arccosh(2) failed");
    if (res[0].a[2] !== null || res[0].a[3] !== null) throw new Error("arr.eval out-of-domain/null failed");
    if (!Array.isArray(res[1].a) || res[1].a.length !== 0) throw new Error("Empty array should stay []");
    if (res[2].a !== null) throw new Error("Null array cell should stay null");
}

/** 11. Missing column throws */
{
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").arccosh()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing column in arccosh() to throw");
}
