import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalMilliseconds.test.ts...");

/** 1. totalMilliseconds */
test("1. totalMilliseconds", () => {
    const df = $df.dataFrame([
        { dur: 123456789 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 123456789) throw new Error("Expected 123456789 ms");
    if (res[1].ms !== null) throw new Error("Expected null");
});
