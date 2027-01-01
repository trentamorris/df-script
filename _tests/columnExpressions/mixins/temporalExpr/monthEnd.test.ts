import { test } from "../../../testHelper";
import { $df } from "df-script";


test("monthEnd", () => {
    const df = $df.dataFrame([
        { date: "2024-02-15" },
        { date: "2023-03-15" },
        { date: null }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.monthEnd().alias("m_end")]).toDicts() as any[];
    if (res[0].m_end.toISOString() !== "2024-02-29T00:00:00.000Z") throw new Error("2024 Feb end expected 2024-02-29");
    if (res[1].m_end.toISOString() !== "2023-03-31T00:00:00.000Z") throw new Error("2023 Mar end expected 2023-03-31");
    if (res[2].m_end !== null) throw new Error("null expected null");
});

test("monthEnd handles undefined and Invalid Date as null", () => {
    const df = $df.dataFrame([
        { date: undefined },
        { date: new Date("invalid") }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.monthEnd().alias("m_end")]).toDicts() as any[];
    if (res[0].m_end !== null) throw new Error(`Expected null for undefined, got ${res[0].m_end}`);
    if (res[1].m_end !== null) throw new Error(`Expected null for Invalid Date, got ${res[1].m_end}`);
});

test("monthEnd handles epoch and pre-1970 dates", () => {
    const df = $df.dataFrame([
        { date: "1970-01-01T00:00:00Z" },
        { date: "1969-12-01T12:00:00Z" },
        { date: "1968-02-10T00:00:00Z" } // 1968 was a leap year
    ], { date: $df.Datetime });

    const res = df.select([$df.col("date").dt.monthEnd().alias("m_end")]).toDicts() as any[];
    if (res[0].m_end.toISOString() !== "1970-01-31T00:00:00.000Z") throw new Error("Epoch mismatch");
    if (res[1].m_end.toISOString() !== "1969-12-31T00:00:00.000Z") throw new Error("Pre-1970 Dec mismatch");
    if (res[2].m_end.toISOString() !== "1968-02-29T00:00:00.000Z") throw new Error("Pre-1970 leap Feb mismatch");
});

test("monthEnd covers leap vs non-leap Feb and year boundaries", () => {
    const df = $df.dataFrame([
        { date: "2024-01-01" },
        { date: "2024-02-29" },
        { date: "2024-12-31" },
        { date: "2023-02-28" },
        { date: "2023-12-01" }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.monthEnd().alias("m_end")]).toDicts() as any[];
    const expected = [
        "2024-01-31T00:00:00.000Z",
        "2024-02-29T00:00:00.000Z",
        "2024-12-31T00:00:00.000Z",
        "2023-02-28T00:00:00.000Z",
        "2023-12-31T00:00:00.000Z"
    ];
    for (let i = 0; i < expected.length; i++) {
        if (res[i].m_end.toISOString() !== expected[i]) {
            throw new Error(`Row ${i} expected ${expected[i]}, got ${res[i].m_end.toISOString()}`);
        }
    }
});

test("monthEnd on empty DataFrame", () => {
    const df = $df.dataFrame([], { date: $df.Date });
    const res = df.select([$df.col("date").dt.monthEnd().alias("m_end")]).toDicts();
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

test("monthEnd on all-null column", () => {
    const df = $df.dataFrame([{ date: null }, { date: null }], { date: $df.Date });
    const res = df.select([$df.col("date").dt.monthEnd().alias("m_end")]).toDicts() as any[];
    if (res[0].m_end !== null || res[1].m_end !== null) throw new Error("Expected all nulls");
});

test("monthEnd chaining with withColumns and alias", () => {
    const df = $df.dataFrame([{ date: "2024-02-15" }], { date: $df.Date });
    const res = df.withColumns([
        $df.col("date").dt.monthEnd().alias("m_end"),
        $df.col("date").dt.monthEnd().dt.day().alias("end_day")
    ]).toDicts() as any[];
    if (res[0].m_end.toISOString() !== "2024-02-29T00:00:00.000Z") throw new Error("Expected 2024-02-29");
    if (res[0].end_day !== 29) throw new Error(`Expected end_day 29, got ${res[0].end_day}`);
});
