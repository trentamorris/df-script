import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/allNull.test.ts...");

/** 1. allNull returns true when all values are null */
{
    const df = $df.dataFrame([{ val: null }, { val: null }]);
    const res = df.select([$df.col("val").allNull().alias("a")]).toDicts() as any[];
    if (res[0].a !== true) throw new Error("allNull true failed");
}

/** 2. allNull returns false when any value is non-null */
{
    const df = $df.dataFrame([{ val: 1 }, { val: null }]);
    const res = df.select([$df.col("val").allNull().alias("a")]).toDicts() as any[];
    if (res[0].a !== false) throw new Error("allNull false failed");
}
