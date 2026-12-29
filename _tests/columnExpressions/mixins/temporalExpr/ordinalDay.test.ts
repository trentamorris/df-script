import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/temporalExpr/ordinalDay.test.ts...");

/** 1. ordinalDay */
test("1. ordinalDay", () => {
    const df = $df.dataFrame([
        { date: "2024-02-29" }, // Leap year 31 + 29 = 60
        { date: "2023-03-15" }, // Non-leap 31 + 28 + 15 = 74
        { date: null }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.ordinalDay().alias("ord")]).toDicts() as any[];
    if (res[0].ord !== 60) throw new Error("2024-02-29 expected ordinal 60");
    if (res[1].ord !== 74) throw new Error("2023-03-15 expected ordinal 74");
    if (res[2].ord !== null) throw new Error("null expected null");
});

/** 2. ordinalDay handles undefined and Invalid Date as null */
test("2. ordinalDay handles undefined and Invalid Date as null", () => {
    const df = $df.dataFrame([
        { date: undefined },
        { date: new Date("invalid") }
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.ordinalDay().alias("ord")]).toDicts() as any[];
    if (res[0].ord !== null) throw new Error(`Expected null for undefined, got ${res[0].ord}`);
    if (res[1].ord !== null) throw new Error(`Expected null for Invalid Date, got ${res[1].ord}`);
});

/** 3. ordinalDay handles epoch and pre-1970 dates */
test("3. ordinalDay handles epoch and pre-1970 dates", () => {
    const df = $df.dataFrame([
        { date: "1970-01-01" },
        { date: "1969-12-31" },
        { date: "1968-12-31" } // 1968 leap year -> 366
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.ordinalDay().alias("ord")]).toDicts() as any[];
    if (res[0].ord !== 1) throw new Error(`1970-01-01 expected 1, got ${res[0].ord}`);
    if (res[1].ord !== 365) throw new Error(`1969-12-31 expected 365, got ${res[1].ord}`);
    if (res[2].ord !== 366) throw new Error(`1968-12-31 expected 366, got ${res[2].ord}`);
});

/** 4. ordinalDay covers leap vs non-leap years and year boundaries */
test("4. ordinalDay covers leap vs non-leap years and year boundaries", () => {
    const df = $df.dataFrame([
        { date: "2024-01-01" }, // 1
        { date: "2024-02-29" }, // 60
        { date: "2024-12-31" }, // 366
        { date: "2023-01-01" }, // 1
        { date: "2023-02-28" }, // 59
        { date: "2023-12-31" }  // 365
    ], { date: $df.Date });

    const res = df.select([$df.col("date").dt.ordinalDay().alias("ord")]).toDicts() as any[];
    const expected = [1, 60, 366, 1, 59, 365];
    for (let i = 0; i < expected.length; i++) {
        if (res[i].ord !== expected[i]) throw new Error(`Row ${i} expected ${expected[i]}, got ${res[i].ord}`);
    }
});

/** 5. ordinalDay on empty DataFrame */
test("5. ordinalDay on empty DataFrame", () => {
    const df = $df.dataFrame([], { date: $df.Date });
    const res = df.select([$df.col("date").dt.ordinalDay().alias("ord")]).toDicts();
    if (res.length !== 0) throw new Error(`Expected 0 rows, got ${res.length}`);
});

/** 6. ordinalDay on all-null column */
test("6. ordinalDay on all-null column", () => {
    const df = $df.dataFrame([{ date: null }, { date: null }], { date: $df.Date });
    const res = df.select([$df.col("date").dt.ordinalDay().alias("ord")]).toDicts() as any[];
    if (res[0].ord !== null || res[1].ord !== null) throw new Error("Expected all nulls");
});

/** 7. ordinalDay chaining with withColumns and alias */
test("7. ordinalDay chaining with withColumns and alias", () => {
    const df = $df.dataFrame([{ date: "2024-12-31" }], { date: $df.Date });
    const res = df.withColumns($df.col("date").dt.ordinalDay().alias("ord")).toDicts() as any[];
    if (res[0].ord !== 366) throw new Error(`Expected ord 366, got ${res[0].ord}`);
});
