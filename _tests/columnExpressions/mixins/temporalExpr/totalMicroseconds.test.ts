import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalMicroseconds.test.ts...");

/** 1. totalMicroseconds */
test("1. totalMicroseconds", () => {
    const df = $df.dataFrame([
        { dur: 123456789 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res[0].us !== 123456789000) throw new Error("Expected 123456789000 us");
    if (res[1].us !== null) throw new Error("Expected null");
});
