import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/weekday.test.ts...");

/** 1. weekday */
test("1. weekday", () => {
    const df = $df.dataFrame([
        { date: "2024-02-29" }, // Thursday -> 4
        { date: "2027-01-02" }, // Saturday -> 6
        { date: null }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.weekday().alias("wd")]).toDicts() as any[];
    if (res[0].wd !== 4) throw new Error("Thursday expected weekday 4");
    if (res[1].wd !== 6) throw new Error("Saturday expected weekday 6");
    if (res[2].wd !== null) throw new Error("null expected null");
});

/** 2. weekday handles undefined and Invalid Date as null */
test("2. weekday handles undefined and Invalid Date as null", () => {
    const df = $df.dataFrame([
        { date: undefined },
        { date: new Date("invalid") }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.weekday().alias("wd")]).toDicts() as any[];
    if (res[0].wd !== null) throw new Error(`Expected null for undefined, got ${res[0].wd}`);
    if (res[1].wd !== null) throw new Error(`Expected null for Invalid Date, got ${res[1].wd}`);
});

/** 3. weekday handles epoch and pre-1970 dates */
test("3. weekday handles epoch and pre-1970 dates", () => {
    const df = $df.dataFrame([
        { date: "1970-01-01" }, // Thursday -> 4
        { date: "1969-12-31" }, // Wednesday -> 3
        { date: "1969-12-28" }  // Sunday -> 7
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.weekday().alias("wd")]).toDicts() as any[];
    if (res[0].wd !== 4) throw new Error(`1970-01-01 expected 4, got ${res[0].wd}`);
    if (res[1].wd !== 3) throw new Error(`1969-12-31 expected 3, got ${res[1].wd}`);
    if (res[2].wd !== 7) throw new Error(`1969-12-28 expected 7, got ${res[2].wd}`);
});

/** 4. weekday covers leap vs non-leap Feb and year boundaries */
test("4. weekday covers leap vs non-leap Feb and year boundaries", () => {
    const df = $df.dataFrame([
        { date: "2024-01-01" }, // Monday -> 1
        { date: "2024-02-29" }, // Thursday -> 4
        { date: "2024-12-31" }, // Tuesday -> 2
        { date: "2023-01-01" }, // Sunday -> 7
        { date: "2023-02-28" }, // Tuesday -> 2
        { date: "2023-12-31" }  // Sunday -> 7
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.weekday().alias("wd")]).toDicts() as any[];
    const expected = [1, 4, 2, 7, 2, 7];
    for (let i = 0; i < expected.length; i++) {
        if (res[i].wd !== expected[i]) throw new Error(`Row ${i} expected ${expected[i]}, got ${res[i].wd}`);
    }
});

/** 5. weekday on empty DataFrame */
test("5. weekday on empty DataFrame", () => {
    const df = $df.dataFrame([], { date: $df.Date });
    const res = df.select([$df.col("date").dt.weekday().alias("wd")]).toDicts();
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 6. weekday on all-null column */
test("6. weekday on all-null column", () => {
    const df = $df.dataFrame([{ date: null }, { date: null }], { date: $df.Date });
    const res = df.select([$df.col("date").dt.weekday().alias("wd")]).toDicts() as any[];
    if (res[0].wd !== null || res[1].wd !== null) throw new Error("Expected all nulls");
});

/** 7. weekday chaining with withColumns and alias */
test("7. weekday chaining with withColumns and alias", () => {
    const df = $df.dataFrame([{ date: "2024-02-29" }], { date: $df.Date });
    const res = df.withColumns($df.col("date").dt.weekday().alias("wd")).toDicts() as any[];
    if (res[0].wd !== 4) throw new Error(`Expected wd 4, got ${res[0].wd}`);
});
