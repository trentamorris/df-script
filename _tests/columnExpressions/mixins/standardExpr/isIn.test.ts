import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/isIn.test.ts...");

/** 1. isIn basic behavior */
{
    const df = $df.dataFrame([{ val: 10 }, { val: 25 }, { val: null }]);
    const res = df.select([$df.col("val").isIn([10, 20, 30]).alias("i")]).toDicts() as any[];
    if (res[0].i !== true || res[1].i !== false || res[2].i !== null) throw new Error("isIn failed");
}

/** 2. isIn NaN membership */
{
    // NaN membership: In canonical sets (like Polars), NaN in collection matches NaN in column
    const dfNaN = $df.dataFrame([{ val: NaN }, { val: 10 }, { val: null }]);
    const resNaN = dfNaN.select([$df.col("val").isIn([NaN, 20]).alias("i")]).toDicts() as any[];
    if (resNaN[0].i !== true || resNaN[1].i !== false || resNaN[2].i !== null) throw new Error("isIn with NaN failed");
}
