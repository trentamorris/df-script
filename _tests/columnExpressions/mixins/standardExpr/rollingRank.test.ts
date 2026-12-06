import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/rollingRank.test.ts...");

/** 1. rollingRank basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 15 }, { val: 30 }]);
    const res = df.select([$df.col("val").rollingRank(2).alias("r")]).toDicts() as any[];
    if (typeof res[0].r !== "number" || typeof res[1].r !== "number") throw new Error("rollingRank failed");
}
