import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/mean.test.ts...");

/** 1. arr.mean() on populated, empty, and null arrays */
{
const df = $df.dataFrame([
    { numbers: [10, 20, 30] },
    { numbers: [] },
    { numbers: null }
]);

const res = df.select([$df.col("numbers").arr.mean().alias("m")]).toDicts() as any[];
if (res[0].m !== 20) throw new Error("Expected 20");
if (res[1].m !== null) throw new Error("Expected null for empty array");
if (res[2].m !== null) throw new Error("Expected null for null array");
}
