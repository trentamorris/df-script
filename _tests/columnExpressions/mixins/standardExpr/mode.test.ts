import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/mode.test.ts...");

/** 1. mode basic behavior */
{
    const df = $df.dataFrame([{ val: "apple" }, { val: "banana" }, { val: "apple" }]);
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    if (res[0].m.length !== 1 || res[0].m[0] !== "apple") throw new Error("mode failed");
}
