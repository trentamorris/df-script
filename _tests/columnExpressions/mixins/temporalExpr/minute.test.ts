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

/** 2. null, undefined, and Invalid Date */
test("2. null, undefined, and Invalid Date", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: undefined },
        { ts: new Date(NaN) }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res[0].m !== null) throw new Error(`Expected null, got ${res[0].m}`);
    if (res[1].m !== null) throw new Error(`Expected null for undefined, got ${res[1].m}`);
    if (res[2].m !== null) throw new Error(`Expected null for Invalid Date, got ${res[2].m}`);
});

/** 3. epoch (1970-01-01T00:00:00Z) */
test("3. epoch (1970-01-01T00:00:00Z)", () => {
    const df = $df.dataFrame([
        { ts: "1970-01-01T00:00:00.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res[0].m !== 0) throw new Error(`Expected 0, got ${res[0].m}`);
});

/** 4. pre-1970 date */
test("4. pre-1970 date", () => {
    const df = $df.dataFrame([
        { ts: "1969-12-31T18:45:00.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res[0].m !== 45) throw new Error(`Expected 45, got ${res[0].m}`);
});

/** 5. leap day (2024-02-29) */
test("5. leap day (2024-02-29)", () => {
    const df = $df.dataFrame([
        { ts: "2024-02-29T12:29:00.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res[0].m !== 29) throw new Error(`Expected 29, got ${res[0].m}`);
});

/** 6. midnight and end-of-day */
test("6. midnight and end-of-day", () => {
    const df = $df.dataFrame([
        { ts: "2026-06-15T00:00:00.000Z" },
        { ts: "2026-06-15T23:59:59.999Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res[0].m !== 0) throw new Error(`Expected 0, got ${res[0].m}`);
    if (res[1].m !== 59) throw new Error(`Expected 59, got ${res[1].m}`);
});

/** 7. empty 0-row DataFrame */
test("7. empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { ts: $df.Datetime });
    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. all-null column */
test("8. all-null column", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].m !== null || res[1].m !== null) throw new Error("Expected all nulls");
});

/** 9. mixed valid and null rows */
test("9. mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { ts: "2026-01-01T01:05:00.000Z" },
        { ts: null },
        { ts: "2026-01-01T05:55:00.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.minute().alias("m")]).toDicts() as any[];
    if (res[0].m !== 5) throw new Error(`Expected 5, got ${res[0].m}`);
    if (res[1].m !== null) throw new Error(`Expected null, got ${res[1].m}`);
    if (res[2].m !== 55) throw new Error(`Expected 55, got ${res[2].m}`);
});

/** 10. chaining with alias and withColumns */
test("10. chaining with alias and withColumns", () => {
    const df = $df.dataFrame([
        { id: 1, ts: "2026-05-25T08:15:00.000Z" }
    ], { id: $df.Int32, ts: $df.Datetime });

    const res = df.withColumns([$df.col("ts").dt.minute().alias("min")]).toDicts() as any[];
    if (res[0].id !== 1 || res[0].min !== 15) throw new Error(`Row mismatch: ${JSON.stringify(res[0])}`);
});
