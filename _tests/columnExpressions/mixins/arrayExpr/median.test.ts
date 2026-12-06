import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/median.test.ts...");

/** 1. arr.median() on odd, even, and null arrays */
{
const df = $df.dataFrame([
    { numbers: [10, 20, 30, 40, 50] },
    { numbers: [10, 20, 30, 40] },
    { numbers: null }
]);

const res = df.select([$df.col("numbers").arr.median().alias("med")]).toDicts() as any[];
if (res[0].med !== 30) throw new Error("Expected 30");
if (res[1].med !== 25) throw new Error("Expected 25");
if (res[2].med !== null) throw new Error("Expected null");
}
