import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/utcOffset.test.ts...");

/** 1. Base UTC offset across historical timezone shift and null handling */
test("1. Base UTC offset across historical timezone shift and null handling", () => {
    const df = $df.dataFrame([
        { date: "2011-12-29T00:00:00Z" }, // Samoa before shift
        { date: "2012-01-01T00:00:00Z" }, // Samoa after shift
        { date: null }
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("Pacific/Apia", { type: "base" }).alias("samoa_base")
    ]).toDicts() as any[];

    if (res[0].samoa_base !== -11 * 3600000) throw new Error("Samoa base offset before shift failed");
    if (res[1].samoa_base !== 13 * 3600000) throw new Error("Samoa base offset after shift failed");
    if (res[2].samoa_base !== null) throw new Error("null expected null");
});

/** 2. Base vs total DST offset in milliseconds */
test("2. Base vs total DST offset in milliseconds", () => {
    const df = $df.dataFrame([
        { date: "2026-07-01T00:00:00Z" } // NY Summer (DST)
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("America/New_York", { type: "base" }).alias("ny_base"),
        $df.col("date").dt.utcOffset("America/New_York", { type: "total" }).alias("ny_dst")
    ]).toDicts() as any[];

    if (res[0].ny_base !== -5 * 3600000) throw new Error("NY base offset failed");
    if (res[0].ny_dst !== -4 * 3600000) throw new Error("NY DST total offset failed");
});

/** 3. ISO-formatted UTC offset */
test("3. ISO-formatted UTC offset", () => {
    const df = $df.dataFrame([
        { date: "2026-07-01T00:00:00Z" } // NY Summer (DST)
    ], { date: $df.Date });

    const res = df.select([
        $df.col("date").dt.utcOffset("America/New_York", { type: "total", format: "iso" }).alias("ny_dst_iso")
    ]).toDicts() as any[];

    if (res[0].ny_dst_iso !== "-04:00") throw new Error("NY DST ISO failed");
});
