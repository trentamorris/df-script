import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/escapeRegex.test.ts...");

/** 1. Plain string unchanged (tc39 default) */
test("1. Plain string unchanged (tc39 default)", () => {
    const df = $df.dataFrame({ s: ["hello world", "abc123", "plain"] });
    const out = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e;
    assertDeepEqual(out, ["hello world", "abc123", "plain"]);
});

/** 2. Default mode matches explicit tc39 mode */
test("2. Default mode matches explicit tc39 mode", () => {
    const df = $df.dataFrame({ s: ["a.b c"] });
    const def = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e;
    const exp = df.select($df.col("s").str.escapeRegex({ mode: "tc39" }).alias("e")).toDict().e;
    assertDeepEqual(def, exp);
});

/** 3. Empty options object uses tc39 mode */
test("3. Empty options object uses tc39 mode", () => {
    const df = $df.dataFrame({ s: ["a.b c"] });
    const out = df.select($df.col("s").str.escapeRegex({}).alias("e")).toDict().e;
    assertDeepEqual(out, ["a\\.b c"]);
});

/** 4. Explicit undefined mode uses tc39 mode */
test("4. Explicit undefined mode uses tc39 mode", () => {
    const df = $df.dataFrame({ s: ["a.b c"] });
    const out = df.select($df.col("s").str.escapeRegex({ mode: undefined }).alias("e")).toDict().e;
    assertDeepEqual(out, ["a\\.b c"]);
});

/** 5. nonAlphanumericAscii mode escapes spaces and underscores */
test("5. nonAlphanumericAscii mode escapes spaces and underscores", () => {
    const df = $df.dataFrame({ s: ["a b_c"] });
    const out = df.select($df.col("s").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("e")).toDict().e;
    assertDeepEqual(out, ["a\\ b\\_c"]);
});

/** 6. Escapes dot (.) */
test("6. Escapes dot (.)", () => {
    const df = $df.dataFrame({ s: ["a.b"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\.b"]);
});

/** 7. Escapes asterisk (*) */
{
    const df = $df.dataFrame({ s: ["a*b"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\*b"]);
}

/** 8. Escapes plus (+) */
test("8. Escapes plus (+)", () => {
    const df = $df.dataFrame({ s: ["a+b"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\+b"]);
});

/** 9. Escapes question mark (?) */
test("9. Escapes question mark (?)", () => {
    const df = $df.dataFrame({ s: ["a?b"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\?b"]);
});

/** 10. Escapes caret (^) */
test("10. Escapes caret (^)", () => {
    const df = $df.dataFrame({ s: ["^a"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["\\^a"]);
});

/** 11. Escapes dollar ($) */
test("11. Escapes dollar ($)", () => {
    const df = $df.dataFrame({ s: ["a$"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\$"]);
});

/** 12. Escapes curly braces ({ and }) */
test("12. Escapes curly braces ({ and })", () => {
    const df = $df.dataFrame({ s: ["a{1,2}"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\{1\\,2\\}"]);
});

/** 13. Escapes parentheses (( and )) */
test("13. Escapes parentheses (( and ))", () => {
    const df = $df.dataFrame({ s: ["(a)"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["\\(a\\)"]);
});

/** 14. Escapes pipe (|) */
test("14. Escapes pipe (|)", () => {
    const df = $df.dataFrame({ s: ["a|b"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\|b"]);
});

/** 15. Escapes square brackets ([ and ]) */
test("15. Escapes square brackets ([ and ])", () => {
    const df = $df.dataFrame({ s: ["[a-z]"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["\\[a\\-z\\]"]);
});

/** 16. Escapes backslash (\) */
test("16. Escapes backslash (\\)", () => {
    const df = $df.dataFrame({ s: ["a\\b"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\\\b"]);
});

/** 17. Empty string returns empty string */
test("17. Empty string returns empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, [""]);
});

/** 18. Null row returns null */
test("18. Null row returns null", () => {
    const df = $df.dataFrame({ s: ["a.b", null, "c+d"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\.b", null, "c\\+d"]);
});

/** 19. Undefined row returns null */
test("19. Undefined row returns null", () => {
    const df = $df.dataFrame({ s: ["a.b", undefined, "c+d"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["a\\.b", null, "c\\+d"]);
});

/** 20. Round-trip safety: escaped dot matches literal dot */
test("20. Round-trip safety: escaped dot matches literal dot", () => {
    const orig = "a.b";
    const escaped = $df.dataFrame({ s: [orig] }).select($df.col("s").str.escapeRegex().alias("e")).toDict().e[0] as string;
    const re = new RegExp(`^${escaped}$`);
    assert(re.test(orig), "Escaped dot should match original literal");
    assert(!re.test("axb"), "Escaped dot should not match non-literal char");
});

/** 21. Round-trip safety: escaped plus matches literal plus */
test("21. Round-trip safety: escaped plus matches literal plus", () => {
    const orig = "a+b";
    const escaped = $df.dataFrame({ s: [orig] }).select($df.col("s").str.escapeRegex().alias("e")).toDict().e[0] as string;
    const re = new RegExp(`^${escaped}$`);
    assert(re.test(orig), "Escaped plus should match original literal");
    assert(!re.test("aab"), "Escaped plus should not match repeated char");
});

/** 22. Round-trip safety: escaped brackets match literal brackets */
test("22. Round-trip safety: escaped brackets match literal brackets", () => {
    const orig = "[a-z]";
    const escaped = $df.dataFrame({ s: [orig] }).select($df.col("s").str.escapeRegex().alias("e")).toDict().e[0] as string;
    const re = new RegExp(`^${escaped}$`);
    assert(re.test(orig), "Escaped brackets should match original literal");
    assert(!re.test("m"), "Escaped brackets should not act as char class");
});

/** 23. Round-trip safety: escaped anchors match literal anchors */
test("23. Round-trip safety: escaped anchors match literal anchors", () => {
    const orig = "^foo$";
    const escaped = $df.dataFrame({ s: [orig] }).select($df.col("s").str.escapeRegex().alias("e")).toDict().e[0] as string;
    const re = new RegExp(`^${escaped}$`, "u");
    assert(re.test(orig), "Escaped anchors should match original literal");
    assert(!re.test("foo"), "Escaped anchors should not match unanchored text");
});

/** 24. Unicode text passes through unchanged */
test("24. Unicode text passes through unchanged", () => {
    const df = $df.dataFrame({ s: ["café", "日本語", "العربية"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["café", "日本語", "العربية"]);
});

/** 25. Emoji and ZWJ sequences pass through unchanged */
test("25. Emoji and ZWJ sequences pass through unchanged", () => {
    const df = $df.dataFrame({ s: ["🎉", "👨‍👩‍👧‍👦"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["🎉", "👨‍👩‍👧‍👦"]);
});

/** 26. Control characters and null byte are escaped */
test("26. Control characters and null byte are escaped", () => {
    const df = $df.dataFrame({ s: ["\x00\t\n\r\x1f\x7f"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["\\x00\\t\\n\\r\\x1f\\x7f"]);
});

/** 27. Lone surrogates are escaped safely */
test("27. Lone surrogates are escaped safely", () => {
    const df = $df.dataFrame({ s: ["\uD800", "\uDC00"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["\\ud800", "\\udc00"]);
});

/** 28. Non-string numeric column is coerced */
test("28. Non-string numeric column is coerced", () => {
    const df = $df.dataFrame({ n: [1.5, -1, 0] });
    assertDeepEqual(df.select($df.col("n").str.escapeRegex().alias("e")).toDict().e, ["1\\.5", "\\-1", "0"]);
});

/** 29. Non-string boolean column is coerced */
test("29. Non-string boolean column is coerced", () => {
    const df = $df.dataFrame({ b: [true, false] });
    assertDeepEqual(df.select($df.col("b").str.escapeRegex().alias("e")).toDict().e, ["true", "false"]);
});

/** 30. 0-row DataFrame preserves height 0 and Utf8 dtype */
test("30. 0-row DataFrame preserves height 0 and Utf8 dtype", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.escapeRegex().alias("e"));
    assertEqual(res.height, 0);
    assertEqual(res.schema.e, $df.Utf8);
});

/** 31. All-null column returns all nulls */
test("31. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ s: [null, null] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, [null, null]);
});

/** 32. All-empty column returns all empty strings */
test("32. All-empty column returns all empty strings", () => {
    const df = $df.dataFrame({ s: ["", ""] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["", ""]);
});

/** 33. Sliced DataFrame df.slice(1, 3) */
test("33. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a.b", "c+d", "e*f", "g?h"] }).slice(1, 3);
    assertDeepEqual(df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e, ["c\\+d", "e\\*f"]);
});

/** 34. Empty filter() result preserves height 0 */
test("34. Empty filter() result preserves height 0", () => {
    const df = $df.dataFrame({ s: ["a.b", "c+d"] }).filter($df.col("s").eq("none"));
    const res = df.select($df.col("s").str.escapeRegex().alias("e"));
    assertEqual(res.height, 0);
    assertDeepEqual(res.toDict().e, []);
});

/** 35. Empty df.slice(2, 2) preserves height 0 */
test("35. Empty df.slice(2, 2) preserves height 0", () => {
    const df = $df.dataFrame({ s: ["a.b", "c+d", "e*f"] }).slice(2, 2);
    const res = df.select($df.col("s").str.escapeRegex().alias("e"));
    assertEqual(res.height, 0);
    assertDeepEqual(res.toDict().e, []);
});

/** 36. Default column name preserved without alias */
test("36. Default column name preserved without alias", () => {
    const df = $df.dataFrame({ s: ["a.b"] });
    assertDeepEqual(df.select($df.col("s").str.escapeRegex()).toDict().s, ["a\\.b"]);
});

/** 37. Works inside withColumns */
test("37. Works inside withColumns", () => {
    const df = $df.dataFrame({ s: ["a.b", "c+d"] });
    const res = df.withColumns($df.col("s").str.escapeRegex().alias("e")).toDict();
    assertDeepEqual(res.s, ["a.b", "c+d"]);
    assertDeepEqual(res.e, ["a\\.b", "c\\+d"]);
});

/** 38. Works inside filter */
test("38. Works inside filter", () => {
    const df = $df.dataFrame({ s: ["a.b", "c+d", "plain"] });
    const out = df.filter($df.col("s").str.escapeRegex().eq("a\\.b")).toDict().s;
    assertDeepEqual(out, ["a.b"]);
});

/** 39. Works inside groupBy with sort */
test("39. Works inside groupBy with sort", () => {
    const df = $df.dataFrame({ g: ["B", "A", "A"], s: ["1.2", "3+4", "5*6"] });
    const res = df.groupBy("g").agg($df.col("s").str.escapeRegex().first().alias("e")).sort({ by: "g" }).toDict();
    assertDeepEqual(res.g, ["A", "B"]);
    assertDeepEqual(res.e, ["3\\+4", "1\\.2"]);
});

/** 40. Works inside window .over("g") */
test("40. Works inside window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["A", "B", "A"], s: ["1.2", "3+4", null] });
    const out = df.select($df.col("s").str.escapeRegex().over("g").alias("e")).toDict().e;
    assertDeepEqual(out, ["1\\.2", "3\\+4", null]);
});

/** 41. Works inside .arr.eval() */
test("41. Works inside .arr.eval()", () => {
    const df = $df.dataFrame({ items: [["a.b", null, "c*d"], [], null] });
    const out = df.select($df.col("items").arr.eval($df.element().str.escapeRegex()).alias("e")).toDict().e;
    assertDeepEqual(out, [["a\\.b", null, "c\\*d"], [], null]);
});

/** 42. Chaining with str.contains */
test("42. Chaining with str.contains", () => {
    const df = $df.dataFrame({ text: ["cost is $5.00", "cost is 5000"], pat: ["$5.00", "$5.00"] })
        .withColumns($df.col("pat").str.escapeRegex().alias("ep"));
    const ep = df.toDict().ep[0] as string;
    const out = df.select($df.col("text").str.contains(new RegExp(ep)).alias("m")).toDict().m;
    assertDeepEqual(out, [true, false]);
});

/** 43. Double escaping (not idempotent: escapes backslashes again) */
test("43. Double escaping (not idempotent: escapes backslashes again)", () => {
    const df = $df.dataFrame({ s: ["a.b"] });
    const out = df.select($df.col("s").str.escapeRegex().str.escapeRegex().alias("e")).toDict().e;
    assertDeepEqual(out, ["a\\\\\\.b"]);
});

/** 44. Large input stress test */
test("44. Large input stress test", () => {
    const big = ".*+?^${}()|[]\\".repeat(800);
    const df = $df.dataFrame({ s: [big] });
    const escaped = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e[0] as string;
    assertEqual(escaped.length, big.length * 2);
    assert(new RegExp(`^${escaped}$`).test(big), "Large escaped pattern should match original input");
});

/** 45. Invalid mode silently falls back to nonAlphanumericAscii */
test("45. Invalid mode silently falls back to nonAlphanumericAscii", () => {
    const df = $df.dataFrame({ s: ["a b"] });
    const out = df.select($df.col("s").str.escapeRegex({ mode: "invalid" as any }).alias("e")).toDict().e;
    assertDeepEqual(out, ["a\\ b"]);
});

/** 46. Forward slash '/' is escaped in tc39 mode */
test("46. Forward slash '/' is escaped in tc39 mode", () => {
    const df = $df.dataFrame({ s: ["a/b/c"] });
    const out = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e;
    assertDeepEqual(out, ["a\\/b\\/c"]);
    assert(new RegExp(`^${out[0]}$`, "u").test("a/b/c"), "Escaped forward slash should match literal '/' under /u");
});

/** 47. Full printable ASCII sweep (0x20-0x7E) round-trips (non-u RegExp; some escaped punctuators throw under /u) */
test("47. Full printable ASCII sweep (0x20-0x7E) round-trips (non-u RegExp; some escaped punctuators throw under /u)", () => {
    const chars: string[] = [];
    for (let code = 0x20; code <= 0x7e; code++) {
        chars.push(String.fromCharCode(code));
    }
    const df = $df.dataFrame({ s: chars });
    const escaped = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e as string[];
    for (let i = 0; i < chars.length; i++) {
        const re = new RegExp(`^${escaped[i]}$`);
        assert(re.test(chars[i]), `Printable ASCII char code 0x${chars[i].charCodeAt(0).toString(16)} should round-trip`);
    }
});

/** 48. Form feed, vertical tab, line separator, paragraph separator round-trip under /u */
test("48. Form feed, vertical tab, line separator, paragraph separator round-trip under /u", () => {
    const samples = ["\f", "\v", "\u2028", "\u2029"];
    const df = $df.dataFrame({ s: samples });
    const escaped = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e as string[];
    for (let i = 0; i < samples.length; i++) {
        const re = new RegExp(`^${escaped[i]}$`, "u");
        assert(re.test(samples[i]), `Special whitespace char at index ${i} should round-trip under /u`);
    }
});

/** 49. Escaped null byte / control char followed by digits */
test("49. Escaped null byte / control char followed by digits", () => {
    const input = "\x00123\x019";
    const df = $df.dataFrame({ s: [input] });
    const escaped = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e[0] as string;
    const re = new RegExp(`^${escaped}$`, "u");
    assert(re.test(input), "Escaped control chars followed by digits should match exact input under /u");
    assert(!re.test("\x001239"), "Escaped control chars followed by digits should not drop control char");
});

/** 50. Safe embedding inside character class [...] under /u */
test("50. Safe embedding inside character class [...] under /u", () => {
    const special = "^-[]\\";
    const df = $df.dataFrame({ s: [special] });
    const escaped = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e[0] as string;
    const re = new RegExp(`^[${escaped}]$`, "u");
    for (let i = 0; i < special.length; i++) {
        assert(re.test(special[i]), `Character class containing escaped '${special[i]}' should match it under /u`);
    }
    assert(!re.test("a"), "Character class containing escaped specials should not match 'a'");
});

/** 51. Reversed surrogate pair and lone surrogates adjacent to emoji */
test("51. Reversed surrogate pair and lone surrogates adjacent to emoji", () => {
    const samples = ["\uDC00\uD800", String.fromCodePoint(0xD800, 0x1F600, 0xDC00)];
    const df = $df.dataFrame({ s: samples });
    const escaped = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e as string[];
    for (let i = 0; i < samples.length; i++) {
        const re = new RegExp(`^${escaped[i]}$`);
        assert(re.test(samples[i]), `Surrogate sequence at index ${i} should match itself`);
    }
});

/** 52. Combining diacritics (NFD 'e\\u0301') pass through unchanged and match strictly */
test("52. Combining diacritics (NFD 'e\\\\u0301') pass through unchanged and match strictly", () => {
    const nfd = "e\u0301";
    const nfc = "\u00e9";
    const df = $df.dataFrame({ s: [nfd] });
    const escaped = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e[0] as string;
    assertEqual(escaped, nfd);
    const re = new RegExp(`^${escaped}$`, "u");
    assert(re.test(nfd), "NFD sequence should match NFD");
    assert(!re.test(nfc), "NFD sequence should not match NFC");
});

/** 53. nonAlphanumericAscii mode: empty, null, undefined, pure alphanumeric */
test("53. nonAlphanumericAscii mode: empty, null, undefined, pure alphanumeric", () => {
    const df = $df.dataFrame({ s: ["", null, undefined, "abcXYZ012"] });
    const out = df.select($df.col("s").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("e")).toDict().e;
    assertDeepEqual(out, ["", null, null, "abcXYZ012"]);
});

/** 54. nonAlphanumericAscii mode round-trips punctuation and whitespace in non-u RegExp */
test("54. nonAlphanumericAscii mode round-trips punctuation and whitespace in non-u RegExp", () => {
    const samples = ["a.b+c?d*e", "hello world\t\n", "([{}])^$|\\"];
    const df = $df.dataFrame({ s: samples });
    const escaped = df.select($df.col("s").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("e")).toDict().e as string[];
    for (let i = 0; i < samples.length; i++) {
        const re = new RegExp(`^${escaped[i]}$`);
        assert(re.test(samples[i]), `nonAlphanumericAscii sample at index ${i} should round-trip in non-u RegExp`);
    }
});

/** 55. ObjectType coercion (NaN, -Infinity, -0, bigint, custom toString, null) */
test("55. ObjectType coercion (NaN, -Infinity, -0, bigint, custom toString, null)", () => {
    const df = $df.dataFrame(
        { o: [NaN, -Infinity, -0, 9007199254740993n, { toString: () => "a.b+c" }, null] }
    );
    const out = df.select($df.col("o").str.escapeRegex().alias("e")).toDict().e;
    assertDeepEqual(out, ["NaN", "\\-Infinity", "0", "9007199254740993", "a\\.b\\+c", null]);
});

/** 56. Repeated evaluation idempotency */
test("56. Repeated evaluation idempotency", () => {
    const df = $df.dataFrame({ s: ["a.b", "c+d", null, "e/f"] });
    const expr = $df.col("s").str.escapeRegex().alias("e");
    const first = df.select(expr).toDict().e;
    const second = df.select(expr).toDict().e;
    assertDeepEqual(first, second);
});

/** 57. Large row count (10,000 rows) */
test("57. Large row count (10,000 rows)", () => {
    const rows = 10_000;
    const values: string[] = new Array(rows);
    for (let i = 0; i < rows; i++) {
        values[i] = `item[${i}].val+1`;
    }
    const df = $df.dataFrame({ s: values });
    const out = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e as string[];
    assertEqual(out.length, rows);
    assertEqual(out[0], "item\\[0\\]\\.val\\+1");
    assertEqual(out[rows - 1], `item\\[${rows - 1}\\]\\.val\\+1`);
});

/** 58. Double-escaping escapes backslashes a second time */
test("58. Double-escaping escapes backslashes a second time", () => {
    const df = $df.dataFrame({ s: ["a.b+c"] });
    const out = df.select($df.col("s").str.escapeRegex().str.escapeRegex().alias("e")).toDict().e;
    assertDeepEqual(out, ["a\\\\\\.b\\\\\\+c"], "Double-escape should escape inserted backslashes");
});

/** 59. Empty options {} and { mode: undefined } match default mode */
test("59. Empty options {} and { mode: undefined } match default mode", () => {
    const df = $df.dataFrame({ s: ["a.b+c", null] });
    const def = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e;
    const empty = df.select($df.col("s").str.escapeRegex({}).alias("e")).toDict().e;
    const undef = df.select($df.col("s").str.escapeRegex({ mode: undefined }).alias("e")).toDict().e;
    assertDeepEqual(empty, def, "Empty options should match default");
    assertDeepEqual(undef, def, "mode: undefined should match default");
});

/** 60. Very long single string (60k chars of metacharacters) */
test("60. Very long single string (60k chars of metacharacters)", () => {
    const input = ".*+".repeat(20_000);
    const df = $df.dataFrame({ s: [input] });
    const out = df.select($df.col("s").str.escapeRegex().alias("e")).toDict().e as string[];
    assertEqual(out[0].length, 120_000, "60k metacharacters should escape to 120k chars");
    assertEqual(out[0].slice(0, 6), "\\.\\*\\+", "Escaped prefix should match");
});
