import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/last.test.ts...");

/** 1. last basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    if (res[0].l !== 30) throw new Error("last failed");
}
