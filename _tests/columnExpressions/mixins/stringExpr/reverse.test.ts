import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic ASCII word reversal", () => {
    const df = $df.dataFrame({ s: ["hello", "world", "abcde"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["olleh", "dlrow", "edcba"], "basic ASCII words should be reversed");
});

test("Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, [""], "empty string should remain empty");
});

test("Single character string", () => {
    const df = $df.dataFrame({ s: ["a", "Z", "5", "!"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["a", "Z", "5", "!"], "single character strings should remain unchanged");
});

test("Palindrome strings", () => {
    const df = $df.dataFrame({ s: ["racecar", "madam", "abba", "12321"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["racecar", "madam", "abba", "12321"], "palindromes should equal their reverse");
});

test("Double reverse involution returns original string", () => {
    const df = $df.dataFrame({ s: ["hello world", "12345", "", "a", "café"] });
    const res = df.select($df.col("s").str.reverse().str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["hello world", "12345", "", "a", "café"], "double reverse should restore original strings");
});

test("Null values are preserved as null", () => {
    const df = $df.dataFrame({ s: ["hello", null, "world", null] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["olleh", null, "dlrow", null], "null values should remain null");
});

test("All-null column", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, [null, null], "all-null column should remain all null");
});

test("Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, [], "empty DataFrame should return empty column");
});

test("Strings with leading, trailing, and multiple spaces", () => {
    const df = $df.dataFrame({ s: ["  abc", "abc  ", "a  b", "   "] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["cba  ", "  cba", "b  a", "   "], "spaces should be reversed in exact positions");
});

test("Strings with tabs and newline characters", () => {
    const df = $df.dataFrame({ s: ["a\tb\nc", "\r\n"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["c\nb\ta", "\n\r"], "whitespace control chars should be reversed");
});

test("Mixed case preservation", () => {
    const df = $df.dataFrame({ s: ["HelloWorld", "AbCdEf"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["dlroWolleH", "fEdCbA"], "character casing should be preserved");
});

test("Digits and punctuation", () => {
    const df = $df.dataFrame({ s: ["123-456.789", "!@#$%^&*()"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["987.654-321", ")(*&^%$#@!"], "digits and punctuation should be reversed");
});

test("Precomposed Unicode BMP characters (accented Latin, CJK, Cyrillic)", () => {
    const df = $df.dataFrame({ s: ["café", "日本語", "привет"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["éfac", "語本日", "тевирп"], "BMP Unicode characters should reverse cleanly");
});

test("UTF-16 surrogate pair behavior (emoji splits into reversed surrogates)", () => {
    const emoji = "😀";
    const expected = emoji.split("").reverse().join("");
    const df = $df.dataFrame({ s: [emoji] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, [expected], "split('').reverse().join('') reverses UTF-16 code units");
});

test("Combining diacritical mark behavior (reverses code units)", () => {
    const combined = "e\u0301x";
    const expected = "x\u0301e";
    const df = $df.dataFrame({ s: [combined] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, [expected], "combining mark is reversed as its own code unit");
});

test("Long string reversal", () => {
    const longStr = "abcdefghijklmnopqrstuvwxyz".repeat(50);
    const expected = longStr.split("").reverse().join("");
    const df = $df.dataFrame({ s: [longStr] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertEqual(res[0], expected, "long string should reverse accurately");
});

test("Numeric column coerced to string before reverse", () => {
    const df = $df.dataFrame({ n: [123, 450, null] });
    const res = df.select($df.col("n").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["321", "054", null], "numeric values should be stringified and reversed");
});

test("Expression chaining with other string methods (toUpperCase + reverse)", () => {
    const df = $df.dataFrame({ s: ["abc", "Def"] });
    const res = df.select($df.col("s").str.toUpperCase().str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["CBA", "FED"], "should chain cleanly with other str methods");
});

test("GroupBy aggregation context with first()", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "a"],
        s: ["xy", "ab", "cd"]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.reverse().first().alias("rev"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assert(res.length === 2, "expected 2 groups");
    assertEqual(res[0].g, "a", "first sorted group should be 'a'");
    assertEqual(res[0].rev, "ba", "first reversed value in group 'a' should be 'ba'");
    assertEqual(res[1].g, "b", "second sorted group should be 'b'");
    assertEqual(res[1].rev, "yx", "first reversed value in group 'b' should be 'yx'");
});

test("Output column alias and original column preservation via withColumns", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const res = df.withColumns($df.col("s").str.reverse().alias("r")).toDict();
    assertDeepEqual(res.s, ["abc", "def"], "original column should remain unchanged");
    assertDeepEqual(res.r, ["cba", "fed"], "withColumns should append reversed column");
});

test("Default output column name when not aliased", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.reverse()).toDict();
    assertDeepEqual(res.s, ["cba"], "unaliased reverse should keep source column name");
});

test("Usage in filter predicate", () => {
    const df = $df.dataFrame({ s: ["abc", "racecar", "def", "level"] });
    const res = df.filter($df.col("s").str.reverse().eq($df.col("s"))).toDict().s;
    assertDeepEqual(res, ["racecar", "level"], "filter using reverse equality should return palindromes");
});

test("Lone high surrogate", () => {
    const df = $df.dataFrame({ s: ["\uD83D", "a\uD83Db"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["\uD83D", "b\uD83Da"], "lone high surrogate should be preserved as code unit");
});

test("Lone low surrogate", () => {
    const df = $df.dataFrame({ s: ["\uDE00", "a\uDE00b"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["\uDE00", "b\uDE00a"], "lone low surrogate should be preserved as code unit");
});

test("Reversed surrogate pair forms valid pair", () => {
    const df = $df.dataFrame({ s: ["\uDE00\uD83D"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["\uD83D\uDE00"], "reversed surrogate pair should swap into valid code unit order");
});

test("Embedded null byte", () => {
    const df = $df.dataFrame({ s: ["a\0b", "\0", "\0\x01"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["b\0a", "\0", "\x01\0"], "embedded null bytes should reverse like normal code units");
});

test("Right-to-left (RTL) text", () => {
    const df = $df.dataFrame({ s: ["مرحبا", "שלום"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["ابحرم", "םולש"], "RTL text should reverse code units");
});

test("ObjectType coercion: NaN", () => {
    const df = $df.dataFrame({ v: [NaN] });
    const res = df.select($df.col("v").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["NaN"], "NaN should coerce to 'NaN' and reverse to 'NaN'");
});

test("ObjectType coercion: -Infinity", () => {
    const df = $df.dataFrame({ v: [-Infinity] });
    const res = df.select($df.col("v").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["ytinifnI-"], "-Infinity should coerce to '-Infinity' and reverse");
});

test("ObjectType coercion: -0", () => {
    const df = $df.dataFrame({ v: [-0] });
    const res = df.select($df.col("v").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["0"], "-0 should coerce to '0' and reverse to '0'");
});

test("ObjectType coercion: BigInt", () => {
    const df = $df.dataFrame({ v: [12345678901234567890n] });
    const res = df.select($df.col("v").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["09876543210987654321"], "BigInt should coerce to string and reverse");
});

test("ObjectType coercion: custom toString", () => {
    const obj = { toString: () => "xyz" };
    const df = $df.dataFrame({ v: [obj] });
    const res = df.select($df.col("v").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["zyx"], "custom toString object should coerce and reverse");
});

test("arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        a: [["ab", null, "cd"], [], null, ["xyz"]]
    });
    const res = df.select($df.col("a").arr.eval($df.element().str.reverse()).alias("r")).toDict().r;
    assertDeepEqual(res, [["ba", null, "dc"], [], null, ["zyx"]], "arr.eval should reverse inner strings and preserve nulls/empty");
});

test("Window context with .over()", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "a", "b"],
        s: ["xy", "ab", "cd", "zw"]
    });
    const res = df
        .withColumns($df.col("s").str.reverse().first().over("g").alias("rev"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 4, "window result should have 4 rows");
    assertEqual(res[0].rev, "ba", "group 'a' first reversed value should be 'ba'");
    assertEqual(res[1].rev, "ba", "group 'a' second row should share window value 'ba'");
    assertEqual(res[2].rev, "yx", "group 'b' first reversed value should be 'yx'");
    assertEqual(res[3].rev, "yx", "group 'b' second row should share window value 'yx'");
});

test("Literal expression $df.lit()", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const res = df.select($df.lit("hello").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["olleh"], "lit() string should reverse");
});

test("Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["aa", "ab", "cd", "ef"] });
    const res = df.slice(1, 3).select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["ba", "dc"], "sliced DataFrame should reverse only sliced rows");
});

test("Empty slice df.slice(0, 0)", () => {
    const df = $df.dataFrame({ s: ["ab", "cd"] });
    const res = df.slice(0, 0).select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, [], "empty slice should return empty column");
});

test("Empty filter result", () => {
    const df = $df.dataFrame({ s: ["ab", "cd"] });
    const res = df.filter($df.col("s").eq("nope")).select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, [], "empty filter result should return empty column");
});

test("Output schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["abc", null] });
    const out = df.select($df.col("s").str.reverse().alias("r"));
    assertEqual(out.schema.r.name, "Utf8", "output schema dtype should be Utf8");
});

test("Large string (100k chars)", () => {
    const large = "0123456789".repeat(10000);
    const df = $df.dataFrame({ s: [large] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r[0] as string;
    assertEqual(res.length, 100000, "reversed large string should preserve length");
    assertEqual(res.slice(0, 10), "9876543210", "reversed large string prefix should match");
    assertEqual(res.slice(-10), "9876543210", "reversed large string suffix should match");
});

test("Large row count (10k rows)", () => {
    const count = 10000;
    const input = new Array<string>(count);
    for (let i = 0; i < count; i++) {
        input[i] = `row${i}`;
    }
    const df = $df.dataFrame({ s: input });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertEqual(res.length, count, "10k row result should have 10k rows");
    assertEqual(res[0], "0wor", "first row should be reversed");
    assertEqual(res[count - 1], "9999wor", "last row should be reversed");
});

test("Immutability of original DataFrame", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const before = Array.from(df.toDict().s);
    df.select($df.col("s").str.reverse().alias("r"));
    assertDeepEqual(df.toDict().s, before, "original DataFrame column should not be mutated");
});

test("Duplicate inputs do not alias or interfere", () => {
    const df = $df.dataFrame({ s: ["abc", "abc", "abc"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["cba", "cba", "cba"], "duplicate input strings should each reverse accurately");
});

test("undefined mixed with null", () => {
    const df = $df.dataFrame({ s: ["ab", undefined, null, "cd"] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["ba", null, null, "dc"], "undefined mixed with null should both yield null");
});

test("Boolean column coerced to string before reverse", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const res = df.select($df.col("b").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["eurt", "eslaf", null], "boolean values should coerce to string and reverse");
});

test("Double-reverse involution restores astral emoji, lone surrogates, and preserves nulls", () => {
    const df = $df.dataFrame({ s: ["hi 😀!", "\uD800a\uDC00", "e\u0301", null] });
    const res = df.select($df.col("s").str.reverse().str.reverse().alias("r")).toDict().r;
    assertDeepEqual(
        res,
        ["hi 😀!", "\uD800a\uDC00", "e\u0301", null],
        "double reverse should losslessly restore surrogate pairs, lone surrogates, combining marks, and nulls"
    );
});

test("All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.reverse().alias("r")).toDict().r;
    assertDeepEqual(res, ["", "", ""], "all-empty string column should remain all empty");
});

test("Empty non-zero slice df.slice(2, 2) and 0-row schema dtype", () => {
    const df = $df.dataFrame({ s: ["ab", "cd", "ef"] });
    const emptySlice = df.slice(2, 2).select($df.col("s").str.reverse().alias("r"));
    assertDeepEqual(emptySlice.toDict().r, [], "empty slice(2, 2) should return empty array");
    assertEqual(emptySlice.schema.r.name, "Utf8", "0-row output schema dtype should still be Utf8");
});

test("Repeated evaluation of the same expression instance is idempotent", () => {
    const df = $df.dataFrame({ s: ["abc", null, "xyz"] });
    const expr = $df.col("s").str.reverse().alias("r");
    const r1 = df.select(expr).toDict().r;
    const r2 = df.select(expr).toDict().r;
    assertDeepEqual(r1, ["cba", null, "zyx"], "first evaluation");
    assertDeepEqual(r2, r1, "repeated evaluation of same expr should match");
});
