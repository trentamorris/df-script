import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/padStart.test.ts...");

/** 1. padStart basic behavior */
{
    const df = $df.dataFrame([
        { digits: "42" },
        { digits: null }
    ]);

    const res = df.select([$df.col("digits").str.padStart(5, "*").alias("p")]).toDicts() as any[];
    if (res[0].p !== "***42") throw new Error("padStart failed");
    if (res[1].p !== null) throw new Error("padStart null failed");
}
