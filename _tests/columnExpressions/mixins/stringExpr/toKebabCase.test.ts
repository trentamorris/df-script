import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toKebabCase.test.ts...");

/** 1. toKebabCase basic behavior */
{
    const df = $df.dataFrame([
        { raw: "hello_world" },
        { raw: null }
    ]);

    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    if (res[0].k !== "hello-world") throw new Error("toKebabCase failed");
    if (res[1].k !== null) throw new Error("toKebabCase null failed");
}
