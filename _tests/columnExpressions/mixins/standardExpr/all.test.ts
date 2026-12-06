import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/all.test.ts...");

/** 1. all basic behavior */
{
    const df = $df.dataFrame([{ val: true }, { val: true }, { val: false }]);
    const res1 = df.select([$df.col("val").all().alias("a")]).toDicts() as any[];
    if (res1[0].a !== false) throw new Error("all failed");
    const df2 = $df.dataFrame([{ val: true }, { val: true }]);
    const res2 = df2.select([$df.col("val").all().alias("a")]).toDicts() as any[];
    if (res2[0].a !== true) throw new Error("all 2 failed");
}
