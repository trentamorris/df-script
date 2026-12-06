import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/rollingSum.test.ts...");

/** 1. rollingSum basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }]);
    const res = df.select([$df.col("val").rollingSum(2).alias("s")]).toDicts() as any[];
    if (res[0].s !== 10 || res[1].s !== 30 || res[2].s !== 50 || res[3].s !== 70) throw new Error("rollingSum failed");
}
