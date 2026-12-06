import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/explode.test.ts...");

/** 1. explode basic behavior */
{
    const df = $df.dataFrame([
        { digits: "42" },
        { digits: "7" },
        { digits: null }
    ]);

    const res = df.select([$df.col("digits").str.explode().alias("exp")]).toDicts() as any[];
    if (JSON.stringify(res[0].exp) !== JSON.stringify(["4", "2"])) throw new Error("explode row 0 failed");
    if (JSON.stringify(res[1].exp) !== JSON.stringify(["7"])) throw new Error("explode row 1 failed");
    if (res[2].exp !== null) throw new Error("explode null failed");
}
