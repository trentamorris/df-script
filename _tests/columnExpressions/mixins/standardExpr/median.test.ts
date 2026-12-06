import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/median.test.ts...");

/** 1. median basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }]);
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    if (res[0].m !== 25) throw new Error("median failed");
}
