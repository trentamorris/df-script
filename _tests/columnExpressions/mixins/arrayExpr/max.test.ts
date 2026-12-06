import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/max.test.ts...");

/** 1. arr.max() on populated, empty, and null arrays */
{
const df = $df.dataFrame([
    { numbers: [3, 1, 9, 2] },
    { numbers: [] },
    { numbers: null }
]);

const res = df.select([$df.col("numbers").arr.max().alias("m")]).toDicts() as any[];
if (res[0].m !== 9) throw new Error("Expected 9");
if (res[1].m !== null) throw new Error("Expected null for empty array");
if (res[2].m !== null) throw new Error("Expected null for null array");
}
