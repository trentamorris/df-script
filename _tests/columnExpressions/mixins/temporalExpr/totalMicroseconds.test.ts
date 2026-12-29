import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalMicroseconds.test.ts...");

/** 1. totalMicroseconds */
test("1. totalMicroseconds", () => {
    const df = $df.dataFrame([
        { dur: 123456789 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res[0].us !== 123456789000) throw new Error("Expected 123456789000 us");
    if (res[1].us !== null) throw new Error("Expected null");
});

/** 2. Handles null and undefined values */
test("2. Handles null and undefined values", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: undefined }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res[0].us !== null) throw new Error(`Expected null, got ${res[0].us}`);
    if (res[1].us !== null) throw new Error(`Expected null for undefined, got ${res[1].us}`);
});

/** 3. Zero and negative durations */
test("3. Zero and negative durations", () => {
    const df = $df.dataFrame([
        { dur: 0 },
        { dur: -1 },
        { dur: -5000 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res[0].us !== 0) throw new Error(`Expected 0, got ${res[0].us}`);
    if (res[1].us !== -1000) throw new Error(`Expected -1000, got ${res[1].us}`);
    if (res[2].us !== -5000000) throw new Error(`Expected -5000000, got ${res[2].us}`);
});

/** 4. Fractional and sub-unit durations */
test("4. Fractional and sub-unit durations", () => {
    const df = $df.dataFrame([
        { dur: 0.5 },
        { dur: 1.25 },
        { dur: 0.001 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res[0].us !== 500) throw new Error(`Expected 500, got ${res[0].us}`);
    if (res[1].us !== 1250) throw new Error(`Expected 1250, got ${res[1].us}`);
    if (res[2].us !== 1) throw new Error(`Expected 1, got ${res[2].us}`);
});

/** 5. Large and multi-day durations */
test("5. Large and multi-day durations", () => {
    const oneDayMs = 86400000;
    const df = $df.dataFrame([
        { dur: oneDayMs },
        { dur: oneDayMs * 365 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res[0].us !== 86400000000) throw new Error(`Expected 86400000000, got ${res[0].us}`);
    if (res[1].us !== 365 * 86400000000) throw new Error(`Expected ${365 * 86400000000}, got ${res[1].us}`);
});

/** 6. NaN and Infinity handling */
test("6. NaN and Infinity handling", () => {
    const df = $df.dataFrame([
        { dur: NaN },
        { dur: Infinity },
        { dur: -Infinity }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (!Number.isNaN(res[0].us)) throw new Error(`Expected NaN, got ${res[0].us}`);
    if (res[1].us !== Infinity) throw new Error(`Expected Infinity, got ${res[1].us}`);
    if (res[2].us !== -Infinity) throw new Error(`Expected -Infinity, got ${res[2].us}`);
});

/** 7. Empty 0-row DataFrame */
test("7. Empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { dur: $df.Float64 });
    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. All-null column */
test("8. All-null column", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: null },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res.length !== 3 || res.some(r => r.us !== null)) {
        throw new Error(`Expected all null rows, got ${JSON.stringify(res)}`);
    }
});

/** 9. Mixed valid and null rows */
test("9. Mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { dur: 10 },
        { dur: null },
        { dur: -20 },
        { dur: undefined },
        { dur: 0 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMicroseconds().alias("us")]).toDicts() as any[];
    if (res[0].us !== 10000) throw new Error(`Row 0: expected 10000, got ${res[0].us}`);
    if (res[1].us !== null) throw new Error(`Row 1: expected null, got ${res[1].us}`);
    if (res[2].us !== -20000) throw new Error(`Row 2: expected -20000, got ${res[2].us}`);
    if (res[3].us !== null) throw new Error(`Row 3: expected null, got ${res[3].us}`);
    if (res[4].us !== 0) throw new Error(`Row 4: expected 0, got ${res[4].us}`);
});

/** 10. Chaining with alias, withColumns, and filter */
test("10. Chaining with alias, withColumns, and filter", () => {
    const df = $df.dataFrame([
        { id: 1, dur: 1 },
        { id: 2, dur: 5 },
        { id: 3, dur: null },
        { id: 4, dur: 10 }
    ], { id: $df.Int32, dur: $df.Float64 });

    const res = df
        .withColumns($df.col("dur").dt.totalMicroseconds().alias("us"))
        .filter($df.col("us").gt(2000))
        .toDicts() as any[];

    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].id !== 2 || res[0].us !== 5000) throw new Error(`Unexpected row 0: ${JSON.stringify(res[0])}`);
    if (res[1].id !== 4 || res[1].us !== 10000) throw new Error(`Unexpected row 1: ${JSON.stringify(res[1])}`);
});
