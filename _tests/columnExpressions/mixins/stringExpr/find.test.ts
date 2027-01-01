import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic match at start of string", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    const out = df.select($df.col("s").str.find("hello").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0], "match at start should return 0");
});

test("Basic match in middle of string", () => {
    const df = $df.dataFrame({ s: ["hello world foo"] });
    const out = df.select($df.col("s").str.find("world").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [6], "match in middle should return 6");
});

test("Basic match at end of string", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    const out = df.select($df.col("s").str.find("world").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [6], "match at end should return 6");
});

test("No match returns null", () => {
    const df = $df.dataFrame({ s: ["hello world", "abc"] });
    const out = df.select($df.col("s").str.find("xyz").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, null], "no match should return null");
});

test("Multiple matches returns first match offset", () => {
    const df = $df.dataFrame({ s: ["banana", "ababab"] });
    const out = df.select($df.col("s").str.find("a").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [1, 0], "multiple matches should return first match offset");
});

test("Literal true escapes regex metacharacters", () => {
    const df = $df.dataFrame({ s: ["a.b+c*d?e[0](1)^$"] });
    const out = df.select($df.col("s").str.find(".b+", { literal: true }).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [1], "literal: true should escape regex metacharacters");
});

test("Regex mode interprets metacharacters", () => {
    const df = $df.dataFrame({ s: ["abc123def", "no digits"] });
    const out = df.select($df.col("s").str.find("\\d+").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [3, null], "regex mode should match digits");
});

test("asciiCaseInsensitive true matches ignoring ASCII case", () => {
    const df = $df.dataFrame({ s: ["Hello WORLD", "world"] });
    const out = df.select($df.col("s").str.find("world", { asciiCaseInsensitive: true }).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [6, 0], "asciiCaseInsensitive: true should ignore case");
});

test("asciiCaseInsensitive false overrides /i flag on RegExp", () => {
    const df = $df.dataFrame({ s: ["Hello WORLD", "hello world"] });
    const out = df.select($df.col("s").str.find(/world/i, { asciiCaseInsensitive: false }).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, 6], "asciiCaseInsensitive: false should override /i flag");
});

test("RegExp /g flag with pre-set lastIndex is ignored", () => {
    const re = /ab/g;
    re.lastIndex = 5;
    const df = $df.dataFrame({ s: ["ab---ab", "xxab"] });
    const out = df.select($df.col("s").str.find(re).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0, 2], "/g flag and pre-set lastIndex should be ignored");
});

test("RegExp /y sticky flag with pre-set lastIndex is ignored", () => {
    const re = /ab/y;
    re.lastIndex = 4;
    const df = $df.dataFrame({ s: ["xxab", "abxx"] });
    const out = df.select($df.col("s").str.find(re).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [2, 0], "/y sticky flag and pre-set lastIndex should be ignored");
});

test("RegExp /i flag works by default", () => {
    const df = $df.dataFrame({ s: ["FooBar", "baz"] });
    const out = df.select($df.col("s").str.find(/bar/i).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [3, null], "/i flag should match case-insensitively");
});

test("RegExp /m multiline flag", () => {
    const df = $df.dataFrame({ s: ["line1\nline2", "noline"] });
    const out = df.select($df.col("s").str.find(/^line2/m).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [6, null], "/m flag should match start of second line");
});

test("RegExp /s dotAll flag", () => {
    const df = $df.dataFrame({ s: ["a\nb", "axb"] });
    const out = df.select($df.col("s").str.find(/a.b/s).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0, 0], "/s flag should allow dot to match newline");
});

test("RegExp /u unicode flag", () => {
    const df = $df.dataFrame({ s: ["hi 😀!", "no emoji"] });
    const out = df.select($df.col("s").str.find(/\u{1F600}/u).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [3, null], "/u flag should match unicode code point escape");
});

test("Auto /u flag for unicode property escape \\p{...}", () => {
    const df = $df.dataFrame({ s: ["123abc", "123"] });
    const out = df.select($df.col("s").str.find("\\p{L}+").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [3, null], "auto /u should support \\p{...} property escapes");
});

test("Invalid regex string returns null", () => {
    const df = $df.dataFrame({ s: ["hello", "world"] });
    const out = df.select($df.col("s").str.find("[unclosed").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, null], "invalid regex string should return null");
});

test("Empty pattern matches at offset 0", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const out = df.select($df.col("s").str.find("").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0, 0], "empty pattern should match at 0");
});

test("Empty source string with non-empty pattern returns null", () => {
    const df = $df.dataFrame({ s: [""] });
    const out = df.select($df.col("s").str.find("a").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null], "empty source with non-empty pattern should return null");
});

test("Pattern longer than source returns null", () => {
    const df = $df.dataFrame({ s: ["ab"] });
    const out = df.select($df.col("s").str.find("abcdef").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null], "pattern longer than source should return null");
});

test("Null and undefined rows return null", () => {
    const df = $df.dataFrame({ s: ["a", null, undefined, "ba"] });
    const out = df.select($df.col("s").str.find("a").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0, null, null, 1], "null and undefined rows should return null");
});

test("Null pattern returns null", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const out = df.select($df.col("s").str.find(null as unknown as string).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, null], "null pattern should return null");
});

test("Undefined pattern returns null", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const out = df.select($df.col("s").str.find(undefined as unknown as string).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, null], "undefined pattern should return null");
});

test("Unicode multi-byte characters return UTF-8 byte offset", () => {
    const df = $df.dataFrame({ s: ["café!"] });
    const out = df.select($df.col("s").str.find("!").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [5], "é is 2 UTF-8 bytes so ! should be at byte offset 5");
});

test("Emoji / astral code point / surrogate pair byte offset", () => {
    const df = $df.dataFrame({ s: ["a😀b"] });
    const out = df.select($df.col("s").str.find("b").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [5], "emoji is 4 UTF-8 bytes so b should be at byte offset 5");
});

test("NFC vs NFD strings do not match across normalization forms", () => {
    const nfc = "\u00e9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const out = df.select($df.col("s").str.find(nfc, { literal: true }).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0, null], "NFC pattern should match NFC and not NFD");
});

test("RTL text returns UTF-8 byte offset", () => {
    const df = $df.dataFrame({ s: ["שלום!"] });
    const out = df.select($df.col("s").str.find("!").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [8], "4 Hebrew chars are 8 UTF-8 bytes so ! should be at byte offset 8");
});

test("Null bytes in source and pattern", () => {
    const df = $df.dataFrame({ s: ["a\0b\0c"] });
    const out = df.select($df.col("s").str.find("\0b", { literal: true }).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [1], "null bytes should be matched at byte offset 1");
});

test("CRLF line endings", () => {
    const df = $df.dataFrame({ s: ["foo\r\nbar"] });
    const out = df.select($df.col("s").str.find("bar").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [5], "CRLF counts as 2 bytes so bar should be at byte offset 5");
});

test("Positive lookahead", () => {
    const df = $df.dataFrame({ s: ["a1 b2 c", "x y"] });
    const out = df.select($df.col("s").str.find(/\w(?=\d)/).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0, null], "positive lookahead should match first char followed by digit");
});

test("Positive lookbehind", () => {
    const df = $df.dataFrame({ s: ["$10 €20", "100"] });
    const out = df.select($df.col("s").str.find(/(?<=\$)\d+/).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [1, null], "positive lookbehind should match digits after $");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const out = df.select($df.col("s").str.find("a").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [], "0-row DataFrame should return empty array");
});

test("All-null DataFrame", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const out = df.select($df.col("s").str.find("a").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, null], "all-null DataFrame should return all nulls");
});

test("All-empty DataFrame", () => {
    const df = $df.dataFrame({ s: ["", ""] });
    const out = df.select($df.col("s").str.find("a").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, null], "all-empty DataFrame with non-empty pattern should return all nulls");
});

test("Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["ax", "xb", "xxc", "d"] });
    const out = df.slice(1, 3).select($df.col("s").str.find(/[bcd]/).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [1, 2], "df.slice(1, 3) should evaluate only rows 1 and 2");
});

test("Empty filter() result", () => {
    const df = $df.dataFrame({ s: ["a", "b"], n: [1, 2] });
    const out = df.filter($df.col("n").gt(10)).select($df.col("s").str.find("a").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [], "empty filter result should return empty array");
});

test("Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const out = df.slice(2, 2).select($df.col("s").str.find("a").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [], "empty df.slice(2, 2) should return empty array");
});

test("Default column name preserved", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const out = df.select($df.col("s").str.find("b")).toDict()["s"];
    assertDeepEqual(out, [1, null], "default column name should remain 's'");
});

test("Usage with withColumns", () => {
    const df = $df.dataFrame({ s: ["foo", "bar"] });
    const res = df.withColumns($df.col("s").str.find("a").alias("pos")).toDict();
    assertDeepEqual(res["s"], ["foo", "bar"], "withColumns should preserve original column");
    assertDeepEqual(res["pos"], [null, 1], "withColumns should add computed find column");
});

test("Usage inside filter()", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta", "gamma"] });
    const out = df.filter($df.col("s").str.find("e").isNull().not()).toDict()["s"];
    assertDeepEqual(out, ["beta"], "filter with find().isNull().not() should keep matching rows");
});

test("Usage inside groupBy()", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["xxz", "z", "xz"] });
    const res = df.groupBy("g").agg($df.col("s").str.find("z").sum().alias("total")).sort({ by: "g" }).toDict();
    assertDeepEqual(res["g"], ["a", "b"], "groupBy keys should be sorted");
    assertDeepEqual(res["total"], [1, 2], "groupBy agg sum of find offsets should match");
});

test("Usage with .over() window expression", () => {
    const df = $df.dataFrame({ g: [1, 1, 2], s: ["xa", "a", "xxa"] });
    const out = df.withColumns($df.col("s").str.find("a").max().over("g").alias("maxPos")).toDict()["maxPos"];
    assertDeepEqual(out, [1, 1, 2], "over() should compute window max of find offsets");
});

test("Usage with .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["ax", "xa", "xx"], ["b", "ab"]] });
    const out = df.select($df.col("arr").arr.eval($df.element().str.find("a")).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[0, 1, null], [null, 0]], "arr.eval should apply str.find to each element");
});

test("Chaining with .add(1)", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const out = df.select($df.col("s").str.find("c").add(1).alias("oneBased")).toDict()["oneBased"];
    assertDeepEqual(out, [3, null], "chaining .add(1) should shift match offset and preserve null");
});

test("Idempotency across repeated calls", () => {
    const df = $df.dataFrame({ s: ["hello", "world", null] });
    const expr = $df.col("s").str.find(/l/);
    const first = df.select(expr.alias("pos")).toDict()["pos"];
    const second = df.select(expr.alias("pos")).toDict()["pos"];
    assertDeepEqual(first, second, "repeated evaluations should produce identical results");
});

test("Large input (10k rows and 100k char string)", () => {
    const rows: string[] = [];
    for (let i = 0; i < 10_000; i++) {
        rows.push(i === 9_999 ? "x".repeat(99_995) + "MATCH" : "abc");
    }
    const df = $df.dataFrame({ s: rows });
    const out = df.select($df.col("s").str.find("MATCH").alias("pos")).toDict()["pos"] as (number | null)[];
    assertEqual(out.length, 10_000, "large input should return 10k rows");
    assertEqual(out[0], null, "first row should be null");
    assertEqual(out[9_999], 99_995, "100k char row should find MATCH at 99995");
});

test("literal true with RegExp escapes metacharacters while preserving flags", () => {
    const df = $df.dataFrame({ s: ["axb", "xA.B"] });
    const out = df.select($df.col("s").str.find(/a.b/i, { literal: true }).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, 1], "literal: true with RegExp should escape metacharacters and preserve /i flag");
});

test("asciiCaseInsensitive true with RegExp lacking /i flag", () => {
    const df = $df.dataFrame({ s: ["HELLO world", "abc"] });
    const out = df.select($df.col("s").str.find(/hello/, { asciiCaseInsensitive: true }).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0, null], "asciiCaseInsensitive: true should match RegExp case-insensitively");
});

test("3-byte UTF-8 (CJK) and mixed 1/2/3/4-byte UTF-8 byte offsets", () => {
    const df = $df.dataFrame({ s: ["日本語!", "aé日😀!"] });
    const out = df.select($df.col("s").str.find("!").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [9, 10], "3-byte CJK and mixed 1/2/3/4-byte UTF-8 offsets");
});

test("End-of-string anchor ($) returns total UTF-8 byte length on multi-byte strings", () => {
    const df = $df.dataFrame({ s: ["café", "😀", ""] });
    const out = df.select($df.col("s").str.find(/$/).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [5, 4, 0], "$ anchor should return UTF-8 byte length, not UTF-16 length");
});

test("ZWJ emoji sequence byte offset", () => {
    const df = $df.dataFrame({ s: ["👩\u200D🚀!"] });
    const out = df.select($df.col("s").str.find("!").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [11], "ZWJ sequence byte offset should be 11");
});

test("Lone UTF-16 surrogate before match (encoded as 3-byte U+FFFD in UTF-8)", () => {
    const df = $df.dataFrame({ s: ["\uD800!"] });
    const out = df.select($df.col("s").str.find("!").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [3], "Lone surrogate encodes to 3-byte U+FFFD so ! is at byte offset 3");
});

test("literal: true + asciiCaseInsensitive: true combined on regex metacharacters", () => {
    const df = $df.dataFrame({ s: ["xxA.B+", "xxAxBB"] });
    const out = df
        .select($df.col("s").str.find("a.b+", { literal: true, asciiCaseInsensitive: true }).alias("pos"))
        .toDict()["pos"];
    assertDeepEqual(out, [2, null], "literal + asciiCaseInsensitive should match A.B+ literally, not AxBB");
});

test("asciiCaseInsensitive: true with non-ASCII Unicode (É vs é)", () => {
    const df = $df.dataFrame({ s: ["CAFÉ", "café", "CAFE"] });
    const out = df
        .select($df.col("s").str.find("café", { asciiCaseInsensitive: true }).alias("pos"))
        .toDict()["pos"];
    assertDeepEqual(out, [0, 0, null], "JS /i folds É to é under asciiCaseInsensitive");
});

test("asciiCaseInsensitive: true with ASCII (CAFE vs cafe)", () => {
    const df = $df.dataFrame({ s: ["CAFÉ", "café", "CAFE"] });
    const out = df
        .select($df.col("s").str.find("cafe", { asciiCaseInsensitive: true }).alias("pos"))
        .toDict()["pos"];
    assertDeepEqual(out, [null, null, 0], "ASCII CAFE folds to cafe");
});

test("Empty pattern \"\" with literal: true and null row preservation", () => {
    const df = $df.dataFrame({ s: ["abc", "", null] });
    const out = df.select($df.col("s").str.find("", { literal: true }).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [0, 0, null], "Empty literal pattern returns 0 for strings and null for null");
});

test("Empty options object {} matches default behavior", () => {
    const df = $df.dataFrame({ s: ["abc123", "xyz"] });
    const out = df.select($df.col("s").str.find("\\d+", {}).alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [3, null], "Empty options {} defaults to regex mode");
});

test("Negative lookahead", () => {
    const df = $df.dataFrame({ s: ["foobar foobaz", "ha-ho ha-ha"] });
    const negLA = df.select($df.col("s").str.find(/foo(?!bar)/).alias("pos")).toDict()["pos"];
    assertDeepEqual(negLA, [7, null], "Negative lookahead skips foobar and matches foobaz at 7");
});

test("Backreference", () => {
    const df = $df.dataFrame({ s: ["foobar foobaz", "ha-ho ha-ha"] });
    const backref = df.select($df.col("s").str.find(/(\w+)-\1/).alias("pos")).toDict()["pos"];
    assertDeepEqual(backref, [null, 6], "Backreference matches ha-ha at 6");
});

test("Numeric column coerced via String()", () => {
    const df = $df.dataFrame({ n: [1024, null] });
    const out = df.select($df.col("n").str.find("24").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [2, null], "Numeric column coerced via String()");
});

test("Boolean column coerced via String()", () => {
    const df = $df.dataFrame({ b: [true, false] });
    const out = df.select($df.col("b").str.find("al").alias("pos")).toDict()["pos"];
    assertDeepEqual(out, [null, 1], "Boolean column coerced via String()");
});

test(".arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ arr: [["ax", null, "xa"], [], null] });
    const out = df
        .select($df.col("arr").arr.eval($df.element().str.find("a")).alias("res"))
        .toDict()["res"];
    assertDeepEqual(out, [[0, null, 1], [], null], "arr.eval should preserve inner and outer nulls");
});
