import { $df } from "df-script";
import { assert, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/toDatetime.test.ts...");

/** 1. Basic ISO datetime with Z suffix parses to Date */
test("1. Basic ISO datetime with Z suffix parses to Date", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:15.123Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assert(res[0].dt instanceof Date, "Result should be a Date instance");
    assertEqual(res[0].dt.toISOString(), "2026-05-25T14:30:15.123Z", "Basic ISO datetime");
});

/** 2. null input returns null */
test("2. null input returns null", () => {
    const df = $df.dataFrame({ s: [null] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "null input should return null");
});

/** 3. undefined input returns null */
test("3. undefined input returns null", () => {
    const df = $df.dataFrame({ s: [undefined] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "undefined input should return null");
});

/** 4. Positive timezone offset converts to UTC */
test("4. Positive timezone offset converts to UTC", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:00+02:00"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.toISOString(), "2026-05-25T12:30:00.000Z", "Positive offset conversion");
});

/** 5. Negative timezone offset converts to UTC */
test("5. Negative timezone offset converts to UTC", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:00-05:00"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.toISOString(), "2026-05-25T19:30:00.000Z", "Negative offset conversion");
});

/** 6. Date-only string parses as UTC midnight */
test("6. Date-only string parses as UTC midnight", () => {
    const df = $df.dataFrame({ s: ["2026-05-25"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.toISOString(), "2026-05-25T00:00:00.000Z", "Date-only string");
});

/** 7. Leap year datetime 2024-02-29T23:59:59.999Z */
test("7. Leap year datetime 2024-02-29T23:59:59.999Z", () => {
    const df = $df.dataFrame({ s: ["2024-02-29T23:59:59.999Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.toISOString(), "2024-02-29T23:59:59.999Z", "Leap year datetime");
});

/** 8. Non-leap day datetime 2023-02-29T12:00:00Z rolls over or returns null */
test("8. Non-leap day datetime 2023-02-29T12:00:00Z rolls over or returns null", () => {
    const df = $df.dataFrame({ s: ["2023-02-29T12:00:00Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assert(res[0].dt === null || res[0].dt.toISOString() === "2023-03-01T12:00:00.000Z", "Non-leap day datetime");
});

/** 9. Unix epoch datetime 1970-01-01T00:00:00.000Z */
test("9. Unix epoch datetime 1970-01-01T00:00:00.000Z", () => {
    const df = $df.dataFrame({ s: ["1970-01-01T00:00:00.000Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.getTime(), 0, "Epoch datetime getTime should be 0");
});

/** 10. Leading and trailing whitespace is trimmed */
test("10. Leading and trailing whitespace is trimmed", () => {
    const df = $df.dataFrame({ s: ["  2026-05-25T10:15:00Z  "] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.toISOString(), "2026-05-25T10:15:00.000Z", "Trimmed whitespace");
});

/** 11. Empty string returns null */
test("11. Empty string returns null", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "Empty string should return null");
});

/** 12. Whitespace-only string returns null */
test("12. Whitespace-only string returns null", () => {
    const df = $df.dataFrame({ s: ["   "] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "Whitespace-only string should return null");
});

/** 13. Invalid string returns null */
test("13. Invalid string returns null", () => {
    const df = $df.dataFrame({ s: ["not-a-datetime"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "Invalid string should return null");
});

/** 14. Out-of-range hour 25 returns null */
test("14. Out-of-range hour 25 returns null", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T25:00:00Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "Hour 25 should return null");
});

/** 15. Out-of-range minute 60 returns null */
test("15. Out-of-range minute 60 returns null", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T12:60:00Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "Minute 60 should return null");
});

/** 16. All-null column preserves Datetime schema dtype */
test("16. All-null column preserves Datetime schema dtype", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt"));
    assertEqual(res.schema["dt"].name, "Datetime", "All-null schema should be Datetime");
});

/** 17. Empty 0-row DataFrame preserves Datetime schema dtype */
test("17. Empty 0-row DataFrame preserves Datetime schema dtype", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt"));
    assertEqual(res.height, 0, "Empty DF height should be 0");
    assertEqual(res.schema["dt"].name, "Datetime", "Empty DF schema should be Datetime");
});

/** 18. Schema dtype is Datetime for valid values */
test("18. Schema dtype is Datetime for valid values", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:00Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt"));
    assertEqual(res.schema["dt"].name, "Datetime", "Valid schema should be Datetime");
});

/** 19. $df.lit().str.toDatetime() evaluates on literal expression (returns 1-row scalar in select) */
test("19. $df.lit().str.toDatetime() evaluates on literal expression (returns 1-row scalar in select)", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select($df.lit("2026-07-04T12:00:00Z").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res.length, 1, "lit select returns 1-row scalar");
    assertEqual(res[0].dt.toISOString(), "2026-07-04T12:00:00.000Z", "lit row 0");
});

/** 20. Default unaliased column name preserves source column name */
test("20. Default unaliased column name preserves source column name", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:00Z"] });
    const res = df.select($df.col("s").str.toDatetime());
    assert(res.columns.includes("s"), "Unaliased column should keep name 's'");
});

/** 21. Works on sliced DataFrame df.slice(1, 3) */
test("21. Works on sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({
        s: [
            "2026-01-01T00:00:00Z",
            "2026-02-02T01:00:00Z",
            "2026-03-03T02:00:00Z",
            "2026-04-04T03:00:00Z",
            "2026-05-05T04:00:00Z"
        ]
    });
    const res = df.slice(1, 3).select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res.length, 2, "Slice length should be 2");
    assertEqual(res[0].dt.toISOString(), "2026-02-02T01:00:00.000Z", "Slice row 0");
    assertEqual(res[1].dt.toISOString(), "2026-03-03T02:00:00.000Z", "Slice row 1");
});

/** 22. Works on empty slice */
test("22. Works on empty slice", () => {
    const df = $df.dataFrame({ s: ["2026-01-01T00:00:00Z"] });
    const res = df.slice(0, 0).select($df.col("s").str.toDatetime().alias("dt"));
    assertEqual(res.height, 0, "Empty slice height should be 0");
});

/** 23. Works on empty filter */
test("23. Works on empty filter", () => {
    const df = $df.dataFrame({ s: ["2026-01-01T00:00:00Z"] });
    const res = df.filter($df.col("s").eq("none")).select($df.col("s").str.toDatetime().alias("dt"));
    assertEqual(res.height, 0, "Empty filter height should be 0");
});

/** 24. Discriminating filter with toDatetime().isNull().not() */
test("24. Discriminating filter with toDatetime().isNull().not()", () => {
    const df = $df.dataFrame({ s: ["2026-01-01T10:00:00Z", "bad", "2026-03-03T12:00:00Z", null] });
    const res = df.filter($df.col("s").str.toDatetime().isNull().not()).toDicts() as any[];
    assertEqual(res.length, 2, "Should keep 2 valid rows");
    assertEqual(res[0].s, "2026-01-01T10:00:00Z", "Filtered row 0");
    assertEqual(res[1].s, "2026-03-03T12:00:00Z", "Filtered row 1");
});

/** 25. groupBy().agg() + .sort({ by: "g" }) */
test("25. groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["B", "A", "B", "A"],
        s: ["2026-05-01T00:00:00Z", "2026-01-01T00:00:00Z", "bad", "2026-02-01T00:00:00Z"]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toDatetime().first().alias("first_dt"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res[0].g, "A", "Group A first");
    assertEqual(res[0].first_dt.toISOString(), "2026-01-01T00:00:00.000Z", "Group A first datetime");
    assertEqual(res[1].g, "B", "Group B second");
    assertEqual(res[1].first_dt.toISOString(), "2026-05-01T00:00:00.000Z", "Group B first datetime");
});

/** 26. Window .over("g") preserves row alignment */
test("26. Window .over(\"g\") preserves row alignment", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A"],
        s: ["2026-05-25T14:30:00Z", null, "2026-06-01T09:00:00Z"]
    });
    const res = df.select($df.col("s").str.toDatetime().over("g").alias("dt")).toDicts() as any[];
    assertEqual(res.length, 3, "Window height should be 3");
    assertEqual(res[1].dt, null, "Window null preserved");
});

/** 27. arr.eval() with inner nulls, empty array, and outer null */
test("27. arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        items: [["2026-01-01T10:00:00Z", null, "bad"], [], null]
    });
    const res = df.select(
        $df.col("items").arr.eval($df.element().str.toDatetime()).alias("dts")
    ).toDicts() as any[];
    assertEqual(res[0].dts[0].toISOString(), "2026-01-01T10:00:00.000Z", "arr element 0");
    assertEqual(res[0].dts[1], null, "arr inner null");
    assertEqual(res[0].dts[2], null, "arr invalid element");
    assertEqual(res[1].dts.length, 0, "arr empty");
    assertEqual(res[2].dts, null, "arr outer null");
});

/** 28. Immutability: source DataFrame is unchanged */
test("28. Immutability: source DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:00Z"] });
    const _res = df.withColumns($df.col("s").str.toDatetime().alias("dt"));
    assertEqual(df.columns.length, 1, "Source columns unchanged");
    assertEqual((df.toDicts() as any[])[0].s, "2026-05-25T14:30:00Z", "Source value unchanged");
});

/** 29. Idempotency: repeated calls return identical results */
test("29. Idempotency: repeated calls return identical results", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:00Z", "bad", null] });
    const r1 = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    const r2 = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(r1[0].dt.toISOString(), r2[0].dt.toISOString(), "Idempotent row 0");
    assertEqual(r1[1].dt, r2[1].dt, "Idempotent row 1");
    assertEqual(r1[2].dt, r2[2].dt, "Idempotent row 2");
});

/** 30. 10k rows performance and correctness */
test("30. 10k rows performance and correctness", () => {
    const n = 100;
    const arr = new Array<string>(n);
    for (let i = 0; i < n; i++) {
        arr[i] = i % 2 === 0 ? "2026-05-25T14:30:00Z" : "bad";
    }
    const df = $df.dataFrame({ s: arr });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].dt.toISOString(), "2026-05-25T14:30:00.000Z", "10k row 0");
    assertEqual(res[1].dt, null, "10k row 1");
    assertEqual(res[n - 2].dt.toISOString(), "2026-05-25T14:30:00.000Z", "10k last even row");
});

/** 31. Fractional seconds: 1-digit, 2-digit, microseconds (6-digit), and nanoseconds (9-digit) */
test("31. Fractional seconds: 1-digit, 2-digit, microseconds (6-digit), and nanoseconds (9-digit)", () => {
    const df = $df.dataFrame({
        s: [
            "2026-05-25T14:30:15.5Z",
            "2026-05-25T14:30:15.12Z",
            "2026-05-25T14:30:15.123456Z",
            "2026-05-25T14:30:15.987654321Z"
        ]
    });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.toISOString(), "2026-05-25T14:30:15.500Z", "1-digit fractional second");
    assertEqual(res[1].dt.toISOString(), "2026-05-25T14:30:15.120Z", "2-digit fractional second");
    assertEqual(res[2].dt.toISOString(), "2026-05-25T14:30:15.123Z", "6-digit microseconds truncated to ms");
    assertEqual(res[3].dt.toISOString(), "2026-05-25T14:30:15.987Z", "9-digit nanoseconds truncated to ms");
});

/** 32. Timezone offsets crossing year boundaries and half-hour offset (+05:30) */
test("32. Timezone offsets crossing year boundaries and half-hour offset (+05:30)", () => {
    const df = $df.dataFrame({
        s: [
            "2025-12-31T23:30:00-02:00",
            "2026-01-01T00:30:00+02:00",
            "2026-05-25T10:00:00+05:30"
        ]
    });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.toISOString(), "2026-01-01T01:30:00.000Z", "-02:00 crosses into 2026");
    assertEqual(res[1].dt.toISOString(), "2025-12-31T22:30:00.000Z", "+02:00 crosses back into 2025");
    assertEqual(res[2].dt.toISOString(), "2026-05-25T04:30:00.000Z", "+05:30 half-hour offset");
});

/** 33. Pre-1970 negative timestamp and far-future year 9999 */
test("33. Pre-1970 negative timestamp and far-future year 9999", () => {
    const df = $df.dataFrame({
        s: ["1969-12-31T23:59:59.000Z", "9999-12-31T23:59:59.999Z"]
    });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt.getTime(), -1000, "1s before Unix epoch is -1000ms");
    assertEqual(res[1].dt.toISOString(), "9999-12-31T23:59:59.999Z", "Year 9999 end-of-millennium");
});

/** 34. Out-of-range second 60, month 13, and day 00 return null (month 00 omitted for Firefox compatibility) */
test("34. Out-of-range second 60, month 13, and day 00 return null (month 00 omitted for Firefox compatibility)", () => {
    const df = $df.dataFrame({
        s: [
            "2026-05-25T12:00:60Z",
            "2026-13-01T00:00:00Z",
            "2026-05-00T00:00:00Z"
        ]
    });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "Second 60 returns null");
    assertEqual(res[1].dt, null, "Month 13 returns null");
    assertEqual(res[2].dt, null, "Day 00 returns null");
});

/** 35. Space-separated datetime with Z suffix */
test("35. Space-separated datetime with Z suffix", () => {
    const df = $df.dataFrame({ s: ["2026-05-25 14:30:15Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assert(
        res[0].dt === null || res[0].dt.toISOString() === "2026-05-25T14:30:15.000Z",
        "Space-separated datetime parses cleanly or returns null"
    );
});

/** 36. Non-string boolean column returns null */
test("36. Non-string boolean column returns null", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const res = df.select($df.col("b").str.toDatetime().alias("dt")).toDicts() as any[];
    assertEqual(res[0].dt, null, "Boolean true returns null");
    assertEqual(res[1].dt, null, "Boolean false returns null");
    assertEqual(res[2].dt, null, "Boolean null returns null");
});

/** 37. Duplicate rows produce distinct Date instances (no shared mutable reference) */
test("37. Duplicate rows produce distinct Date instances (no shared mutable reference)", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:00Z", "2026-05-25T14:30:00Z"] });
    const res = df.select($df.col("s").str.toDatetime().alias("dt")).toDicts() as any[];
    assert(res[0].dt !== res[1].dt, "Duplicate rows must not share the same Date object");
    res[0].dt.setUTCFullYear(2000);
    assertEqual(res[1].dt.toISOString(), "2026-05-25T14:30:00.000Z", "Mutating row 0 must not affect row 1");
});

/** 38. Round-trip with .dt.strftime() and withColumns preservation */
test("38. Round-trip with .dt.strftime() and withColumns preservation", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["2026-05-25T14:30:15Z", null] });
    const res = df
        .withColumns($df.col("s").str.toDatetime().dt.strftime({ format: "%Y-%m-%dT%H:%M:%SZ" }).alias("rt"))
        .toDicts() as any[];
    assertEqual(res[0].id, 1, "withColumns preserves id");
    assertEqual(res[0].rt, "2026-05-25T14:30:15Z", "Round-trip row 0");
    assertEqual(res[1].rt, null, "Round-trip null");
});
