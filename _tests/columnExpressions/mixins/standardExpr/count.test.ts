import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/count.test.ts...");

/** 1. count basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: null }, { val: 30 }]);
    const res = df.select([$df.col("val").count().alias("c")]).toDicts() as any[];
    if (res[0].c !== 2) throw new Error("count failed: " + res[0].c);
}
