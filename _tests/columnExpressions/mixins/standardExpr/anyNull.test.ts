import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/anyNull.test.ts...");

/** 1. anyNull basic behavior */
{
    const df1 = $df.dataFrame([{ val: 1 }, { val: null }]);
    const res1 = df1.select([$df.col("val").anyNull().alias("a")]).toDicts() as any[];
    if (res1[0].a !== true) throw new Error("anyNull true failed");
    const df2 = $df.dataFrame([{ val: 1 }, { val: 2 }]);
    const res2 = df2.select([$df.col("val").anyNull().alias("a")]).toDicts() as any[];
    if (res2[0].a !== false) throw new Error("anyNull false failed");
}
