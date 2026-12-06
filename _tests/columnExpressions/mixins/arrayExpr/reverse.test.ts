import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/reverse.test.ts...");

/** 1. arr.reverse() on populated, empty, and null arrays */
{
const df = $df.dataFrame([
    { tags: ["apple", "banana", "cherry"] },
    { tags: [] },
    { tags: null }
]);

const res = df.select([$df.col("tags").arr.reverse().alias("r")]).toDicts() as any[];
if (res[0].r[0] !== "cherry" || res[0].r[2] !== "apple") throw new Error("reverse failed");
if (res[1].r.length !== 0) throw new Error("empty array reverse failed");
if (res[2].r !== null) throw new Error("null array reverse failed");
}
