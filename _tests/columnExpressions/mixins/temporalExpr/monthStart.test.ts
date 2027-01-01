import { test } from "../../../testHelper";
import { $df } from "df-script";


test("monthStart", () => {
    const df = $df.dataFrame([
        { date: "2024-02-29" },
        { date: "2023-03-15" },
        { date: null }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.monthStart().alias("m_start")]).toDicts() as any[];
    if (res[0].m_start.toISOString() !== "2024-02-01T00:00:00.000Z") throw new Error("Expected 2024-02-01");
    if (res[1].m_start.toISOString() !== "2023-03-01T00:00:00.000Z") throw new Error("Expected 2023-03-01");
    if (res[2].m_start !== null) throw new Error("Expected null");
});

test("monthStart handles undefined and Invalid Date as null", () => {
    const df = $df.dataFrame([
        { date: undefined },
        { date: new Date("invalid") }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.monthStart().alias("m_start")]).toDicts() as any[];
    if (res[0].m_start !== null) throw new Error(`Expected null for undefined, got ${res[0].m_start}`);
    if (res[1].m_start !== null) throw new Error(`Expected null for Invalid Date, got ${res[1].m_start}`);
});

test("monthStart handles epoch and pre-1970 dates", () => {
    const df = $df.dataFrame([
        { date: "1970-01-01T15:30:00Z" },
        { date: "1969-12-31T23:59:59Z" },
        { date: "1965-07-19T08:00:00Z" }
    ], { date: $df.Datetime });

    const res = df.select([$df.col("date").dt.monthStart().alias("m_start")]).toDicts() as any[];
    if (res[0].m_start.toISOString() !== "1970-01-01T00:00:00.000Z") throw new Error("Epoch mismatch");
    if (res[1].m_start.toISOString() !== "1969-12-01T00:00:00.000Z") throw new Error("Pre-1970 Dec mismatch");
    if (res[2].m_start.toISOString() !== "1965-07-01T00:00:00.000Z") throw new Error("Pre-1970 Jul mismatch");
});

test("monthStart covers leap vs non-leap Feb and year boundaries", () => {
    const df = $df.dataFrame([
        { date: "2024-01-01" },
        { date: "2024-02-29" },
        { date: "2024-12-31" },
        { date: "2023-02-28" },
        { date: "2023-12-31" }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.monthStart().alias("m_start")]).toDicts() as any[];
    const expected = [
        "2024-01-01T00:00:00.000Z",
        "2024-02-01T00:00:00.000Z",
        "2024-12-01T00:00:00.000Z",
        "2023-02-01T00:00:00.000Z",
        "2023-12-01T00:00:00.000Z"
    ];
    for (let i = 0; i < expected.length; i++) {
        if (res[i].m_start.toISOString() !== expected[i]) {
            throw new Error(`Row ${i} expected ${expected[i]}, got ${res[i].m_start.toISOString()}`);
        }
    }
});

test("monthStart on empty DataFrame", () => {
    const df = $df.dataFrame([], { date: $df.Date });
    const res = df.select([$df.col("date").dt.monthStart().alias("m_start")]).toDicts();
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

test("monthStart on all-null column", () => {
    const df = $df.dataFrame([{ date: null }, { date: null }], { date: $df.Date });
    const res = df.select([$df.col("date").dt.monthStart().alias("m_start")]).toDicts() as any[];
    if (res[0].m_start !== null || res[1].m_start !== null) throw new Error("Expected all nulls");
});

test("monthStart chaining with withColumns and alias", () => {
    const df = $df.dataFrame([{ date: "2024-02-29" }], { date: $df.Date });
    const res = df.withColumns([
        $df.col("date").dt.monthStart().alias("m_start"),
        $df.col("date").dt.monthStart().dt.day().alias("start_day")
    ]).toDicts() as any[];
    if (res[0].m_start.toISOString() !== "2024-02-01T00:00:00.000Z") throw new Error("Expected 2024-02-01");
    if (res[0].start_day !== 1) throw new Error(`Expected start_day 1, got ${res[0].start_day}`);
});
