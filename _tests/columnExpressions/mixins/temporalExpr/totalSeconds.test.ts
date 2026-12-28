import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalSeconds.test.ts...");

/** 1. totalSeconds */
test("1. totalSeconds", () => {
    const df = $df.dataFrame([
        { dur: 123456789 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res[0].s !== 123456.789) throw new Error("Expected 123456.789 s");
    if (res[1].s !== null) throw new Error("Expected null");
});
