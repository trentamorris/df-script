import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/bitwiseXor.test.ts...");

/** 1. bitwiseXor basic behavior */
{
    const df = $df.dataFrame([{ a: 6 }, { a: 3 }, { a: null }]);
    const res = df.select([$df.col("a").bitwiseXor().alias("res")]).toDicts() as any[];
    if (res[0].res !== 5) throw new Error("bitwiseXor failed: " + res[0].res);
}
