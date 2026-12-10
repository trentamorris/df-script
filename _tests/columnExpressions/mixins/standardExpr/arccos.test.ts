import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/arccos.test.ts...");

/** 1. Standard Domain [-1, 1] Boundaries, Center & Null Values */
{
    const df1 = $df.dataFrame({
        val: [1, 0, -1, 0.5, -0.5, null]
    });
    const res1 = df1.select([$df.col("val").arccos().alias("a")]).toDicts() as any[];

    if (res1[0].a !== 0) throw new Error("arccos(1) should be 0");
    if (Math.abs(res1[1].a - Math.PI / 2) > 1e-6) throw new Error("arccos(0) should be pi/2");
    if (Math.abs(res1[2].a - Math.PI) > 1e-6) throw new Error("arccos(-1) should be pi");
    if (Math.abs(res1[3].a - Math.PI / 3) > 1e-6) throw new Error("arccos(0.5) should be pi/3");
    if (Math.abs(res1[4].a - (2 * Math.PI / 3)) > 1e-6) throw new Error("arccos(-0.5) should be 2*pi/3");
    if (res1[5].a !== null) throw new Error("arccos(null) should be null");
}

/** 2. Out-of-bounds Domain Inputs (< -1 or > 1) -> Should cleanly return null */
{
    const dfOob = $df.dataFrame({
        val: [1.0001, -1.0001, 100, -100, Infinity, -Infinity]
    });
    const resOob = dfOob.select([$df.col("val").arccos().alias("a")]).toDicts() as any[];
    for (let i = 0; i < resOob.length; i++) {
        if (resOob[i].a !== null) throw new Error(`arccos out-of-bounds at index ${i} expected null, got ${resOob[i].a}`);
    }
}

/** 3. NaN Input retains NaN */
{
    const dfNan = $df.dataFrame({ val: [NaN] });
    const resNan = dfNan.select([$df.col("val").arccos().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(resNan[0].a)) throw new Error("arccos(NaN) should be NaN");
}

/** 4. Empty DataFrame */
{
    const dfEmpty = $df.dataFrame({ val: [] });
    const resEmpty = dfEmpty.select([$df.col("val").arccos().alias("a")]).toDicts() as any[];
    if (resEmpty.length !== 0) throw new Error("arccos on empty dataframe should return empty result");
}

/** 5. GroupBy aggregation context / expression evaluation */
{
    const dfGrouped = $df.dataFrame({
        group: ["g1", "g1", "g2", "g2"],
        val: [1, 0, -1, null]
    });
    const resGrouped = dfGrouped.withColumns($df.col("val").arccos().alias("acos_val")).toDicts() as any[];
    if (resGrouped[0].acos_val !== 0) throw new Error("Grouped arccos(1) failed");
    if (Math.abs(resGrouped[1].acos_val - Math.PI / 2) > 1e-6) throw new Error("Grouped arccos(0) failed");
    if (Math.abs(resGrouped[2].acos_val - Math.PI) > 1e-6) throw new Error("Grouped arccos(-1) failed");
    if (resGrouped[3].acos_val !== null) throw new Error("Grouped arccos(null) failed");
}

/** 6. Non-numeric coercion guards (strings, booleans, invalid Dates) */
{
    const df = $df.dataFrame({
        val: ["" as any, "-42" as any, false as any, true as any, new Date("invalid") as any]
    });
    const res = df.select([$df.col("val").arccos().alias("a")]).toDicts() as any[];
    for (let i = 0; i < 5; i++) {
        if (res[i].a !== null) throw new Error(`arccos non-numeric guard failed at index ${i}`);
    }
}

/** 7. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, subnormals) */
{
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, Number.MIN_VALUE, null] });
    const res = df.select([$df.col("val").arccos().alias("a")]).toDicts() as any[];
    if (!Number.isNaN(res[0].a)) throw new Error("arccos(NaN) should be NaN");
    if (res[1].a !== null) throw new Error("arccos(Infinity) should be null");
    if (res[2].a !== null) throw new Error("arccos(-Infinity) should be null");
    if (Math.abs(res[3].a - Math.PI / 2) > 1e-12) throw new Error("arccos(-0) should be pi/2");
    if (Math.abs(res[4].a - Math.PI / 2) > 1e-12) throw new Error("arccos(MIN_VALUE) should be pi/2");
    if (res[5].a !== null) throw new Error("arccos(null) should be null");
}

/** 8. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([-1, 0, 1, 2]);
    const i32 = new Int32Array([-1, 0, 1, -2]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").arccos().alias("rf64"),
        $df.col("i32").arccos().alias("ri32"),
    ]).toDicts() as any[];
    if (f64[0] !== -1 || i32[0] !== -1) throw new Error("Source TypedArray was mutated");
    if (Math.abs(res[0].rf64 - Math.PI) > 1e-12) throw new Error("Float64Array arccos(-1) failed");
    if (res[3].rf64 !== null || res[3].ri32 !== null) throw new Error("TypedArray out-of-domain failed");
}

/** 9. Empty DataFrame */
{
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arccos().alias("a")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("Empty DataFrame should return 0 rows");
}

/** 10. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ val: [[-1, 0, 2, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arccos()).alias("a")]).toDicts() as any[];
    if (Math.abs(res[0].a[0] - Math.PI) > 1e-12) throw new Error("arr.eval arccos(-1) failed");
    if (Math.abs(res[0].a[1] - Math.PI / 2) > 1e-12) throw new Error("arr.eval arccos(0) failed");
    if (res[0].a[2] !== null || res[0].a[3] !== null) throw new Error("arr.eval out-of-domain/null failed");
    if (!Array.isArray(res[1].a) || res[1].a.length !== 0) throw new Error("Empty array should stay []");
    if (res[2].a !== null) throw new Error("Null array cell should stay null");
}

/** 11. Missing column throws */
{
    const df = $df.dataFrame({ val: [0, 1] });
    let threw = false;
    try {
        df.select([$df.col("missing").arccos()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing column in arccos() to throw");
}
