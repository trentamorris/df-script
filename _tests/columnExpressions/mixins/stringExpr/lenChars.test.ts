import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/lenChars.test.ts...");

/** 1. lenChars basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "hello" },
        { phrase: "café" },
        { phrase: null }
    ]);

    const res = df.select([$df.col("phrase").str.lenChars().alias("lc")]).toDicts() as any[];
    if (res[0].lc !== 5 || res[1].lc !== 4) throw new Error("lenChars failed");
    if (res[2].lc !== null) throw new Error("lenChars null failed");
}
