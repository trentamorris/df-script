import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/sqrt.test.ts...");

/** 1. sqrt basic behavior */
{
    const df = $df.dataFrame([{ val: 144 }, { val: -9 }, { val: null }]);
    const res = df.select([$df.col("val").sqrt().alias("s")]).toDicts() as any[];
    if (res[0].s !== 12 || res[1].s !== null || res[2].s !== null) throw new Error("sqrt failed");
}
