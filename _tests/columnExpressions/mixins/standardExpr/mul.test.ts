import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/mul.test.ts...");

/** 1. mul basic behavior */
{
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: -20, b: 5 }, { a: null, b: 3 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    if (res[0].m !== 30 || res[1].m !== -100 || res[2].m !== null) throw new Error("mul failed");
}
