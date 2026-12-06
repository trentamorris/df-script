import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/cosh.test.ts...");

/** 1. cosh basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").cosh().alias("c")]).toDicts() as any[];
    if (Math.abs(res[0].c - Math.cosh(-5.5)) > 1e-6 || Math.abs(res[1].c - Math.cosh(4.88)) > 1e-6 || res[2].c !== null) throw new Error("cosh failed");
}
