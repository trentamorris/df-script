import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/kurtosis.test.ts...");

/** 1. kurtosis basic behavior */
{
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }, { val: 4 }, { val: 5 }]);
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    if (typeof res[0].k !== "number") throw new Error("kurtosis failed");
}
