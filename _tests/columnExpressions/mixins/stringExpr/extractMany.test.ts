import { $df, Utf8, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/extractMany.test.ts...");

/** 1. Multiple string patterns */
test("1. Multiple string patterns", () => {
    const df = $df.dataFrame({ s: ["apple banana cherry", "banana only", "none"] });
    const out = df.select($df.col("s").str.extractMany(["apple", "banana", "cherry"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        ["apple", "banana", "cherry"],
        [null, "banana", null],
        [null, null, null]
    ]);
});

/** 2. Multiple RegExp patterns */
test("2. Multiple RegExp patterns", () => {
    const df = $df.dataFrame({ s: ["abc 123 xyz", "456", "no digits"] });
    const out = df.select($df.col("s").str.extractMany([/[a-z]+/, /\d+/]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        ["abc", "123"],
        [null, "456"],
        ["no", null]
    ]);
});

/** 3. Overlapping patterns with overlapping: false (default) */
test("3. Overlapping patterns with overlapping: false (default)", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "obar"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", null]]);
});

/** 4. Overlapping patterns with overlapping: true */
test("4. Overlapping patterns with overlapping: true", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "obar"], { overlapping: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", "obar"]]);
});

/** 5. Overlapping: true with leftmost: true throws */
test("5. Overlapping: true with leftmost: true throws", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    let threw = false;
    try {
        df.select($df.col("s").str.extractMany(["foo", "obar"], { overlapping: true, leftmost: true }).alias("res")).toDict();
    } catch {
        threw = true;
    }
    assert(threw, "overlapping: true and leftmost: true should throw");
});

/** 6. Leftmost-first matching (default leftmost: true) */
test("6. Leftmost-first matching (default leftmost: true)", () => {
    const df = $df.dataFrame({ s: ["abcde"] });
    const out = df.select($df.col("s").str.extractMany(["bcd", "ab"], { leftmost: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null, "ab"]]);
});

/** 7. Non-leftmost (leftmost: false) matching */
test("7. Non-leftmost (leftmost: false) matching", () => {
    const df = $df.dataFrame({ s: ["abcde"] });
    const out = df.select($df.col("s").str.extractMany(["bcd", "ab"], { leftmost: false }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["bcd", null]]);
});

/** 8. Duplicate patterns in array */
test("8. Duplicate patterns in array", () => {
    const df = $df.dataFrame({ s: ["foo foo"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "foo"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", null]]);
});

/** 9. Duplicate patterns with overlapping: true */
test("9. Duplicate patterns with overlapping: true", () => {
    const df = $df.dataFrame({ s: ["foo"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "foo"], { overlapping: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", "foo"]]);
});

/** 10. Empty patterns array returns [] for non-null rows and null for null */
test("10. Empty patterns array returns [] for non-null rows and null for null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany([]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[], [], null]);
});

/** 11. Empty pattern "" matches at position 0 */
test("11. Empty pattern \"\" matches at position 0", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany([""]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[""], [""], null]);
});

/** 12. No match returns array of nulls matching patterns length */
test("12. No match returns array of nulls matching patterns length", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta"] });
    const out = df.select($df.col("s").str.extractMany(["x", "y", "z"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        [null, null, null],
        [null, null, null]
    ]);
});

/** 13. asciiCaseInsensitive: true */
test("13. asciiCaseInsensitive: true", () => {
    const df = $df.dataFrame({ s: ["Hello WORLD"] });
    const out = df.select($df.col("s").str.extractMany(["hello", "world"], { asciiCaseInsensitive: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["Hello", "WORLD"]]);
});

/** 14. asciiCaseInsensitive: false (default) */
test("14. asciiCaseInsensitive: false (default)", () => {
    const df = $df.dataFrame({ s: ["Hello WORLD"] });
    const out = df.select($df.col("s").str.extractMany(["hello", "world"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null, null]]);
});

/** 15. groupIndex option extracts capture group */
test("15. groupIndex option extracts capture group", () => {
    const df = $df.dataFrame({ s: ["key=val num=42"] });
    const out = df.select($df.col("s").str.extractMany([/key=(\w+)/, /num=(\d+)/], { groupIndex: 1 }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["val", "42"]]);
});

/** 16. Regex special characters */
test("16. Regex special characters", () => {
    const df = $df.dataFrame({ s: ["a.b c+d (e)"] });
    const out = df.select($df.col("s").str.extractMany([/a\.b/, /c\+d/, /\(e\)/]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["a.b", "c+d", "(e)"]]);
});

/** 17. Unicode and emoji */
test("17. Unicode and emoji", () => {
    const df = $df.dataFrame({ s: ["café 🚀 日本語"] });
    const out = df.select($df.col("s").str.extractMany(["café", "🚀", "日本語"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["café", "🚀", "日本語"]]);
});

/** 18. RTL text */
test("18. RTL text", () => {
    const df = $df.dataFrame({ s: ["مرحبا بالعالم"] });
    const out = df.select($df.col("s").str.extractMany(["مرحبا", "بالعالم"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["مرحبا", "بالعالم"]]);
});

/** 19. Null bytes inside string */
test("19. Null bytes inside string", () => {
    const df = $df.dataFrame({ s: ["a\0b\0c"] });
    const out = df.select($df.col("s").str.extractMany(["a\0b", "c"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["a\0b", "c"]]);
});

/** 20. null and undefined rows */
test("20. null and undefined rows", () => {
    const df = $df.dataFrame({ s: ["abc", null, undefined, "def"] }, { s: ObjectType });
    const out = df.select($df.col("s").str.extractMany(["abc", "def"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["abc", null], null, null, [null, "def"]]);
});

/** 21. Empty source string "" */
test("21. Empty source string \"\"", () => {
    const df = $df.dataFrame({ s: [""] });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null, null]]);
});

/** 22. 0-row DataFrame */
test("22. 0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

/** 23. All-null DataFrame */
test("23. All-null DataFrame", () => {
    const df = $df.dataFrame({ s: [null, null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [null, null]);
});

/** 24. All-empty DataFrame */
test("24. All-empty DataFrame", () => {
    const df = $df.dataFrame({ s: ["", ""] });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null, null], [null, null]]);
});

/** 25. df.slice(1, 3) */
test("25. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c", "d"] });
    const out = df.slice(1, 3).select($df.col("s").str.extractMany(["b", "c"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["b", null], [null, "c"]]);
});

/** 26. Empty filter() */
test("26. Empty filter()", () => {
    const df = $df.dataFrame({ s: ["a", "b"] });
    const out = df.filter($df.col("s").eq("none")).select($df.col("s").str.extractMany(["a"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

/** 27. Empty df.slice(2, 2) */
test("27. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const out = df.slice(2, 2).select($df.col("s").str.extractMany(["a"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

/** 28. Default column name preserved */
test("28. Default column name preserved", () => {
    const df = $df.dataFrame({ s: ["ab"] });
    const dict = df.select($df.col("s").str.extractMany(["a", "b"])).toDict();
    assertDeepEqual(dict["s"], [["a", "b"]]);
});

/** 29. withColumns */
test("29. withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["ab", "cd"] });
    const out = df.withColumns($df.col("s").str.extractMany(["a", "c"]).alias("ext")).toDict();
    assertDeepEqual(out["id"], [1, 2]);
    assertDeepEqual(out["ext"], [["a", null], [null, "c"]]);
});

/** 30. filter using chained .arr.len() */
test("30. filter using chained .arr.len()", () => {
    const df = $df.dataFrame({ s: ["ab", "cd"] });
    const out = df.filter($df.col("s").str.extractMany(["a", "b"]).arr.len().eq(2)).toDict()["s"];
    assertDeepEqual(out, ["ab", "cd"]);
});

/** 31. groupBy with .sort({ by: "g" }) */
test("31. groupBy with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], s: ["x", "y", "z"] });
    const out = df.groupBy("g").agg($df.col("s").str.extractMany(["x", "y"]).first().alias("ext")).sort({ by: "g" }).toDict();
    assertDeepEqual(out["g"], ["a", "b"]);
    assertDeepEqual(out["ext"], [[null, "y"], ["x", null]]);
});

/** 32. Window .over() */
test("32. Window .over()", () => {
    const df = $df.dataFrame({ g: [1, 1, 2], s: ["a", "b", "c"] });
    const out = df.select($df.col("s").str.extractMany(["a", "c"]).first().over("g").alias("ext")).toDict()["ext"];
    assertDeepEqual(out, [["a", null], ["a", null], [null, "c"]]);
});

/** 33. Chaining with .arr.len() */
test("33. Chaining with .arr.len()", () => {
    const df = $df.dataFrame({ s: ["ab", "cd", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).arr.len().alias("len")).toDict()["len"];
    assertDeepEqual(out, [2, 2, null]);
});

/** 34. Idempotency (calling twice gives identical result) */
test("34. Idempotency (calling twice gives identical result)", () => {
    const df = $df.dataFrame({ s: ["apple banana", "cherry"] });
    const expr = $df.col("s").str.extractMany(["apple", "cherry"]);
    const out1 = df.select(expr.alias("res")).toDict()["res"];
    const out2 = df.select(expr.alias("res")).toDict()["res"];
    assertDeepEqual(out1, out2);
});

/** 35. Large input */
test("35. Large input", () => {
    const n = 2000;
    const rows = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? "foo bar" : "baz"));
    const df = $df.dataFrame({ s: rows });
    const out = df.select($df.col("s").str.extractMany(["foo", "baz"]).alias("res")).toDict()["res"];
    assertEqual(out.length, n);
    assertDeepEqual(out[0], ["foo", null]);
    assertDeepEqual(out[1], [null, "baz"]);
    assertDeepEqual(out[n - 1], [null, "baz"]);
});

/** 36. Mixed string and RegExp patterns in a single array */
test("36. Mixed string and RegExp patterns in a single array", () => {
    const df = $df.dataFrame({ s: ["alpha 123 beta", "456", "gamma"] });
    const out = df.select($df.col("s").str.extractMany(["alpha", /\d+/, "beta"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        ["alpha", "123", "beta"],
        [null, "456", null],
        [null, null, null]
    ], "mixed string and RegExp patterns");
});

/** 37. Adjacent (touching) non-overlapping matches */
test("37. Adjacent (touching) non-overlapping matches", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["ab", "cd"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["ab", "cd"]], "adjacent touching matches should both extract");
});

/** 38. Same-start tie-breaking: ["ab", "abc"] with leftmost: true */
test("38. Same-start tie-breaking: [\"ab\", \"abc\"] with leftmost: true", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["ab", "abc"], { leftmost: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["ab", null]], "leftmost: true same-start prefers first pattern");
});

/** 39. Same-start tie-breaking: ["abc", "ab"] with leftmost: true */
test("39. Same-start tie-breaking: [\"abc\", \"ab\"] with leftmost: true", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["abc", "ab"], { leftmost: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["abc", null]], "leftmost: true same-start prefers first pattern (longer)");
});

/** 40. Same-start tie-breaking: ["ab", "abc"] with leftmost: false */
test("40. Same-start tie-breaking: [\"ab\", \"abc\"] with leftmost: false", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["ab", "abc"], { leftmost: false }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["ab", null]], "leftmost: false same-start prefers first pattern");
});

/** 41. Same-start tie-breaking: ["abc", "ab"] with leftmost: false */
test("41. Same-start tie-breaking: [\"abc\", \"ab\"] with leftmost: false", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["abc", "ab"], { leftmost: false }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["abc", null]], "leftmost: false same-start prefers first pattern (longer)");
});

/** 42. overlapping: true with leftmost: false */
test("42. overlapping: true with leftmost: false", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "obar"], { overlapping: true, leftmost: false }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", "obar"]], "overlapping: true, leftmost: false");
});

/** 43. groupIndex out-of-bounds returns null */
test("43. groupIndex out-of-bounds returns null", () => {
    const df = $df.dataFrame({ s: ["key=val"] });
    const out = df.select($df.col("s").str.extractMany([/key=(\w+)/], { groupIndex: 5 }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null]], "groupIndex out-of-bounds returns null");
});

/** 44. groupIndex optional unmatched capture group returns null */
test("44. groupIndex optional unmatched capture group returns null", () => {
    const df = $df.dataFrame({ s: ["ab", "a1b"] });
    const out = df.select($df.col("s").str.extractMany([/a(\d)?b/], { groupIndex: 1 }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null], ["1"]], "optional unmatched group returns null");
});

/** 45. groupIndex combined with overlapping: true */
test("45. groupIndex combined with overlapping: true", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.extractMany([/f(oo)b/, /o(ba)r/], { groupIndex: 1, overlapping: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["oo", "ba"]], "groupIndex with overlapping: true");
});

/** 46. Stateful /g RegExp lastIndex safety across rows */
test("46. Stateful /g RegExp lastIndex safety across rows", () => {
    const re = /a\d/g;
    re.lastIndex = 5;
    const df = $df.dataFrame({ s: ["a1", "a2", "a3"] });
    const out = df.select($df.col("s").str.extractMany([re]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["a1"], ["a2"], ["a3"]], "stateful /g RegExp lastIndex safety");
});

/** 47. Stateful /y RegExp lastIndex safety across rows */
test("47. Stateful /y RegExp lastIndex safety across rows", () => {
    const re = /a\d/y;
    re.lastIndex = 5;
    const df = $df.dataFrame({ s: ["a1", "a2", "a3"] });
    const out = df.select($df.col("s").str.extractMany([re]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["a1"], ["a2"], ["a3"]], "stateful /y RegExp lastIndex safety");
});

/** 48. asciiCaseInsensitive: true with non-ASCII characters (JS /i flag folds É/é) */
test("48. asciiCaseInsensitive: true with non-ASCII characters (JS /i flag folds É/é)", () => {
    const df = $df.dataFrame({ s: ["É", "é", "A", "a"] });
    const out = df.select($df.col("s").str.extractMany(["é", "a"], { asciiCaseInsensitive: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        ["É", null],
        ["é", null],
        [null, "A"],
        [null, "a"]
    ], "asciiCaseInsensitive folds non-ASCII via JS /i flag");
});

console.log("columnExpressions/mixins/stringExpr/extractMany.test.ts passed!");
