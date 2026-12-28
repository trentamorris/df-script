import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/millisecond.test.ts...");

/** 1. millisecond */
test("1. millisecond", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 123) throw new Error("Expected 123 ms");
    if (res[1].ms !== null) throw new Error("Expected null");
});
