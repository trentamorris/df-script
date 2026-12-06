import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/extractMany.test.ts...");

/** 1. extractMany basic behavior */
{
    const df = $df.dataFrame([
        { text: "user_123_item_456" },
        { text: null }
    ]);

    const res = df.select([
        $df.col("text").str.extractMany([/\d+/, /item/, /missing/]).alias("many")
    ]).toDicts() as any[];

    if (JSON.stringify(res[0].many) !== JSON.stringify(["123", "item", null])) throw new Error("extractMany failed");
    if (res[1].many !== null) throw new Error("extractMany null failed");
}
