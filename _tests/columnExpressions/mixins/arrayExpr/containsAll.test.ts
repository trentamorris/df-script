import { $df, ObjectDataType } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/containsAll.test.ts...");

/** 1. Literal target arrays on string arrays */
{
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.containsAll(["apple", "cherry"]).alias("has_both"),
        $df.col("tags").arr.containsAll(["apple", "grape"]).alias("has_missing")
    ]).toDicts() as any[];

    if (res[0].has_both !== true) throw new Error("Expected true");
    if (res[0].has_missing !== false) throw new Error("Expected false");
    if (res[1].has_both !== null) throw new Error("Expected null");
}

/** 2. TypedArray support (Int32Array) */
{
    const dfTyped = $df.dataFrame([
        { typed_array: new Int32Array([10, 20, 30]) }
    ]);

    const resTyped = dfTyped.select([
        $df.col("typed_array").arr.containsAll(new Int32Array([10, 30])).alias("typed_all")
    ]).toDicts() as any[];

    if (resTyped[0].typed_all !== true) throw new Error("Expected typed_all true");
}

/** 3. Dynamic column expression target */
{
    const dfDyn = $df.dataFrame([
        { list: ["a", "b", "c"], targets: ["a", "c"] },
        { list: ["a", "b"], targets: ["a", "c"] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resDyn = dfDyn.select(
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_all")
    ).toDicts() as any[];

    if (resDyn[0].dyn_all !== true) throw new Error("Expected dyn_all true for subset");
    if (resDyn[1].dyn_all !== false) throw new Error("Expected dyn_all false for missing");
}

/** 4. Empty arrays and empty targets */
{
    const dfEmpty = $df.dataFrame([
        { list: [], targets: [] },
        { list: ["a"], targets: [] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resEmpty = dfEmpty.select(
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_all")
    ).toDicts() as any[];

    if (resEmpty[0].dyn_all !== true) throw new Error("Expected dyn_all true for empty list with empty targets");
    if (resEmpty[1].dyn_all !== true) throw new Error("Expected dyn_all true for empty targets");
}

/** 5. Null list or null target column (Kleene logic) */
{
    const dfNulls = $df.dataFrame([
        { list: ["a"], targets: null },
        { list: null, targets: ["a"] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resNulls = dfNulls.select(
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_all")
    ).toDicts() as any[];

    if (resNulls[0].dyn_all !== null) throw new Error("Expected dyn_all null for null target column (Kleene logic)");
    if (resNulls[1].dyn_all !== null) throw new Error("Expected dyn_all null for null list column (Kleene logic)");
}

/** 6. Dynamic Float64Array targets */
{
    const dfF64 = $df.dataFrame([
        { list: new Float64Array([1.5, 2.5]), targets: new Float64Array([1.5]) }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resF64 = dfF64.select(
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_all")
    ).toDicts() as any[];

    if (resF64[0].dyn_all !== true) throw new Error("Expected dyn_all true for Float64Array");
}
