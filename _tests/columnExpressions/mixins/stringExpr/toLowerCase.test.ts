import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toLowerCase.test.ts...");

/** 1. toLowerCase basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "HELLO" },
        { phrase: null }
    ]);

    const res = df.select([$df.col("phrase").str.toLowerCase().alias("l")]).toDicts() as any[];
    if (res[0].l !== "hello") throw new Error("toLowerCase failed");
    if (res[1].l !== null) throw new Error("toLowerCase null failed");
}
