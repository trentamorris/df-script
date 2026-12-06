import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/rowNumber.test.ts...");

/** 1. rowNumber basic behavior */
{
    const df = $df.dataFrame([{ val: "a" }, { val: "b" }, { val: "c" }]);
    const res = df.withColumns([$df.col("val").rowNumber().alias("rn")]).toDicts() as any[];
    if (Number(res[0].rn) !== 1 || Number(res[1].rn) !== 2 || Number(res[2].rn) !== 3) {
        throw new Error("rowNumber failed: " + JSON.stringify(res));
    }
}
