import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/nUnique.test.ts...");

/** 1. nUnique basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 10 }, { val: 30 }]);
    const res = df.select([$df.col("val").nUnique().alias("nu")]).toDicts() as any[];
    if (res[0].nu !== 3) throw new Error("nUnique failed: " + res[0].nu);
}
