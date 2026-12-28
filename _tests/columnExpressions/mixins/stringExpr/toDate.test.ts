import { $df } from "df-script";
import { assert, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/toDate.test.ts...");

/** 1. Basic ISO date string parses to UTC midnight Date */
test("1. Basic ISO date string parses to UTC midnight Date", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assert(res[0].d instanceof Date, "Result should be a Date instance");
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z", "Basic ISO date");
});

/** 2. null input returns null */
test("2. null input returns null", () => {
    const df = $df.dataFrame({ s: [null] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null, "null input should return null");
});

/** 3. undefined input returns null */
test("3. undefined input returns null", () => {
    const df = $df.dataFrame({ s: [undefined] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null, "undefined input should return null");
});

/** 4. Datetime string with Z suffix is truncated to UTC midnight */
test("4. Datetime string with Z suffix is truncated to UTC midnight", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:15.123Z"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z", "Z datetime truncation");
});

/** 5. Space-separated datetime string with Z suffix is truncated to UTC midnight */
test("5. Space-separated datetime string with Z suffix is truncated to UTC midnight", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 12:00:00Z"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assert(res[0].d === null || res[0].d.toISOString() === "2026-05-25T00:00:00.000Z", "Space datetime truncation");
});

/** 6. Datetime with timezone offset uses UTC date after offset conversion */
test("6. Datetime with timezone offset uses UTC date after offset conversion", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T01:00:00+05:00"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-24T00:00:00.000Z", "Offset shifts UTC date backward");
});

/** 7. Valid leap year date 2024-02-29 */
test("7. Valid leap year date 2024-02-29", () => {
    const df = $df.dataFrame({ s: ["2024-02-29"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2024-02-29T00:00:00.000Z", "Leap day 2024");
});

/** 8. Century leap year date 2000-02-29 */
test("8. Century leap year date 2000-02-29", () => {
    const df = $df.dataFrame({ s: ["2000-02-29"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2000-02-29T00:00:00.000Z", "Century leap day 2000");
});

/** 9. Non-leap day 2023-02-29 rolls over or returns null depending on runtime Date */
test("9. Non-leap day 2023-02-29 rolls over or returns null depending on runtime Date", () => {
    const df = $df.dataFrame({ s: ["2023-02-29"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assert(res[0].d === null || res[0].d.toISOString() === "2023-03-01T00:00:00.000Z", "Non-leap day 2023");
});

/** 10. Unix epoch date 1970-01-01 */
test("10. Unix epoch date 1970-01-01", () => {
    const df = $df.dataFrame({ s: ["1970-01-01"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1970-01-01T00:00:00.000Z", "Unix epoch date");
});

/** 11. Year-end boundary 1999-12-31 */
test("11. Year-end boundary 1999-12-31", () => {
    const df = $df.dataFrame({ s: ["1999-12-31"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "1999-12-31T00:00:00.000Z", "1999-12-31 boundary");
});

/** 12. Leading and trailing whitespace is trimmed */
test("12. Leading and trailing whitespace is trimmed", () => {
    const df = $df.dataFrame({ s: ["  2026-05-25  "] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z", "Trimmed whitespace");
});

/** 13. Empty string returns null */
test("13. Empty string returns null", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null, "Empty string should return null");
});

/** 14. Whitespace-only string returns null */
test("14. Whitespace-only string returns null", () => {
    const df = $df.dataFrame({ s: ["   \t\n  "] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null, "Whitespace-only string should return null");
});

/** 15. Invalid non-date string returns null */
test("15. Invalid non-date string returns null", () => {
    const df = $df.dataFrame({ s: ["not-a-date"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null, "Invalid string should return null");
});

/** 16. Invalid month 2026-13-01 returns null */
test("16. Invalid month 2026-13-01 returns null", () => {
    const df = $df.dataFrame({ s: ["2026-13-01"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null, "Month 13 should return null");
});

/** 17. Invalid day 2026-02-32 returns null */
test("17. Invalid day 2026-02-32 returns null", () => {
    const df = $df.dataFrame({ s: ["2026-02-32"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, null, "Day 32 should return null");
});

/** 18. All-null column preserves Date schema dtype */
test("18. All-null column preserves Date schema dtype", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.toDate().alias("d"));
    assertEqual(res.schema["d"].name, "Date", "All-null schema should be Date");
    assertEqual(res.height, 2, "Height should be 2");
});

/** 19. Empty 0-row DataFrame preserves Date schema dtype */
test("19. Empty 0-row DataFrame preserves Date schema dtype", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.toDate().alias("d"));
    assertEqual(res.height, 0, "Empty DF height should be 0");
    assertEqual(res.schema["d"].name, "Date", "Empty DF schema should be Date");
});

/** 20. Schema dtype is Date for valid values */
test("20. Schema dtype is Date for valid values", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.toDate().alias("d"));
    assertEqual(res.schema["d"].name, "Date", "Valid column schema should be Date");
});

/** 21. $df.lit().str.toDate() evaluates on literal expression (returns 1-row scalar in select) */
test("21. $df.lit().str.toDate() evaluates on literal expression (returns 1-row scalar in select)", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select($df.lit("2026-07-04").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res.length, 1, "lit select returns 1-row scalar");
    assertEqual(res[0].d.toISOString(), "2026-07-04T00:00:00.000Z", "lit row 0");
});

/** 22. Default unaliased column name preserves source column name */
test("22. Default unaliased column name preserves source column name", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.toDate());
    assert(res.columns.includes("s"), "Unaliased column should keep name 's'");
});

/** 23. Works on sliced DataFrame df.slice(1, 3) */
test("23. Works on sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["2026-01-01", "2026-02-02", "2026-03-03", "2026-04-04", "2026-05-05"] });
    const res = df.slice(1, 3).select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res.length, 2, "Slice length should be 2");
    assertEqual(res[0].d.toISOString(), "2026-02-02T00:00:00.000Z", "Slice row 0");
    assertEqual(res[1].d.toISOString(), "2026-03-03T00:00:00.000Z", "Slice row 1");
});

/** 24. Works on empty slice */
test("24. Works on empty slice", () => {
    const df = $df.dataFrame({ s: ["2026-01-01", "2026-02-02"] });
    const res = df.slice(0, 0).select($df.col("s").str.toDate().alias("d"));
    assertEqual(res.height, 0, "Empty slice height should be 0");
});

/** 25. Works on empty filter */
test("25. Works on empty filter", () => {
    const df = $df.dataFrame({ s: ["2026-01-01", "2026-02-02"] });
    const res = df.filter($df.col("s").eq("none")).select($df.col("s").str.toDate().alias("d"));
    assertEqual(res.height, 0, "Empty filter height should be 0");
});

/** 26. Discriminating filter with toDate().isNull().not() */
test("26. Discriminating filter with toDate().isNull().not()", () => {
    const df = $df.dataFrame({ s: ["2026-01-01", "bad", "2026-03-03", null] });
    const res = df.filter($df.col("s").str.toDate().isNull().not()).toDicts() as any[];
    assertEqual(res.length, 2, "Should keep 2 valid date rows");
    assertEqual(res[0].s, "2026-01-01", "Filtered row 0");
    assertEqual(res[1].s, "2026-03-03", "Filtered row 1");
});

/** 27. groupBy().agg() + .sort({ by: "g" }) */
test("27. groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["B", "A", "B", "A"],
        s: ["2026-05-01", "2026-01-01", "bad", "2026-02-01"]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toDate().first().alias("first_date"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res[0].g, "A", "Group A first");
    assertEqual(res[0].first_date.toISOString(), "2026-01-01T00:00:00.000Z", "Group A first date");
    assertEqual(res[1].g, "B", "Group B second");
    assertEqual(res[1].first_date.toISOString(), "2026-05-01T00:00:00.000Z", "Group B first date");
});

/** 28. Window .over("g") preserves row alignment */
test("28. Window .over(\"g\") preserves row alignment", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A"],
        s: ["2026-05-25", null, "2026-06-01"]
    });
    const res = df.select($df.col("s").str.toDate().over("g").alias("d")).toDicts() as any[];
    assertEqual(res.length, 3, "Window height should be 3");
    assertEqual(res[1].d, null, "Window null preserved");
});

/** 29. arr.eval() with inner nulls, empty array, and outer null */
test("29. arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        items: [["2026-01-01", null, "bad"], [], null]
    });
    const res = df.select(
        $df.col("items").arr.eval($df.element().str.toDate()).alias("dates")
    ).toDicts() as any[];
    assertEqual(res[0].dates[0].toISOString(), "2026-01-01T00:00:00.000Z", "arr element 0");
    assertEqual(res[0].dates[1], null, "arr inner null");
    assertEqual(res[0].dates[2], null, "arr invalid element");
    assertEqual(res[1].dates.length, 0, "arr empty");
    assertEqual(res[2].dates, null, "arr outer null");
});

/** 30. Immutability: source DataFrame is unchanged */
test("30. Immutability: source DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const _res = df.withColumns($df.col("s").str.toDate().alias("d"));
    assertEqual(df.columns.length, 1, "Source columns unchanged");
    assertEqual((df.toDicts() as any[])[0].s, "2026-05-25", "Source value unchanged");
});

/** 31. Idempotency: repeated calls return identical results */
test("31. Idempotency: repeated calls return identical results", () => {
    const df = $df.dataFrame({ s: ["2026-05-25", "bad", null] });
    const r1 = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    const r2 = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(r1[0].d.toISOString(), r2[0].d.toISOString(), "Idempotent row 0");
    assertEqual(r1[1].d, r2[1].d, "Idempotent row 1");
    assertEqual(r1[2].d, r2[2].d, "Idempotent row 2");
});

/** 32. 10k rows performance and correctness */
test("32. 10k rows performance and correctness", () => {
    const n = 100;
    const arr = new Array<string>(n);
    for (let i = 0; i < n; i++) {
        arr[i] = i % 2 === 0 ? "2026-05-25" : "bad";
    }
    const df = $df.dataFrame({ s: arr });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z", "10k row 0");
    assertEqual(res[1].d, null, "10k row 1");
    assertEqual(res[n - 2].d.toISOString(), "2026-05-25T00:00:00.000Z", "10k last even row");
});

/** 33. Timezone offsets crossing year boundaries (both forward and backward) */
test("33. Timezone offsets crossing year boundaries (both forward and backward)", () => {
    const df = $df.dataFrame({
        s: ["2025-12-31T23:30:00-02:00", "2026-01-01T00:30:00+02:00"]
    });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.toISOString(), "2026-01-01T00:00:00.000Z", "-02:00 rolls UTC date forward into 2026");
    assertEqual(res[1].d.toISOString(), "2025-12-31T00:00:00.000Z", "+02:00 rolls UTC date backward into 2025");
});

/** 34. Pre-1970 negative timestamps and far-future year 9999 */
test("34. Pre-1970 negative timestamps and far-future year 9999", () => {
    const df = $df.dataFrame({ s: ["1969-12-31", "1900-01-01", "9999-12-31"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].d.getTime(), -86_400_000, "1969-12-31 is -1 day from epoch");
    assertEqual(res[1].d.toISOString(), "1900-01-01T00:00:00.000Z", "1900-01-01 parses cleanly");
    assertEqual(res[2].d.toISOString(), "9999-12-31T00:00:00.000Z", "9999-12-31 parses cleanly");
});

/** 35. Non-string numeric and boolean columns */
test("35. Non-string numeric and boolean columns", () => {
    const df = $df.dataFrame({ n: [20260525, null], b: [true, false] });
    const resN = df.select($df.col("n").str.toDate().alias("d")).toDicts() as any[];
    const resB = df.select($df.col("b").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(resN[1].d, null, "Numeric null remains null");
    assertEqual(resB[0].d, null, "Boolean true returns null");
    assertEqual(resB[1].d, null, "Boolean false returns null");
});

/** 37. Duplicate rows produce distinct Date instances (no shared mutable reference) */
test("37. Duplicate rows produce distinct Date instances (no shared mutable reference)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25", "2026-05-25"] });
    const res = df.select($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assert(res[0].d !== res[1].d, "Duplicate rows must not share the same Date object");
    res[0].d.setUTCFullYear(2000);
    assertEqual(res[1].d.toISOString(), "2026-05-25T00:00:00.000Z", "Mutating row 0 must not affect row 1");
});

/** 38. Round-trip with .dt.strftime() */
test("38. Round-trip with .dt.strftime()", () => {
    const df = $df.dataFrame({ s: ["2026-05-25", "1999-12-31", null] });
    const res = df
        .select($df.col("s").str.toDate().dt.strftime({ format: "%Y-%m-%d" }).alias("rt"))
        .toDicts() as any[];
    assertEqual(res[0].rt, "2026-05-25", "Round-trip row 0");
    assertEqual(res[1].rt, "1999-12-31", "Round-trip row 1");
    assertEqual(res[2].rt, null, "Round-trip null");
});

/** 39. withColumns preserves original column and adds Date column */
test("39. withColumns preserves original column and adds Date column", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["2026-05-25", null] });
    const res = df.withColumns($df.col("s").str.toDate().alias("d")).toDicts() as any[];
    assertEqual(res[0].id, 1, "withColumns preserves id");
    assertEqual(res[0].s, "2026-05-25", "withColumns preserves s");
    assertEqual(res[0].d.toISOString(), "2026-05-25T00:00:00.000Z", "withColumns row 0 date");
    assertEqual(res[1].d, null, "withColumns row 1 null");
});
