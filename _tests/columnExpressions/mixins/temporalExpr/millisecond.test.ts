import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/millisecond.test.ts...");

/** 1. millisecond */
test("1. millisecond", () => {
    const df = $df.dataFrame([
        { ts: "2026-05-25T10:37:16.123Z" },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 123) throw new Error("Expected 123 ms");
    if (res[1].ms !== null) throw new Error("Expected null");
});

/** 2. null, undefined, and Invalid Date */
test("2. null, undefined, and Invalid Date", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: undefined },
        { ts: new Date(NaN) }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== null) throw new Error(`Expected null, got ${res[0].ms}`);
    if (res[1].ms !== null) throw new Error(`Expected null for undefined, got ${res[1].ms}`);
    if (res[2].ms !== null) throw new Error(`Expected null for Invalid Date, got ${res[2].ms}`);
});

/** 3. epoch (1970-01-01T00:00:00Z) */
test("3. epoch (1970-01-01T00:00:00Z)", () => {
    const df = $df.dataFrame([
        { ts: "1970-01-01T00:00:00.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 0) throw new Error(`Expected 0, got ${res[0].ms}`);
});

/** 4. pre-1970 date */
test("4. pre-1970 date", () => {
    const df = $df.dataFrame([
        { ts: "1969-12-31T23:59:59.456Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 456) throw new Error(`Expected 456, got ${res[0].ms}`);
});

/** 5. leap day (2024-02-29) */
test("5. leap day (2024-02-29)", () => {
    const df = $df.dataFrame([
        { ts: "2024-02-29T12:34:56.789Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 789) throw new Error(`Expected 789, got ${res[0].ms}`);
});

/** 6. midnight and end-of-day */
test("6. midnight and end-of-day", () => {
    const df = $df.dataFrame([
        { ts: "2026-06-15T00:00:00.000Z" },
        { ts: "2026-06-15T23:59:59.999Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 0) throw new Error(`Expected 0, got ${res[0].ms}`);
    if (res[1].ms !== 999) throw new Error(`Expected 999, got ${res[1].ms}`);
});

/** 7. empty 0-row DataFrame */
test("7. empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { ts: $df.Datetime });
    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. all-null column */
test("8. all-null column", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].ms !== null || res[1].ms !== null) throw new Error("Expected all nulls");
});

/** 9. mixed valid and null rows */
test("9. mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { ts: "2026-01-01T00:00:00.010Z" },
        { ts: null },
        { ts: "2026-01-01T00:00:00.990Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.millisecond().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 10) throw new Error(`Expected 10, got ${res[0].ms}`);
    if (res[1].ms !== null) throw new Error(`Expected null, got ${res[1].ms}`);
    if (res[2].ms !== 990) throw new Error(`Expected 990, got ${res[2].ms}`);
});

/** 10. chaining with alias and withColumns */
test("10. chaining with alias and withColumns", () => {
    const df = $df.dataFrame([
        { id: 1, ts: "2026-05-25T08:09:10.321Z" }
    ], { id: $df.Int32, ts: $df.Datetime });

    const res = df.withColumns([$df.col("ts").dt.millisecond().alias("millis")]).toDicts() as any[];
    if (res[0].id !== 1 || res[0].millis !== 321) throw new Error(`Row mismatch: ${JSON.stringify(res[0])}`);
});
