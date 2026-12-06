import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/cumSum.test.ts...");

/** 1. cumSum basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").cumSum().alias("c")]).toDicts() as any[];
    if (res[0].c !== 10 || res[1].c !== 30 || res[2].c !== 60) throw new Error("cumSum failed");
}
