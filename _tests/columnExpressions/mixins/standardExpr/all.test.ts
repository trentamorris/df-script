import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/all.test.ts...");

/** 1. all returns false when any element is false */
{
    const df = $df.dataFrame([{ val: true }, { val: true }, { val: false }]);
    const res = df.select([$df.col("val").all().alias("a")]).toDicts() as any[];
    if (res[0].a !== false) throw new Error("all failed");
}

/** 2. all returns true when all elements are true */
{
    const df = $df.dataFrame([{ val: true }, { val: true }]);
    const res = df.select([$df.col("val").all().alias("a")]).toDicts() as any[];
    if (res[0].a !== true) throw new Error("all 2 failed");
}
