import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/slice.test.ts...");

/** 1. slice basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: null }
    ]);

    const res = df.select([
        $df.col("phrase").str.slice(0, 8).alias("s1"),
        $df.col("phrase").str.slice(-8, 7).alias("s2")
    ]).toDicts() as any[];

    if (res[0].s1 !== "DFScript" || res[0].s2 !== "awesome") throw new Error("slice failed");
    if (res[1].s1 !== null) throw new Error("slice null failed");
}
