import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalHours.test.ts...");

/** 1. totalHours */
test("1. totalHours", () => {
    const df = $df.dataFrame([
        { dur: 3600000 },
        { dur: -3600000 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalHours().alias("h")]).toDicts() as any[];
    if (res[0].h !== 1.0) throw new Error("Expected 1 hour");
    if (res[1].h !== -1.0) throw new Error("Expected -1 hour");
    if (res[2].h !== null) throw new Error("Expected null");
});

/** 2. null and undefined values */
test("2. null and undefined values", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: undefined }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalHours().alias("h")]).toDicts() as any[];
    if (res[0].h !== null) throw new Error(`Expected null, got ${res[0].h}`);
    if (res[1].h !== null) throw new Error(`Expected null for undefined, got ${res[1].h}`);
});

/** 3. zero and fractional hours */
test("3. zero and fractional hours", () => {
    const df = $df.dataFrame([
        { dur: 0 },
        { dur: 1800000 },
        { dur: -5400000 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalHours().alias("h")]).toDicts() as any[];
    if (res[0].h !== 0) throw new Error(`Expected 0, got ${res[0].h}`);
    if (res[1].h !== 0.5) throw new Error(`Expected 0.5, got ${res[1].h}`);
    if (res[2].h !== -1.5) throw new Error(`Expected -1.5, got ${res[2].h}`);
});

/** 4. full day and negative durations */
test("4. full day and negative durations", () => {
    const df = $df.dataFrame([
        { dur: 86400000 },
        { dur: -86400000 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalHours().alias("h")]).toDicts() as any[];
    if (res[0].h !== 24) throw new Error(`Expected 24, got ${res[0].h}`);
    if (res[1].h !== -24) throw new Error(`Expected -24, got ${res[1].h}`);
});

/** 5. empty 0-row DataFrame */
test("5. empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { dur: $df.Float64 });
    const res = df.select([$df.col("dur").dt.totalHours().alias("h")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 6. all-null column */
test("6. all-null column", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: null },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalHours().alias("h")]).toDicts() as any[];
    if (res.length !== 3) throw new Error(`Expected 3 rows, got ${res.length}`);
    for (let i = 0; i < res.length; i++) {
        if (res[i].h !== null) throw new Error(`Row ${i}: expected null, got ${res[i].h}`);
    }
});

/** 7. mixed valid and null rows */
test("7. mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { dur: 7200000 },
        { dur: null },
        { dur: 3600000 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalHours().alias("h")]).toDicts() as any[];
    if (res[0].h !== 2) throw new Error(`Expected 2, got ${res[0].h}`);
    if (res[1].h !== null) throw new Error(`Expected null, got ${res[1].h}`);
    if (res[2].h !== 1) throw new Error(`Expected 1, got ${res[2].h}`);
    if (res[3].h !== null) throw new Error(`Expected null, got ${res[3].h}`);
});

/** 8. chaining with alias and withColumns */
test("8. chaining with alias and withColumns", () => {
    const df = $df.dataFrame([
        { dur: 3600000 },
        { dur: 10800000 }
    ], { dur: $df.Float64 });

    const res = df.withColumns([$df.col("dur").dt.totalHours().alias("hours")]).toDicts() as any[];
    if (res[0].dur !== 3600000 || res[0].hours !== 1) throw new Error(`Row 0 mismatch: ${JSON.stringify(res[0])}`);
    if (res[1].dur !== 10800000 || res[1].hours !== 3) throw new Error(`Row 1 mismatch: ${JSON.stringify(res[1])}`);
});
