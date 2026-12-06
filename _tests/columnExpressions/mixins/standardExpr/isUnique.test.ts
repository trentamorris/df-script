import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/isUnique.test.ts...");

/** 1. isUnique basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 10 }, { val: 30 }]);
    const res = df.select([$df.col("val").isUnique().alias("u")]).toDicts() as any[];
    if (res[0].u !== false || res[1].u !== true || res[2].u !== false || res[3].u !== true) throw new Error("isUnique failed");
}
