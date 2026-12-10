import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/arcsin.test.ts...");

/** 1. Standard Domain [-1, 1] Boundaries, Center & Null Values */
{
    const df1 = $df.dataFrame({
        val: [1, 0, -1, 0.5, -0.5, null]
    });
    const res1 = df1.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];

    if (Math.abs(res1[0].a - Math.PI / 2) > 1e-6) throw new Error("arcsin(1) should be pi/2");
    if (res1[1].a !== 0) throw new Error("arcsin(0) should be 0");
    if (Math.abs(res1[2].a - (-Math.PI / 2)) > 1e-6) throw new Error("arcsin(-1) should be -pi/2");
    if (Math.abs(res1[3].a - Math.PI / 6) > 1e-6) throw new Error("arcsin(0.5) should be pi/6");
    if (Math.abs(res1[4].a - (-Math.PI / 6)) > 1e-6) throw new Error("arcsin(-0.5) should be -pi/6");
    if (res1[5].a !== null) throw new Error("arcsin(null) should be null");
}

/** 2. Out-of-bounds Domain Inputs (< -1 or > 1) -> Should cleanly return null */
{
    const dfOob = $df.dataFrame({
        val: [1.0001, -1.0001, 100, -100, Infinity, -Infinity]
    });
    const resOob = dfOob.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    for (let i = 0; i < resOob.length; i++) {
        if (resOob[i].a !== null) throw new Error(`arcsin out-of-bounds at index ${i} expected null, got ${resOob[i].a}`);
    }
}

/** 3. NaN Input retains NaN */
{
    const dfNan = $df.dataFrame({ val: [NaN] });
    const resNan = dfNan.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(resNan[0].a)) throw new Error("arcsin(NaN) should be NaN");
}

/** 4. Empty DataFrame */
{
    const dfEmpty = $df.dataFrame({ val: [] });
    const resEmpty = dfEmpty.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    if (resEmpty.length !== 0) throw new Error("arcsin on empty dataframe should return empty result");
}

/** 5. Non-numeric coercion guards (strings, booleans, invalid Dates) */
{
    const df = $df.dataFrame({
        val: ["" as any, "-42" as any, false as any, true as any, new Date("invalid") as any]
    });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    for (let i = 0; i < 5; i++) {
        if (res[i].a !== null) throw new Error(`arcsin non-numeric guard failed at index ${i}`);
    }
}

/** 6. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, subnormals) */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, Number.MIN_VALUE, null] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(res[0].a)) throw new Error("arcsin(NaN) should be NaN");
    if (res[1].a !== null) throw new Error("arcsin(Infinity) should be null");
    if (res[2].a !== null) throw new Error("arcsin(-Infinity) should be null");
    if (res[3].a !== 0) throw new Error("arcsin(-0) should be 0");
    if (Math.abs(res[4].a - Number.MIN_VALUE) > 1e-12) throw new Error("arcsin(MIN_VALUE) failed");
    if (res[5].a !== null) throw new Error("arcsin(null) should be null");
}

/** 7. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([-1, 0, 1, 2]);
    const i32 = new Int32Array([-1, 0, 1, -2]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").arcsin().alias("rf64"),
        $df.col("i32").arcsin().alias("ri32"),
    ]).toDicts() as any[];
    if (f64[0] !== -1 || i32[0] !== -1) throw new Error("Source TypedArray was mutated");
    if (Math.abs(res[0].rf64 - (-Math.PI / 2)) > 1e-12) throw new Error("Float64Array arcsin(-1) failed");
    if (res[3].rf64 !== null || res[3].ri32 !== null) throw new Error("TypedArray out-of-domain failed");
}

/** 8. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("Empty DataFrame should return 0 rows");
}

/** 9. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ val: [[-1, 0, 2, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arcsin()).alias("a")]).toDicts() as any[];
    if (Math.abs(res[0].a[0] - (-Math.PI / 2)) > 1e-12) throw new Error("arr.eval arcsin(-1) failed");
    if (res[0].a[1] !== 0) throw new Error("arr.eval arcsin(0) failed");
    if (res[0].a[2] !== null || res[0].a[3] !== null) throw new Error("arr.eval out-of-domain/null failed");
    if (!Array.isArray(res[1].a) || res[1].a.length !== 0) throw new Error("Empty array should stay []");
    if (res[2].a !== null) throw new Error("Null array cell should stay null");
}

/** 10. Missing column throws */
{
    const df = $df.dataFrame({ val: [0, 1] });
    let threw = false;
    try {
        df.select([$df.col("missing").arcsin()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing column in arcsin() to throw");
}
