import { $df } from "../../../../src/index";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/findMany.test.ts...");

/** 1. Multiple string patterns basic positions */
test("1. Multiple string patterns basic positions", () => {
    const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
    const out = df.select($df.col("s").str.findMany(["a", "e"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 4], [1, null], [null, 2]], "multiple string patterns");
});

/** 2. Mixed string and RegExp patterns */
test("2. Mixed string and RegExp patterns", () => {
    const df = $df.dataFrame({ s: ["abc123", "xyz789", "none"] });
    const out = df.select($df.col("s").str.findMany(["abc", /\d+/]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 3], [null, 3], [null, null]], "mixed string and RegExp");
});

/** 3. Overlapping false (default) excludes overlapping match */
test("3. Overlapping false (default) excludes overlapping match", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const out = df.select($df.col("s").str.findMany(["abcd", "cdef"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, null]], "overlapping false default");
});

/** 4. Overlapping true keeps all overlapping matches */
test("4. Overlapping true keeps all overlapping matches", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const out = df.select($df.col("s").str.findMany(["abcd", "cdef"], { overlapping: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 2]], "overlapping true");
});

/** 5. Overlapping true and leftmost true throws */
test("5. Overlapping true and leftmost true throws", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    let threw = false;
    try {
        df.select($df.col("s").str.findMany(["abcd", "cdef"], { overlapping: true, leftmost: true }).alias("r"));
    } catch {
        threw = true;
    }
    assert(threw, "overlapping and leftmost together should throw");
});

/** 6. Leftmost true (default) picks earlier start position */
test("6. Leftmost true (default) picks earlier start position", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const out = df.select($df.col("s").str.findMany(["cdef", "abcd"], { leftmost: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[null, 0]], "leftmost true picks earlier start");
});

/** 7. Leftmost false picks earlier pattern index */
test("7. Leftmost false picks earlier pattern index", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const out = df.select($df.col("s").str.findMany(["cdef", "abcd"], { leftmost: false }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[2, null]], "leftmost false picks earlier pattern");
});

/** 8. Adjacent touching matches both kept */
test("8. Adjacent touching matches both kept", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.findMany(["ab", "cd"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 2]], "adjacent touching matches");
});

/** 9. Same-start tie-breaking picks earlier pattern index */
test("9. Same-start tie-breaking picks earlier pattern index", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.findMany(["foo", "foobar"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, null]], "same-start tie-breaking");
});

/** 10. Duplicate patterns with overlapping false */
test("10. Duplicate patterns with overlapping false", () => {
    const df = $df.dataFrame({ s: ["foo foo"] });
    const out = df.select($df.col("s").str.findMany(["foo", "foo"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, null]], "duplicate patterns non-overlapping");
});

/** 11. Duplicate patterns with overlapping true */
test("11. Duplicate patterns with overlapping true", () => {
    const df = $df.dataFrame({ s: ["foo foo"] });
    const out = df.select($df.col("s").str.findMany(["foo", "foo"], { overlapping: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 0]], "duplicate patterns overlapping");
});

/** 12. Empty patterns array returns empty arrays */
test("12. Empty patterns array returns empty arrays", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const out = df.select($df.col("s").str.findMany([]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[], []], "empty patterns array");
});

/** 13. Empty pattern matches at byte offset 0 */
test("13. Empty pattern matches at byte offset 0", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const out = df.select($df.col("s").str.findMany([""]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0], [0]], "empty pattern");
});

/** 14. No match returns array of nulls */
test("14. No match returns array of nulls", () => {
    const df = $df.dataFrame({ s: ["hello"] });
    const out = df.select($df.col("s").str.findMany(["x", "y", "z"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[null, null, null]], "no match returns nulls");
});

/** 15. asciiCaseInsensitive option */
test("15. asciiCaseInsensitive option", () => {
    const df = $df.dataFrame({ s: ["Hello WORLD"] });
    const out = df.select($df.col("s").str.findMany(["hello", "world"], { asciiCaseInsensitive: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 6]], "asciiCaseInsensitive option");
});

/** 16. literal option escapes regex metacharacters */
test("16. literal option escapes regex metacharacters", () => {
    const df = $df.dataFrame({ s: ["a+b*c?d"] });
    const out = df.select($df.col("s").str.findMany(["a+b", "*c?"], { literal: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 3]], "literal option");
});

/** 17. Regex special characters without literal */
test("17. Regex special characters without literal", () => {
    const df = $df.dataFrame({ s: ["foo123bar"] });
    const out = df.select($df.col("s").str.findMany(["[0-9]+", "bar$"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[3, 6]], "regex special chars");
});

/** 18. Stateful /g RegExp lastIndex safety across rows */
test("18. Stateful /g RegExp lastIndex safety across rows", () => {
    const re = /a/g;
    const df = $df.dataFrame({ s: ["xxa", "xxa", "xxa"] });
    const out = df.select($df.col("s").str.findMany([re]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[2], [2], [2]], "stateful /g lastIndex safety");
});

/** 19. Stateful /y RegExp lastIndex safety across rows */
test("19. Stateful /y RegExp lastIndex safety across rows", () => {
    const re = /a/y;
    const df = $df.dataFrame({ s: ["abc", "abc", "xab"] });
    const out = df.select($df.col("s").str.findMany([re]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0], [0], [1]], "stateful /y lastIndex safety");
});

/** 20. Unicode emoji byte offsets (UTF-8) */
test("20. Unicode emoji byte offsets (UTF-8)", () => {
    const df = $df.dataFrame({ s: ["😀a"] });
    const out = df.select($df.col("s").str.findMany(["a"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[4]], "unicode emoji UTF-8 byte offset");
});

/** 21. RTL unicode string */
test("21. RTL unicode string", () => {
    const df = $df.dataFrame({ s: ["שלוםa"] });
    const out = df.select($df.col("s").str.findMany(["a"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[8]], "RTL UTF-8 byte offset");
});

/** 22. Null byte in string */
test("22. Null byte in string", () => {
    const df = $df.dataFrame({ s: ["a\0b"] });
    const out = df.select($df.col("s").str.findMany(["\0", "b"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[1, 2]], "null byte");
});

/** 23. CRLF line endings */
test("23. CRLF line endings", () => {
    const df = $df.dataFrame({ s: ["a\r\nb"] });
    const out = df.select($df.col("s").str.findMany(["\r\n", "b"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[1, 3]], "CRLF line endings");
});

/** 24. null and undefined rows propagate as null */
test("24. null and undefined rows propagate as null", () => {
    const df = $df.dataFrame({ s: ["a", null, undefined, "b"] as (string | null | undefined)[] });
    const out = df.select($df.col("s").str.findMany(["a", "b"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, null], null, null, [null, 0]], "null and undefined rows");
});

/** 25. Empty source string */
test("25. Empty source string", () => {
    const df = $df.dataFrame({ s: [""] });
    const out = df.select($df.col("s").str.findMany(["a", "b"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[null, null]], "empty source string");
});

/** 26. 0-row DataFrame */
test("26. 0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const out = df.select($df.col("s").str.findMany(["a", "b"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [], "0-row DataFrame");
});

/** 27. All-null column */
test("27. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null] as (string | null)[] });
    const out = df.select($df.col("s").str.findMany(["a"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, null], "all-null column");
});

/** 28. All-empty string column */
test("28. All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", ""] });
    const out = df.select($df.col("s").str.findMany(["a"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[null], [null]], "all-empty column");
});

/** 29. df.slice(1, 3) */
test("29. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a", "ba", "cba", "dcba"] });
    const out = df.slice(1, 3).select($df.col("s").str.findMany(["a"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[1], [2]], "df.slice(1, 3)");
});

/** 30. Empty filter() result */
test("30. Empty filter() result", () => {
    const df = $df.dataFrame({ s: ["a", "b"] });
    const out = df.filter($df.col("s").eq("z")).select($df.col("s").str.findMany(["a"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [], "empty filter result");
});

/** 31. Empty df.slice(2, 2) */
test("31. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const out = df.slice(2, 2).select($df.col("s").str.findMany(["a"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [], "empty slice(2, 2)");
});

/** 32. Default output column name preserved */
test("32. Default output column name preserved", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.findMany(["b"]));
    assertDeepEqual(res.toDict()["s"], [[1]], "default column name");
});

/** 33. withColumns adds new column without mutating original */
test("33. withColumns adds new column without mutating original", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const res = df.withColumns($df.col("s").str.findMany(["b", "e"]).alias("pos"));
    assertDeepEqual(res.toDict()["pos"], [[1, null], [null, 1]], "withColumns result");
    assertDeepEqual(df.columns, ["s"], "original df unchanged");
});

/** 34. filter with chained .arr.first().isNull().not() */
test("34. filter with chained .arr.first().isNull().not()", () => {
    const df = $df.dataFrame({ s: ["ab", "cd"] });
    const res = df.filter($df.col("s").str.findMany(["a", "b"]).arr.first().isNull().not());
    assertDeepEqual(res.toDict()["s"], ["ab"], "filter with arr.first().isNull().not()");
});

/** 35. groupBy aggregation with .sort({ by: "g" }) */
test("35. groupBy aggregation with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["xa", "ya", "za"] });
    const res = df
        .withColumns($df.col("s").str.findMany(["a"]).alias("pos"))
        .groupBy("g")
        .agg($df.col("pos").arr.len().sum().alias("cnt"))
        .sort({ by: "g" });
    assertDeepEqual(res.toDict()["g"], ["a", "b"], "groupBy keys sorted");
    assertDeepEqual(res.toDict()["cnt"], [2, 1], "groupBy counts");
});

/** 36. Window .over() */
test("36. Window .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], s: ["a", "ba", "a"] });
    const out = df.select($df.col("s").str.findMany(["a"]).over("g").alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0], [1], [0]], "window over()");
});

/** 37. Chaining .arr.eval() */
test("37. Chaining .arr.eval()", () => {
    const df = $df.dataFrame({ s: ["ab", "ba"] });
    const out = df.select(
        $df.col("s").str.findMany(["a", "b"]).arr.eval($df.element().add(10)).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, [["10", "11"], ["11", "10"]], "chained arr.eval()");
});

/** 38. Idempotency across repeated calls */
test("38. Idempotency across repeated calls", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta"] });
    const expr = $df.col("s").str.findMany(["a", "e"]);
    const out1 = df.select(expr.alias("r")).toDict()["r"];
    const out2 = df.select(expr.alias("r")).toDict()["r"];
    assertDeepEqual(out1, out2, "idempotent repeated calls");
});

/** 39. Large input array */
test("39. Large input array", () => {
    const n = 500;
    const rows = new Array<string>(n);
    for (let i = 0; i < n; i++) rows[i] = `prefix_${i}_target`;
    const df = $df.dataFrame({ s: rows });
    const out = df.select($df.col("s").str.findMany(["prefix", "target"]).alias("r")).toDict()["r"];
    assertEqual(out.length, n, "large input row count");
    assertDeepEqual(out[0], [0, 9], "large input first row");
    assertDeepEqual(out[n - 1], [0, 11], "large input last row");
});

/** 40. Overlapping true with leftmost false is allowed */
test("40. Overlapping true with leftmost false is allowed", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const out = df.select($df.col("s").str.findMany(["abcd", "cdef"], { overlapping: true, leftmost: false }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 2]], "overlapping true with leftmost false allowed");
});

/** 41. Zero-length match with leftmost false excluded when overlapping non-empty match */
test("41. Zero-length match with leftmost false excluded when overlapping non-empty match", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const out = df.select($df.col("s").str.findMany(["ab", ""], { leftmost: false }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, null]], "zero-length match excluded when overlapping under leftmost false");
});

/** 42. Zero-length match with leftmost true kept alongside non-empty match at same start */
test("42. Zero-length match with leftmost true kept alongside non-empty match at same start", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const out = df.select($df.col("s").str.findMany(["", "ab"], { leftmost: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 0]], "zero-length match kept before non-empty match under leftmost true");
});

/** 43. Leftmost false skips overlapping middle pattern and keeps non-overlapping later pattern */
test("43. Leftmost false skips overlapping middle pattern and keeps non-overlapping later pattern", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const out = df.select($df.col("s").str.findMany(["ab", "bcde", "ef"], { leftmost: false }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, null, 4]], "leftmost false keeps non-overlapping later pattern");
});

/** 44. asciiCaseInsensitive false overrides /i flag on RegExp */
test("44. asciiCaseInsensitive false overrides /i flag on RegExp", () => {
    const df = $df.dataFrame({ s: ["Hello", "hello"] });
    const out = df.select($df.col("s").str.findMany([/hello/i], { asciiCaseInsensitive: false }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[null], [0]], "asciiCaseInsensitive false overrides /i flag");
});

/** 45. asciiCaseInsensitive true with non-ASCII É vs é (JS /i behavior) */
test("45. asciiCaseInsensitive true with non-ASCII É vs é (JS /i behavior)", () => {
    const df = $df.dataFrame({ s: ["Éclair", "éclair"] });
    const out = df.select($df.col("s").str.findMany(["é"], { asciiCaseInsensitive: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0], [0]], "asciiCaseInsensitive true follows JS /i for É vs é");
});

/** 46. literal true and asciiCaseInsensitive true combined on regex metacharacters */
test("46. literal true and asciiCaseInsensitive true combined on regex metacharacters", () => {
    const df = $df.dataFrame({ s: ["A+B.C?", "a+b.c?", "axbxc"] });
    const out = df.select($df.col("s").str.findMany(["a+b.c?"], { literal: true, asciiCaseInsensitive: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0], [0], [null]], "literal and asciiCaseInsensitive combined");
});

/** 47. Empty options object matches default behavior */
test("47. Empty options object matches default behavior", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const outDefault = df.select($df.col("s").str.findMany(["cdef", "abcd"]).alias("r")).toDict()["r"];
    const outEmpty = df.select($df.col("s").str.findMany(["cdef", "abcd"], {}).alias("r")).toDict()["r"];
    assertDeepEqual(outEmpty, outDefault, "empty options object matches default");
});

/** 48. leftmost true skips overlapping middle pattern and keeps non-overlapping later pattern */
test("48. leftmost true skips overlapping middle pattern and keeps non-overlapping later pattern", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const out = df.select($df.col("s").str.findMany(["ab", "bcde", "ef"], { leftmost: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, null, 4]], "leftmost true keeps non-overlapping later pattern");
});

/** 49. Pre-set non-zero lastIndex on /g and /y RegExp ignored */
test("49. Pre-set non-zero lastIndex on /g and /y RegExp ignored", () => {
    const reG = /a/g;
    reG.lastIndex = 5;
    const reY = /b/y;
    reY.lastIndex = 4;
    const df = $df.dataFrame({ s: ["a_b_c", "xxa_b"] });
    const out = df.select($df.col("s").str.findMany([reG, reY]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 2], [2, 4]], "pre-set non-zero lastIndex ignored on /g and /y");
});

/** 50. RegExp /s, lookbehind, and /u property escape offsets */
test("50. RegExp /s, lookbehind, and /u property escape offsets", () => {
    const df = $df.dataFrame({ s: ["a\nb", "foo123", "😀é"] });
    const outS = df.select($df.col("s").str.findMany([/a.b/s]).alias("r")).toDict()["r"];
    assertDeepEqual(outS, [[0], [null], [null]], "RegExp /s dotAll offset");
    const outLb = df.select($df.col("s").str.findMany([/(?<=foo)\d+/]).alias("r")).toDict()["r"];
    assertDeepEqual(outLb, [[null], [3], [null]], "RegExp lookbehind offset");
    const outU = df.select($df.col("s").str.findMany([/\p{L}+/u]).alias("r")).toDict()["r"];
    assertDeepEqual(outU, [[0], [0], [4]], "RegExp /u property escape UTF-8 byte offset");
});

/** 51. Invalid regex string in patterns array returns null without breaking sibling patterns */
test("51. Invalid regex string in patterns array returns null without breaking sibling patterns", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const out = df.select($df.col("s").str.findMany(["[invalid", "bc", "ef"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[null, 1, null], [null, null, 1]], "invalid regex string returns null without breaking siblings");
});

/** 52. Mixed 1/2/3/4-byte UTF-8, ZWJ emoji, lone surrogate, and $ anchor byte offsets */
test("52. Mixed 1/2/3/4-byte UTF-8, ZWJ emoji, lone surrogate, and $ anchor byte offsets", () => {
    const s = "aé中😀\uD83D\uDC68\u200D\uD83D\uDC69\uD83Dz";
    const df = $df.dataFrame({ s: [s] });
    const out = df.select($df.col("s").str.findMany(["é", "中", "😀", "z$"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[1, 3, 6, 24]], "mixed UTF-8, ZWJ, lone surrogate, and $ anchor byte offsets");
});

/** 53. NFC vs NFD normalization sensitivity */
test("53. NFC vs NFD normalization sensitivity", () => {
    const nfc = "\u00E9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const out = df.select($df.col("s").str.findMany([nfc, nfd]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, null], [null, 0]], "NFC vs NFD normalization sensitivity");
});

/** 54. Non-string columns (numbers, booleans) coerced via String() */
test("54. Non-string columns (numbers, booleans) coerced via String()", () => {
    const df = $df.dataFrame({ n: [1024, 512], b: [true, false] });
    const outN = df.select($df.col("n").str.findMany(["24", "12"]).alias("r")).toDict()["r"];
    const outB = df.select($df.col("b").str.findMany(["ru", "ls"]).alias("r")).toDict()["r"];
    assertDeepEqual(outN, [[2, null], [null, 1]], "number column coerced via String()");
    assertDeepEqual(outB, [[1, null], [null, 2]], "boolean column coerced via String()");
});

/** 55. Works inside .arr.eval() with nulls and empty arrays */
test("55. Works inside .arr.eval() with nulls and empty arrays", () => {
    const df = $df.dataFrame({
        a: [["foo", "bar"], [], [null, "foo"], null] as (readonly (string | null)[] | null)[]
    });
    const out = df.select(
        $df.col("a").arr.eval($df.element().str.findMany(["o", "a"])).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, [[[1, null], [null, 1]], [], [null, [1, null]], null], "findMany inside arr.eval() with nulls and empty arrays");
});

/** 56. Very long single string (100k+ chars) with matches at start and end */
test("56. Very long single string (100k+ chars) with matches at start and end", () => {
    const longStr = "START" + "x".repeat(100_000) + "END";
    const df = $df.dataFrame({ s: [longStr] });
    const out = df.select($df.col("s").str.findMany(["START", "END"]).alias("r")).toDict()["r"];
    assertDeepEqual(out, [[0, 100_005]], "very long string start and end match offsets");
});

console.log("All findMany tests passed!");
