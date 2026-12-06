import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/reverse.test.ts...");

/** 1. reverse basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").reverse().alias("r")]).toDicts() as any[];
    if (res[0].r !== 30 || res[1].r !== 20 || res[2].r !== 10) throw new Error("reverse failed");
}
