import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalMilliseconds.test.ts...");

/** 1. totalMilliseconds */
test("1. totalMilliseconds", () => {
    const df = $df.dataFrame([
        { dur: 123456789 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 123456789) throw new Error("Expected 123456789 ms");
    if (res[1].ms !== null) throw new Error("Expected null");
});

/** 2. Handles null and undefined values */
test("2. Handles null and undefined values", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: undefined }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== null) throw new Error(`Expected null, got ${res[0].ms}`);
    if (res[1].ms !== null) throw new Error(`Expected null for undefined, got ${res[1].ms}`);
});

/** 3. Zero and negative durations */
test("3. Zero and negative durations", () => {
    const df = $df.dataFrame([
        { dur: 0 },
        { dur: -1 },
        { dur: -5000 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 0) throw new Error(`Expected 0, got ${res[0].ms}`);
    if (res[1].ms !== -1) throw new Error(`Expected -1, got ${res[1].ms}`);
    if (res[2].ms !== -5000) throw new Error(`Expected -5000, got ${res[2].ms}`);
});

/** 4. Fractional and sub-unit durations */
test("4. Fractional and sub-unit durations", () => {
    const df = $df.dataFrame([
        { dur: 0.5 },
        { dur: 1.25 },
        { dur: 0.001 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 0.5) throw new Error(`Expected 0.5, got ${res[0].ms}`);
    if (res[1].ms !== 1.25) throw new Error(`Expected 1.25, got ${res[1].ms}`);
    if (res[2].ms !== 0.001) throw new Error(`Expected 0.001, got ${res[2].ms}`);
});

/** 5. Large and multi-day durations */
test("5. Large and multi-day durations", () => {
    const oneDayMs = 86400000;
    const df = $df.dataFrame([
        { dur: oneDayMs },
        { dur: oneDayMs * 365 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== oneDayMs) throw new Error(`Expected ${oneDayMs}, got ${res[0].ms}`);
    if (res[1].ms !== oneDayMs * 365) throw new Error(`Expected ${oneDayMs * 365}, got ${res[1].ms}`);
});

/** 6. NaN and Infinity handling */
test("6. NaN and Infinity handling", () => {
    const df = $df.dataFrame([
        { dur: NaN },
        { dur: Infinity },
        { dur: -Infinity }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (!Number.isNaN(res[0].ms)) throw new Error(`Expected NaN, got ${res[0].ms}`);
    if (res[1].ms !== Infinity) throw new Error(`Expected Infinity, got ${res[1].ms}`);
    if (res[2].ms !== -Infinity) throw new Error(`Expected -Infinity, got ${res[2].ms}`);
});

/** 7. Empty 0-row DataFrame */
test("7. Empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { dur: $df.Float64 });
    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. All-null column */
test("8. All-null column", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: null },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res.length !== 3 || res.some(r => r.ms !== null)) {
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

    const res = df.select([$df.col("dur").dt.totalMilliseconds().alias("ms")]).toDicts() as any[];
    if (res[0].ms !== 10) throw new Error(`Row 0: expected 10, got ${res[0].ms}`);
    if (res[1].ms !== null) throw new Error(`Row 1: expected null, got ${res[1].ms}`);
    if (res[2].ms !== -20) throw new Error(`Row 2: expected -20, got ${res[2].ms}`);
    if (res[3].ms !== null) throw new Error(`Row 3: expected null, got ${res[3].ms}`);
    if (res[4].ms !== 0) throw new Error(`Row 4: expected 0, got ${res[4].ms}`);
});

/** 10. Chaining with alias, withColumns, and filter */
test("10. Chaining with alias, withColumns, and filter", () => {
    const df = $df.dataFrame([
        { id: 1, dur: 100 },
        { id: 2, dur: 500 },
        { id: 3, dur: null },
        { id: 4, dur: 1000 }
    ], { id: $df.Int32, dur: $df.Float64 });

    const res = df
        .withColumns($df.col("dur").dt.totalMilliseconds().alias("ms"))
        .filter($df.col("ms").gt(200))
        .toDicts() as any[];

    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].id !== 2 || res[0].ms !== 500) throw new Error(`Unexpected row 0: ${JSON.stringify(res[0])}`);
    if (res[1].id !== 4 || res[1].ms !== 1000) throw new Error(`Unexpected row 1: ${JSON.stringify(res[1])}`);
});
