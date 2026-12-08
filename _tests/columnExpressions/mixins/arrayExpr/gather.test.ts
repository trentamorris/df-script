import { $df, Object as ObjectType, Int32 } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/gather.test.ts...");

/** 1. Literal index array */
{
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40, 50] },
        { numbers: null }
    ]);

    const res = df.select([
        $df.col("numbers").arr.gather([0, 2, -1]).alias("g1")
    ]).toDicts() as any[];

    if (res[0].g1[0] !== 10 || res[0].g1[1] !== 30 || res[0].g1[2] !== 50) throw new Error("gather g1 failed");
    if (res[1].g1 !== null) throw new Error("gather null failed");
}

/** 2. Int32Array index array */
{
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40, 50] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.gather(new Int32Array([1, 3])).alias("g2")
    ]).toDicts() as any[];

    if (res[0].g2[0] !== 20 || res[0].g2[1] !== 40) throw new Error("gather g2 failed");
}

/** 3. Dynamic column expression index array */
{
    const dfDyn = $df.dataFrame([
        { arr: [100, 200, 300, 400], target_idxs: [1, 3] },
        { arr: [100, 200, 300, 400], target_idxs: [0] }
    ], { arr: ObjectType, target_idxs: ObjectType });

    const resDyn = dfDyn.select([
        $df.col("arr").arr.gather($df.col("target_idxs")).alias("dyn_gather")
    ]).toDicts() as any[];

    if (resDyn[0].dyn_gather[0] !== 200 || resDyn[0].dyn_gather[1] !== 400) throw new Error("dyn_gather row 0 failed");
    if (resDyn[1].dyn_gather[0] !== 100) throw new Error("dyn_gather row 1 failed");
}

/** 4. Dynamic single scalar index column */
{
    const dfSingle = $df.dataFrame([
        { arr: [100, 200, 300, 400], single_idx: 2 },
        { arr: [100, 200, 300, 400], single_idx: -1 }
    ], { arr: ObjectType, single_idx: Int32 });

    const resSingle = dfSingle.select([
        $df.col("arr").arr.gather($df.col("single_idx")).alias("dyn_single")
    ]).toDicts() as any[];

    if (resSingle[0].dyn_single[0] !== 300) throw new Error("dyn_single row 0 failed");
    if (resSingle[1].dyn_single[0] !== 400) throw new Error("dyn_single row 1 failed");
}

/** 5. BigInt scalar index */
{
    const dfBigInt = $df.dataFrame([
        { arr: [100, 200, 300, 400] }
    ], { arr: ObjectType });

    const resBigInt = dfBigInt.select([
        $df.col("arr").arr.gather(1n).alias("bigint_gather")
    ]).toDicts() as any[];

    if (resBigInt[0].bigint_gather[0] !== 200) throw new Error("bigint_gather row 0 failed");
}

/** 6. Null array and null index column (Kleene logic) */
{
    const dfNulls = $df.dataFrame([
        { arr: null, target_idxs: [0, 1], single_idx: 0 },
        { arr: [100, 200], target_idxs: null, single_idx: null }
    ], { arr: ObjectType, target_idxs: ObjectType, single_idx: Int32 });

    const resNulls = dfNulls.select([
        $df.col("arr").arr.gather($df.col("target_idxs")).alias("dyn_gather"),
        $df.col("arr").arr.gather($df.col("single_idx")).alias("dyn_single")
    ]).toDicts() as any[];

    if (resNulls[0].dyn_gather !== null) throw new Error("Expected null for null arr with dyn_gather");
    if (resNulls[0].dyn_single !== null) throw new Error("Expected null for null arr with dyn_single");
    if (resNulls[1].dyn_gather !== null) throw new Error("Expected null for null target_idxs (Kleene logic)");
    if (resNulls[1].dyn_single !== null) throw new Error("Expected null for null single_idx (Kleene logic)");
}
