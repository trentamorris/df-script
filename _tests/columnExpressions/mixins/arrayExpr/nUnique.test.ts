import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/nUnique.test.ts...");

/** 1. arr.nUnique() on populated, empty, and null arrays */
{
const df = $df.dataFrame([
    { tags: ["apple", "banana", "apple", "cherry"] },
    { tags: [] },
    { tags: null }
]);

const res = df.select([$df.col("tags").arr.nUnique().alias("nu")]).toDicts() as any[];
if (res[0].nu !== 3) throw new Error("Expected 3 unique tags");
if (res[1].nu !== 0) throw new Error("Expected 0");
if (res[2].nu !== null) throw new Error("Expected null");
}
