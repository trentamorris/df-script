import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/variance.test.ts...");

/** 1. variance basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    if (Math.abs(res[0].v - 100) > 1e-6) throw new Error("variance failed: " + res[0].v);
}
