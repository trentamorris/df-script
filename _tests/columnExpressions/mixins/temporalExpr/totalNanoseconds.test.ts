import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalNanoseconds.test.ts...");

/** 1. totalNanoseconds */
test("1. totalNanoseconds", () => {
    const df = $df.dataFrame([
        { dur: 123456789 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res[0].ns !== 123456789000000) throw new Error("Expected 123456789000000 ns");
    if (res[1].ns !== null) throw new Error("Expected null");
});
