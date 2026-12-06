import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/sum.test.ts...");

/** 1. arr.sum() on populated, empty, and null arrays */
{
const df = $df.dataFrame([
    { numbers: [1, 2, 3, 4] },
    { numbers: [] },
    { numbers: null }
]);

const res = df.select([$df.col("numbers").arr.sum().alias("s")]).toDicts() as any[];
if (res[0].s !== 10) throw new Error("Expected sum 10");
if (res[1].s !== null) throw new Error("Expected null for empty array sum");
if (res[2].s !== null) throw new Error("Expected null for null array");
}
