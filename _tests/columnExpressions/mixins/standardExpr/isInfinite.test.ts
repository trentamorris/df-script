import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/isInfinite.test.ts...");

/** 1. isInfinite basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: Infinity }, { val: -Infinity }, { val: null }]);
    const res = df.select([$df.col("val").isInfinite().alias("i")]).toDicts() as any[];
    if (res[0].i !== false || res[1].i !== true || res[2].i !== true || res[3].i !== null) throw new Error("isInfinite failed");
}
