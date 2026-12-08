import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/nanMax.test.ts...");

/** 1. nanMax propagates NaN when present */
{
    const df = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 20 }]);
    const res = df.select([$df.col("val").nanMax().alias("m")]).toDicts() as any[];
    if (!Number.isNaN(res[0].m)) throw new Error("nanMax with NaN failed");
}

/** 2. nanMax returns maximum when no NaN is present */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 30 }, { val: 20 }]);
    const res = df.select([$df.col("val").nanMax().alias("m")]).toDicts() as any[];
    if (res[0].m !== 30) throw new Error("nanMax without NaN failed");
}
