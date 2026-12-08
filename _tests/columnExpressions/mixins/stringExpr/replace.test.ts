import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/replace.test.ts...");

/** 1. replace with string and regex patterns */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: null }
    ]);

    const res = df.select([
        $df.col("phrase").str.replace("is", "was").alias("r1"),
        $df.col("phrase").str.replace(/IS/i, "was").alias("r2")
    ]).toDicts() as any[];

    if (res[0].r1 !== "DFScript was awesome!" || res[0].r2 !== "DFScript was awesome!") throw new Error("replace failed");
    if (res[1].r1 !== null) throw new Error("replace null failed");
}

/** 2. replace with null pattern returns null */
{
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: null }
    ]);

    const resNullPat = df.select([
        $df.col("phrase").str.replace(null as any, "bar").alias("null_pat")
    ]).toDicts() as any[];

    if (resNullPat[0].null_pat !== null || resNullPat[1].null_pat !== null) {
        throw new Error("replace with null pattern should return all nulls");
    }
}
