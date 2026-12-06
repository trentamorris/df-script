import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/trunc.test.ts...");

/** 1. trunc basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    if (res[0].t !== -5 || res[1].t !== 4 || res[2].t !== null) throw new Error("trunc failed");
}
