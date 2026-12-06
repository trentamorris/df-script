import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/cumCount.test.ts...");

/** 1. cumCount basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: null }, { val: 30 }]);
    const res = df.select([$df.col("val").cumCount().alias("c")]).toDicts() as any[];
    if (res[0].c !== 1 || res[1].c !== 1 || res[2].c !== 2) throw new Error("cumCount failed");
}
