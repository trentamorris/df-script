import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/stripSuffix.test.ts...");

/** 1. stripSuffix basic behavior */
{
    const df = $df.dataFrame([
        { text: "pre-middle-suf" },
        { text: "no-suf" },
        { text: "no-match" },
        { text: null }
    ]);

    const res = df.select([$df.col("text").str.stripSuffix("-suf").alias("s")]).toDicts() as any[];
    if (res[0].s !== "pre-middle") throw new Error("stripSuffix 0 failed: " + res[0].s);
    if (res[1].s !== "no") throw new Error("stripSuffix 1 failed: " + res[1].s);
    if (res[2].s !== "no-match") throw new Error("stripSuffix 2 failed: " + res[2].s);
    if (res[3].s !== null) throw new Error("stripSuffix null failed");
}
