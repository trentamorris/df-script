import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/hour.test.ts...");

/** 1. hour */
test("1. hour", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: "2026-06-01T00:00:00.000Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([
        $df.col("ts").dt.hour().alias("h_utc"),
        $df.col("ts").dt.hour("Asia/Tokyo").alias("h_tokyo"),
        $df.col("ts").dt.hour("America/New_York").alias("h_ny")
    ]).toDicts() as any[];

    if (res[0].h_utc !== 10) throw new Error("Expected UTC hour 10");
    if (res[1].h_tokyo !== 9) throw new Error("Expected Tokyo hour 9");
    if (res[1].h_ny !== 20) throw new Error("Expected NY hour 20");
    if (res[2].h_utc !== null) throw new Error("Expected null for null ts");
});
