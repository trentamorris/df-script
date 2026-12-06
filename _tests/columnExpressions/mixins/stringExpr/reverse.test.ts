import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/reverse.test.ts...");

/** 1. reverse basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "hello" },
        { phrase: null }
    ]);

    const res = df.select([$df.col("phrase").str.reverse().alias("r")]).toDicts() as any[];
    if (res[0].r !== "olleh") throw new Error("reverse failed");
    if (res[1].r !== null) throw new Error("reverse null failed");
}
