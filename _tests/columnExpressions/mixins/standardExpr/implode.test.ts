import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/implode.test.ts...");

/** 1. implode basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").implode().alias("arr")]).toDicts() as any[];
    if (JSON.stringify(res[0].arr) !== JSON.stringify([10, 20, 30])) throw new Error("implode failed");
}
