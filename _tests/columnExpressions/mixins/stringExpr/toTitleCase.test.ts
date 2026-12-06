import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toTitleCase.test.ts...");

/** 1. toTitleCase basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "hello world" },
        { phrase: null }
    ]);

    const res = df.select([$df.col("phrase").str.toTitleCase().alias("t")]).toDicts() as any[];
    if (res[0].t !== "Hello World") throw new Error("toTitleCase failed");
    if (res[1].t !== null) throw new Error("toTitleCase null failed");
}
