import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/radians.test.ts...");

/** 1. radians basic behavior */
{
    const df = $df.dataFrame([{ val: 180 }, { val: null }]);
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    if (Math.abs(res[0].r - Math.PI) > 1e-6 || res[1].r !== null) throw new Error("radians failed");
}
