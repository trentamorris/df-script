import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toInteger.test.ts...");

/** 1. toInteger basic behavior */
{
    const df = $df.dataFrame([
        { int_str: "123" },
        { int_str: null }
    ]);

    const res = df.select([$df.col("int_str").str.toInteger().alias("i")]).toDicts() as any[];
    if (res[0].i !== 123) throw new Error("toInteger failed");
    if (res[1].i !== null) throw new Error("toInteger null failed");
}
