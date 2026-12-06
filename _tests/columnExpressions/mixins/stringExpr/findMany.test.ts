import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/findMany.test.ts...");

/** 1. findMany basic behavior */
{
    const df = $df.dataFrame([
        { text: "apple banana cherry" },
        { text: null }
    ]);

    const res = df.select([
        $df.col("text").str.findMany(["apple", "banana", "missing"]).alias("indices")
    ]).toDicts() as any[];

    if (JSON.stringify(res[0].indices) !== JSON.stringify(["0", "6", null]) && JSON.stringify(res[0].indices) !== JSON.stringify([0, 6, null])) {
        throw new Error("findMany failed: " + JSON.stringify(res[0].indices));
    }
    if (res[1].indices !== null) throw new Error("findMany null failed");
}
