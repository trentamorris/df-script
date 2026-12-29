import { $df } from "df-script";
import { assert, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/toTime.test.ts...");

/** 1. Basic HH:MM:SS.mmm time string */
test("1. Basic HH:MM:SS.mmm time string", () => {
    const df = $df.dataFrame({ s: ["14:30:15.123"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "14:30:15.123", "Basic time with ms");
});

/** 2. Basic HH:MM:SS time string pads milliseconds */
test("2. Basic HH:MM:SS time string pads milliseconds", () => {
    const df = $df.dataFrame({ s: ["08:30:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "08:30:00.000", "HH:MM:SS padded to .000");
});

/** 3. Midnight and end-of-day boundaries */
test("3. Midnight and end-of-day boundaries", () => {
    const df = $df.dataFrame({ s: ["00:00:00", "23:59:59.999"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "00:00:00.000", "Midnight");
    assertEqual(res[1].t, "23:59:59.999", "End of day");
});

/** 4. null input returns null */
test("4. null input returns null", () => {
    const df = $df.dataFrame({ s: [null] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, null, "null input should return null");
});

/** 5. undefined input returns null */
test("5. undefined input returns null", () => {
    const df = $df.dataFrame({ s: [undefined] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, null, "undefined input should return null");
});

/** 6. Time with Z suffix */
test("6. Time with Z suffix", () => {
    const df = $df.dataFrame({ s: ["14:30:15Z"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "14:30:15.000", "Time with Z suffix");
});

/** 7. Time with positive timezone offset converts to UTC */
test("7. Time with positive timezone offset converts to UTC", () => {
    const df = $df.dataFrame({ s: ["14:30:00+02:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "12:30:00.000", "Positive offset converts to UTC");
});

/** 8. Time with negative timezone offset converts to UTC */
test("8. Time with negative timezone offset converts to UTC", () => {
    const df = $df.dataFrame({ s: ["14:30:00-05:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "19:30:00.000", "Negative offset converts to UTC");
});

/** 9. Full ISO datetime string extracts time component */
test("9. Full ISO datetime string extracts time component", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:15.456Z"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "14:30:15.456", "ISO datetime extracts time");
});

/** 10. Leading and trailing whitespace is trimmed */
test("10. Leading and trailing whitespace is trimmed", () => {
    const df = $df.dataFrame({ s: ["  09:15:30  "] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "09:15:30.000", "Trimmed whitespace");
});

/** 11. Empty string returns null */
test("11. Empty string returns null", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, null, "Empty string should return null");
});

/** 12. Whitespace-only string returns null */
test("12. Whitespace-only string returns null", () => {
    const df = $df.dataFrame({ s: ["   "] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, null, "Whitespace-only should return null");
});

/** 13. Invalid string returns null */
test("13. Invalid string returns null", () => {
    const df = $df.dataFrame({ s: ["not-a-time"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, null, "Invalid string should return null");
});

/** 14. Out-of-range hour 25 returns null */
test("14. Out-of-range hour 25 returns null", () => {
    const df = $df.dataFrame({ s: ["25:00:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, null, "Hour 25 should return null");
});

/** 15. Out-of-range minute 60 returns null */
test("15. Out-of-range minute 60 returns null", () => {
    const df = $df.dataFrame({ s: ["12:60:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, null, "Minute 60 should return null");
});

/** 16. All-null column preserves Utf8 schema dtype */
test("16. All-null column preserves Utf8 schema dtype", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.toTime().alias("t"));
    assertEqual(res.schema["t"].name, "Utf8", "All-null schema should be Utf8");
});

/** 17. Empty 0-row DataFrame preserves Utf8 schema dtype */
test("17. Empty 0-row DataFrame preserves Utf8 schema dtype", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.toTime().alias("t"));
    assertEqual(res.height, 0, "Empty DF height should be 0");
    assertEqual(res.schema["t"].name, "Utf8", "Empty DF schema should be Utf8");
});

/** 18. Schema dtype is Utf8 for valid values */
test("18. Schema dtype is Utf8 for valid values", () => {
    const df = $df.dataFrame({ s: ["08:30:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t"));
    assertEqual(res.schema["t"].name, "Utf8", "Valid schema should be Utf8");
});

/** 19. $df.lit().str.toTime() evaluates on literal expression (returns 1-row scalar in select) */
test("19. $df.lit().str.toTime() evaluates on literal expression (returns 1-row scalar in select)", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select($df.lit("09:00:00").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res.length, 1, "lit select returns 1-row scalar");
    assertEqual(res[0].t, "09:00:00.000", "lit row 0");
});

/** 20. Default unaliased column name preserves source column name */
test("20. Default unaliased column name preserves source column name", () => {
    const df = $df.dataFrame({ s: ["08:30:00"] });
    const res = df.select($df.col("s").str.toTime());
    assert(res.columns.includes("s"), "Unaliased column should keep name 's'");
});

/** 21. Works on sliced DataFrame df.slice(1, 3) */
test("21. Works on sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["01:00:00", "02:00:00", "03:00:00", "04:00:00", "05:00:00"] });
    const res = df.slice(1, 3).select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res.length, 2, "Slice length should be 2");
    assertEqual(res[0].t, "02:00:00.000", "Slice row 0");
    assertEqual(res[1].t, "03:00:00.000", "Slice row 1");
});

/** 22. Works on empty slice */
test("22. Works on empty slice", () => {
    const df = $df.dataFrame({ s: ["01:00:00"] });
    const res = df.slice(0, 0).select($df.col("s").str.toTime().alias("t"));
    assertEqual(res.height, 0, "Empty slice height should be 0");
});

/** 23. Works on empty filter */
test("23. Works on empty filter", () => {
    const df = $df.dataFrame({ s: ["01:00:00"] });
    const res = df.filter($df.col("s").eq("none")).select($df.col("s").str.toTime().alias("t"));
    assertEqual(res.height, 0, "Empty filter height should be 0");
});

/** 24. Discriminating filter with toTime().isNull().not() */
test("24. Discriminating filter with toTime().isNull().not()", () => {
    const df = $df.dataFrame({ s: ["08:30:00", "bad", "14:45:15", null] });
    const res = df.filter($df.col("s").str.toTime().isNull().not()).toDicts() as any[];
    assertEqual(res.length, 2, "Should keep 2 valid rows");
    assertEqual(res[0].s, "08:30:00", "Filtered row 0");
    assertEqual(res[1].s, "14:45:15", "Filtered row 1");
});

/** 25. groupBy().agg() + .sort({ by: "g" }) */
test("25. groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["B", "A", "B", "A"],
        s: ["08:30:00", "09:00:00", "bad", "10:00:00"]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toTime().first().alias("first_time"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res[0].g, "A", "Group A first");
    assertEqual(res[0].first_time, "09:00:00.000", "Group A first time");
    assertEqual(res[1].g, "B", "Group B second");
    assertEqual(res[1].first_time, "08:30:00.000", "Group B first time");
});

/** 26. Window .over("g") preserves row alignment */
test("26. Window .over(\"g\") preserves row alignment", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A"],
        s: ["08:30:00", null, "14:45:15"]
    });
    const res = df.select($df.col("s").str.toTime().over("g").alias("t")).toDicts() as any[];
    assertEqual(res.length, 3, "Window height should be 3");
    assertEqual(res[1].t, null, "Window null preserved");
});

/** 27. arr.eval() with inner nulls, empty array, and outer null */
test("27. arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        items: [["08:30:00", null, "bad"], [], null]
    });
    const res = df.select(
        $df.col("items").arr.eval($df.element().str.toTime()).alias("times")
    ).toDicts() as any[];
    assertEqual(res[0].times[0], "08:30:00.000", "arr element 0");
    assertEqual(res[0].times[1], null, "arr inner null");
    assertEqual(res[0].times[2], null, "arr invalid element");
    assertEqual(res[1].times.length, 0, "arr empty");
    assertEqual(res[2].times, null, "arr outer null");
});

/** 28. Immutability: source DataFrame is unchanged */
test("28. Immutability: source DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["08:30:00"] });
    const _res = df.withColumns($df.col("s").str.toTime().alias("t"));
    assertEqual(df.columns.length, 1, "Source columns unchanged");
    assertEqual((df.toDicts() as any[])[0].s, "08:30:00", "Source value unchanged");
});

/** 29. Idempotency: repeated calls return identical results */
test("29. Idempotency: repeated calls return identical results", () => {
    const df = $df.dataFrame({ s: ["08:30:00", "bad", null] });
    const r1 = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    const r2 = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(r1[0].t, r2[0].t, "Idempotent row 0");
    assertEqual(r1[1].t, r2[1].t, "Idempotent row 1");
    assertEqual(r1[2].t, r2[2].t, "Idempotent row 2");
});

/** 30. 10k rows performance and correctness */
test("30. 10k rows performance and correctness", () => {
    const n = 10000;
    const arr = new Array<string>(n);
    for (let i = 0; i < n; i++) {
        arr[i] = i % 2 === 0 ? "08:30:00" : "bad";
    }
    const df = $df.dataFrame({ s: arr });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].t, "08:30:00.000", "10k row 0");
    assertEqual(res[1].t, null, "10k row 1");
    assertEqual(res[n - 2].t, "08:30:00.000", "10k last even row");
});

/** 31. 1-digit fractional seconds pads to 3 digits */
test("31. 1-digit fractional seconds pads to 3 digits", () => {
    const df = $df.dataFrame({ s: ["14:30:15.5"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "14:30:15.500", "1-digit fractional seconds");
});

/** 32. 2-digit fractional seconds pads to 3 digits */
test("32. 2-digit fractional seconds pads to 3 digits", () => {
    const df = $df.dataFrame({ s: ["14:30:15.12"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "14:30:15.120", "2-digit fractional seconds");
});

/** 33. 6-digit fractional seconds truncates to milliseconds */
test("33. 6-digit fractional seconds truncates to milliseconds", () => {
    const df = $df.dataFrame({ s: ["14:30:15.123456"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "14:30:15.123", "6-digit fractional seconds");
});

/** 34. 9-digit fractional seconds truncates to milliseconds */
test("34. 9-digit fractional seconds truncates to milliseconds", () => {
    const df = $df.dataFrame({ s: ["14:30:15.123456789"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "14:30:15.123", "9-digit fractional seconds");
});

/** 35. Midnight-wrapping positive timezone offset */
test("35. Midnight-wrapping positive timezone offset", () => {
    const df = $df.dataFrame({ s: ["01:00:00+02:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "23:00:00.000", "01:00:00+02:00 wraps to 23:00:00.000");
});

/** 36. Midnight-wrapping negative timezone offset */
test("36. Midnight-wrapping negative timezone offset", () => {
    const df = $df.dataFrame({ s: ["23:30:00-02:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "01:30:00.000", "23:30:00-02:00 wraps to 01:30:00.000");
});

/** 37. Second 60 is invalid and returns null */
test("37. Second 60 is invalid and returns null", () => {
    const df = $df.dataFrame({ s: ["23:59:60"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, null, "Second 60 returns null");
});

/** 38. 24:00:00 wraps to 00:00:00.000 (current behavior) */
test("38. 24:00:00 wraps to 00:00:00.000 (current behavior)", () => {
    const df = $df.dataFrame({ s: ["24:00:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "00:00:00.000", "24:00:00 wraps to 00:00:00.000");
});

/** 39. HH:MM without seconds pads seconds and ms */
test("39. HH:MM without seconds pads seconds and ms", () => {
    const df = $df.dataFrame({ s: ["09:45"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "09:45:00.000", "HH:MM without seconds");
});

/** 40. ISO datetime with non-UTC offset converts to UTC */
test("40. ISO datetime with non-UTC offset converts to UTC", () => {
    const df = $df.dataFrame({ s: ["2026-05-25T14:30:15+02:00"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "12:30:15.000", "ISO datetime with +02:00 offset");
});

/** 41. Positive half-hour timezone offset (+05:30) */
test("41. Positive half-hour timezone offset (+05:30)", () => {
    const df = $df.dataFrame({ s: ["14:30:00+05:30"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "09:00:00.000", "+05:30 offset converts to UTC");
});

/** 42. Negative half-hour timezone offset (-03:30) */
test("42. Negative half-hour timezone offset (-03:30)", () => {
    const df = $df.dataFrame({ s: ["14:30:00-03:30"] });
    const res = df.select($df.col("s").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "18:00:00.000", "-03:30 offset converts to UTC");
});

/** 43. Non-string fallback (Date, number, boolean) */
test("43. Non-string fallback (Date, number, boolean)", () => {
    const d = new Date("2026-05-25T14:30:15.123Z");
    const df = $df.dataFrame({ v: [d, 12345, true] as any[] });
    const res = df.select($df.col("v").str.toTime().alias("t")).toDicts() as any[];
    assertEqual(res[0].t, "14:30:15.000", "Date fallback extracts UTC HH:MM:SS.000");
    const expectedNumHour = String(((0 + Math.round(new Date().getTimezoneOffset() / 60)) % 24 + 24) % 24).padStart(2, "0");
    const validNumTimes = [`${expectedNumHour}:00:00.000`, "00:00:00.000"];
    if (!validNumTimes.includes(res[1].t)) {
        assertEqual(res[1].t, `${expectedNumHour}:00:00.000`, "number fallback parsed as time string");
    }
    assertEqual(res[2].t, null, "boolean fallback returns null");
});
