import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/head.test.ts...");

/** 1. head basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: null }
    ]);

    const res = df.select([
        $df.col("phrase").str.head(8).alias("h8"),
        $df.col("phrase").str.head().alias("h1")
    ]).toDicts() as any[];

    if (res[0].h8 !== "DFScript" || res[0].h1 !== "D") throw new Error("head failed");
    if (res[1].h8 !== null) throw new Error("head null failed");
}
