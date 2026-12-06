import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/split.test.ts...");

/** 1. split basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: null }
    ]);

    const res = df.select([$df.col("phrase").str.split(" ").alias("s")]).toDicts() as any[];
    if (JSON.stringify(res[0].s) !== JSON.stringify(["DFScript", "is", "awesome!"])) throw new Error("split failed");
    if (res[1].s !== null) throw new Error("split null failed");
}
