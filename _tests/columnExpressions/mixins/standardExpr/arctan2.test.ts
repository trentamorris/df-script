import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/arctan2.test.ts...");

/** 1. All 4 Quadrants, Zero & Null Handling */
{
    const df1 = $df.dataFrame({
        y: [1, 1, -1, -1, 0, 1, null, 2],
        x: [1, -1, 1, -1, 1, 0, 3, null]
    });
    const res1 = df1.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];

    if (Math.abs(res1[0].a - Math.PI / 4) > 1e-6) throw new Error("Quadrant I failed");
    if (Math.abs(res1[1].a - (3 * Math.PI / 4)) > 1e-6) throw new Error("Quadrant II failed");
    if (Math.abs(res1[2].a - (-Math.PI / 4)) > 1e-6) throw new Error("Quadrant IV failed");
    if (Math.abs(res1[3].a - (-3 * Math.PI / 4)) > 1e-6) throw new Error("Quadrant III failed");
    if (res1[4].a !== 0) throw new Error("arctan2(0, 1) should be 0");
    if (Math.abs(res1[5].a - Math.PI / 2) > 1e-6) throw new Error("arctan2(1, 0) should be pi/2");
    if (res1[6].a !== null) throw new Error("arctan2(null, x) should be null");
    if (res1[7].a !== null) throw new Error("arctan2(y, null) should be null");
}

/** 2. Scalar Argument */
{
    const dfScalar = $df.dataFrame({ y: [3, -3, null] });
    const resScalar = dfScalar.select([$df.col("y").arctan2(4).alias("a")]).toDicts() as any[];
    if (Math.abs(resScalar[0].a - Math.atan2(3, 4)) > 1e-6) throw new Error("Scalar arctan2 positive failed");
    if (Math.abs(resScalar[1].a - Math.atan2(-3, 4)) > 1e-6) throw new Error("Scalar arctan2 negative failed");
    if (resScalar[2].a !== null) throw new Error("Scalar arctan2 null failed");
}

/** 3. Empty DataFrame */
{
    const dfEmpty = $df.dataFrame({ y: [], x: [] });
    const resEmpty = dfEmpty.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    if (resEmpty.length !== 0) throw new Error("arctan2 on empty dataframe should return empty result");
}

/** 4. Non-numeric coercion guards (LHS and RHS) */
{
    const df = $df.dataFrame([
        { y: "" as any, x: 1 },
        { y: "-42" as any, x: 1 },
        { y: false as any, x: 1 },
        { y: true as any, x: 1 },
        { y: new Date("invalid") as any, x: 1 },
        { y: 1, x: "" as any },
        { y: 1, x: "-42" as any },
        { y: 1, x: false as any },
        { y: 1, x: true as any },
        { y: 1, x: new Date("invalid") as any },
    ]);
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        if (res[i].a !== null) throw new Error(`arctan2 non-numeric guard failed at index ${i}`);
    }
}

/** 5. IEEE-754 special floats (NaN, Infinity, -Infinity, -0, subnormals) */
{
    const df = $df.dataFrame({
        y: [NaN, Infinity, -Infinity, -0, Number.MIN_VALUE, null],
        x: [1, 1, 1, 1, 1, 1],
    });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    if (!Number.isNaN(res[0].a)) throw new Error("arctan2(NaN, 1) should be NaN");
    if (Math.abs(res[1].a - Math.PI / 2) > 1e-12) throw new Error("arctan2(Infinity, 1) should be pi/2");
    if (Math.abs(res[2].a - (-Math.PI / 2)) > 1e-12) throw new Error("arctan2(-Infinity, 1) should be -pi/2");
    if (res[3].a !== 0) throw new Error("arctan2(-0, 1) should be 0");
    if (Math.abs(res[4].a - Number.MIN_VALUE) > 1e-12) throw new Error("arctan2(MIN_VALUE, 1) failed");
    if (res[5].a !== null) throw new Error("arctan2(null, 1) should be null");
}

/** 6. TypedArray inputs & source buffer immutability */
{
    const f64 = new Float64Array([1, 0, -1]);
    const i32 = new Int32Array([1, 1, 1]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").arctan2($df.col("i32")).alias("r"),
    ]).toDicts() as any[];
    if (f64[0] !== 1 || i32[0] !== 1) throw new Error("Source TypedArray was mutated");
    if (Math.abs(res[0].r - Math.PI / 4) > 1e-12) throw new Error("TypedArray arctan2(1, 1) failed");
    if (res[1].r !== 0) throw new Error("TypedArray arctan2(0, 1) failed");
}

/** 7. Empty DataFrame */
{
    const df = $df.dataFrame({ y: [] as number[], x: [] as number[] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("Empty DataFrame should return 0 rows");
}

/** 8. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ val: [[1, 0, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arctan2(1)).alias("a")]).toDicts() as any[];
    if (Math.abs(res[0].a[0] - Math.PI / 4) > 1e-12) throw new Error("arr.eval arctan2(1, 1) failed");
    if (res[0].a[1] !== 0) throw new Error("arr.eval arctan2(0, 1) failed");
    if (res[0].a[2] !== null) throw new Error("arr.eval null failed");
    if (!Array.isArray(res[1].a) || res[1].a.length !== 0) throw new Error("Empty array should stay []");
    if (res[2].a !== null) throw new Error("Null array cell should stay null");
}

/** 9. Missing column throws */
{
    const df = $df.dataFrame({ y: [0, 1], x: [1, 1] });
    let threw = false;
    try {
        df.select([$df.col("missing").arctan2($df.col("x"))]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing column in arctan2() to throw");
}
