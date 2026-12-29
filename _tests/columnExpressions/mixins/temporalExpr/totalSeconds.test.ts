import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalSeconds.test.ts...");

/** 1. totalSeconds */
test("1. totalSeconds", () => {
    const df = $df.dataFrame([
        { dur: 123456789 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res[0].s !== 123456.789) throw new Error("Expected 123456.789 s");
    if (res[1].s !== null) throw new Error("Expected null");
});

/** 2. Handles null and undefined values */
test("2. Handles null and undefined values", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: undefined }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res[0].s !== null) throw new Error(`Expected null, got ${res[0].s}`);
    if (res[1].s !== null) throw new Error(`Expected null for undefined, got ${res[1].s}`);
});

/** 3. Zero and negative durations */
test("3. Zero and negative durations", () => {
    const df = $df.dataFrame([
        { dur: 0 },
        { dur: -1000 },
        { dur: -2500 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res[0].s !== 0) throw new Error(`Expected 0, got ${res[0].s}`);
    if (res[1].s !== -1) throw new Error(`Expected -1, got ${res[1].s}`);
    if (res[2].s !== -2.5) throw new Error(`Expected -2.5, got ${res[2].s}`);
});

/** 4. Fractional and sub-unit durations */
test("4. Fractional and sub-unit durations", () => {
    const df = $df.dataFrame([
        { dur: 500 },
        { dur: 250 },
        { dur: 1 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res[0].s !== 0.5) throw new Error(`Expected 0.5, got ${res[0].s}`);
    if (res[1].s !== 0.25) throw new Error(`Expected 0.25, got ${res[1].s}`);
    if (res[2].s !== 0.001) throw new Error(`Expected 0.001, got ${res[2].s}`);
});

/** 5. Large and multi-day durations */
test("5. Large and multi-day durations", () => {
    const oneDayMs = 86400000;
    const df = $df.dataFrame([
        { dur: oneDayMs },
        { dur: oneDayMs * 365 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res[0].s !== 86400) throw new Error(`Expected 86400, got ${res[0].s}`);
    if (res[1].s !== 365 * 86400) throw new Error(`Expected ${365 * 86400}, got ${res[1].s}`);
});

/** 6. NaN and Infinity handling */
test("6. NaN and Infinity handling", () => {
    const df = $df.dataFrame([
        { dur: NaN },
        { dur: Infinity },
        { dur: -Infinity }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (!Number.isNaN(res[0].s)) throw new Error(`Expected NaN, got ${res[0].s}`);
    if (res[1].s !== Infinity) throw new Error(`Expected Infinity, got ${res[1].s}`);
    if (res[2].s !== -Infinity) throw new Error(`Expected -Infinity, got ${res[2].s}`);
});

/** 7. Empty 0-row DataFrame */
test("7. Empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { dur: $df.Float64 });
    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. All-null column */
test("8. All-null column", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: null },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res.length !== 3 || res.some(r => r.s !== null)) {
        throw new Error(`Expected all null rows, got ${JSON.stringify(res)}`);
    }
});

/** 9. Mixed valid and null rows */
test("9. Mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { dur: 1000 },
        { dur: null },
        { dur: -2000 },
        { dur: undefined },
        { dur: 0 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalSeconds().alias("s")]).toDicts() as any[];
    if (res[0].s !== 1) throw new Error(`Row 0: expected 1, got ${res[0].s}`);
    if (res[1].s !== null) throw new Error(`Row 1: expected null, got ${res[1].s}`);
    if (res[2].s !== -2) throw new Error(`Row 2: expected -2, got ${res[2].s}`);
    if (res[3].s !== null) throw new Error(`Row 3: expected null, got ${res[3].s}`);
    if (res[4].s !== 0) throw new Error(`Row 4: expected 0, got ${res[4].s}`);
});

/** 10. Chaining with alias, withColumns, and filter */
test("10. Chaining with alias, withColumns, and filter", () => {
    const df = $df.dataFrame([
        { id: 1, dur: 1000 },
        { id: 2, dur: 5000 },
        { id: 3, dur: null },
        { id: 4, dur: 10000 }
    ], { id: $df.Int32, dur: $df.Float64 });

    const res = df
        .withColumns($df.col("dur").dt.totalSeconds().alias("s"))
        .filter($df.col("s").gt(2))
        .toDicts() as any[];

    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].id !== 2 || res[0].s !== 5) throw new Error(`Unexpected row 0: ${JSON.stringify(res[0])}`);
    if (res[1].id !== 4 || res[1].s !== 10) throw new Error(`Unexpected row 1: ${JSON.stringify(res[1])}`);
});
