import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/isNull.test.ts...");

/** 1. isNull basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: null }]);
    const res = df.select([$df.col("val").isNull().alias("n")]).toDicts() as any[];
    if (res[0].n !== false || res[1].n !== true) throw new Error("isNull failed");
}
