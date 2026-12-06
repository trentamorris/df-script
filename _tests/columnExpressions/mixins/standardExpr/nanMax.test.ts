import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/nanMax.test.ts...");

/** 1. nanMax basic behavior */
{
    const df1 = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 20 }]);
    const res1 = df1.select([$df.col("val").nanMax().alias("m")]).toDicts() as any[];
    if (!Number.isNaN(res1[0].m)) throw new Error("nanMax with NaN failed");

    const df2 = $df.dataFrame([{ val: 10 }, { val: 30 }, { val: 20 }]);
    const res2 = df2.select([$df.col("val").nanMax().alias("m")]).toDicts() as any[];
    if (res2[0].m !== 30) throw new Error("nanMax without NaN failed");
}
