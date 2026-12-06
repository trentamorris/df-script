import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/log1p.test.ts...");

/** 1. log1p basic behavior */
{
    const df = $df.dataFrame([{ val: 0 }, { val: 2 }, { val: null }]);
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    if (res[0].l !== 0 || Math.abs(res[1].l - Math.log1p(2)) > 1e-6 || res[2].l !== null) throw new Error("log1p failed");
}
