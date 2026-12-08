import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/join.test.ts...");

/** 1. Join array elements into strings with delimiter */
{
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.join(", ").alias("joined_tags")
    ]).toDicts() as any[];

    if (res[0].joined_tags !== "apple, banana, cherry") throw new Error("join tags failed");
    if (res[1].joined_tags !== null) throw new Error("join null array failed");
}

/** 2. Join array elements with ignoreNulls option */
{
    const df = $df.dataFrame([
        { numbers: [1, null, 2] }
    ]);

    const res = df.select([
        $df.col("numbers").arr.join("-", { ignoreNulls: true }).alias("joined_nums_ignore")
    ]).toDicts() as any[];

    if (res[0].joined_nums_ignore !== "1-2") throw new Error("join ignore nulls failed");
}
