import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/timestamp.test.ts...");

/** 1. timestamp in seconds */
test("1. timestamp in seconds", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const t0 = new Date("2026-05-25T10:37:16.123Z").getTime();
    const res = df.select([
        $df.col("ts").dt.timestamp("s").alias("epoch_s")
    ]).toDicts() as any[];

    if (res[0].epoch_s !== Math.floor(t0 / 1000)) throw new Error("timestamp s mismatch");
    if (res[1].epoch_s !== null) throw new Error("timestamp null mismatch");
});

/** 2. timestamp in milliseconds */
test("2. timestamp in milliseconds", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const t0 = new Date("2026-05-25T10:37:16.123Z").getTime();
    const res = df.select([
        $df.col("ts").dt.timestamp("ms").alias("epoch_ms")
    ]).toDicts() as any[];

    if (res[0].epoch_ms !== t0) throw new Error("timestamp ms mismatch");
    if (res[1].epoch_ms !== null) throw new Error("timestamp null mismatch");
});

/** 3. timestamp in microseconds */
test("3. timestamp in microseconds", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const t0 = new Date("2026-05-25T10:37:16.123Z").getTime();
    const res = df.select([
        $df.col("ts").dt.timestamp("us").alias("epoch_us")
    ]).toDicts() as any[];

    if (res[0].epoch_us !== BigInt(t0) * 1000n) throw new Error("timestamp us mismatch");
    if (res[1].epoch_us !== null) throw new Error("timestamp null mismatch");
});

/** 4. timestamp in nanoseconds */
test("4. timestamp in nanoseconds", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const t0 = new Date("2026-05-25T10:37:16.123Z").getTime();
    const res = df.select([
        $df.col("ts").dt.timestamp("ns").alias("epoch_ns")
    ]).toDicts() as any[];

    if (res[0].epoch_ns !== BigInt(t0) * 1000000n) throw new Error("timestamp ns mismatch");
    if (res[1].epoch_ns !== null) throw new Error("timestamp null mismatch");
});
