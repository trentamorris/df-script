import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/min.test.ts...");

/** 1. arr.min() on populated, empty, and null arrays */
{
const df = $df.dataFrame([
    { numbers: [3, 1, 9, 2] },
    { numbers: [] },
    { numbers: null }
]);

const res = df.select([$df.col("numbers").arr.min().alias("m")]).toDicts() as any[];
if (res[0].m !== 1) throw new Error("Expected 1");
if (res[1].m !== null) throw new Error("Expected null for empty array");
if (res[2].m !== null) throw new Error("Expected null for null array");
}
