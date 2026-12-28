import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/ordinalDay.test.ts...");

/** 1. ordinalDay */
test("1. ordinalDay", () => {
    const df = $df.dataFrame([
        { date: "2024-02-29" }, // Leap year 31 + 29 = 60
        { date: "2023-03-15" }, // Non-leap 31 + 28 + 15 = 74
        { date: null }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.ordinalDay().alias("ord")]).toDicts() as any[];
    if (res[0].ord !== 60) throw new Error("2024-02-29 expected ordinal 60");
    if (res[1].ord !== 74) throw new Error("2023-03-15 expected ordinal 74");
    if (res[2].ord !== null) throw new Error("null expected null");
});
