import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/replaceMany.test.ts...");

/** 1. replaceMany basic behavior */
{
    const df = $df.dataFrame([
        { text: "the quick brown fox" },
        { text: null }
    ]);

    const res = df.select([
        $df.col("text").str.replaceMany([/quick/, /fox/], ["slow", "dog"]).alias("replaced")
    ]).toDicts() as any[];

    if (res[0].replaced !== "the slow brown dog") throw new Error("replaceMany failed: " + res[0].replaced);
    if (res[1].replaced !== null) throw new Error("replaceMany null failed");
}
