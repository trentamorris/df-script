import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/ceil.test.ts...");

/** 1. ceil basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").ceil().alias("c")]).toDicts() as any[];
    if (res[0].c !== -5 || res[1].c !== 5 || res[2].c !== null) throw new Error("ceil failed");
}
