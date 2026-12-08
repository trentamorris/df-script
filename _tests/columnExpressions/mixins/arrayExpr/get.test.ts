import { $df, Object as ObjectType, Int32 } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/get.test.ts...");

/** 1. Literal positive index */
{
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40] },
        { numbers: null }
    ]);

    const res = df.select([
        $df.col("numbers").arr.get(1).alias("idx_1")
    ]).toDicts() as any[];

    if (res[0].idx_1 !== 20) throw new Error("Expected 20");
    if (res[1].idx_1 !== null) throw new Error("Expected null for null array");
}

/** 2. Literal negative index */
{
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.get(-1).alias("idx_neg_1")
    ]).toDicts() as any[];

    if (res[0].idx_neg_1 !== 40) throw new Error("Expected 40");
}

/** 3. Out-of-bounds literal index */
{
    const df = $df.dataFrame([
        { numbers: [10, 20, 30, 40] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.get(100).alias("idx_oob")
    ]).toDicts() as any[];

    if (res[0].idx_oob !== null) throw new Error("Expected null for oob");
}

/** 4. Dynamic column expression index */
{
    const dfDyn = $df.dataFrame([
        { arr: [100, 200, 300], idx: 0 },
        { arr: [100, 200, 300], idx: 2 },
        { arr: [100, 200, 300], idx: -1 }
    ], { arr: ObjectType, idx: Int32 });

    const resDyn = dfDyn.select([
        $df.col("arr").arr.get($df.col("idx")).alias("dyn_get")
    ]).toDicts() as any[];

    if (resDyn[0].dyn_get !== 100) throw new Error("dyn_get row 0 failed");
    if (resDyn[1].dyn_get !== 300) throw new Error("dyn_get row 1 failed");
    if (resDyn[2].dyn_get !== 300) throw new Error("dyn_get row 2 failed");
}

/** 5. BigInt literal index */
{
    const dfBigInt = $df.dataFrame([
        { arr: [100, 200, 300] }
    ], { arr: ObjectType });

    const resBigInt = dfBigInt.select([
        $df.col("arr").arr.get(1n).alias("bigint_get")
    ]).toDicts() as any[];

    if (resBigInt[0].bigint_get !== 200) throw new Error("bigint_get row 0 failed");
}

/** 6. Null array and null index (Kleene logic) */
{
    const dfNulls = $df.dataFrame([
        { arr: null, idx: 0 },
        { arr: [100, 200, 300], idx: null }
    ], { arr: ObjectType, idx: Int32 });

    const resNulls = dfNulls.select([
        $df.col("arr").arr.get($df.col("idx")).alias("dyn_get")
    ]).toDicts() as any[];

    if (resNulls[0].dyn_get !== null) throw new Error("Expected null for null arr");
    if (resNulls[1].dyn_get !== null) throw new Error("Expected null for null idx (Kleene logic)");
}
