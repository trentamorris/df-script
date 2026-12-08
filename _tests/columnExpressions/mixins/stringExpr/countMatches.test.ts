import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/countMatches.test.ts...");

/** 1. countMatches with string pattern */
{
    const df = $df.dataFrame([
        { text: "banana" },
        { text: null }
    ]);

    const res = df.select([
        $df.col("text").str.countMatches("a").alias("count_a")
    ]).toDicts() as any[];

    if (res[0].count_a !== 3) throw new Error("countMatches 'a' failed");
    if (res[1].count_a !== null) throw new Error("countMatches null failed");
}

/** 2. countMatches with literal option */
{
    const df = $df.dataFrame([
        { text: "apple.banana.cherry" }
    ]);

    const res = df.select([
        $df.col("text").str.countMatches(".", { literal: true }).alias("count_dot")
    ]).toDicts() as any[];

    if (res[0].count_dot !== 2) throw new Error("countMatches literal dot failed");
}

/** 3. countMatches with global regex pattern */
{
    const df = $df.dataFrame([
        { text: "hello 123 world 456" }
    ]);

    const res = df.select([
        $df.col("text").str.countMatches(/\d+/g).alias("count_digits")
    ]).toDicts() as any[];

    if (res[0].count_digits !== 2) throw new Error("countMatches digits failed");
}

/** 4. countMatches with null pattern returns null */
{
    const df = $df.dataFrame([
        { text: "banana" },
        { text: null }
    ]);

    const resNullPat = df.select([
        $df.col("text").str.countMatches(null as any).alias("null_pat")
    ]).toDicts() as any[];

    if (resNullPat[0].null_pat !== null || resNullPat[1].null_pat !== null) {
        throw new Error("countMatches with null pattern should return nulls");
    }
}
