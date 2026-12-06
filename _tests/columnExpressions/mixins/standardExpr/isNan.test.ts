import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/isNan.test.ts...");

/** 1. isNan basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: null }]);
    const res = df.select([$df.col("val").isNan().alias("n")]).toDicts() as any[];
    if (res[0].n !== false || res[1].n !== true || res[2].n !== null) throw new Error("isNan failed");
}
