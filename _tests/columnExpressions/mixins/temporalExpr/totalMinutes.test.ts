import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalMinutes.test.ts...");

/** 1. totalMinutes */
test("1. totalMinutes", () => {
    const df = $df.dataFrame([
        { dur: 60000 },
        { dur: -3600000 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (res[0].m !== 1) throw new Error("Expected 1 min");
    if (res[1].m !== -60) throw new Error("Expected -60 min");
    if (res[2].m !== null) throw new Error("Expected null");
});

/** 2. Handles null and undefined values */
test("2. Handles null and undefined values", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: undefined }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (res[0].m !== null) throw new Error(`Expected null, got ${res[0].m}`);
    if (res[1].m !== null) throw new Error(`Expected null for undefined, got ${res[1].m}`);
});

/** 3. Zero and negative durations */
test("3. Zero and negative durations", () => {
    const df = $df.dataFrame([
        { dur: 0 },
        { dur: -60000 },
        { dur: -150000 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (res[0].m !== 0) throw new Error(`Expected 0, got ${res[0].m}`);
    if (res[1].m !== -1) throw new Error(`Expected -1, got ${res[1].m}`);
    if (res[2].m !== -2.5) throw new Error(`Expected -2.5, got ${res[2].m}`);
});

/** 4. Fractional and sub-unit durations */
test("4. Fractional and sub-unit durations", () => {
    const df = $df.dataFrame([
        { dur: 30000 },
        { dur: 15000 },
        { dur: 6000 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (res[0].m !== 0.5) throw new Error(`Expected 0.5, got ${res[0].m}`);
    if (res[1].m !== 0.25) throw new Error(`Expected 0.25, got ${res[1].m}`);
    if (res[2].m !== 0.1) throw new Error(`Expected 0.1, got ${res[2].m}`);
});

/** 5. Large and multi-day durations */
test("5. Large and multi-day durations", () => {
    const oneDayMs = 86400000;
    const df = $df.dataFrame([
        { dur: oneDayMs },
        { dur: oneDayMs * 7 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (res[0].m !== 1440) throw new Error(`Expected 1440, got ${res[0].m}`);
    if (res[1].m !== 10080) throw new Error(`Expected 10080, got ${res[1].m}`);
});

/** 6. NaN and Infinity handling */
test("6. NaN and Infinity handling", () => {
    const df = $df.dataFrame([
        { dur: NaN },
        { dur: Infinity },
        { dur: -Infinity }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (!Number.isNaN(res[0].m)) throw new Error(`Expected NaN, got ${res[0].m}`);
    if (res[1].m !== Infinity) throw new Error(`Expected Infinity, got ${res[1].m}`);
    if (res[2].m !== -Infinity) throw new Error(`Expected -Infinity, got ${res[2].m}`);
});

/** 7. Empty 0-row DataFrame */
test("7. Empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { dur: $df.Float64 });
    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. All-null column */
test("8. All-null column", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: null },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (res.length !== 3 || res.some(r => r.m !== null)) {
        throw new Error(`Expected all null rows, got ${JSON.stringify(res)}`);
    }
});

/** 9. Mixed valid and null rows */
test("9. Mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { dur: 60000 },
        { dur: null },
        { dur: -120000 },
        { dur: undefined },
        { dur: 0 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalMinutes().alias("m")]).toDicts() as any[];
    if (res[0].m !== 1) throw new Error(`Row 0: expected 1, got ${res[0].m}`);
    if (res[1].m !== null) throw new Error(`Row 1: expected null, got ${res[1].m}`);
    if (res[2].m !== -2) throw new Error(`Row 2: expected -2, got ${res[2].m}`);
    if (res[3].m !== null) throw new Error(`Row 3: expected null, got ${res[3].m}`);
    if (res[4].m !== 0) throw new Error(`Row 4: expected 0, got ${res[4].m}`);
});

/** 10. Chaining with alias, withColumns, and filter */
test("10. Chaining with alias, withColumns, and filter", () => {
    const df = $df.dataFrame([
        { id: 1, dur: 60000 },
        { id: 2, dur: 300000 },
        { id: 3, dur: null },
        { id: 4, dur: 600000 }
    ], { id: $df.Int32, dur: $df.Float64 });

    const res = df
        .withColumns($df.col("dur").dt.totalMinutes().alias("m"))
        .filter($df.col("m").gt(2))
        .toDicts() as any[];

    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].id !== 2 || res[0].m !== 5) throw new Error(`Unexpected row 0: ${JSON.stringify(res[0])}`);
    if (res[1].id !== 4 || res[1].m !== 10) throw new Error(`Unexpected row 1: ${JSON.stringify(res[1])}`);
});
