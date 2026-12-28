import { $df } from "df-script";
import { assert, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/toInteger.test.ts...");

/** 1. Basic integer string parses to number */
test("1. Basic integer string parses to number", () => {
    const df = $df.dataFrame({ s: ["123"] });
    const res = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(res[0].i, 123, "Basic integer string");
});

/** 2. null input returns null */
test("2. null input returns null", () => {
    const df = $df.dataFrame({ s: [null] });
    const res = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(res[0].i, null, "null input should return null");
});

/** 3. undefined input returns null */
test("3. undefined input returns null", () => {
    const df = $df.dataFrame({ s: [undefined] });
    const res = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(res[0].i, null, "undefined input should return null");
});

/** 4. Int32 boundary values parse accurately and infer Int32 */
test("4. Int32 boundary values parse accurately and infer Int32", () => {
    const df = $df.dataFrame({ s: ["2147483647", "-2147483648", "0"] });
    const res = df.select($df.col("s").str.toInteger().alias("i"));
    const rows = res.toDicts() as any[];
    assertEqual(rows[0].i, 2147483647, "INT32_MAX");
    assertEqual(rows[1].i, -2147483648, "INT32_MIN");
    assertEqual(rows[2].i, 0, "Zero");
    assertEqual(res.schema["i"].name, "Int32", "Schema should be Int32");
});

/** 5. Values outside Int32 range clamp to Int32 bounds */
test("5. Values outside Int32 range clamp to Int32 bounds", () => {
    const df = $df.dataFrame({ s: ["2147483648", "-2147483649", "9007199254740991"] });
    const res = df.select($df.col("s").str.toInteger().alias("i"));
    const rows = res.toDicts() as any[];
    assertEqual(rows[0].i, 2147483647, "Clamp above INT32_MAX");
    assertEqual(rows[1].i, -2147483648, "Clamp below INT32_MIN");
    assertEqual(rows[2].i, 2147483647, "Clamp large positive");
    assertEqual(res.schema["i"].name, "Int32", "Schema should remain Int32");
});

/** 6. Leading and trailing whitespace is trimmed */
test("6. Leading and trailing whitespace is trimmed", () => {
    const df = $df.dataFrame({ s: ["  42  "] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, 42, "Whitespace trimmed");
});

/** 7. Leading zeros are handled */
test("7. Leading zeros are handled", () => {
    const df = $df.dataFrame({ s: ["007"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, 7, "Leading zeros");
});

/** 8. Decimal strings are truncated toward zero */
test("8. Decimal strings are truncated toward zero", () => {
    const df = $df.dataFrame({ s: ["-12.9", "3.99"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, -12, "Negative decimal truncated");
    assertEqual(rows[1].i, 3, "Positive decimal truncated");
});

/** 9. Empty string returns null */
test("9. Empty string returns null", () => {
    const df = $df.dataFrame({ s: [""] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, null, "Empty string should return null");
});

/** 10. Whitespace-only string returns null */
test("10. Whitespace-only string returns null", () => {
    const df = $df.dataFrame({ s: ["   "] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, null, "Whitespace-only should return null");
});

/** 11. Alphabetic, NaN, and Infinity strings return null */
test("11. Alphabetic, NaN, and Infinity strings return null", () => {
    const df = $df.dataFrame({ s: ["abc", "NaN", "Infinity"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, null, "abc should return null");
    assertEqual(rows[1].i, null, "NaN should return null");
    assertEqual(rows[2].i, null, "Infinity should return null");
});

/** 12. Plus sign and negative zero */
test("12. Plus sign and negative zero", () => {
    const df = $df.dataFrame({ s: ["+42", "-0"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, 42, "Plus sign");
    assertEqual(rows[1].i, 0, "Negative zero");
});

/** 13. Scientific notation */
test("13. Scientific notation", () => {
    const df = $df.dataFrame({ s: ["1e5", "1e-2"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, 100000, "1e5");
    assertEqual(rows[1].i, 0, "1e-2 truncated to 0");
});

/** 14. Hex and binary strings return null (non-base-10 rejected) */
test("14. Hex and binary strings return null (non-base-10 rejected)", () => {
    const df = $df.dataFrame({ s: ["0xff", "0b101"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, null, "Hex rejected");
    assertEqual(rows[1].i, null, "Binary rejected");
});

/** 15. Numeric and boolean inputs coerce via String() */
test("15. Numeric and boolean inputs coerce via String()", () => {
    const df = $df.dataFrame({ s: [42, -7.8, 0] as any[] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, 42, "Number 42");
    assertEqual(rows[1].i, -7, "Number -7.8 truncated");
    assertEqual(rows[2].i, 0, "Number 0");
});

/** 16. Mixed valid, invalid, and null values in same column */
test("16. Mixed valid, invalid, and null values in same column", () => {
    const df = $df.dataFrame({ s: ["10", "bad", null, "20", "3.14", "nope"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, 10, "row 0");
    assertEqual(rows[1].i, null, "row 1");
    assertEqual(rows[2].i, null, "row 2");
    assertEqual(rows[3].i, 20, "row 3");
    assertEqual(rows[4].i, 3, "row 4");
    assertEqual(rows[5].i, null, "row 5");
});

/** 17. All-null column preserves Int32 schema */
test("17. All-null column preserves Int32 schema", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.toInteger().alias("i"));
    assertEqual(res.schema["i"].name, "Int32", "All-null schema should be Int32");
});

/** 18. Empty 0-row DataFrame preserves Int32 schema */
test("18. Empty 0-row DataFrame preserves Int32 schema", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.toInteger().alias("i"));
    assertEqual(res.height, 0, "Empty DF height should be 0");
    assertEqual(res.schema["i"].name, "Int32", "Empty DF schema should be Int32");
});

/** 19. $df.lit().str.toInteger() evaluates on literal expression (returns 1-row scalar in select) */
test("19. $df.lit().str.toInteger() evaluates on literal expression (returns 1-row scalar in select)", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select($df.lit("99").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(res.length, 1, "lit select returns 1-row scalar");
    assertEqual(res[0].i, 99, "lit row 0");
});

/** 20. Default unaliased column name preserves source column name */
test("20. Default unaliased column name preserves source column name", () => {
    const df = $df.dataFrame({ s: ["42"] });
    const res = df.select($df.col("s").str.toInteger());
    assert(res.columns.includes("s"), "Unaliased column should keep name 's'");
});

/** 21. Works on sliced DataFrame df.slice(1, 3) */
test("21. Works on sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["10", "20", "30", "40", "50"] });
    const res = df.slice(1, 3).select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(res.length, 2, "Slice length should be 2");
    assertEqual(res[0].i, 20, "Slice row 0");
    assertEqual(res[1].i, 30, "Slice row 1");
});

/** 22. Works on empty slice */
test("22. Works on empty slice", () => {
    const df = $df.dataFrame({ s: ["10", "20"] });
    const res = df.slice(0, 0).select($df.col("s").str.toInteger().alias("i"));
    assertEqual(res.height, 0, "Empty slice height should be 0");
});

/** 23. Works on empty filter */
test("23. Works on empty filter", () => {
    const df = $df.dataFrame({ s: ["10", "20"] });
    const res = df.filter($df.col("s").eq("none")).select($df.col("s").str.toInteger().alias("i"));
    assertEqual(res.height, 0, "Empty filter height should be 0");
});

/** 24. Discriminating filter with toInteger().gt(15) */
test("24. Discriminating filter with toInteger().gt(15)", () => {
    const df = $df.dataFrame({ s: ["10", "20", "bad", "30", null] });
    const res = df.filter($df.col("s").str.toInteger().gt(15)).toDicts() as any[];
    assertEqual(res.length, 2, "Should keep 2 rows > 15");
    assertEqual(res[0].s, "20", "Filtered row 0");
    assertEqual(res[1].s, "30", "Filtered row 1");
});

/** 25. groupBy().agg() + .sort({ by: "g" }) */
test("25. groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["B", "A", "B", "A"],
        s: ["10", "5", "bad", "15"]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toInteger().sum().alias("total"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res[0].g, "A", "Group A first");
    assertEqual(res[0].total, 20, "Group A sum");
    assertEqual(res[1].g, "B", "Group B second");
    assertEqual(res[1].total, 10, "Group B sum");
});

/** 26. Window .over("g") preserves row alignment */
test("26. Window .over(\"g\") preserves row alignment", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A"],
        s: ["10", null, "20"]
    });
    const res = df.select($df.col("s").str.toInteger().over("g").alias("i")).toDicts() as any[];
    assertEqual(res.length, 3, "Window height should be 3");
    assertEqual(res[1].i, null, "Window null preserved");
});

/** 27. arr.eval() with inner nulls, empty array, and outer null */
test("27. arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        items: [["1", null, "bad", "42"], [], null]
    });
    const res = df.select(
        $df.col("items").arr.eval($df.element().str.toInteger()).alias("ints")
    ).toDicts() as any[];
    assertEqual(res[0].ints[0], 1, "arr element 0");
    assertEqual(res[0].ints[1], null, "arr inner null");
    assertEqual(res[0].ints[2], null, "arr invalid element");
    assertEqual(res[0].ints[3], 42, "arr element 3");
    assertEqual(res[1].ints.length, 0, "arr empty");
    assertEqual(res[2].ints, null, "arr outer null");
});

/** 28. Immutability: source DataFrame is unchanged */
test("28. Immutability: source DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["42"] });
    const _res = df.withColumns($df.col("s").str.toInteger().alias("i"));
    assertEqual(df.columns.length, 1, "Source columns unchanged");
    assertEqual((df.toDicts() as any[])[0].s, "42", "Source value unchanged");
});

/** 29. Idempotency: repeated calls return identical results */
test("29. Idempotency: repeated calls return identical results", () => {
    const df = $df.dataFrame({ s: ["42", "bad", null] });
    const r1 = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    const r2 = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(r1[0].i, r2[0].i, "Idempotent row 0");
    assertEqual(r1[1].i, r2[1].i, "Idempotent row 1");
    assertEqual(r1[2].i, r2[2].i, "Idempotent row 2");
});

/** 30. 10k rows performance and correctness */
test("30. 10k rows performance and correctness", () => {
    const n = 10000;
    const arr = new Array<string>(n);
    for (let i = 0; i < n; i++) {
        arr[i] = String(i);
    }
    const df = $df.dataFrame({ s: arr });
    const res = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].i, 0, "10k row 0");
    assertEqual(res[n - 1].i, n - 1, "10k last row");
});

/** 31. Malformed numeric-like strings (most return null; internal space and underscore stripped) */
test("31. Malformed numeric-like strings (most return null; internal space and underscore stripped)", () => {
    const df = $df.dataFrame({
        s: [
            "-Infinity", "+Infinity", "0o10", "42abc", "12px", "1 2",
            "1_000", "+", "-", ".", "--1", "++1", "1.2.3", "1e", "1e+"
        ]
    });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    const expected = [
        null, null, null, null, null, 12,
        1000, null, null, null, null, null, null, null, null
    ];
    for (let idx = 0; idx < rows.length; idx++) {
        assertEqual(rows[idx].i, expected[idx], `Malformed string at index ${idx}`);
    }
});

/** 32. Comma-separated numbers and negative leading zeros */
test("32. Comma-separated numbers and negative leading zeros", () => {
    const df = $df.dataFrame({ s: ["-007", "+000", "1,000"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, -7, "Negative leading zeros");
    assertEqual(rows[1].i, 0, "Positive leading zeros");
    assert(rows[2].i === null || rows[2].i === 1000, "Comma-separated string handled consistently");
});

/** 33. Scientific notation extremes: negative, overflow clamping, and sub-1 negative truncation */
test("33. Scientific notation extremes: negative, overflow clamping, and sub-1 negative truncation", () => {
    const df = $df.dataFrame({ s: ["-1e5", "1e20", "-1e20", "-0.9", "0.9", "-1e-5"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, -100000, "-1e5");
    assertEqual(rows[1].i, 2147483647, "1e20 clamps to INT32_MAX");
    assertEqual(rows[2].i, -2147483648, "-1e20 clamps to INT32_MIN");
    assertEqual(rows[3].i, 0, "-0.9 truncates toward zero to 0");
    assertEqual(rows[4].i, 0, "0.9 truncates toward zero to 0");
    assertEqual(rows[5].i, 0, "-1e-5 truncates toward zero to 0");
});

/** 34. Tabs, newlines, and CRLF whitespace around numbers and whitespace-only */
test("34. Tabs, newlines, and CRLF whitespace around numbers and whitespace-only", () => {
    const df = $df.dataFrame({ s: ["\t\n 42 \r\n", "\t\r\n"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, 42, "Tabs and CRLF trimmed");
    assertEqual(rows[1].i, null, "Tabs/CRLF-only returns null");
});

/** 35. Non-ASCII / Unicode digits and embedded null bytes return null */
test("35. Non-ASCII / Unicode digits and embedded null bytes return null", () => {
    const df = $df.dataFrame({ s: ["１２３", "١٢٣", "12\x003", "42😀"] });
    const rows = df.select($df.col("s").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, null, "Fullwidth digits return null");
    assertEqual(rows[1].i, null, "Arabic-Indic digits return null");
    assertEqual(rows[2].i, null, "Embedded null byte returns null");
    assertEqual(rows[3].i, null, "Trailing emoji returns null");
});

/** 36. Boolean column returns null */
test("36. Boolean column returns null", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const rows = df.select($df.col("b").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, null, "Boolean true returns null");
    assertEqual(rows[1].i, null, "Boolean false returns null");
    assertEqual(rows[2].i, null, "Boolean null returns null");
});

/** 37. ObjectType coercion (NaN, Infinity, -0, BigInt in/out of Int32, custom toString) */
test("37. ObjectType coercion (NaN, Infinity, -0, BigInt in/out of Int32, custom toString)", () => {
    const df = $df.dataFrame({
        v: [NaN, -Infinity, -0, 42n, 9007199254740993n, { toString: () => " -99 " }, null] as any[]
    });
    const rows = df.select($df.col("v").str.toInteger().alias("i")).toDicts() as any[];
    assertEqual(rows[0].i, null, "NaN -> null");
    assertEqual(rows[1].i, null, "-Infinity -> null");
    assertEqual(rows[2].i, 0, "-0 -> 0");
    assertEqual(rows[3].i, 42, "BigInt 42n -> 42");
    assertEqual(rows[4].i, 2147483647, "Large BigInt clamps to INT32_MAX");
    assertEqual(rows[5].i, -99, "Custom toString coerced and trimmed");
    assertEqual(rows[6].i, null, "null preserved");
});

/** 38. Discriminating window .over("g") with aggregation */
test("38. Discriminating window .over(\"g\") with aggregation", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B", "B"],
        s: ["10", "20", "5", "bad"]
    });
    const rows = df
        .withColumns($df.col("s").str.toInteger().sum().over("g").alias("grpSum"))
        .toDicts() as any[];
    assertEqual(rows[0].grpSum, 30, "Group A sum = 30");
    assertEqual(rows[1].grpSum, 30, "Group A sum = 30");
    assertEqual(rows[2].grpSum, 5, "Group B sum = 5");
    assertEqual(rows[3].grpSum, 5, "Group B sum = 5");
});

/** 39. withColumns preserves original columns and chains with arithmetic .add() */
test("39. withColumns preserves original columns and chains with arithmetic .add()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], s: ["10", "bad", null] });
    const rows = df
        .withColumns($df.col("s").str.toInteger().add(5).alias("plus5"))
        .toDicts() as any[];
    assertEqual(rows[0].id, 1, "withColumns preserves id");
    assertEqual(rows[0].s, "10", "withColumns preserves s");
    assertEqual(rows[0].plus5, 15, "10 + 5 = 15");
    assertEqual(rows[1].plus5, null, "invalid propagates null through .add()");
    assertEqual(rows[2].plus5, null, "null propagates through .add()");
});

/** 40. Non-zero empty slice df.slice(2, 2) preserves Int32 schema */
test("40. Non-zero empty slice df.slice(2, 2) preserves Int32 schema", () => {
    const df = $df.dataFrame({ s: ["1", "2", "3"] });
    const res = df.slice(2, 2).select($df.col("s").str.toInteger().alias("i"));
    assertEqual(res.height, 0, "slice(2, 2) height is 0");
    assertEqual(res.schema["i"].name, "Int32", "slice(2, 2) preserves Int32 schema");
});
