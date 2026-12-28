import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/trim.test.ts...");

/** 1. Basic leading and trailing ASCII spaces */
test("1. Basic leading and trailing ASCII spaces", () => {
    const df = $df.dataFrame({ s: ["  hello  ", "  world  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "spaces trimmed from both ends");
    assertEqual(res[1].t, "world", "second row spaces trimmed");
});

/** 2. Leading and trailing tabs */
test("2. Leading and trailing tabs", () => {
    const df = $df.dataFrame({ s: ["\t\thello\t\t"] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "tabs trimmed");
});

/** 3. Leading and trailing LF newlines */
test("3. Leading and trailing LF newlines", () => {
    const df = $df.dataFrame({ s: ["\n\nhello\n\n"] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "LF trimmed");
});

/** 4. Leading and trailing CRLF newlines */
test("4. Leading and trailing CRLF newlines", () => {
    const df = $df.dataFrame({ s: ["\r\nhello\r\n"] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "CRLF trimmed");
});

/** 5. Vertical tab and form feed */
test("5. Vertical tab and form feed", () => {
    const df = $df.dataFrame({ s: ["\v\fhello\f\v"] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "vertical tab and form feed trimmed");
});

/** 6. Non-breaking space \u00A0 */
test("6. Non-breaking space \\u00A0", () => {
    const df = $df.dataFrame({ s: ["\u00A0hello\u00A0"] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "NBSP trimmed");
});

/** 7. EM space \u2003 */
test("7. EM space \\u2003", () => {
    const df = $df.dataFrame({ s: ["\u2003hello\u2003"] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "EM space trimmed");
});

/** 8. Mixed whitespace characters */
test("8. Mixed whitespace characters", () => {
    const df = $df.dataFrame({ s: [" \t\n\r\v\f\u00A0\u2003hello\u2003\u00A0\f\v\r\n\t "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "mixed whitespace trimmed");
});

/** 9. Mode "both" explicitly */
test("9. Mode \"both\" explicitly", () => {
    const df = $df.dataFrame({ s: ["  hello  "] });
    const res = df.select($df.col("s").str.trim(undefined, { mode: "both" }).alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "mode both trims both sides");
});

/** 10. Mode "start" */
test("10. Mode \"start\"", () => {
    const df = $df.dataFrame({ s: ["  hello  "] });
    const res = df.select($df.col("s").str.trim(undefined, { mode: "start" }).alias("t")).toDicts();
    assertEqual(res[0].t, "hello  ", "mode start trims only leading");
});

/** 11. Mode "end" */
test("11. Mode \"end\"", () => {
    const df = $df.dataFrame({ s: ["  hello  "] });
    const res = df.select($df.col("s").str.trim(undefined, { mode: "end" }).alias("t")).toDicts();
    assertEqual(res[0].t, "  hello", "mode end trims only trailing");
});

/** 12. Custom single character */
test("12. Custom single character", () => {
    const df = $df.dataFrame({ s: ["xxxhelloxxx"] });
    const res = df.select($df.col("s").str.trim("x").alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "single custom char trimmed");
});

/** 13. Custom multiple characters as character set */
test("13. Custom multiple characters as character set", () => {
    const df = $df.dataFrame({ s: ["abcHelloCBA"] });
    const res = df.select($df.col("s").str.trim("abcCBA").alias("t")).toDicts();
    assertEqual(res[0].t, "Hello", "multiple custom chars trimmed as set");
});

/** 14. Custom literal string with literal: true */
test("14. Custom literal string with literal: true", () => {
    const df = $df.dataFrame({ s: ["abhelloba"] });
    const res = df.select($df.col("s").str.trim("ab", { stringOptions: { literal: true } }).alias("t")).toDicts();
    assertEqual(res[0].t, "helloba", "literal string trims only exact leading match");
});

/** 15. Custom literal string trimmed from both ends when exact */
test("15. Custom literal string trimmed from both ends when exact", () => {
    const df = $df.dataFrame({ s: ["abhelloab"] });
    const res = df.select($df.col("s").str.trim("ab", { stringOptions: { literal: true } }).alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "literal string trims exact matches on both ends");
});

/** 16. Custom RegExp characters */
test("16. Custom RegExp characters", () => {
    const df = $df.dataFrame({ s: ["123hello456"] });
    const res = df.select($df.col("s").str.trim(/\d+/).alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "RegExp trims leading and trailing digits");
});

/** 17. Regex metacharacters in string with literal: true */
test("17. Regex metacharacters in string with literal: true", () => {
    const df = $df.dataFrame({ s: [".*hello.*"] });
    const res = df.select($df.col("s").str.trim(".*", { stringOptions: { literal: true } }).alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "literal metacharacters trimmed exactly");
});

/** 18. Regex metacharacters in string with literal: false (default char class) */
test("18. Regex metacharacters in string with literal: false (default char class)", () => {
    const df = $df.dataFrame({ s: ["*.*hello*.*"] });
    const res = df.select($df.col("s").str.trim(".*", { stringOptions: { literal: false } }).alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "non-literal metacharacters trimmed as char class");
});

/** 19. Empty characters string "" leaves string intact */
test("19. Empty characters string \"\" leaves string intact", () => {
    const df = $df.dataFrame({ s: ["  hello  "] });
    const res = df.select($df.col("s").str.trim("").alias("t")).toDicts();
    assertEqual(res[0].t, "  hello  ", "empty characters string does not trim");
});

/** 20. Empty string returns null by default */
test("20. Empty string returns null by default", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, null, "empty string yields null by default");
});

/** 21. Whitespace-only string returns null by default */
test("21. Whitespace-only string returns null by default", () => {
    const df = $df.dataFrame({ s: ["   \t\n  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, null, "whitespace-only string yields null by default");
});

/** 22. Whitespace-only string with returnStringOnNull: true */
test("22. Whitespace-only string with returnStringOnNull: true", () => {
    const df = $df.dataFrame({ s: ["   \t\n  "] });
    const res = df.select($df.col("s").str.trim(undefined, { returnStringOnNull: true }).alias("t")).toDicts();
    assertEqual(res[0].t, "", "whitespace-only with returnStringOnNull returns empty string");
});

/** 23. All-matching custom characters return null by default */
test("23. All-matching custom characters return null by default", () => {
    const df = $df.dataFrame({ s: ["xxxxxx"] });
    const res = df.select($df.col("s").str.trim("x").alias("t")).toDicts();
    assertEqual(res[0].t, null, "all-matching chars yield null by default");
});

/** 24. No-matching characters unchanged */
test("24. No-matching characters unchanged", () => {
    const df = $df.dataFrame({ s: ["hello"] });
    const res = df.select($df.col("s").str.trim("x").alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "no-matching chars unchanged");
});

/** 25. Internal whitespace preserved */
test("25. Internal whitespace preserved", () => {
    const df = $df.dataFrame({ s: ["  hello \t world  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello \t world", "internal whitespace preserved");
});

/** 26. Internal custom characters preserved */
test("26. Internal custom characters preserved", () => {
    const df = $df.dataFrame({ s: ["xxhelloxxworldxx"] });
    const res = df.select($df.col("s").str.trim("x").alias("t")).toDicts();
    assertEqual(res[0].t, "helloxxworld", "internal custom chars preserved");
});

/** 27. Null input returns null */
test("27. Null input returns null", () => {
    const df = $df.dataFrame({ s: [null, "  hi  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, null, "null stays null");
    assertEqual(res[1].t, "hi", "non-null trimmed");
});

/** 28. Undefined input returns null */
test("28. Undefined input returns null", () => {
    const df = $df.dataFrame({ s: [undefined, "  hi  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, null, "undefined becomes null");
    assertEqual(res[1].t, "hi", "non-null trimmed");
});

/** 29. All-null column */
test("29. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertDeepEqual(res.map((r) => r.t), [null, null, null], "all-null column stays all-null");
});

/** 30. Zero-row DataFrame */
test("30. Zero-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.trim().alias("t"));
    assertEqual(res.height, 0, "zero-row df keeps height 0");
});

/** 31. Emoji and astral surrogate pairs */
test("31. Emoji and astral surrogate pairs", () => {
    const df = $df.dataFrame({ s: ["  🚀hello🎉  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "🚀hello🎉", "emoji preserved");
});

/** 32. Combining marks */
test("32. Combining marks", () => {
    const df = $df.dataFrame({ s: ["  e\u0301clair  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "e\u0301clair", "combining marks preserved");
});

/** 33. Lone surrogate preserved */
test("33. Lone surrogate preserved", () => {
    const df = $df.dataFrame({ s: ["  \uD800a  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "\uD800a", "lone surrogate preserved");
});

/** 34. RTL text */
test("34. RTL text", () => {
    const df = $df.dataFrame({ s: ["  مرحبا  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "مرحبا", "RTL text trimmed cleanly");
});

/** 35. Null byte \0 preserved */
test("35. Null byte \\0 preserved", () => {
    const df = $df.dataFrame({ s: ["  \0hello\0  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "\0hello\0", "null byte preserved");
});

/** 36. ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString */
test("36. ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString", () => {
    const df = $df.dataFrame({
        s: [NaN, -Infinity, -0, BigInt(42), { toString: () => "  obj  " }]
    });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "NaN", "NaN coerced and trimmed");
    assertEqual(res[1].t, "-Infinity", "-Infinity coerced and trimmed");
    assertEqual(res[2].t, "0", "-0 coerced to 0");
    assertEqual(res[3].t, "42", "BigInt coerced and trimmed");
    assertEqual(res[4].t, "obj", "custom toString coerced and trimmed");
});

/** 37. Output schema dtype is Utf8 */
test("37. Output schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["  a  "] });
    const out = df.select($df.col("s").str.trim().alias("t"));
    assert(out.schema.t !== undefined, "output column exists in schema");
    assertEqual(out.schema.t.name, "Utf8", "output dtype is Utf8");
});

/** 38. Works on $df.lit() */
test("38. Works on $df.lit()", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.withColumns($df.lit("  lit  ").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "lit", "lit trimmed row 0");
    assertEqual(res[1].t, "lit", "lit trimmed row 1");
});

/** 39. df.slice(1, 3) */
test("39. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["  a  ", "  b  ", "  c  ", "  d  "] });
    const res = df.slice(1, 3).select($df.col("s").str.trim().alias("t")).toDicts();
    assertDeepEqual(res.map((r) => r.t), ["b", "c"], "slice(1, 3) trimmed");
});

/** 40. Empty df.slice(2, 2) */
test("40. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["  a  ", "  b  ", "  c  "] });
    const res = df.slice(2, 2).select($df.col("s").str.trim().alias("t"));
    assertEqual(res.height, 0, "empty slice height 0");
});

/** 41. Empty filter() result */
test("41. Empty filter() result", () => {
    const df = $df.dataFrame({ s: ["  a  ", "  b  "] });
    const res = df.filter($df.col("s").eq("nope")).select($df.col("s").str.trim().alias("t"));
    assertEqual(res.height, 0, "empty filter height 0");
});

/** 42. Default unaliased column name */
test("42. Default unaliased column name", () => {
    const df = $df.dataFrame({ s: ["  a  "] });
    const res = df.select($df.col("s").str.trim());
    assertEqual(res.columns[0], "s", "default unaliased column name is s");
    assertEqual(res.toDicts()[0].s, "a", "unaliased value trimmed");
});

/** 43. Discriminating filter() */
test("43. Discriminating filter()", () => {
    const df = $df.dataFrame({ s: ["  keep  ", "  drop  ", "keep"] });
    const res = df.filter($df.col("s").str.trim().eq("keep")).toDicts();
    assertEqual(res.length, 2, "filter keeps 2 matching rows");
});

/** 44. groupBy().agg() + .sort({ by: "g" }) */
test("44. groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], s: ["  x  ", "  y  ", "  z  "] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.trim().first().alias("t"))
        .sort({ by: "g" })
        .toDicts();
    assertDeepEqual(res.map((r) => r.g), ["a", "b"], "groups sorted");
    assertDeepEqual(res.map((r) => r.t), ["y", "x"], "grouped first trimmed values");
});

/** 45. Window .over("g") */
test("45. Window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["  x  ", "  y  ", "  z  "] });
    const res = df.select($df.col("s").str.trim().over("g").alias("t")).toDicts();
    assertDeepEqual(res.map((r) => r.t), ["x", "y", "z"], "over() trims within groups");
});

/** 46. .arr.eval() with inner nulls, empty string, and outer null */
test("46. .arr.eval() with inner nulls, empty string, and outer null", () => {
    const df = $df.dataFrame({ a: [["  x  ", null, ""], null, ["  y  "]] });
    const res = df.select($df.col("a").arr.eval($df.element().str.trim()).alias("t")).toDicts();
    assertDeepEqual(res[0].t, ["x", null, null], "inner nulls and empty string handled");
    assertEqual(res[1].t, null, "outer null preserved");
    assertDeepEqual(res[2].t, ["y"], "single element array trimmed");
});

/** 47. Idempotency */
test("47. Idempotency", () => {
    const df = $df.dataFrame({ s: ["  hello  ", "  world  "] });
    const res = df.select($df.col("s").str.trim().str.trim().alias("t")).toDicts();
    assertDeepEqual(res.map((r) => r.t), ["hello", "world"], "double trim is idempotent");
});

/** 48. Immutability of source DataFrame */
test("48. Immutability of source DataFrame", () => {
    const df = $df.dataFrame({ s: ["  hello  "] });
    df.select($df.col("s").str.trim().alias("t"));
    assertEqual(df.toDicts()[0].s, "  hello  ", "source DataFrame unchanged");
});

/** 49. Duplicate inputs */
test("49. Duplicate inputs", () => {
    const df = $df.dataFrame({ s: ["  dup  ", "  dup  ", "  dup  "] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertDeepEqual(res.map((r) => r.t), ["dup", "dup", "dup"], "duplicate inputs trimmed identically");
});

/** 50. Large string (100k chars) */
test("50. Large string (100k chars)", () => {
    const big = " ".repeat(50000) + "center" + " ".repeat(50000);
    const df = $df.dataFrame({ s: [big] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "center", "100k char string trimmed");
});

/** 51. 10k rows */
test("51. 10k rows", () => {
    const rows = new Array(10000);
    for (let i = 0; i < 10000; i++) rows[i] = `  v${i}  `;
    const df = $df.dataFrame({ s: rows });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res.length, 10000, "10k rows count preserved");
    assertEqual(res[0].t, "v0", "first row trimmed");
    assertEqual(res[9999].t, "v9999", "last row trimmed");
});

/** 52. mode "start" with custom char */
test("52. mode \"start\" with custom char", () => {
    const df = $df.dataFrame({ s: ["xxhelloxx"] });
    const res = df.select($df.col("s").str.trim("x", { mode: "start" }).alias("t")).toDicts();
    assertEqual(res[0].t, "helloxx", "mode start with custom char");
});

/** 53. mode "end" with custom char */
test("53. mode \"end\" with custom char", () => {
    const df = $df.dataFrame({ s: ["xxhelloxx"] });
    const res = df.select($df.col("s").str.trim("x", { mode: "end" }).alias("t")).toDicts();
    assertEqual(res[0].t, "xxhello", "mode end with custom char");
});

/** 54. mode "start" with literal: true */
test("54. mode \"start\" with literal: true", () => {
    const df = $df.dataFrame({ s: ["abhelloab"] });
    const res = df.select($df.col("s").str.trim("ab", { mode: "start", stringOptions: { literal: true } }).alias("t")).toDicts();
    assertEqual(res[0].t, "helloab", "mode start with literal: true");
});

/** 55. mode "end" with RegExp */
test("55. mode \"end\" with RegExp", () => {
    const df = $df.dataFrame({ s: ["123hello456"] });
    const res = df.select($df.col("s").str.trim(/\d+/, { mode: "end" }).alias("t")).toDicts();
    assertEqual(res[0].t, "123hello", "mode end with RegExp");
});

/** 56. Repeated literal pattern trims one match from each end by default */
test("56. Repeated literal pattern trims one match from each end by default", () => {
    const df = $df.dataFrame({ s: ["ababhelloabab"] });
    const res = df.select($df.col("s").str.trim("ab", { stringOptions: { literal: true } }).alias("t")).toDicts();
    assertEqual(res[0].t, "abhelloab", "default maxMatches trims one literal match from each end");
});

/** 57. Character-class special chars (-, ], ^, \) in custom trim string */
test("57. Character-class special chars (-, ], ^, \\) in custom trim string", () => {
    const df = $df.dataFrame({ s: ["-]\\^hello^\\]-"] });
    const res = df.select($df.col("s").str.trim("-]\\^").alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "regex char-class metacharacters (-, ], ^, \\) escaped safely");
});

/** 58. Unicode BOM (\uFEFF) is trimmed */
test("58. Unicode BOM (\\uFEFF) is trimmed", () => {
    const df = $df.dataFrame({ s: ["\uFEFFhello\uFEFF"] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "BOM \\uFEFF trimmed");
});

/** 59. Zero-width space (\u200B) is preserved */
test("59. Zero-width space (\\u200B) is preserved", () => {
    const df = $df.dataFrame({ s: ["\u200Bhello\u200B"] });
    const res = df.select($df.col("s").str.trim().alias("t")).toDicts();
    assertEqual(res[0].t, "\u200Bhello\u200B", "ZWSP \\u200B is not JS whitespace and is preserved");
});

/** 60. Custom astral emoji as trim character */
test("60. Custom astral emoji as trim character", () => {
    const df = $df.dataFrame({ s: ["🚀🚀hello🚀🚀"] });
    const res = df.select($df.col("s").str.trim("🚀").alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "astral emoji trimmed from both ends");
});

/** 61. Stateful RegExp /g with pre-set lastIndex resets across rows */
test("61. Stateful RegExp /g with pre-set lastIndex resets across rows", () => {
    const reG = /x+/g;
    reG.lastIndex = 5;
    const df = $df.dataFrame({ s: ["xxhelloxx", "xworldx"] });
    const resG = df.select($df.col("s").str.trim(reG).alias("t")).toDicts();
    assertDeepEqual(resG.map((r) => r.t), ["hello", "world"], "stateful /g resets lastIndex across rows");
});

/** 62. Case-insensitive /i RegExp trims mixed case */
test("62. Case-insensitive /i RegExp trims mixed case", () => {
    const df = $df.dataFrame({ s: ["AbChelloCbA"] });
    const res = df.select($df.col("s").str.trim(/[abc]+/i).alias("t")).toDicts();
    assertEqual(res[0].t, "hello", "case-insensitive /i RegExp trims mixed case");
});

/** 63. returnStringOnNull: true with empty string */
test("63. returnStringOnNull: true with empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.trim("x", { returnStringOnNull: true }).alias("t")).toDicts();
    assertEqual(res[0].t, "", "empty string returns ''");
});

/** 64. returnStringOnNull: true with all-matching custom chars */
test("64. returnStringOnNull: true with all-matching custom chars", () => {
    const df = $df.dataFrame({ s: ["xxxx"] });
    const res = df.select($df.col("s").str.trim("x", { returnStringOnNull: true }).alias("t")).toDicts();
    assertEqual(res[0].t, "", "all-matching custom chars return ''");
});

/** 65. returnStringOnNull: true with actual null still returns null */
test("65. returnStringOnNull: true with actual null still returns null", () => {
    const df = $df.dataFrame({ s: [null] });
    const res = df.select($df.col("s").str.trim("x", { returnStringOnNull: true }).alias("t")).toDicts();
    assertEqual(res[0].t, null, "actual null input still returns null");
});

/** 66. Int32 column coerced via String() */
test("66. Int32 column coerced via String()", () => {
    const df = $df.dataFrame({ n: [42, null] });
    const res = df.select($df.col("n").str.trim().alias("t")).toDicts();
    assertDeepEqual(res.map((r) => r.t), ["42", null], "Int32 column coerced");
});

/** 67. Boolean column coerced via String() */
test("67. Boolean column coerced via String()", () => {
    const df = $df.dataFrame({ b: [true, false] });
    const res = df.select($df.col("b").str.trim().alias("t")).toDicts();
    assertDeepEqual(res.map((r) => r.t), ["true", "false"], "Boolean column coerced");
});

/** 68. withColumns preserves original columns alongside trimmed column */
test("68. withColumns preserves original columns alongside trimmed column", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["  a  ", "  b  "] });
    const res = df.withColumns($df.col("s").str.trim().alias("t")).toDicts();
    assertDeepEqual(res, [
        { id: 1, s: "  a  ", t: "a" },
        { id: 2, s: "  b  ", t: "b" }
    ], "withColumns preserves id and s");
});

/** 69. stringOptions.caseInsensitive: true with string literal */
test("69. stringOptions.caseInsensitive: true with string literal", () => {
    const df = $df.dataFrame({ s: ["AbhelloBA"] });
    const res = df.select(
        $df.col("s").str.trim("ab", { stringOptions: { literal: true, caseInsensitive: true } }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "helloBA", "caseInsensitive true with literal string trims mixed-case prefix");
});

/** 70. stringOptions.caseInsensitive: true with RegExp */
test("70. stringOptions.caseInsensitive: true with RegExp", () => {
    const df = $df.dataFrame({ s: ["AbChelloCbA"] });
    const res = df.select(
        $df.col("s").str.trim(/[abc]+/, { stringOptions: { caseInsensitive: true } }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "caseInsensitive true with RegExp trims mixed case");
});

/** 71. maxScanStart: 0 */
test("71. maxScanStart: 0", () => {
    const df = $df.dataFrame({ s: ["abchelloabc"] });
    const res = df.select(
        $df.col("s").str.trim("abc", { maxScanStart: 0 }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "maxScanStart 0 with char-class trims matching ends");
});

/** 72. maxScanStart > 1 */
test("72. maxScanStart > 1", () => {
    const df = $df.dataFrame({ s: ["abchello"] });
    const res = df.select(
        $df.col("s").str.trim("abc", { maxScanStart: 2 }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "maxScanStart 2 with char-class trims matching start");
});

/** 73. maxScanStart: null */
test("73. maxScanStart: null", () => {
    const df = $df.dataFrame({ s: ["abchello"] });
    const res = df.select(
        $df.col("s").str.trim("abc", { maxScanStart: null }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "maxScanStart null trims without start scan limit");
});

/** 74. maxScanEnd: 0 */
test("74. maxScanEnd: 0", () => {
    const df = $df.dataFrame({ s: ["abchelloabc"] });
    const res = df.select(
        $df.col("s").str.trim("abc", { maxScanEnd: 0 }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "maxScanEnd 0 with char-class trims matching ends");
});

/** 75. maxScanEnd > 1 */
test("75. maxScanEnd > 1", () => {
    const df = $df.dataFrame({ s: ["helloabc"] });
    const res = df.select(
        $df.col("s").str.trim("abc", { maxScanEnd: 2 }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "maxScanEnd 2 with char-class trims matching end");
});

/** 76. maxScanEnd: null */
test("76. maxScanEnd: null", () => {
    const df = $df.dataFrame({ s: ["helloabc"] });
    const res = df.select(
        $df.col("s").str.trim("abc", { maxScanEnd: null }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "maxScanEnd null trims without end scan limit");
});

/** 77. maxMatchesStart: 0 */
test("77. maxMatchesStart: 0", () => {
    const df = $df.dataFrame({ s: ["ababhelloabab"] });
    const res = df.select(
        $df.col("s").str.trim("ab", { stringOptions: { literal: true }, maxMatchesStart: 0 }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "ababhelloab", "maxMatchesStart 0 skips leading matches");
});

/** 78. maxMatchesStart > 1 */
test("78. maxMatchesStart > 1", () => {
    const df = $df.dataFrame({ s: ["abababhello"] });
    const res = df.select(
        $df.col("s").str.trim("ab", { stringOptions: { literal: true }, maxMatchesStart: 2 }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "abhello", "maxMatchesStart 2 trims 2 leading matches");
});

/** 79. maxMatchesStart: null */
test("79. maxMatchesStart: null", () => {
    const df = $df.dataFrame({ s: ["abababhello"] });
    const res = df.select(
        $df.col("s").str.trim("ab", { stringOptions: { literal: true }, maxMatchesStart: null }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "maxMatchesStart null trims all leading matches");
});

/** 80. maxMatchesEnd: 0 */
test("80. maxMatchesEnd: 0", () => {
    const df = $df.dataFrame({ s: ["ababhelloabab"] });
    const res = df.select(
        $df.col("s").str.trim("ab", { stringOptions: { literal: true }, maxMatchesEnd: 0 }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "abhelloabab", "maxMatchesEnd 0 skips trailing matches");
});

/** 81. maxMatchesEnd > 1 */
test("81. maxMatchesEnd > 1", () => {
    const df = $df.dataFrame({ s: ["helloababab"] });
    const res = df.select(
        $df.col("s").str.trim("ab", { stringOptions: { literal: true }, maxMatchesEnd: 2 }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "helloab", "maxMatchesEnd 2 trims 2 trailing matches");
});

/** 82. maxMatchesEnd: null */
test("82. maxMatchesEnd: null", () => {
    const df = $df.dataFrame({ s: ["helloababab"] });
    const res = df.select(
        $df.col("s").str.trim("ab", { stringOptions: { literal: true }, maxMatchesEnd: null }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "maxMatchesEnd null trims all trailing matches");
});

/** 83. trimFirst: true trims whitespace before custom characters */
test("83. trimFirst: true trims whitespace before custom characters", () => {
    const df = $df.dataFrame({ s: ["  xxhelloxx  "] });
    const res = df.select(
        $df.col("s").str.trim("x", { trimFirst: true }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "trimFirst trims whitespace before custom chars");
});

/** 84. trimFirst: true when string becomes empty after trimFirst */
test("84. trimFirst: true when string becomes empty after trimFirst", () => {
    const df = $df.dataFrame({ s: ["   \t\n  "] });
    const res = df.select(
        $df.col("s").str.trim("x", { trimFirst: true }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, null, "empty result after trimFirst returns null");
});

/** 85. trimFirst: true with empty characters string */
test("85. trimFirst: true with empty characters string", () => {
    const df = $df.dataFrame({ s: ["  hello  "] });
    const res = df.select(
        $df.col("s").str.trim("", { trimFirst: true }).alias("t")
    ).toDicts();
    assertEqual(res[0].t, "hello", "trimFirst with empty characters still trims whitespace");
});

console.log("✓ trim.test.ts passed!");
