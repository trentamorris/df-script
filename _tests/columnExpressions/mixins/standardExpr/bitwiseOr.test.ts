import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/bitwiseOr.test.ts...");

/** 1. bitwiseOr basic behavior */
{
    const df = $df.dataFrame([{ a: 6 }, { a: 3 }, { a: null }]);
    const res = df.select([$df.col("a").bitwiseOr().alias("res")]).toDicts() as any[];
    if (res[0].res !== 7) throw new Error("bitwiseOr failed: " + res[0].res);
}
