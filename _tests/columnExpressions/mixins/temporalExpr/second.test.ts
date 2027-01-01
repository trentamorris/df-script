import { test } from "../../../testHelper";
import { $df } from "df-script";


test("second", () => {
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

test("null, undefined, and Invalid Date", () => {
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

test("epoch (1970-01-01T00:00:00Z)", () => {
    const df = $df.dataFrame([
        { ts: "1970-01-01T00:00:00.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 0) throw new Error(`Expected 0, got ${res[0].s}`);
});

test("pre-1970 date", () => {
    const df = $df.dataFrame([
        { ts: "1969-12-31T23:59:42.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 42) throw new Error(`Expected 42, got ${res[0].s}`);
});

test("leap day (2024-02-29)", () => {
    const df = $df.dataFrame([
        { ts: "2024-02-29T12:34:29.000Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 29) throw new Error(`Expected 29, got ${res[0].s}`);
});

test("midnight and end-of-day", () => {
    const df = $df.dataFrame([
        { ts: "2026-06-15T00:00:00.000Z" },
        { ts: "2026-06-15T23:59:59.999Z" }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res[0].s !== 0) throw new Error(`Expected 0, got ${res[0].s}`);
    if (res[1].s !== 59) throw new Error(`Expected 59, got ${res[1].s}`);
});

test("empty 0-row DataFrame", () => {
    const df = $df.dataFrame([], { ts: $df.Datetime });
    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

test("all-null column", () => {
    const df = $df.dataFrame([
        { ts: null },
        { ts: null }
    ], { ts: $df.Datetime });

    const res = df.select([$df.col("ts").dt.second().alias("s")]).toDicts() as any[];
    if (res.length !== 2) throw new Error(`Expected 2 rows, got ${res.length}`);
    if (res[0].s !== null || res[1].s !== null) throw new Error("Expected all nulls");
});

test("mixed valid and null rows", () => {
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

test("chaining with alias and withColumns", () => {
    const df = $df.dataFrame([
        { id: 1, ts: "2026-05-25T08:09:44.000Z" }
    ], { id: $df.Int32, ts: $df.Datetime });

    const res = df.withColumns([$df.col("ts").dt.second().alias("sec")]).toDicts() as any[];
    if (res[0].id !== 1 || res[0].sec !== 44) throw new Error(`Row mismatch: ${JSON.stringify(res[0])}`);
});
