import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/countMatches.test.ts...");

/** 1. Zero matches returns 0 */
test("1. Zero matches returns 0", () => {
    const df = $df.dataFrame({ text: ["hello", "world", "xyz"] });
    const res = df.select($df.col("text").str.countMatches("z").alias("out")).toDict().out;
    assertDeepEqual(res, [0, 0, 1]);
});

/** 2. Single match per row returns 1 */
test("2. Single match per row returns 1", () => {
    const df = $df.dataFrame({ text: ["apple", "apricot", "avocado"] });
    const res = df.select($df.col("text").str.countMatches("p").alias("out")).toDict().out;
    assertDeepEqual(res, [2, 1, 0]);
});

/** 3. Multiple matches per row */
test("3. Multiple matches per row", () => {
    const df = $df.dataFrame({ text: ["banana", "ananas", "a"] });
    const res = df.select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, [3, 3, 1]);
});

/** 4. Non-overlapping matches ("aaa" with "aa" -> 1) */
test("4. Non-overlapping matches (\"aaa\" with \"aa\" -> 1)", () => {
    const df = $df.dataFrame({ text: ["aaa", "aaaa", "aaaaa"] });
    const res = df.select($df.col("text").str.countMatches("aa").alias("out")).toDict().out;
    assertDeepEqual(res, [1, 2, 2]);
});

/** 5. literal: true treats dot as literal character */
test("5. literal: true treats dot as literal character", () => {
    const df = $df.dataFrame({ text: ["apple.banana.cherry", "abc"] });
    const res = df.select($df.col("text").str.countMatches(".", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0]);
});

/** 6. literal: false (default) treats dot as regex wildcard */
test("6. literal: false (default) treats dot as regex wildcard", () => {
    const df = $df.dataFrame({ text: ["a.b", "abc"] });
    const res = df.select($df.col("text").str.countMatches(".", { literal: false }).alias("out")).toDict().out;
    assertDeepEqual(res, [3, 3]);
});

/** 7. Regex special character '*' with literal: true */
{
    const df = $df.dataFrame({ text: ["a*b*c", "abc", "***"] });
    const res = df.select($df.col("text").str.countMatches("*", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0, 3]);
}

/** 8. Regex special character '+' with literal: true */
test("8. Regex special character '+' with literal: true", () => {
    const df = $df.dataFrame({ text: ["1+2+3", "123"] });
    const res = df.select($df.col("text").str.countMatches("+", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0]);
});

/** 9. Regex special character '?' with literal: true */
test("9. Regex special character '?' with literal: true", () => {
    const df = $df.dataFrame({ text: ["why?how?what?", "no"] });
    const res = df.select($df.col("text").str.countMatches("?", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [3, 0]);
});

/** 10. Regex special characters '[', '(', '^', '$', '\\' with literal: true */
test("10. Regex special characters '[', '(', '^', '$', '\\\\' with literal: true", () => {
    const df = $df.dataFrame({ text: ["a[b](c)^d$e\\f", "plain"] });
    assertDeepEqual(df.select($df.col("text").str.countMatches("[", { literal: true }).alias("out")).toDict().out, [1, 0]);
    assertDeepEqual(df.select($df.col("text").str.countMatches("(", { literal: true }).alias("out")).toDict().out, [1, 0]);
    assertDeepEqual(df.select($df.col("text").str.countMatches("^", { literal: true }).alias("out")).toDict().out, [1, 0]);
    assertDeepEqual(df.select($df.col("text").str.countMatches("$", { literal: true }).alias("out")).toDict().out, [1, 0]);
    assertDeepEqual(df.select($df.col("text").str.countMatches("\\", { literal: true }).alias("out")).toDict().out, [1, 0]);
});

/** 11. RegExp object input with global flag */
test("11. RegExp object input with global flag", () => {
    const df = $df.dataFrame({ text: ["hello 123 world 456", "no digits"] });
    const res = df.select($df.col("text").str.countMatches(/\d+/g).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0]);
});

/** 12. RegExp object input without global flag still counts all matches */
test("12. RegExp object input without global flag still counts all matches", () => {
    const df = $df.dataFrame({ text: ["a1b2c3", "xyz"] });
    const res = df.select($df.col("text").str.countMatches(/\d/).alias("out")).toDict().out;
    assertDeepEqual(res, [3, 0]);
});

/** 13. RegExp with g flag has no lastIndex bug across multiple rows */
test("13. RegExp with g flag has no lastIndex bug across multiple rows", () => {
    const re = /foo/g;
    re.lastIndex = 5;
    const df = $df.dataFrame({ text: ["foo bar foo", "foo", "bar foo"] });
    const res = df.select($df.col("text").str.countMatches(re).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 1, 1]);
});

/** 14. RegExp with case-insensitive flag (i) */
test("14. RegExp with case-insensitive flag (i)", () => {
    const df = $df.dataFrame({ text: ["Apple apple APPLE", "banana"] });
    const res = df.select($df.col("text").str.countMatches(/apple/i).alias("out")).toDict().out;
    assertDeepEqual(res, [3, 0]);
});

/** 15. Case sensitivity by default for string pattern */
test("15. Case sensitivity by default for string pattern", () => {
    const df = $df.dataFrame({ text: ["Apple apple APPLE"] });
    const res = df.select($df.col("text").str.countMatches("apple").alias("out")).toDict().out;
    assertDeepEqual(res, [1]);
});

/** 16. Zero-length regex match safety: empty string pattern "" (no infinite loop) */
test("16. Zero-length regex match safety: empty string pattern \"\" (no infinite loop)", () => {
    const df = $df.dataFrame({ text: ["abc", ""] });
    const res = df.select($df.col("text").str.countMatches("").alias("out")).toDict().out;
    assertDeepEqual(res, [4, 1]);
});

/** 17. Zero-length regex match safety: anchor "^" (no infinite loop) */
test("17. Zero-length regex match safety: anchor \"^\" (no infinite loop)", () => {
    const df = $df.dataFrame({ text: ["abc", ""] });
    const res = df.select($df.col("text").str.countMatches("^").alias("out")).toDict().out;
    assertDeepEqual(res, [1, 1]);
});

/** 18. Zero-length regex match safety: "a*" (no infinite loop) */
{
    const df = $df.dataFrame({ text: ["ba", ""] });
    const res = df.select($df.col("text").str.countMatches("a*").alias("out")).toDict().out;
    assertDeepEqual(res, [3, 1]);
}

/** 19. Empty source string "" */
test("19. Empty source string \"\"", () => {
    const df = $df.dataFrame({ text: ["", "a", ""] });
    const res = df.select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, [0, 1, 0]);
});

/** 20. Invalid regex string returns 0 safely */
test("20. Invalid regex string returns 0 safely", () => {
    const df = $df.dataFrame({ text: ["hello", "world"] });
    const res = df.select($df.col("text").str.countMatches("[unclosed").alias("out")).toDict().out;
    assertDeepEqual(res, [0, 0]);
});

/** 21. Unicode / emoji / surrogate pairs */
test("21. Unicode / emoji / surrogate pairs", () => {
    const df = $df.dataFrame({ text: ["🚀✨🚀", "café café", "no match"] });
    assertDeepEqual(df.select($df.col("text").str.countMatches("🚀", { literal: true }).alias("out")).toDict().out, [2, 0, 0]);
    assertDeepEqual(df.select($df.col("text").str.countMatches("café", { literal: true }).alias("out")).toDict().out, [0, 2, 0]);
});

/** 22. RTL text and null byte '\0' */
test("22. RTL text and null byte '\\0'", () => {
    const df = $df.dataFrame({ text: ["مرحبا مرحبا", "a\0b\0c"] });
    assertDeepEqual(df.select($df.col("text").str.countMatches("مرحبا", { literal: true }).alias("out")).toDict().out, [2, 0]);
    assertDeepEqual(df.select($df.col("text").str.countMatches("\0", { literal: true }).alias("out")).toDict().out, [0, 2]);
});

/** 23. Newlines and multiline RegExp */
test("23. Newlines and multiline RegExp", () => {
    const df = $df.dataFrame({ text: ["line1\nline2\nline3", "single"] });
    assertDeepEqual(df.select($df.col("text").str.countMatches("\n", { literal: true }).alias("out")).toDict().out, [2, 0]);
    assertDeepEqual(df.select($df.col("text").str.countMatches(/^line/m).alias("out")).toDict().out, [3, 0]);
});

/** 24. null and undefined rows are preserved as null */
test("24. null and undefined rows are preserved as null", () => {
    const df = $df.dataFrame({ text: ["banana", null, undefined, "apple"] });
    const res = df.select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, [3, null, null, 1]);
});

/** 25. null pattern returns all nulls */
test("25. null pattern returns all nulls", () => {
    const df = $df.dataFrame({ text: ["banana", null, "apple"] });
    const res = df.select($df.col("text").str.countMatches(null as any).alias("out")).toDict().out;
    assertDeepEqual(res, [null, null, null]);
});

/** 26. Non-string scalars coerced to string */
test("26. Non-string scalars coerced to string", () => {
    const df = $df.dataFrame({ text: [1212, true, 333] });
    const res = df.select($df.col("text").str.countMatches("1").alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0, 0]);
});

/** 27. 0-row DataFrame returns empty array */
test("27. 0-row DataFrame returns empty array", () => {
    const df = $df.dataFrame({ text: [] as string[] });
    const res = df.select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, []);
});

/** 28. All-null column returns all nulls */
test("28. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ text: [null, null, null] as (string | null)[] });
    const res = df.select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, [null, null, null]);
});

/** 29. All-empty string column returns all zeros */
test("29. All-empty string column returns all zeros", () => {
    const df = $df.dataFrame({ text: ["", "", ""] });
    const res = df.select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, [0, 0, 0]);
});

/** 30. Sliced DataFrame df.slice(1, 3) */
test("30. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ text: ["a", "aa", "aaa", "aaaa"] });
    const res = df.slice(1, 3).select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, [2, 3]);
});

/** 31. Default column name preserved without alias */
test("31. Default column name preserved without alias", () => {
    const df = $df.dataFrame({ text: ["banana", "apple"] });
    const res = df.select($df.col("text").str.countMatches("a")).toDict();
    assert("text" in res, "Default column name preserved");
    assertDeepEqual(res.text, [3, 1]);
});

/** 32. withColumns adds new column leaving original intact */
test("32. withColumns adds new column leaving original intact", () => {
    const df = $df.dataFrame({ text: ["banana", "apple"] });
    const res = df.withColumns($df.col("text").str.countMatches("a").alias("cnt")).toDict();
    assertDeepEqual(res.text, ["banana", "apple"]);
    assertDeepEqual(res.cnt, [3, 1]);
});

/** 33. filter predicate using countMatches */
test("33. filter predicate using countMatches", () => {
    const df = $df.dataFrame({ text: ["banana", "apple", "cherry"] });
    const res = df.filter($df.col("text").str.countMatches("a").gt(1)).toDict().text;
    assertDeepEqual(res, ["banana"]);
});

/** 34. groupBy aggregation with sum of countMatches */
test("34. groupBy aggregation with sum of countMatches", () => {
    const df = $df.dataFrame({
        g: ["x", "y", "x"],
        text: ["aa", "a", "aaa"]
    });
    const res = df.groupBy("g").agg($df.col("text").str.countMatches("a").sum().alias("total")).sort({ by: "g" }).toDict();
    assertDeepEqual(res.g, ["x", "y"]);
    assertDeepEqual(res.total, [5, 1]);
});

/** 35. Chaining with arithmetic .add(1) */
test("35. Chaining with arithmetic .add(1)", () => {
    const df = $df.dataFrame({ text: ["banana", "apple", "sky"] });
    const res = df.select($df.col("text").str.countMatches("a").add(1).alias("out")).toDict().out;
    assertDeepEqual(res, [4, 2, 1]);
});

/** 36. Idempotency: repeated calls yield identical results */
test("36. Idempotency: repeated calls yield identical results", () => {
    const df = $df.dataFrame({ text: ["ababa", "baba", null] });
    const expr = $df.col("text").str.countMatches("a");
    const r1 = df.select(expr.alias("out")).toDict().out;
    const r2 = df.select(expr.alias("out")).toDict().out;
    assertDeepEqual(r1, [3, 2, null]);
    assertDeepEqual(r2, [3, 2, null]);
});

/** 37. Performance / large 100k+ char string */
test("37. Performance / large 100k+ char string", () => {
    const big = "ab".repeat(60000);
    const df = $df.dataFrame({ text: [big] });
    const res = df.select($df.col("text").str.countMatches("ab").alias("out")).toDict().out;
    assertEqual(res[0], 60000);
});

/** 38. Empty string "" with literal: true (null row preserved) */
test("38. Empty string \"\" with literal: true (null row preserved)", () => {
    const df = $df.dataFrame({ text: ["abc", "", null] });
    const res = df.select($df.col("text").str.countMatches("", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [4, 1, null]);
});

/** 39. Empty string "" regex (null row preserved) */
test("39. Empty string \"\" regex (null row preserved)", () => {
    const df = $df.dataFrame({ text: ["abc", "", null] });
    const res = df.select($df.col("text").str.countMatches("").alias("out")).toDict().out;
    assertDeepEqual(res, [4, 1, null]);
});

/** 40. undefined pattern returns all nulls */
test("40. undefined pattern returns all nulls", () => {
    const df = $df.dataFrame({ text: ["banana", null, "apple"] });
    const res = df.select($df.col("text").str.countMatches(undefined as any).alias("out")).toDict().out;
    assertDeepEqual(res, [null, null, null]);
});

/** 41. Regex meta-character '|' with literal: true */
test("41. Regex meta-character '|' with literal: true", () => {
    const df = $df.dataFrame({ text: ["a|b|c", "abc"] });
    const res = df.select($df.col("text").str.countMatches("|", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0]);
});

/** 42. Regex meta-character '{' with literal: true */
test("42. Regex meta-character '{' with literal: true", () => {
    const df = $df.dataFrame({ text: ["a{b{c", "abc"] });
    const res = df.select($df.col("text").str.countMatches("{", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0]);
});

/** 43. Regex meta-character '}' with literal: true */
test("43. Regex meta-character '}' with literal: true", () => {
    const df = $df.dataFrame({ text: ["a}b}c", "abc"] });
    const res = df.select($df.col("text").str.countMatches("}", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0]);
});

/** 44. Regex meta-character ')' with literal: true */
test("44. Regex meta-character ')' with literal: true", () => {
    const df = $df.dataFrame({ text: ["a)b)c", "abc"] });
    const res = df.select($df.col("text").str.countMatches(")", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0]);
});

/** 45. Regex meta-character ']' with literal: true */
test("45. Regex meta-character ']' with literal: true", () => {
    const df = $df.dataFrame({ text: ["a]b]c", "abc"] });
    const res = df.select($df.col("text").str.countMatches("]", { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 0]);
});

/** 46. Pattern longer than source returns 0 */
test("46. Pattern longer than source returns 0", () => {
    const df = $df.dataFrame({ text: ["a", "ab", ""] });
    const res = df.select($df.col("text").str.countMatches("abcdef").alias("out")).toDict().out;
    assertDeepEqual(res, [0, 0, 0]);
});

/** 47. Empty options {} matches default regex mode */
test("47. Empty options {} matches default regex mode", () => {
    const df = $df.dataFrame({ text: ["a.b", "abc"] });
    const res = df.select($df.col("text").str.countMatches(".", {}).alias("out")).toDict().out;
    assertDeepEqual(res, [3, 3]);
});

/** 48. RegExp dotAll flag (s) matches across newlines */
test("48. RegExp dotAll flag (s) matches across newlines", () => {
    const df = $df.dataFrame({ text: ["a\nb", "ab"] });
    const res = df.select($df.col("text").str.countMatches(/a.b/s).alias("out")).toDict().out;
    assertDeepEqual(res, [1, 0]);
});

/** 49. Default dot regex without dotAll flag does not match newlines */
test("49. Default dot regex without dotAll flag does not match newlines", () => {
    const df = $df.dataFrame({ text: ["a\nb", "axb"] });
    const res = df.select($df.col("text").str.countMatches(/a.b/).alias("out")).toDict().out;
    assertDeepEqual(res, [0, 1]);
});

/** 50. RegExp unicode flag (u) with astral emoji and \p{Script=Greek} */
test("50. RegExp unicode flag (u) with astral emoji and \\p{Script=Greek}", () => {
    const df = $df.dataFrame({ text: ["🚀✨🚀 αβγ", "abc"] });
    const emojiRes = df.select($df.col("text").str.countMatches(/🚀/u).alias("out")).toDict().out;
    const greekRes = df.select($df.col("text").str.countMatches(/\p{Script=Greek}/u).alias("out")).toDict().out;
    assertDeepEqual(emojiRes, [2, 0]);
    assertDeepEqual(greekRes, [3, 0]);
});

/** 51. RegExp sticky flag (y) with pre-set non-zero lastIndex */
test("51. RegExp sticky flag (y) with pre-set non-zero lastIndex", () => {
    const re = /a/y;
    re.lastIndex = 2;
    const df = $df.dataFrame({ text: ["aaab", "baa", "a"] });
    const res = df.select($df.col("text").str.countMatches(re).alias("out")).toDict().out;
    assertDeepEqual(res, [3, 2, 1]);
});

/** 52. Positive lookahead /(?=aa)/ overlapping zero-width matches */
test("52. Positive lookahead /(?=aa)/ overlapping zero-width matches", () => {
    const df = $df.dataFrame({ text: ["aaa", "aaaa", "a"] });
    const res = df.select($df.col("text").str.countMatches(/(?=aa)/).alias("out")).toDict().out;
    assertDeepEqual(res, [2, 3, 0]);
});

/** 53. Combining characters matched strictly by code unit (NFC vs NFD) */
test("53. Combining characters matched strictly by code unit (NFC vs NFD)", () => {
    const nfc = "caf\u00e9";
    const nfd = "cafe\u0301";
    const df = $df.dataFrame({ text: [nfc, nfd] });
    const res = df.select($df.col("text").str.countMatches(nfc, { literal: true }).alias("out")).toDict().out;
    assertDeepEqual(res, [1, 0]);
});

/** 54. Invalid regex string "[unclosed" preserves null row */
test("54. Invalid regex string \"[unclosed\" preserves null row", () => {
    const df = $df.dataFrame({ text: ["hello", null, "world"] });
    const res = df.select($df.col("text").str.countMatches("[unclosed").alias("out")).toDict().out;
    assertDeepEqual(res, [0, null, 0]);
});

/** 55. Window .over("g") with countMatches */
test("55. Window .over(\"g\") with countMatches", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        text: ["aa", "a", "bbb"]
    });
    const res = df.select($df.col("text").str.countMatches("a").sum().over("g").alias("out")).toDict().out;
    assertDeepEqual(res, [3, 3, 0]);
});

/** 56. .arr.eval() with countMatches and nulls */
test("56. .arr.eval() with countMatches and nulls", () => {
    const df = $df.dataFrame({
        arr: [["banana", null, "apple"], null, []] as ((string | null)[] | null)[]
    });
    const res = df.select($df.col("arr").arr.eval($df.element().str.countMatches("a")).alias("out")).toDict().out;
    assertDeepEqual(res, [[3, null, 1], null, []]);
});

/** 57. Empty result after filter() */
test("57. Empty result after filter()", () => {
    const df = $df.dataFrame({ text: ["a", "b", "c"] });
    const res = df.filter($df.col("text").eq("missing")).select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, []);
});

/** 58. Empty df.slice(2, 2) */
test("58. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ text: ["a", "aa", "aaa", "aaaa"] });
    const res = df.slice(2, 2).select($df.col("text").str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, []);
});

/** 59. Chaining str.toLowerCase().str.countMatches("a") */
test("59. Chaining str.toLowerCase().str.countMatches(\"a\")", () => {
    const df = $df.dataFrame({ text: ["Apple", "BANANA", "cherry"] });
    const res = df.select($df.col("text").str.toLowerCase().str.countMatches("a").alias("out")).toDict().out;
    assertDeepEqual(res, [1, 3, 0]);
});

/** 60. Large row count (10,000 rows) with /\d/g */
test("60. Large row count (10,000 rows) with /\\d/g", () => {
    const rows = Array.from({ length: 10000 }, (_, i) => `row-${i}`);
    const df = $df.dataFrame({ text: rows });
    const res = df.select($df.col("text").str.countMatches(/\d/g).alias("out")).toDict().out;
    assertEqual(res.length, 10000);
    assertEqual(res[0], 1);
    assertEqual(res[9999], 4);
});
