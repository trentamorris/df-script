import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/totalNanoseconds.test.ts...");

/** 1. totalNanoseconds */
test("1. totalNanoseconds", () => {
    const df = $df.dataFrame([
        { dur: 123456789 },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res[0].ns !== 123456789000000) throw new Error("Expected 123456789000000 ns");
    if (res[1].ns !== null) throw new Error("Expected null");
});

/** 2. Handles null and undefined values */
test("2. Handles null and undefined values", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: undefined }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res[0].ns !== null) throw new Error(`Expected null, got ${res[0].ns}`);
    if (res[1].ns !== null) throw new Error(`Expected null for undefined, got ${res[1].ns}`);
});

/** 3. Zero and negative durations */
test("3. Zero and negative durations", () => {
    const df = $df.dataFrame([
        { dur: 0 },
        { dur: -1 },
        { dur: -5 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res[0].ns !== 0) throw new Error(`Expected 0, got ${res[0].ns}`);
    if (res[1].ns !== -1000000) throw new Error(`Expected -1000000, got ${res[1].ns}`);
    if (res[2].ns !== -5000000) throw new Error(`Expected -5000000, got ${res[2].ns}`);
});

/** 4. Fractional and sub-unit durations */
test("4. Fractional and sub-unit durations", () => {
    const df = $df.dataFrame([
        { dur: 0.5 },
        { dur: 1.25 },
        { dur: 0.000001 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res[0].ns !== 500000) throw new Error(`Expected 500000, got ${res[0].ns}`);
    if (res[1].ns !== 1250000) throw new Error(`Expected 1250000, got ${res[1].ns}`);
    if (res[2].ns !== 1) throw new Error(`Expected 1, got ${res[2].ns}`);
});

/** 5. Large and multi-day durations */
test("5. Large and multi-day durations", () => {
    const oneDayMs = 86400000;
    const df = $df.dataFrame([
        { dur: oneDayMs },
        { dur: oneDayMs * 7 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res[0].ns !== oneDayMs * 1e6) throw new Error(`Expected ${oneDayMs * 1e6}, got ${res[0].ns}`);
    if (res[1].ns !== oneDayMs * 7 * 1e6) throw new Error(`Expected ${oneDayMs * 7 * 1e6}, got ${res[1].ns}`);
});

/** 6. NaN and Infinity handling */
test("6. NaN and Infinity handling", () => {
    const df = $df.dataFrame([
        { dur: NaN },
        { dur: Infinity },
        { dur: -Infinity }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (!Number.isNaN(res[0].ns)) throw new Error(`Expected NaN, got ${res[0].ns}`);
    if (res[1].ns !== Infinity) throw new Error(`Expected Infinity, got ${res[1].ns}`);
    if (res[2].ns !== -Infinity) throw new Error(`Expected -Infinity, got ${res[2].ns}`);
});

/** 7. Empty 0-row DataFrame */
test("7. Empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { dur: $df.Float64 });
    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 8. All-null column */
test("8. All-null column", () => {
    const df = $df.dataFrame([
        { dur: null },
        { dur: null },
        { dur: null }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res.length !== 3 || res.some(r => r.ns !== null)) {
        throw new Error(`Expected all null rows, got ${JSON.stringify(res)}`);
    }
});

/** 9. Mixed valid and null rows */
test("9. Mixed valid and null rows", () => {
    const df = $df.dataFrame([
        { dur: 1 },
        { dur: null },
        { dur: -2 },
        { dur: undefined },
        { dur: 0 }
    ], { dur: $df.Float64 });

    const res = df.select([$df.col("dur").dt.totalNanoseconds().alias("ns")]).toDicts() as any[];
    if (res[0].ns !== 1000000) throw new Error(`Row 0: expected 1000000, got ${res[0].ns}`);
    if (res[1].ns !== null) throw new Error(`Row 1: expected null, got ${res[1].ns}`);
    if (res[2].ns !== -2000000) throw new Error(`Row 2: expected -2000000, got ${res[2].ns}`);
    if (res[3].ns !== null) throw new Error(`Row 3: expected null, got ${res[3].ns}`);
    if (res[4].ns !== 0) throw new Error(`Row 4: expected 0, got ${res[4].ns}`);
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
        .withColumns($df.col("dur").dt.totalNanoseconds().alias("ns"))
        .filter($df.col("ns").gt(2000000))
        .toDicts() as any[];

    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].id !== 2 || res[0].ns !== 5000000) throw new Error(`Unexpected row 0: ${JSON.stringify(res[0])}`);
    if (res[1].id !== 4 || res[1].ns !== 10000000) throw new Error(`Unexpected row 1: ${JSON.stringify(res[1])}`);
});
