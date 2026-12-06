import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toUpperCase.test.ts...");

/** 1. toUpperCase basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "hello" },
        { phrase: null }
    ]);

    const res = df.select([$df.col("phrase").str.toUpperCase().alias("u")]).toDicts() as any[];
    if (res[0].u !== "HELLO") throw new Error("toUpperCase failed");
    if (res[1].u !== null) throw new Error("toUpperCase null failed");
}
