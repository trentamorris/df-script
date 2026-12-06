import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/std.test.ts...");

/** 1. arr.std() on populated and null arrays */
{
const df = $df.dataFrame([
    { numbers: [10, 20, 30] },
    { numbers: null }
]);

const res = df.select([$df.col("numbers").arr.std().alias("s")]).toDicts() as any[];
if (Math.abs(res[0].s - 10) > 1e-6) throw new Error("Expected std 10");
if (res[1].s !== null) throw new Error("Expected null");
}
