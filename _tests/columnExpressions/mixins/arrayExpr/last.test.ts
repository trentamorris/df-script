import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/last.test.ts...");

/** 1. Get last element of array */
{
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: [] },
        { tags: null }
    ]);

    const res = df.select([$df.col("tags").arr.last().alias("l")]).toDicts() as any[];
    if (res[0].l !== "cherry") throw new Error("Expected 'cherry'");
    if (res[1].l !== null) throw new Error("Expected null for empty array");
    if (res[2].l !== null) throw new Error("Expected null for null array");
}
