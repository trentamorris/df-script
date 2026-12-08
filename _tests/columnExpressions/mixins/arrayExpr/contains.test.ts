import { $df, ObjectDataType } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/contains.test.ts...");

/** 1. Literal target in string arrays */
{
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: [] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.contains("banana").alias("has_banana"),
        $df.col("tags").arr.contains("orange").alias("has_orange")
    ]).toDicts() as any[];

    if (res[0].has_banana !== true) throw new Error("Expected has_banana true");
    if (res[0].has_orange !== false) throw new Error("Expected has_orange false");
    if (res[1].has_banana !== false) throw new Error("Expected false for empty array");
    if (res[2].has_banana !== null) throw new Error("Expected null for null array");
}

/** 2. Dynamic column expression as target */
{
    const dfDyn = $df.dataFrame([
        { list: [1, 2, 3], target: 2 },
        { list: [1, 2, 3], target: 99 },
        { list: null, target: 2 },
        { list: [1, 2, 3], target: null }
    ]);
    const resDyn = dfDyn.select(
        $df.col("list").arr.contains($df.col("target")).alias("found")
    ).toDicts() as any[];

    if (resDyn[0].found !== true) throw new Error("Expected true for dynamic target 2");
    if (resDyn[1].found !== false) throw new Error("Expected false for dynamic target 99");
    if (resDyn[2].found !== null) throw new Error("Expected null for null list with dynamic target");
    if (resDyn[3].found !== null) throw new Error("Expected null for dynamic target null (Kleene logic)");
}

/** 3. Undefined target with Kleene logic */
{
    const dfEdge = $df.dataFrame([
        { arr: [undefined, null, 0] },
        { arr: [1, 2] },
        { arr: null }
    ], { arr: ObjectDataType });

    const resEdge = dfEdge.select([
        $df.col("arr").arr.contains($df.lit(undefined)).alias("has_undefined")
    ]).toDicts() as any[];

    // When target item is undefined/null, Kleene logic in evalBinaryOp evaluates to null
    if (resEdge[0].has_undefined !== null) throw new Error("Expected has_undefined null due to Kleene logic");
    if (resEdge[1].has_undefined !== null) throw new Error("Expected has_undefined null due to Kleene logic");
    if (resEdge[2].has_undefined !== null) throw new Error("Expected null for null arr");
}

/** 4. Float64Array with NaN and float targets */
{
    const dfF64 = $df.dataFrame([
        { f64: new Float64Array([NaN, 1.5]) },
        { f64: new Float64Array([0]) }
    ], { f64: ObjectDataType });

    const resF64 = dfF64.select([
        $df.col("f64").arr.contains($df.lit(NaN)).alias("f64_has_nan"),
        $df.col("f64").arr.contains($df.lit(1.5)).alias("f64_has_float")
    ]).toDicts() as any[];

    if (resF64[0].f64_has_nan !== true) throw new Error("Expected f64_has_nan true for Float64Array with NaN");
    if (resF64[0].f64_has_float !== true) throw new Error("Expected f64_has_float true");
    if (resF64[1].f64_has_nan !== false) throw new Error("Expected f64_has_nan false");
}

/** 5. Boolean arrays with true and false targets */
{
    const dfBools = $df.dataFrame([
        { bools: [true, false] },
        { bools: [] },
        { bools: null }
    ], { bools: ObjectDataType });

    const resBools = dfBools.select([
        $df.col("bools").arr.contains($df.lit(true)).alias("has_true"),
        $df.col("bools").arr.contains($df.lit(false)).alias("has_false")
    ]).toDicts() as any[];

    if (resBools[0].has_true !== true) throw new Error("Expected has_true true");
    if (resBools[0].has_false !== true) throw new Error("Expected has_false true");
    if (resBools[1].has_true !== false) throw new Error("Expected has_true false for empty bools");
    if (resBools[2].has_true !== null) throw new Error("Expected null for null bools");
}

/** 6. Non-array plain object with length property returns null */
{
    const dfNonArr = $df.dataFrame([
        { f64: { length: 2, 0: 1 } }
    ], { f64: ObjectDataType });

    const resNonArr = dfNonArr.select([
        $df.col("f64").arr.contains($df.lit(NaN)).alias("f64_has_nan")
    ]).toDicts() as any[];

    // Plain object with length property -> must be null
    if (resNonArr[0].f64_has_nan !== null) throw new Error("Expected null for plain object with length property");
}
