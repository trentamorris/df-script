import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/anyNull.test.ts...");

/** 1. anyNull returns true when at least one value is null */
{
    const df = $df.dataFrame([{ val: 1 }, { val: null }]);
    const res = df.select([$df.col("val").anyNull().alias("a")]).toDicts() as any[];
    if (res[0].a !== true) throw new Error("anyNull true failed");
}

/** 2. anyNull returns false when no values are null */
{
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }]);
    const res = df.select([$df.col("val").anyNull().alias("a")]).toDicts() as any[];
    if (res[0].a !== false) throw new Error("anyNull false failed");
}
