import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/first.test.ts...");

/** 1. first basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").first().alias("f")]).toDicts() as any[];
    if (res[0].f !== 10) throw new Error("first failed");
}
