import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalHours.test.ts...");

/** 1. totalHours */
test("1. totalHours", () => {
    const df = $df.dataFrame([
        { dur: 3600000 },
        { dur: -3600000 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalHours().alias("h")]).toDicts() as any[];
    if (res[0].h !== 1.0) throw new Error("Expected 1 hour");
    if (res[1].h !== -1.0) throw new Error("Expected -1 hour");
    if (res[2].h !== null) throw new Error("Expected null");
});
