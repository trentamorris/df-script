import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/allNull.test.ts...");

/** 1. allNull basic behavior */
{
    const df1 = $df.dataFrame([{ val: null }, { val: null }]);
    const res1 = df1.select([$df.col("val").allNull().alias("a")]).toDicts() as any[];
    if (res1[0].a !== true) throw new Error("allNull true failed");
    const df2 = $df.dataFrame([{ val: 1 }, { val: null }]);
    const res2 = df2.select([$df.col("val").allNull().alias("a")]).toDicts() as any[];
    if (res2[0].a !== false) throw new Error("allNull false failed");
}
