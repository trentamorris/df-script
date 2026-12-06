import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/decodeUriComponent.test.ts...");

/** 1. decodeUriComponent basic behavior */
{
    const df = $df.dataFrame([
        { url: "hello%20world%21" },
        { url: null }
    ]);

    const res = df.select([$df.col("url").str.decodeUriComponent().alias("dec")]).toDicts() as any[];
    if (res[0].dec !== "hello world!") throw new Error("decodeUriComponent failed");
    if (res[1].dec !== null) throw new Error("decodeUriComponent null failed");
}
