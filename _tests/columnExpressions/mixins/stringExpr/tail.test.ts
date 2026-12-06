import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/tail.test.ts...");

/** 1. tail basic behavior */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: null }
    ]);

    const res = df.select([
        $df.col("phrase").str.tail(8).alias("t8"),
        $df.col("phrase").str.tail().alias("t1")
    ]).toDicts() as any[];

    if (res[0].t8 !== "awesome!" || res[0].t1 !== "!") throw new Error("tail failed");
    if (res[1].t8 !== null) throw new Error("tail null failed");
}
