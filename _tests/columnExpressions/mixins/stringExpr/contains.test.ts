import { $df, Utf8, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic literal substring match", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "Hello world!", "awesome"] });
    const res = df.select($df.col("s").str.contains("awesome").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

test("Basic literal substring miss", () => {
    const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
    const res = df.select($df.col("s").str.contains("zzz").alias("out")).toDict();
    assertDeepEqual(res.out, [false, false, false]);
});

test("String pattern treats regex dot literally", () => {
    const df = $df.dataFrame({ s: ["a.b", "axb", "ab"] });
    const res = df.select($df.col("s").str.contains("a.b").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

test("String pattern treats brackets and parentheses literally", () => {
    const df = $df.dataFrame({ s: ["Price is [2026] (USD)", "Price is 2026 USD", "[2026]"] });
    const res = df.select($df.col("s").str.contains("[2026]").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

test("String pattern treats anchors (^ $) and backslash literally", () => {
    const df = $df.dataFrame({ s: ["^$100\\path", "100path", "$100"] });
    const res = df.select($df.col("s").str.contains("^$100\\").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

test("Basic RegExp object matching", () => {
    const df = $df.dataFrame({ s: ["abc123", "abcdef", "999"] });
    const res = df.select($df.col("s").str.contains(/\d+/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

test("RegExp with escape sequences", () => {
    const df = $df.dataFrame({ s: ["Price is [2026] (USD) $100", "2026", ""] });
    const res = df.select([
        $df.col("s").str.contains(/\[\d{4}\]/).alias("digits"),
        $df.col("s").str.contains(/\$100/).alias("dollar")
    ]).toDict();
    assertDeepEqual(res.digits, [true, false, false]);
    assertDeepEqual(res.dollar, [true, false, false]);
});

test("Case-sensitive string matching", () => {
    const df = $df.dataFrame({ s: ["Hello", "hello", "HELLO"] });
    const res = df.select($df.col("s").str.contains("hello").alias("out")).toDict();
    assertDeepEqual(res.out, [false, true, false]);
});

test("RegExp case-insensitive flag (i)", () => {
    const df = $df.dataFrame({ s: ["Hello", "hello", "HELLO", "world"] });
    const res = df.select($df.col("s").str.contains(/hello/i).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, true, false]);
});

test("RegExp global flag (g) resets lastIndex across rows", () => {
    const df = $df.dataFrame({ s: ["is one", "is two", "no match", "is three"] });
    const statefulRegex = /is/g;
    statefulRegex.lastIndex = 5;
    const res = df.select($df.col("s").str.contains(statefulRegex).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, false, true]);
});

test("RegExp global + case-insensitive flags (gi) reset lastIndex", () => {
    const df = $df.dataFrame({ s: ["IS", "is", "no", "Is"] });
    const re = /is/gi;
    const res = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, false, true]);
});

test("RegExp sticky flag (y) resets lastIndex to 0", () => {
    const df = $df.dataFrame({ s: ["abc", "xabc", "ab"] });
    const re = /abc/y;
    const res = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

test("Empty string pattern matches non-empty and empty strings, null stays null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("").alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, null]);
});

test("Empty source string with non-empty pattern", () => {
    const df = $df.dataFrame({ s: ["", "a", ""] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, [false, true, false]);
});

test("Null pattern returns null for every row", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains(null as any).alias("out")).toDict();
    assertDeepEqual(res.out, [null, null, null]);
});

test("Undefined pattern returns null for every row", () => {
    const df = $df.dataFrame({ s: ["hello", "world", null] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains(undefined as any).alias("out")).toDict();
    assertDeepEqual(res.out, [null, null, null]);
});

test("Unicode and emoji / surrogate pair matching", () => {
    const df = $df.dataFrame({ s: ["hello 🚀 world", "no rocket", "café", "cafe"] });
    const res = df.select([
        $df.col("s").str.contains("🚀").alias("rocket"),
        $df.col("s").str.contains("é").alias("accent")
    ]).toDict();
    assertDeepEqual(res.rocket, [true, false, false, false]);
    assertDeepEqual(res.accent, [false, false, true, false]);
});

test("Combining characters are matched strictly by code unit", () => {
    const nfc = "\u00e9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const res = df.select($df.col("s").str.contains(nfd).alias("out")).toDict();
    assertDeepEqual(res.out, [false, true]);
});

test("RTL characters matching", () => {
    const df = $df.dataFrame({ s: ["مرحبا بالعالم", "שלום עולם", "hello"] });
    const res = df.select($df.col("s").str.contains("بالعالم").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

test("Null byte (\\0) inside source and pattern", () => {
    const df = $df.dataFrame({ s: ["a\0b", "ab", "\0"] });
    const res = df.select($df.col("s").str.contains("\0").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

test("Newlines and multiline regex flag (m)", () => {
    const df = $df.dataFrame({ s: ["First\nSecond\r\nThird", "Second only", null] }, { s: Utf8 });
    const res = df.select([
        $df.col("s").str.contains("\nSecond").alias("lit_nl"),
        $df.col("s").str.contains(/^Second/m).alias("re_ml")
    ]).toDict();
    assertDeepEqual(res.lit_nl, [true, false, null]);
    assertDeepEqual(res.re_ml, [true, true, null]);
});

test("Null and undefined rows in Utf8 column", () => {
    const df = $df.dataFrame({ s: [null, "match", undefined, "miss"] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("match").alias("out")).toDict();
    assertDeepEqual(res.out, [null, true, null, false]);
});

test("Non-string scalars in ObjectType column are coerced via String()", () => {
    const df = $df.dataFrame({ s: [12345, true, false, null, undefined, { toString: () => "obj_val" }] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("23").alias("has_23")).toDict();
    assertDeepEqual(res.has_23, [true, false, false, null, null, false]);
});

test("Zero-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, []);
});

test("All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] }, { s: Utf8 });
    const res = df.select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, [null, null, null]);
});

test("All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] }, { s: Utf8 });
    const res = df.select([
        $df.col("s").str.contains("").alias("empty_pat"),
        $df.col("s").str.contains("x").alias("nonempty_pat")
    ]).toDict();
    assertDeepEqual(res.empty_pat, [true, true, true]);
    assertDeepEqual(res.nonempty_pat, [false, false, false]);
});

test("Works with df.slice(start, end) (end exclusive)", () => {
    const df = $df.dataFrame({ s: ["aa", "ab", "bc", "ad"] });
    const res = df.slice(1, 3).select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

test("Default column name preserved without alias", () => {
    const df = $df.dataFrame({ s: ["apple", "banana"] });
    const res = df.select($df.col("s").str.contains("ap")).toDict();
    assertDeepEqual(res.s, [true, false]);
});

test("Works with withColumns preserving existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], s: ["foo", "bar", "foobar"] });
    const res = df.withColumns($df.col("s").str.contains("foo").alias("has_foo")).toDict();
    assertDeepEqual(res.id, [1, 2, 3]);
    assertDeepEqual(res.s, ["foo", "bar", "foobar"]);
    assertDeepEqual(res.has_foo, [true, false, true]);
});

test("Works as filter predicate", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4], s: ["alpha", "beta", "alphabet", null] });
    const res = df.filter($df.col("s").str.contains("alpha")).toDict();
    assertDeepEqual(res.id, [1, 3]);
    assertDeepEqual(res.s, ["alpha", "alphabet"]);
});

test("Works inside groupBy aggregation", () => {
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

test("Works with window .over()", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        s: ["yes", "no", "yes", "yes"]
    });
    const res = df.withColumns(
        $df.col("s").str.contains("yes").all().over("g").alias("all_yes_in_group")
    ).toDict();
    assertDeepEqual(res.all_yes_in_group, [false, false, true, true]);
});

test("Works with .arr.eval()", () => {
    const df = $df.dataFrame({
        tags: [["alpha", "beta"], ["gamma"], ["delta", "alpha"]]
    });
    const res = df.select(
        $df.col("tags").arr.eval($df.element().str.contains("a")).alias("has_a")
    ).toDict();
    assertDeepEqual(res.has_a, [[true, true], [true], [true, true]]);
});

test("Chaining after str.toLowerCase()", () => {
    const df = $df.dataFrame({ s: ["Apple", "BANANA", "cherry"] });
    const res = df.select(
        $df.col("s").str.toLowerCase().str.contains("an").alias("out")
    ).toDict();
    assertDeepEqual(res.out, [false, true, false]);
});

test("Idempotency: running contains twice with same RegExp yields identical results", () => {
    const df = $df.dataFrame({ s: ["foo1", "bar", "foo2"] });
    const re = /foo/g;
    const r1 = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    const r2 = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(r1.out, [true, false, true]);
    assertDeepEqual(r2.out, r1.out);
});

test("Very long string (100k+ characters)", () => {
    const longStr = "a".repeat(100_000) + "NEEDLE" + "b".repeat(50_000);
    const noMatch = "a".repeat(100_000);
    const df = $df.dataFrame({ s: [longStr, noMatch] });
    const res = df.select($df.col("s").str.contains("NEEDLE").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

test("Large row count (10,000 rows)", () => {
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

test("RegExp dotAll flag (s) matches across newlines", () => {
    const df = $df.dataFrame({ s: ["a\nb", "ab", "a\r\nb"] });
    const res = df.select($df.col("s").str.contains(/a.b/s).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

test("RegExp default dot (without s) does not match across newlines", () => {
    const df = $df.dataFrame({ s: ["a\nb", "axb", "ab"] });
    const res = df.select($df.col("s").str.contains(/a.b/).alias("out")).toDict();
    assertDeepEqual(res.out, [false, true, false]);
});

test("RegExp unicode flag (u) with astral code point (/^.$/u)", () => {
    const df = $df.dataFrame({ s: ["\u{1F600}", "ab", "a", ""] });
    const res = df.select($df.col("s").str.contains(/^.$/u).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true, false]);
});

test("RegExp unicode flag (u) with Unicode property escape (\\p{Script=Greek})", () => {
    const df = $df.dataFrame({ s: ["\u03B1\u03B2\u03B3", "abc", "x\u03A9y"] });
    const res = df.select($df.col("s").str.contains(/\p{Script=Greek}/u).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

test("RegExp sticky flag (y) with pre-set non-zero lastIndex", () => {
    const df = $df.dataFrame({ s: ["abc", "xbc", "bcd"] });
    const re = /bc/y;
    re.lastIndex = 1;
    const res = df.select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(res.out, [false, false, true]);
});

test("Empty RegExp (/(?:)/) with \"hello\", \"\", null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] });
    const res = df.select($df.col("s").str.contains(/(?:)/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, null]);
});

test("Empty RegExp (new RegExp(\"\")) with \"hello\", \"\", null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] });
    const res = df.select($df.col("s").str.contains(new RegExp("")).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, null]);
});

test("RegExp positive lookbehind", () => {
    const df = $df.dataFrame({ s: ["user@domain.com", "domain.com", "@domain"] });
    const res = df.select($df.col("s").str.contains(/(?<=@)domain/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

test("RegExp negative lookahead", () => {
    const df = $df.dataFrame({ s: ["foobar", "foobaz", "foo", "barfoo"] });
    const res = df.select($df.col("s").str.contains(/foo(?!bar)/).alias("out")).toDict();
    assertDeepEqual(res.out, [false, true, true, true]);
});

test("RegExp word boundary", () => {
    const df = $df.dataFrame({ s: ["the cat sat", "scatter", "cat", "concatenate"] });
    const res = df.select($df.col("s").str.contains(/\bcat\b/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true, false]);
});

test("RegExp backreference", () => {
    const df = $df.dataFrame({ s: ["ab-ab", "ab-cd", "x-x", "12-12"] });
    const res = df.select($df.col("s").str.contains(/(\w+)-\1/).alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true, true]);
});

test("String pattern treats pipe (|) literally", () => {
    const df = $df.dataFrame({ s: ["a|b", "a", "b", "c|d"] });
    const res = df.select($df.col("s").str.contains("a|b").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false, false]);
});

test("String pattern treats brace quantifier ({1,2}) literally", () => {
    const df = $df.dataFrame({ s: ["a{1,2}", "a", "aa", "b{1,2}"] });
    const res = df.select($df.col("s").str.contains("a{1,2}").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false, false]);
});

test("Pattern longer than source string", () => {
    const df = $df.dataFrame({ s: ["hi", "a", ""] });
    const res = df.select($df.col("s").str.contains("hello world").alias("out")).toDict();
    assertDeepEqual(res.out, [false, false, false]);
});

test("Exact match pattern (pattern equals source)", () => {
    const df = $df.dataFrame({ s: ["exact", "exact!", " exact"] });
    const res = df.select($df.col("s").str.contains("exact").alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, true]);
});

test("Start and end boundary literal matches", () => {
    const df = $df.dataFrame({ s: ["prefix_mid", "mid_suffix", "other"] });
    const res = df.select([
        $df.col("s").str.contains("prefix").alias("at_start"),
        $df.col("s").str.contains("suffix").alias("at_end")
    ]).toDict();
    assertDeepEqual(res.at_start, [true, false, false]);
    assertDeepEqual(res.at_end, [false, true, false]);
});

test("Overlapping prefix match (\"aab\" in \"aaab\")", () => {
    const df = $df.dataFrame({ s: ["aaab", "aab", "aaa", "ab"] });
    const res = df.select($df.col("s").str.contains("aab").alias("out")).toDict();
    assertDeepEqual(res.out, [true, true, false, false]);
});

test("Lone UTF-16 surrogate match", () => {
    const df = $df.dataFrame({ s: ["a\uD800b", "ab", "\uD800"] });
    const res = df.select($df.col("s").str.contains("\uD800").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true]);
});

test("ZWJ emoji partial code-unit match", () => {
    const zwjEmoji = "\u{1F468}\u200D\u{1F4BB}";
    const df = $df.dataFrame({ s: [zwjEmoji, "\u{1F468}", "plain"] });
    const res = df.select($df.col("s").str.contains("\u200D").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

test("Whitespace-only pattern (double space)", () => {
    const df = $df.dataFrame({ s: ["a  b", "a b", "   ", "ab"] });
    const res = df.select($df.col("s").str.contains("  ").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, true, false]);
});

test("Whitespace-only pattern (CRLF)", () => {
    const df = $df.dataFrame({ s: ["a\r\nb", "a\nb", "a\rb", "\r\n"] });
    const res = df.select($df.col("s").str.contains("\r\n").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false, true]);
});

test("ObjectType coercion with custom toString()", () => {
    const obj = { toString: () => "custom_token_42" };
    const df = $df.dataFrame({ s: [obj, { toString: () => "other" }] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("token_42").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

test("ObjectType coercion with NaN", () => {
    const df = $df.dataFrame({ s: [NaN, 123] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("NaN").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

test("ObjectType coercion with -Infinity", () => {
    const df = $df.dataFrame({ s: [-Infinity, Infinity, 0] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("-Infinity").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

test("ObjectType coercion with BigInt 9007199254740993n", () => {
    const df = $df.dataFrame({ s: [9007199254740993n, 42n] }, { s: ObjectType });
    const res = df.select($df.col("s").str.contains("9007199254740993").alias("out")).toDict();
    assertDeepEqual(res.out, [true, false]);
});

test("Empty result after filter()", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta"] });
    const res = df.filter($df.col("s").str.contains("zzz")).select($df.col("s").str.contains("a").alias("out")).toDict();
    assertDeepEqual(res.out, []);
});

test("Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c", "d"] });
    const res = df.slice(2, 2).select($df.col("s").str.contains("c").alias("out")).toDict();
    assertDeepEqual(res.out, []);
});

test("df.slice(1, 3) with stateful global RegExp /match/g", () => {
    const df = $df.dataFrame({ s: ["match", "match", "match", "other"] });
    const re = /match/g;
    const res = df.slice(1, 3).select($df.col("s").str.contains(re).alias("out")).toDict();
    assertDeepEqual(res.out, [true, true]);
});

test(".arr.eval() with RegExp, null inner elements, and null outer row", () => {
    const df = $df.dataFrame({
        tags: [["foo1", null, "bar"], null, ["baz2"]]
    });
    const res = df.select(
        $df.col("tags").arr.eval($df.element().str.contains(/\d/)).alias("has_digit")
    ).toDict();
    assertDeepEqual(res.has_digit, [[true, null, false], null, [true]]);
});

test("Chaining str.concat() -> str.contains() across the concatenation boundary", () => {
    const df = $df.dataFrame({
        a: ["hel", "foo", "ab"],
        b: ["lo", "bar", "cd"]
    });
    const res = df.select(
        $df.col("a").str.concat($df.col("b")).str.contains("llo").alias("out")
    ).toDict();
    assertDeepEqual(res.out, [true, false, false]);
});

test("Boolean composition .and() with null propagation", () => {
    const df = $df.dataFrame({
        a: ["foo", "foo", "bar", null, "foo"],
        b: ["baz", "qux", "baz", "baz", null]
    });
    const res = df.select(
        $df.col("a").str.contains("foo").and($df.col("b").str.contains("baz")).alias("out")
    ).toDict();
    assertDeepEqual(res.out, [true, false, false, null, null]);
});
