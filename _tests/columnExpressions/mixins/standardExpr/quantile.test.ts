import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/quantile.test.ts...");

/** 1. quantile basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }, { val: 50 }]);
    const res = df.select([$df.col("val").quantile(0.5).alias("q")]).toDicts() as any[];
    if (res[0].q !== 30) throw new Error("quantile failed: " + res[0].q);
}
