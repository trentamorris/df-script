import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/time.test.ts...");

/** 1. time */
test("1. time", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res[0].t !== "10:37:16.123") throw new Error("time extraction mismatch: " + res[0].t);
    if (res[1].t !== null) throw new Error("null expected null");
});

/** 2. null, undefined, and Invalid Date */
test("2. null, undefined, and Invalid Date", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: undefined },
        { ts: new Date(NaN) }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res[0].t !== null) throw new Error(`Expected null, got ${res[0].t}`);
    if (res[1].t !== null) throw new Error(`Expected null for undefined, got ${res[1].t}`);
    if (res[2].t !== null) throw new Error(`Expected null for Invalid Date, got ${res[2].t}`);
});

/** 3. epoch (1970-01-01T00:00:00Z) */
test("3. epoch (1970-01-01T00:00:00Z)", () => {
    const df = $df.dataFrame([
        { ts: "1970-01-01T00:00:00.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res[0].t !== "00:00:00.000") throw new Error(`Expected 00:00:00.000, got ${res[0].t}`);
});

/** 4. pre-1970 date */
test("4. pre-1970 date", () => {
    const df = $df.dataFrame([
        { ts: "1969-12-31T23:59:59.500Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res[0].t !== "23:59:59.500") throw new Error(`Expected 23:59:59.500, got ${res[0].t}`);
});

/** 5. leap day (2024-02-29) */
test("5. leap day (2024-02-29)", () => {
    const df = $df.dataFrame([
        { ts: "2024-02-29T12:34:56.789Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res[0].t !== "12:34:56.789") throw new Error(`Expected 12:34:56.789, got ${res[0].t}`);
});

/** 6. midnight and end-of-day */
test("6. midnight and end-of-day", () => {
    const df = $df.dataFrame([
        { ts: "2026-06-15T00:00:00.000Z" },
        { ts: "2026-06-15T23:59:59.999Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res[0].t !== "00:00:00.000") throw new Error(`Expected 00:00:00.000, got ${res[0].t}`);
    if (res[1].t !== "23:59:59.999") throw new Error(`Expected 23:59:59.999, got ${res[1].t}`);
});

/** 7. empty 0-row DataFrame */
test("7. empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { ts: $df.Datetime });
    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. all-null column */
test("8. all-null column", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].t !== null || res[1].t !== null) throw new Error("Expected all nulls");
});

/** 9. mixed valid and null rows */
test("9. mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { ts: "2026-01-01T01:02:03.004Z" },
        { ts: null },
        { ts: "2026-01-01T05:06:07.008Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.time().alias("t")]).toDicts() as any[];
    if (res[0].t !== "01:02:03.004") throw new Error(`Expected 01:02:03.004, got ${res[0].t}`);
    if (res[1].t !== null) throw new Error(`Expected null, got ${res[1].t}`);
    if (res[2].t !== "05:06:07.008") throw new Error(`Expected 05:06:07.008, got ${res[2].t}`);
});

/** 10. chaining with alias and withColumns */
test("10. chaining with alias and withColumns", () => {
    const df = $df.dataFrame([
        { id: 1, ts: "2026-05-25T08:09:10.011Z" }
    ], { id: $df.Int32, ts: $df.Datetime });

    const res = df.withColumns([$df.col("ts").dt.time().alias("timeStr")]).toDicts() as any[];
    if (res[0].id !== 1 || res[0].timeStr !== "08:09:10.011") throw new Error(`Row mismatch: ${JSON.stringify(res[0])}`);
});
