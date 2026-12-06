import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/skew.test.ts...");

/** 1. skew basic behavior */
{
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }, { val: 4 }, { val: 5 }]);
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    if (typeof res[0].s !== "number") throw new Error("skew failed");
}
