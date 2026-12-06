import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/lenBytes.test.ts...");

/** 1. lenBytes basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "hello" },
        { phrase: "café" },
        { phrase: null }
    ]);

    const res = df.select([$df.col("phrase").str.lenBytes().alias("lb")]).toDicts() as any[];
    if (res[0].lb !== 5) throw new Error("lenBytes 0 failed");
    if (res[1].lb !== 5) throw new Error("lenBytes 1 (UTF-8 5 bytes) failed");
    if (res[2].lb !== null) throw new Error("lenBytes null failed");
}
