import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/encodeUriComponent.test.ts...");

/** 1. encodeUriComponent basic behavior */
{
    const df = $df.dataFrame([
        { text: "hello world!" },
        { text: null }
    ]);

    const res = df.select([$df.col("text").str.encodeUriComponent().alias("enc")]).toDicts() as any[];
    if (res[0].enc !== "hello%20world!") throw new Error("encodeUriComponent failed: " + res[0].enc);
    if (res[1].enc !== null) throw new Error("encodeUriComponent null failed");
}
