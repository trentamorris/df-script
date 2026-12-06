import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/toDecimal.test.ts...");

/** 1. toDecimal basic behavior */
{
    const df = $df.dataFrame([
        { decimal_str: "123.4567" },
        { decimal_str: null }
    ]);

    const res = df.select([$df.col("decimal_str").str.toDecimal(10, 2).alias("dec")]).toDicts() as any[];
    if (res[0].dec !== 123.46) throw new Error("toDecimal failed");
    if (res[1].dec !== null) throw new Error("toDecimal null failed");
}
