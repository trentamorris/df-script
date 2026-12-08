import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/any.test.ts...");

/** 1. any returns true when at least one element is true */
{
    const df = $df.dataFrame([{ val: false }, { val: true }, { val: false }]);
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    if (res[0].a !== true) throw new Error("any failed");
}

/** 2. any returns false when all elements are false */
{
    const df = $df.dataFrame([{ val: false }, { val: false }]);
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    if (res[0].a !== false) throw new Error("any 2 failed");
}
