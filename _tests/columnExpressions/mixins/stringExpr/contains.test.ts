import { $df, Utf8, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/contains.test.ts...");

/** 1. Basic literal substring match */
test("1. Basic literal substring match", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "Hello world!", "awesome"] });
    const res = df.select($df.col("s").str.contains("awesome").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

/** 2. Basic literal substring miss */
test("2. Basic literal substring miss", () => {
    const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
    const res = df.select($df.col("s").str.contains("zzz").alias("out")).toDict();
    assertDeepEqual(res.out, [false, false, false]);
});

/** 3. String pattern treats regex dot literally */
test("3. String pattern treats regex dot literally", () => {
    const df = $df.dataFrame({ s: ["a.b", "axb", "ab"] });
    const res = df.select($df.col("s").str.contains("a.b").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

/** 4. String pattern treats regex quantifiers (* + ?) literally */
{
    const df = $df.dataFrame({ s: ["a*b+c?d", "aaabcccd", "a*b"] });
    const res = df.select($df.col("s").str.contains("a*b+c?").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
}

/** 5. String pattern treats brackets and parentheses literally */
test("5. String pattern treats brackets and parentheses literally", () => {
    const df = $df.dataFrame({ s: ["Price is [2026] (USD)", "Price is 2026 USD", "[2026]"] });
    const res = df.select($df.col("s").str.contains("[2026]").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

/** 6. String pattern treats anchors (^ $) and backslash literally */
test("6. String pattern treats anchors (^ $) and backslash literally", () => {
    const df = $df.dataFrame({ s: ["^$100\\path", "100path", "$100"] });
    const res = df.select($df.col("s").str.contains("^$100\\").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

/** 7. Basic RegExp object matching */
test("7. Basic RegExp object matching", () => {
    const df = $df.dataFrame({ s: ["abc123", "abcdef", "999"] });
    const res = df.select($df.col("s").str.contains(/\d+/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

/** 8. RegExp with escape sequences */
test("8. RegExp with escape sequences", () => {
    const df = $df.dataFrame({ s: ["Price is [2026] (USD) $100", "2026", ""] });
    const res = df.select([
        $df.col("s").str.contains(/\[\d{4}\]/).alias("digits"),
        $df.col("s").str.contains(/\$100/).alias("dollar")
    ]).toDict();
    assertDeepEqual(res.digits, [true, false, false]);
    assertDeepEqual(res.dollar, [true, false, false]);
});

/** 9. Case-sensitive string matching */
test("9. Case-sensitive string matching", () => {
    const df = $df.dataFrame({ s: ["Hello", "hello", "HELLO"] });
    const res = df.select($df.col("s").str.contains("hello").alias("out")).toDict();
    assertDeepEqual(res.out, [false, true, false]);
});

/** 10. RegExp case-insensitive flag (i) */
test("10. RegExp case-insensitive flag (i)", () => {
    const df = $df.dataFrame({ s: ["Hello", "hello", "HELLO", "world"] });
    const res = df.select($df.col("s").str.contains(/hello/i).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, true, false]);
});

/** 11. RegExp global flag (g) resets lastIndex across rows */
test("11. RegExp global flag (g) resets lastIndex across rows", () => {
    const df = $df.dataFrame({ s: ["is one", "is two", "no match", "is three"] });
    const statefulRegex = /is/g;
    statefulRegex.lastIndex = 5;
    const res = df.select($df.col("s").str.contains(statefulRegex).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, false, true]);
});

/** 12. RegExp global + case-insensitive flags (gi) reset lastIndex */
test("12. RegExp global + case-insensitive flags (gi) reset lastIndex", () => {
    const df = $df.dataFrame({ s: ["IS", "is", "no", "Is"] });
    const re = /is/gi;
    const res = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, false, true]);
});

/** 13. RegExp sticky flag (y) resets lastIndex to 0 */
test("13. RegExp sticky flag (y) resets lastIndex to 0", () => {
    const df = $df.dataFrame({ s: ["abc", "xabc", "ab"] });
    const re = /abc/y;
    const res = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

/** 14. Empty string pattern matches non-empty and empty strings, null stays null */
test("14. Empty string pattern matches non-empty and empty strings, null stays null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("").alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, null]);
});

/** 15. Empty source string with non-empty pattern */
test("15. Empty source string with non-empty pattern", () => {
    const df = $df.dataFrame({ s: ["", "a", ""] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, [false, true, false]);
});

/** 16. Null pattern returns null for every row */
test("16. Null pattern returns null for every row", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains(null as any).alias("out")).toDict();
    assertDeepEqual(res.out, [null, null, null]);
});

/** 17. Undefined pattern returns null for every row */
test("17. Undefined pattern returns null for every row", () => {
    const df = $df.dataFrame({ s: ["hello", "world", null] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains(undefined as any).alias("out")).toDict();
    assertDeepEqual(res.out, [null, null, null]);
});

/** 18. Unicode and emoji / surrogate pair matching */
test("18. Unicode and emoji / surrogate pair matching", () => {
    const df = $df.dataFrame({ s: ["hello 🚀 world", "no rocket", "café", "cafe"] });
    const res = df.select([
        $df.col("s").str.contains("🚀").alias("rocket"),
        $df.col("s").str.contains("é").alias("accent")
    ]).toDict();
    assertDeepEqual(res.rocket, [true, false, false, false]);
    assertDeepEqual(res.accent, [false, false, true, false]);
});

/** 19. Combining characters are matched strictly by code unit */
test("19. Combining characters are matched strictly by code unit", () => {
    const nfc = "\u00e9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const res = df.select($df.col("s").str.contains(nfd).alias("out")).toDict();
    assertDeepEqual(res.out, [false, true]);
});

/** 20. RTL characters matching */
test("20. RTL characters matching", () => {
    const df = $df.dataFrame({ s: ["مرحبا بالعالم", "שלום עולם", "hello"] });
    const res = df.select($df.col("s").str.contains("بالعالم").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

/** 21. Null byte (\0) inside source and pattern */
test("21. Null byte (\\0) inside source and pattern", () => {
    const df = $df.dataFrame({ s: ["a\0b", "ab", "\0"] });
    const res = df.select($df.col("s").str.contains("\0").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

/** 22. Newlines and multiline regex flag (m) */
test("22. Newlines and multiline regex flag (m)", () => {
    const df = $df.dataFrame({ s: ["First\nSecond\r\nThird", "Second only", null] }, { s: Utf8 });
    const res = df.select([
        $df.col("s").str.contains("\nSecond").alias("lit_nl"),
        $df.col("s").str.contains(/^Second/m).alias("re_ml")
    ]).toDict();
    assertDeepEqual(res.lit_nl, [true, false, null]);
    assertDeepEqual(res.re_ml, [true, true, null]);
});

/** 23. Null and undefined rows in Utf8 column */
test("23. Null and undefined rows in Utf8 column", () => {
    const df = $df.dataFrame({ s: [null, "match", undefined, "miss"] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("match").alias("out")).toDict();
    assertDeepEqual(res.out, [null, true, null, false]);
});

/** 24. Non-string scalars in ObjectType column are coerced via String() */
test("24. Non-string scalars in ObjectType column are coerced via String()", () => {
    const df = $df.dataFrame({ s: [12345, true, false, null, undefined, { toString: () => "obj_val" }] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("23").alias("has_23")).toDict();
    assertDeepEqual(res.has_23, [true, false, false, null, null, false]);
});

/** 25. Zero-row DataFrame */
test("25. Zero-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, []);
});

/** 26. All-null column */
test("26. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, [null, null, null]);
});

/** 27. All-empty string column */
test("27. All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] }, { s: Utf8 });
    const res = df.select([
        $df.col("s").str.contains("").alias("empty_pat"),
        $df.col("s").str.contains("x").alias("nonempty_pat")
    ]).toDict();
    assertDeepEqual(res.empty_pat, [true, true, true]);
    assertDeepEqual(res.nonempty_pat, [false, false, false]);
});

/** 28. Works with df.slice(start, end) (end exclusive) */
test("28. Works with df.slice(start, end) (end exclusive)", () => {
    const df = $df.dataFrame({ s: ["aa", "ab", "bc", "ad"] });
    const res = df.slice(1, 3).select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

/** 29. Default column name preserved without alias */
test("29. Default column name preserved without alias", () => {
    const df = $df.dataFrame({ s: ["apple", "banana"] });
    const res = df.select($df.col("s").str.contains("ap")).toDict();
    assertDeepEqual(res.s, [true, false]);
});

/** 30. Works with withColumns preserving existing columns */
test("30. Works with withColumns preserving existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], s: ["foo", "bar", "foobar"] });
    const res = df.withColumns($df.col("s").str.contains("foo").alias("has_foo")).toDict();
    assertDeepEqual(res.id, [1, 2, 3]);
    assertDeepEqual(res.s, ["foo", "bar", "foobar"]);
    assertDeepEqual(res.has_foo, [true, false, true]);
});

/** 31. Works as filter predicate */
test("31. Works as filter predicate", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4], s: ["alpha", "beta", "alphabet", null] });
    const res = df.filter($df.col("s").str.contains("alpha")).toDict();
    assertDeepEqual(res.id, [1, 3]);
    assertDeepEqual(res.s, ["alpha", "alphabet"]);
});

/** 32. Works inside groupBy aggregation */
test("32. Works inside groupBy aggregation", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        s: ["ok", "fail", "ok", "ok"]
    });
    const res = df.groupBy("g").agg([
        $df.col("s").str.contains("ok").all().alias("all_ok"),
        $df.col("s").str.contains("ok").any().alias("any_ok")
    ]).sort({ by: "g" }).toDict();
    assertDeepEqual(res.g, ["a", "b"]);
    assertDeepEqual(res.all_ok, [false, true]);
    assertDeepEqual(res.any_ok, [true, true]);
});

/** 33. Works with window .over() */
test("33. Works with window .over()", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        s: ["yes", "no", "yes", "yes"]
    });
    const res = df.withColumns(
        $df.col("s").str.contains("yes").all().over("g").alias("all_yes_in_group")
    ).toDict();
    assertDeepEqual(res.all_yes_in_group, [false, false, true, true]);
});

/** 34. Works with .arr.eval() */
test("34. Works with .arr.eval()", () => {
    const df = $df.dataFrame({
        tags: [["alpha", "beta"], ["gamma"], ["delta", "alpha"]]
    });
    const res = df.select(
        $df.col("tags").arr.eval($df.element().str.contains("a")).alias("has_a")
    ).toDict();
    assertDeepEqual(res.has_a, [[true, true], [true], [true, true]]);
});

/** 35. Chaining after str.toLowerCase() */
test("35. Chaining after str.toLowerCase()", () => {
    const df = $df.dataFrame({ s: ["Apple", "BANANA", "cherry"] });
    const res = df.select(
        $df.col("s").str.toLowerCase().str.contains("an").alias("out")
    ).toDict();
    assertDeepEqual(res.out, [false, true, false]);
});

/** 36. Idempotency: running contains twice with same RegExp yields identical results */
test("36. Idempotency: running contains twice with same RegExp yields identical results", () => {
    const df = $df.dataFrame({ s: ["foo1", "bar", "foo2"] });
    const re = /foo/g;
    const r1 = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    const r2 = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(r1.out, [true, false, true]);
    assertDeepEqual(r2.out, r1.out);
});

/** 37. Very long string (100k+ characters) */
test("37. Very long string (100k+ characters)", () => {
    const longStr = "a".repeat(100_000) + "NEEDLE" + "b".repeat(50_000);
    const noMatch = "a".repeat(100_000);
    const df = $df.dataFrame({ s: [longStr, noMatch] });
    const res = df.select($df.col("s").str.contains("NEEDLE").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

/** 38. Large row count (10,000 rows) */
test("38. Large row count (10,000 rows)", () => {
    const n = 10_000;
    const arr = new Array<string>(n);
    for (let i = 0; i < n; i++) {
        arr[i] = i % 2 === 0 ? `row_${i}_match` : `row_${i}_other`;
    }
    const df = $df.dataFrame({ s: arr });
    const res = df.select($df.col("s").str.contains("match").alias("out")).toDict();
    assertEqual(res.out.length, n);
    assert(res.out[0] === true && res.out[1] === false && res.out[n - 2] === true && res.out[n - 1] === false, "Large row count match boundaries");
});

/** 39. RegExp dotAll flag (s) matches across newlines */
test("39. RegExp dotAll flag (s) matches across newlines", () => {
    const df = $df.dataFrame({ s: ["a\nb", "ab", "a\r\nb"] });
    const res = df.select($df.col("s").str.contains(/a.b/s).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

/** 40. RegExp default dot (without s) does not match across newlines */
test("40. RegExp default dot (without s) does not match across newlines", () => {
    const df = $df.dataFrame({ s: ["a\nb", "axb", "ab"] });
    const res = df.select($df.col("s").str.contains(/a.b/).alias("out")).toDict();
    assertDeepEqual(res.out, [false, true, false]);
});

/** 41. RegExp unicode flag (u) with astral code point (/^.$/u) */
test("41. RegExp unicode flag (u) with astral code point (/^.$/u)", () => {
    const df = $df.dataFrame({ s: ["\u{1F600}", "ab", "a", ""] });
    const res = df.select($df.col("s").str.contains(/^.$/u).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true, false]);
});

/** 42. RegExp unicode flag (u) with Unicode property escape (\p{Script=Greek}) */
test("42. RegExp unicode flag (u) with Unicode property escape (\\p{Script=Greek})", () => {
    const df = $df.dataFrame({ s: ["\u03B1\u03B2\u03B3", "abc", "x\u03A9y"] });
    const res = df.select($df.col("s").str.contains(/\p{Script=Greek}/u).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

/** 43. RegExp sticky flag (y) with pre-set non-zero lastIndex */
test("43. RegExp sticky flag (y) with pre-set non-zero lastIndex", () => {
    const df = $df.dataFrame({ s: ["abc", "xbc", "bcd"] });
    const re = /bc/y;
    re.lastIndex = 1;
    const res = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(res.out, [false, false, true]);
});

/** 44. Empty RegExp (/(?:)/) with "hello", "", null */
test("44. Empty RegExp (/(?:)/) with \"hello\", \"\", null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] });
    const res = df.select($df.col("s").str.contains(/(?:)/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, null]);
});

/** 45. Empty RegExp (new RegExp("")) with "hello", "", null */
test("45. Empty RegExp (new RegExp(\"\")) with \"hello\", \"\", null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] });
    const res = df.select($df.col("s").str.contains(new RegExp("")).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, null]);
});

/** 46. RegExp positive lookbehind */
test("46. RegExp positive lookbehind", () => {
    const df = $df.dataFrame({ s: ["user@domain.com", "domain.com", "@domain"] });
    const res = df.select($df.col("s").str.contains(/(?<=@)domain/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

/** 47. RegExp negative lookahead */
test("47. RegExp negative lookahead", () => {
    const df = $df.dataFrame({ s: ["foobar", "foobaz", "foo", "barfoo"] });
    const res = df.select($df.col("s").str.contains(/foo(?!bar)/).alias("out")).toDict();
    assertDeepEqual(res.out, [false, true, true, true]);
});

/** 48. RegExp word boundary */
test("48. RegExp word boundary", () => {
    const df = $df.dataFrame({ s: ["the cat sat", "scatter", "cat", "concatenate"] });
    const res = df.select($df.col("s").str.contains(/\bcat\b/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true, false]);
});

/** 49. RegExp backreference */
test("49. RegExp backreference", () => {
    const df = $df.dataFrame({ s: ["ab-ab", "ab-cd", "x-x", "12-12"] });
    const res = df.select($df.col("s").str.contains(/(\w+)-\1/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true, true]);
});

/** 50. String pattern treats pipe (|) literally */
test("50. String pattern treats pipe (|) literally", () => {
    const df = $df.dataFrame({ s: ["a|b", "a", "b", "c|d"] });
    const res = df.select($df.col("s").str.contains("a|b").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false, false]);
});

/** 51. String pattern treats brace quantifier ({1,2}) literally */
test("51. String pattern treats brace quantifier ({1,2}) literally", () => {
    const df = $df.dataFrame({ s: ["a{1,2}", "a", "aa", "b{1,2}"] });
    const res = df.select($df.col("s").str.contains("a{1,2}").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false, false]);
});

/** 52. Pattern longer than source string */
test("52. Pattern longer than source string", () => {
    const df = $df.dataFrame({ s: ["hi", "a", ""] });
    const res = df.select($df.col("s").str.contains("hello world").alias("out")).toDict();
    assertDeepEqual(res.out, [false, false, false]);
});

/** 53. Exact match pattern (pattern equals source) */
test("53. Exact match pattern (pattern equals source)", () => {
    const df = $df.dataFrame({ s: ["exact", "exact!", " exact"] });
    const res = df.select($df.col("s").str.contains("exact").alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, true]);
});

/** 54. Start and end boundary literal matches */
test("54. Start and end boundary literal matches", () => {
    const df = $df.dataFrame({ s: ["prefix_mid", "mid_suffix", "other"] });
    const res = df.select([
        $df.col("s").str.contains("prefix").alias("at_start"),
        $df.col("s").str.contains("suffix").alias("at_end")
    ]).toDict();
    assertDeepEqual(res.at_start, [true, false, false]);
    assertDeepEqual(res.at_end, [false, true, false]);
});

/** 55. Overlapping prefix match ("aab" in "aaab") */
test("55. Overlapping prefix match (\"aab\" in \"aaab\")", () => {
    const df = $df.dataFrame({ s: ["aaab", "aab", "aaa", "ab"] });
    const res = df.select($df.col("s").str.contains("aab").alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, false, false]);
});

/** 56. Lone UTF-16 surrogate match */
test("56. Lone UTF-16 surrogate match", () => {
    const df = $df.dataFrame({ s: ["a\uD800b", "ab", "\uD800"] });
    const res = df.select($df.col("s").str.contains("\uD800").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

/** 57. ZWJ emoji partial code-unit match */
test("57. ZWJ emoji partial code-unit match", () => {
    const zwjEmoji = "\u{1F468}\u200D\u{1F4BB}";
    const df = $df.dataFrame({ s: [zwjEmoji, "\u{1F468}", "plain"] });
    const res = df.select($df.col("s").str.contains("\u200D").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

/** 58. Whitespace-only pattern (double space) */
test("58. Whitespace-only pattern (double space)", () => {
    const df = $df.dataFrame({ s: ["a  b", "a b", "   ", "ab"] });
    const res = df.select($df.col("s").str.contains("  ").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true, false]);
});

/** 59. Whitespace-only pattern (CRLF) */
test("59. Whitespace-only pattern (CRLF)", () => {
    const df = $df.dataFrame({ s: ["a\r\nb", "a\nb", "a\rb", "\r\n"] });
    const res = df.select($df.col("s").str.contains("\r\n").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false, true]);
});

/** 60. ObjectType coercion with custom toString() */
test("60. ObjectType coercion with custom toString()", () => {
    const obj = { toString: () => "custom_token_42" };
    const df = $df.dataFrame({ s: [obj, { toString: () => "other" }] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("token_42").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

/** 61. ObjectType coercion with NaN */
test("61. ObjectType coercion with NaN", () => {
    const df = $df.dataFrame({ s: [NaN, 123] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("NaN").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

/** 62. ObjectType coercion with -Infinity */
test("62. ObjectType coercion with -Infinity", () => {
    const df = $df.dataFrame({ s: [-Infinity, Infinity, 0] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("-Infinity").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

/** 63. ObjectType coercion with BigInt 9007199254740993n */
test("63. ObjectType coercion with BigInt 9007199254740993n", () => {
    const df = $df.dataFrame({ s: [9007199254740993n, 42n] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("9007199254740993").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

/** 64. Empty result after filter() */
test("64. Empty result after filter()", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta"] });
    const res = df.filter($df.col("s").str.contains("zzz")).select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, []);
});

/** 65. Empty df.slice(2, 2) */
test("65. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c", "d"] });
    const res = df.slice(2, 2).select($df.col("s").str.contains("c").alias("out")).toDict();
    assertDeepEqual(res.out, []);
});

/** 66. df.slice(1, 3) with stateful global RegExp /match/g */
test("66. df.slice(1, 3) with stateful global RegExp /match/g", () => {
    const df = $df.dataFrame({ s: ["match", "match", "match", "other"] });
    const re = /match/g;
    const res = df.slice(1, 3).select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true]);
});

/** 67. .arr.eval() with RegExp, null inner elements, and null outer row */
test("67. .arr.eval() with RegExp, null inner elements, and null outer row", () => {
    const df = $df.dataFrame({
        tags: [["foo1", null, "bar"], null, ["baz2"]]
    });
    const res = df.select(
        $df.col("tags").arr.eval($df.element().str.contains(/\d/)).alias("has_digit")
    ).toDict();
    assertDeepEqual(res.has_digit, [[true, null, false], null, [true]]);
});

/** 68. Chaining str.concat() -> str.contains() across the concatenation boundary */
test("68. Chaining str.concat() -> str.contains() across the concatenation boundary", () => {
    const df = $df.dataFrame({
        a: ["hel", "foo", "ab"],
        b: ["lo", "bar", "cd"]
    });
    const res = df.select(
        $df.col("a").str.concat($df.col("b")).str.contains("llo").alias("out")
    ).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

/** 69. Boolean composition .and() with null propagation */
test("69. Boolean composition .and() with null propagation", () => {
    const df = $df.dataFrame({
        a: ["foo", "foo", "bar", null, "foo"],
        b: ["baz", "qux", "baz", "baz", null]
    });
    const res = df.select(
        $df.col("a").str.contains("foo").and($df.col("b").str.contains("baz")).alias("out")
    ).toDict();
    assertDeepEqual(res.out, [true, false, false, null, null]);
});
