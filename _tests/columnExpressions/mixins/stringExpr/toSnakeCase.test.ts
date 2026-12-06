import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toSnakeCase.test.ts...");

/** 1. toSnakeCase basic behavior */
{
    const df = $df.dataFrame([
        { raw: "HelloWorld" },
        { raw: null }
    ]);

    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    if (res[0].s !== "hello_world") throw new Error("toSnakeCase failed");
    if (res[1].s !== null) throw new Error("toSnakeCase null failed");
}
