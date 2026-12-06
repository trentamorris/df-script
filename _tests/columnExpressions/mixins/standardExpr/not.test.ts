import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/not.test.ts...");

/** 1. not basic behavior */
{
    const df = $df.dataFrame([{ val: true }, { val: false }, { val: null }]);
    const res = df.select([$df.col("val").not().alias("n")]).toDicts() as any[];
    if (res[0].n !== false || res[1].n !== true || res[2].n !== null) throw new Error("not failed");
}
