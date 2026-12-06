import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/padEnd.test.ts...");

/** 1. padEnd basic behavior */
{
    const df = $df.dataFrame([
        { digits: "42" },
        { digits: null }
    ]);

    const res = df.select([$df.col("digits").str.padEnd(5, "-").alias("p")]).toDicts() as any[];
    if (res[0].p !== "42---") throw new Error("padEnd failed");
    if (res[1].p !== null) throw new Error("padEnd null failed");
}
