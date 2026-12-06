import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/hypot.test.ts...");

/** 1. hypot basic behavior */
{
    const df = $df.dataFrame([{ a: 3, b: 4 }, { a: null, b: 4 }]);
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    if (res[0].h !== 5 || res[1].h !== null) throw new Error("hypot failed");
}
