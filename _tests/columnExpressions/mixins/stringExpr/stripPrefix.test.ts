import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/stripPrefix.test.ts...");

/** 1. Basic prefix stripping when prefix matches */
test("1. Basic prefix stripping when prefix matches", () => {
    const df = $df.dataFrame({ text: ["pre-middle-suf", "pre-only"] });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["middle-suf", "only"], "Should strip matching prefix");
});

/** 2. No-op when prefix does not match */
test("2. No-op when prefix does not match", () => {
    const df = $df.dataFrame({ text: ["no-pre", "other", "PRE-upper"] });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["no-pre", "other", "PRE-upper"], "Should leave non-matching strings unchanged");
});

/** 3. Null values propagate as null */
test("3. Null values propagate as null", () => {
    const df = $df.dataFrame({ text: ["pre-a", null, "pre-b", null] });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["a", null, "b", null], "Should preserve nulls");
});

/** 4. Empty input string returns empty string */
test("4. Empty input string returns empty string", () => {
    const df = $df.dataFrame({ text: [""] });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, [""], "Empty string should remain empty");
});

/** 5. Empty prefix returns original string unchanged */
test("5. Empty prefix returns original string unchanged", () => {
    const df = $df.dataFrame({ text: ["abc", "", null] });
    const res = df.select($df.col("text").str.stripPrefix("").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["abc", "", null], "Empty prefix should not modify strings");
});

/** 6. Prefix equal to entire string returns empty string */
test("6. Prefix equal to entire string returns empty string", () => {
    const df = $df.dataFrame({ text: ["exact"] });
    const res = df.select($df.col("text").str.stripPrefix("exact").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, [""], "Exact match should yield empty string");
});

/** 7. Prefix longer than input string returns original string */
test("7. Prefix longer than input string returns original string", () => {
    const df = $df.dataFrame({ text: ["pre", "p", ""] });
    const res = df.select($df.col("text").str.stripPrefix("prefix-long").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["pre", "p", ""], "Longer prefix should leave shorter strings unchanged");
});

/** 8. Case-sensitive matching */
test("8. Case-sensitive matching", () => {
    const df = $df.dataFrame({ text: ["abc123", "ABC123", "Abc123"] });
    const res = df.select($df.col("text").str.stripPrefix("abc").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["123", "ABC123", "Abc123"], "Prefix matching must be case-sensitive");
});

/** 9. Prefix present only in middle or end is not stripped */
test("9. Prefix present only in middle or end is not stripped", () => {
    const df = $df.dataFrame({ text: ["x-pre-y", "end-pre-"] });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["x-pre-y", "end-pre-"], "Should only strip at the start");
});

/** 10. Repeated prefix is stripped only once */
test("10. Repeated prefix is stripped only once", () => {
    const df = $df.dataFrame({ text: ["pre-pre-value", "pre-pre-pre-"] });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["pre-value", "pre-pre-"], "Should strip prefix at most once");
});

/** 11. Whitespace-only prefix and leading spaces */
test("11. Whitespace-only prefix and leading spaces", () => {
    const df = $df.dataFrame({ text: ["  hello", " hello", "\thello"] });
    const res = df.select($df.col("text").str.stripPrefix("  ").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["hello", " hello", "\thello"], "Should match exact leading whitespace");
});

/** 12. Regex metacharacters treated literally */
test("12. Regex metacharacters treated literally", () => {
    const df = $df.dataFrame({
        text: ["[a+b].*(c)?^$\\|value", "xabxvalue", "[a+b].*(c)?^$\\|"]
    });
    const prefix = "[a+b].*(c)?^$\\|";
    const res = df.select($df.col("text").str.stripPrefix(prefix).alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["value", "xabxvalue", ""], "Regex metacharacters must be treated literally");
});

/** 13. Dot metacharacter does not match arbitrary characters */
test("13. Dot metacharacter does not match arbitrary characters", () => {
    const df = $df.dataFrame({ text: ["a.b", "axb", "a_b"] });
    const res = df.select($df.col("text").str.stripPrefix("a.").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["b", "axb", "a_b"], "Dot must be literal");
});

/** 14. Newline, carriage return, and tab characters in prefix and input */
test("14. Newline, carriage return, and tab characters in prefix and input", () => {
    const df = $df.dataFrame({ text: ["\r\n\tbody", "\n\tbody", "body"] });
    const res = df.select($df.col("text").str.stripPrefix("\r\n\t").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["body", "\n\tbody", "body"], "Should handle control whitespace literally");
});

/** 15. Unicode accented characters exact match */
test("15. Unicode accented characters exact match", () => {
    const df = $df.dataFrame({ text: ["café-latte", "cafe-latte"] });
    const res = df.select($df.col("text").str.stripPrefix("café-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["latte", "cafe-latte"], "Should strip matching Unicode prefix");
});

/** 16. NFC vs NFD normalization mismatch does not strip */
test("16. NFC vs NFD normalization mismatch does not strip", () => {
    const nfc = "\u00e9-item";
    const nfd = "e\u0301-item";
    const df = $df.dataFrame({ text: [nfc, nfd] });
    const res = df.select($df.col("text").str.stripPrefix("\u00e9-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["item", nfd], "NFC prefix should not strip NFD sequence");
});

/** 17. Emoji and surrogate pair prefix stripping */
test("17. Emoji and surrogate pair prefix stripping", () => {
    const df = $df.dataFrame({ text: ["🚀launch", "🔥launch", "🚀"] });
    const res = df.select($df.col("text").str.stripPrefix("🚀").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["launch", "🔥launch", ""], "Should strip emoji surrogate pair cleanly");
});

/** 18. RTL text (Arabic/Hebrew) prefix stripping */
test("18. RTL text (Arabic/Hebrew) prefix stripping", () => {
    const df = $df.dataFrame({ text: ["مرحبا-عالم", "שלום-עולם"] });
    const res = df.select($df.col("text").str.stripPrefix("مرحبا-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["عالم", "שלום-עולם"], "Should strip RTL prefix accurately");
});

/** 19. Null-byte in prefix and input */
test("19. Null-byte in prefix and input", () => {
    const df = $df.dataFrame({ text: ["\0pre-val", "pre-val", "\0"] });
    const res = df.select($df.col("text").str.stripPrefix("\0pre-").alias("s")).toDict()["s"] as (string | null)[];
    assertDeepEqual(res, ["val", "pre-val", "\0"], "Should handle null-byte prefix literally");
});

/** 20. Output schema dtype is Utf8 */
test("20. Output schema dtype is Utf8", () => {
    const df = $df.dataFrame({ text: ["pre-a", "b"] });
    const out = df.select($df.col("text").str.stripPrefix("pre-").alias("s"));
    assertEqual(out.schema.s.name, "Utf8", "Output dtype should be Utf8");
});

/** 21. Default unaliased column name is preserved */
test("21. Default unaliased column name is preserved", () => {
    const df = $df.dataFrame({ text: ["pre-a", "pre-b"] });
    const out = df.select($df.col("text").str.stripPrefix("pre-"));
    assertDeepEqual(out.columns, ["text"], "Unaliased expression should keep source column name");
    assertDeepEqual(out.toDict()["text"] as string[], ["a", "b"], "Values should be stripped under original name");
});

/** 22. $df.lit() expression support (returns length-1 column in select) */
test("22. $df.lit() expression support (returns length-1 column in select)", () => {
    const df = $df.dataFrame({ id: [1, 2, 3] });
    const res = df.select($df.lit("pre-hello").str.stripPrefix("pre-").alias("s")).toDict()["s"] as string[];
    assertDeepEqual(res, ["hello"], "$df.lit() should support stripPrefix");
});

/** 23. ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString */
test("23. ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString", () => {
    const customObj = { toString: () => "pre-custom" };
    const df = $df.dataFrame({
        v: [NaN, -Infinity, -0, BigInt(42), customObj] as any[]
    });
    const res = df.select($df.col("v").str.stripPrefix("pre-").alias("s")).toDict()["s"] as string[];
    assertDeepEqual(res, ["NaN", "-Infinity", "0", "42", "custom"], "Should coerce ObjectType values to string before stripping");
});

/** 24. .arr.eval() with inner nulls, empty array, and outer null */
test("24. .arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        arr: [["pre-a", null, "no"], [], null, ["pre-b"]]
    });
    const res = df.select(
        $df.col("arr").arr.eval($df.element().str.stripPrefix("pre-")).alias("s")
    ).toDict()["s"] as any[];
    assertDeepEqual(res, [["a", null, "no"], [], null, ["b"]], "Should work inside arr.eval()");
});

/** 25. df.slice(1, 3) partial slice */
test("25. df.slice(1, 3) partial slice", () => {
    const df = $df.dataFrame({ text: ["pre-0", "pre-1", "pre-2", "pre-3"] });
    const res = df.slice(1, 3).select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as string[];
    assertDeepEqual(res, ["1", "2"], "Should strip prefix on sliced DataFrame");
});

/** 26. Empty df.slice(2, 2) */
test("26. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ text: ["pre-0", "pre-1", "pre-2"] });
    const out = df.slice(2, 2).select($df.col("text").str.stripPrefix("pre-").alias("s"));
    assertEqual(out.height, 0, "Empty slice should have 0 rows");
    assertEqual(out.schema.s.name, "Utf8", "Empty slice should preserve Utf8 schema");
});

/** 27. Empty df.filter() */
test("27. Empty df.filter()", () => {
    const df = $df.dataFrame({ text: ["pre-0", "pre-1"] });
    const out = df.filter($df.col("text").eq("missing")).select($df.col("text").str.stripPrefix("pre-").alias("s"));
    assertEqual(out.height, 0, "Empty filter result should have 0 rows");
    assertEqual(out.schema.s.name, "Utf8", "Empty filter result should preserve Utf8 schema");
});

/** 28. groupBy with discriminating assertions */
test("28. groupBy with discriminating assertions", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        text: ["pre-x", "pre-y", "pre-z", "other"]
    });
    const out = df
        .groupBy("g")
        .agg($df.col("text").str.stripPrefix("pre-").first().alias("s"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(out, [
        { g: "a", s: "x" },
        { g: "b", s: "z" }
    ], "Groups should produce distinct stripped values");
});

/** 29. .over() window expression with discriminating assertions */
test("29. .over() window expression with discriminating assertions", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        text: ["pre-1", "no-2", "pre-3", "pre-4"]
    });
    const out = df
        .withColumns($df.col("text").str.stripPrefix("pre-").first().over("g").alias("s"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(out, [
        { g: "a", text: "pre-1", s: "1" },
        { g: "a", text: "no-2", s: "1" },
        { g: "b", text: "pre-3", s: "3" },
        { g: "b", text: "pre-4", s: "3" }
    ], "Window over() should produce distinct values per group");
});

/** 30. filter() with discriminating assertions (drops some rows) */
test("30. filter() with discriminating assertions (drops some rows)", () => {
    const df = $df.dataFrame({
        text: ["pre-keep", "pre-drop", "keep", "drop"]
    });
    const out = df
        .filter($df.col("text").str.stripPrefix("pre-").eq("keep"))
        .toDict()["text"] as string[];
    assertDeepEqual(out, ["pre-keep", "keep"], "Filter should keep only matching rows and drop others");
});

/** 31. Immutability of original DataFrame */
test("31. Immutability of original DataFrame", () => {
    const df = $df.dataFrame({ text: ["pre-a", "pre-b"] });
    const out = df.withColumns($df.col("text").str.stripPrefix("pre-").alias("s"));
    assertDeepEqual(df.toDict()["text"] as string[], ["pre-a", "pre-b"], "Original DataFrame must remain unchanged");
    assertDeepEqual(out.toDict()["s"] as string[], ["a", "b"], "Derived column should be stripped");
});

/** 32. Duplicate inputs all stripped consistently */
test("32. Duplicate inputs all stripped consistently", () => {
    const df = $df.dataFrame({ text: ["pre-dup", "pre-dup", "pre-dup"] });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as string[];
    assertDeepEqual(res, ["dup", "dup", "dup"], "All duplicate inputs should strip identically");
});

/** 33. Chained stripPrefix calls remove nested prefixes */
test("33. Chained stripPrefix calls remove nested prefixes", () => {
    const df = $df.dataFrame({ text: ["pre-pre-body", "pre-body"] });
    const res = df
        .select($df.col("text").str.stripPrefix("pre-").str.stripPrefix("pre-").alias("s"))
        .toDict()["s"] as string[];
    assertDeepEqual(res, ["body", "body"], "Chained stripPrefix calls should strip twice");
});

/** 34. Large string (100k chars) */
test("34. Large string (100k chars)", () => {
    const payload = "x".repeat(100_000);
    const df = $df.dataFrame({ text: ["pre-" + payload] });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as string[];
    assertEqual(res[0].length, 100_000, "Large string should have prefix removed accurately");
    assert(res[0] === payload, "Large string payload should match exactly");
});

/** 35. Large row count (10k rows) */
test("35. Large row count (10k rows)", () => {
    const n = 10_000;
    const text = new Array<string>(n);
    for (let i = 0; i < n; i++) {
        text[i] = i % 2 === 0 ? `pre-${i}` : `no-${i}`;
    }
    const df = $df.dataFrame({ text });
    const res = df.select($df.col("text").str.stripPrefix("pre-").alias("s")).toDict()["s"] as string[];
    assertEqual(res.length, n, "Should return 10k rows");
    assertEqual(res[0], "0", "Row 0 should be stripped");
    assertEqual(res[1], "no-1", "Row 1 should be unchanged");
    assertEqual(res[n - 2], String(n - 2), "Last even row should be stripped");
    assertEqual(res[n - 1], `no-${n - 1}`, "Last odd row should be unchanged");
});

console.log("stripPrefix.test.ts passed all 35 tests!");
