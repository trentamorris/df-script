import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/second.test.ts...");

/** 1. second */
test("1. second", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: "2026-12-31T23:59:59.999Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 16) throw new Error("Expected second 16");
    if (res[1].s !== 59) throw new Error("Expected second 59");
    if (res[2].s !== null) throw new Error("Expected null");
});

/** 2. null, undefined, and Invalid Date */
test("2. null, undefined, and Invalid Date", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: undefined },
        { ts: new Date(NaN) }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== null) throw new Error(`Expected null, got ${res[0].s}`);
    if (res[1].s !== null) throw new Error(`Expected null for undefined, got ${res[1].s}`);
    if (res[2].s !== null) throw new Error(`Expected null for Invalid Date, got ${res[2].s}`);
});

/** 3. epoch (1970-01-01T00:00:00Z) */
test("3. epoch (1970-01-01T00:00:00Z)", () => {
    const df = $df.dataFrame([
        { ts: "1970-01-01T00:00:00.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 0) throw new Error(`Expected 0, got ${res[0].s}`);
});

/** 4. pre-1970 date */
test("4. pre-1970 date", () => {
    const df = $df.dataFrame([
        { ts: "1969-12-31T23:59:42.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 42) throw new Error(`Expected 42, got ${res[0].s}`);
});

/** 5. leap day (2024-02-29) */
test("5. leap day (2024-02-29)", () => {
    const df = $df.dataFrame([
        { ts: "2024-02-29T12:34:29.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 29) throw new Error(`Expected 29, got ${res[0].s}`);
});

/** 6. midnight and end-of-day */
test("6. midnight and end-of-day", () => {
    const df = $df.dataFrame([
        { ts: "2026-06-15T00:00:00.000Z" },
        { ts: "2026-06-15T23:59:59.999Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 0) throw new Error(`Expected 0, got ${res[0].s}`);
    if (res[1].s !== 59) throw new Error(`Expected 59, got ${res[1].s}`);
});

/** 7. empty 0-row DataFrame */
test("7. empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { ts: $df.Datetime });
    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. all-null column */
test("8. all-null column", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].s !== null || res[1].s !== null) throw new Error("Expected all nulls");
});

/** 9. mixed valid and null rows */
test("9. mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { ts: "2026-01-01T00:00:05.000Z" },
        { ts: null },
        { ts: "2026-01-01T00:00:55.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 5) throw new Error(`Expected 5, got ${res[0].s}`);
    if (res[1].s !== null) throw new Error(`Expected null, got ${res[1].s}`);
    if (res[2].s !== 55) throw new Error(`Expected 55, got ${res[2].s}`);
});

/** 10. chaining with alias and withColumns */
test("10. chaining with alias and withColumns", () => {
    const df = $df.dataFrame([
        { id: 1, ts: "2026-05-25T08:09:44.000Z" }
    ], { id: $df.Int32, ts: $df.Datetime });

    const res = df.withColumns([$df.col("ts").dt.second().alias("sec")]).toDicts() as any[];
    if (res[0].id !== 1 || res[0].sec !== 44) throw new Error(`Row mismatch: ${JSON.stringify(res[0])}`);
});
