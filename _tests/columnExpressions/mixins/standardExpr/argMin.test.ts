import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/argMin.test.ts...");

/** 1. argMin basic behavior */
{
    const df = $df.dataFrame([{ val: 50 }, { val: 10 }, { val: 20 }]);
    const res = df.select([$df.col("val").argMin().alias("idx")]).toDicts() as any[];
    if (res[0].idx !== 1) throw new Error("argMin failed: " + res[0].idx);
}
