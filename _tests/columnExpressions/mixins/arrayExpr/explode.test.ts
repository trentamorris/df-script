import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/explode.test.ts...");

/** 1. Explode array column into rows */
{
    const df = $df.dataFrame([
        { id: 1, tags: ["apple", "banana"] },
        { id: 2, tags: [] },
        { id: 3, tags: null }
    ]);

    const res = df.select([
        $df.col("id"),
        $df.col("tags").arr.explode()
    ]).toDicts() as any[];

    if (res.length < 3) throw new Error("explode rows mismatch");
}
