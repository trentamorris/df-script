import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/minute.test.ts...");

/** 1. minute */
test("1. minute", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res[0].m !== 37) throw new Error("Expected minute 37");
    if (res[1].m !== null) throw new Error("Expected null");
});
