import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/bitwiseAnd.test.ts...");

/** 1. bitwiseAnd basic behavior */
{
    const df = $df.dataFrame([{ a: 6 }, { a: 3 }, { a: null }]);
    const res = df.select([$df.col("a").bitwiseAnd().alias("res")]).toDicts() as any[];
    if (res[0].res !== 2) throw new Error("bitwiseAnd failed: " + res[0].res);
}
