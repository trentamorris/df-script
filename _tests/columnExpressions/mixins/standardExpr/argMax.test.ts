import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/argMax.test.ts...");

/** 1. argMax basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 50 }, { val: 20 }]);
    const res = df.select([$df.col("val").argMax().alias("idx")]).toDicts() as any[];
    if (res[0].idx !== 1) throw new Error("argMax failed: " + res[0].idx);
}
