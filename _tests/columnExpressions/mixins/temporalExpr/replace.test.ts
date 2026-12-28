import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/replace.test.ts...");

/** 1. replace */
test("1. replace", () => {
    const df = $df.dataFrame({
        ts: [
            "2024-02-29T23:45:15.123Z",
            null
        ]
    });

    const res = df.withColumns(
        $df.col("ts").dt.replace({ year: 2030, month: 12, day: 25, hour: 8, timeZone: "America/Chicago" }).alias("replaced_chicago")
    ).toDicts() as any[];

    if (res[0].replaced_chicago.getUTCFullYear() !== 2030) throw new Error("replace year failed");
    if (res[1].replaced_chicago !== null) throw new Error("replace null failed");
});
