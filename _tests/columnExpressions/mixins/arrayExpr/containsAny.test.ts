import { $df, ObjectDataType } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/containsAny.test.ts...");

/** 1. Literal target arrays on string arrays */
{
    const df = $df.dataFrame([
        { tags: ["apple", "banana"] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.containsAny(["banana", "grape"]).alias("has_any"),
        $df.col("tags").arr.containsAny(["pear", "grape"]).alias("has_none")
    ]).toDicts() as any[];

    if (res[0].has_any !== true) throw new Error("Expected true");
    if (res[0].has_none !== false) throw new Error("Expected false");
    if (res[1].has_any !== null) throw new Error("Expected null");
}

/** 2. TypedArray support (Int32Array) */
{
    const dfTyped = $df.dataFrame([
        { typed_array: new Int32Array([10, 20, 30]) }
    ]);

    const resTyped = dfTyped.select([
        $df.col("typed_array").arr.containsAny(new Int32Array([10, 40])).alias("typed_any")
    ]).toDicts() as any[];

    if (resTyped[0].typed_any !== true) throw new Error("Expected typed_any true");
}

/** 3. Dynamic column expression target */
{
    const dfDyn = $df.dataFrame([
        { list: ["a", "b", "c"], targets: ["x", "c"] },
        { list: ["a", "b"], targets: ["x", "y"] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resDyn = dfDyn.select(
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_any")
    ).toDicts() as any[];

    if (resDyn[0].dyn_any !== true) throw new Error("Expected dyn_any true for intersecting target");
    if (resDyn[1].dyn_any !== false) throw new Error("Expected dyn_any false for disjoint target");
}

/** 4. Empty arrays and empty targets */
{
    const dfEmpty = $df.dataFrame([
        { list: [], targets: [] },
        { list: ["a"], targets: [] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resEmpty = dfEmpty.select(
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_any")
    ).toDicts() as any[];

    if (resEmpty[0].dyn_any !== false) throw new Error("Expected dyn_any false for empty list with empty targets");
    if (resEmpty[1].dyn_any !== false) throw new Error("Expected dyn_any false for empty targets");
}

/** 5. Null list or null target column (Kleene logic) */
{
    const dfNulls = $df.dataFrame([
        { list: ["a"], targets: null },
        { list: null, targets: ["a"] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resNulls = dfNulls.select(
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_any")
    ).toDicts() as any[];

    if (resNulls[0].dyn_any !== null) throw new Error("Expected dyn_any null for null target column (Kleene logic)");
    if (resNulls[1].dyn_any !== null) throw new Error("Expected dyn_any null for null list column (Kleene logic)");
}

/** 6. Dynamic Float64Array targets */
{
    const dfF64 = $df.dataFrame([
        { list: new Float64Array([1.5, 2.5]), targets: new Float64Array([2.5, 9.9]) }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resF64 = dfF64.select(
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_any")
    ).toDicts() as any[];

    if (resF64[0].dyn_any !== true) throw new Error("Expected dyn_any true for Float64Array match");
}
