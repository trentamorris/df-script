import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/mod.test.ts...");

/** 1. mod basic behavior */
{
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: 10, b: 0 }, { a: null, b: 3 }]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    if (res[0].m !== 1 || res[1].m !== null || res[2].m !== null) throw new Error("mod failed");
}
