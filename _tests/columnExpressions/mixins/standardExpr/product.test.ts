import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/product.test.ts...");

/** 1. product basic behavior */
{
    const df = $df.dataFrame([{ val: 2 }, { val: 3 }, { val: 4 }]);
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    if (res[0].p !== 24) throw new Error("product failed: " + res[0].p);
}
