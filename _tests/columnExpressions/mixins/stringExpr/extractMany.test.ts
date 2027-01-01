import { $df, Utf8, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Multiple string patterns", () => {
    const df = $df.dataFrame({ s: ["apple banana cherry", "banana only", "none"] });
    const out = df.select($df.col("s").str.extractMany(["apple", "banana", "cherry"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        ["apple", "banana", "cherry"],
        [null, "banana", null],
        [null, null, null]
    ]);
});

test("Multiple RegExp patterns", () => {
    const df = $df.dataFrame({ s: ["abc 123 xyz", "456", "no digits"] });
    const out = df.select($df.col("s").str.extractMany([/[a-z]+/, /\d+/]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        ["abc", "123"],
        [null, "456"],
        ["no", null]
    ]);
});

test("Overlapping patterns with overlapping: false (default)", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "obar"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", null]]);
});

test("Overlapping patterns with overlapping: true", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "obar"], { overlapping: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", "obar"]]);
});

test("Overlapping: true with leftmost: true throws", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    let threw = false;
    try {
        df.select($df.col("s").str.extractMany(["foo", "obar"], { overlapping: true, leftmost: true }).alias("res")).toDict();
    } catch {
        threw = true;
    }
    assert(threw, "overlapping: true and leftmost: true should throw");
});

test("Leftmost-first matching (default leftmost: true)", () => {
    const df = $df.dataFrame({ s: ["abcde"] });
    const out = df.select($df.col("s").str.extractMany(["bcd", "ab"], { leftmost: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null, "ab"]]);
});

test("Non-leftmost (leftmost: false) matching", () => {
    const df = $df.dataFrame({ s: ["abcde"] });
    const out = df.select($df.col("s").str.extractMany(["bcd", "ab"], { leftmost: false }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["bcd", null]]);
});

test("Duplicate patterns in array", () => {
    const df = $df.dataFrame({ s: ["foo foo"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "foo"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", null]]);
});

test("Duplicate patterns with overlapping: true", () => {
    const df = $df.dataFrame({ s: ["foo"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "foo"], { overlapping: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", "foo"]]);
});

test("Empty patterns array returns [] for non-null rows and null for null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany([]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[], [], null]);
});

test("Empty pattern \"\" matches at position 0", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany([""]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[""], [""], null]);
});

test("No match returns array of nulls matching patterns length", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta"] });
    const out = df.select($df.col("s").str.extractMany(["x", "y", "z"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        [null, null, null],
        [null, null, null]
    ]);
});

test("asciiCaseInsensitive: true", () => {
    const df = $df.dataFrame({ s: ["Hello WORLD"] });
    const out = df.select($df.col("s").str.extractMany(["hello", "world"], { asciiCaseInsensitive: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["Hello", "WORLD"]]);
});

test("asciiCaseInsensitive: false (default)", () => {
    const df = $df.dataFrame({ s: ["Hello WORLD"] });
    const out = df.select($df.col("s").str.extractMany(["hello", "world"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null, null]]);
});

test("groupIndex option extracts capture group", () => {
    const df = $df.dataFrame({ s: ["key=val num=42"] });
    const out = df.select($df.col("s").str.extractMany([/key=(\w+)/, /num=(\d+)/], { groupIndex: 1 }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["val", "42"]]);
});

test("Regex special characters", () => {
    const df = $df.dataFrame({ s: ["a.b c+d (e)"] });
    const out = df.select($df.col("s").str.extractMany([/a\.b/, /c\+d/, /\(e\)/]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["a.b", "c+d", "(e)"]]);
});

test("Unicode and emoji", () => {
    const df = $df.dataFrame({ s: ["café 🚀 日本語"] });
    const out = df.select($df.col("s").str.extractMany(["café", "🚀", "日本語"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["café", "🚀", "日本語"]]);
});

test("RTL text", () => {
    const df = $df.dataFrame({ s: ["مرحبا بالعالم"] });
    const out = df.select($df.col("s").str.extractMany(["مرحبا", "بالعالم"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["مرحبا", "بالعالم"]]);
});

test("Null bytes inside string", () => {
    const df = $df.dataFrame({ s: ["a\0b\0c"] });
    const out = df.select($df.col("s").str.extractMany(["a\0b", "c"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["a\0b", "c"]]);
});

test("null and undefined rows", () => {
    const df = $df.dataFrame({ s: ["abc", null, undefined, "def"] }, { s: ObjectType });
    const out = df.select($df.col("s").str.extractMany(["abc", "def"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["abc", null], null, null, [null, "def"]]);
});

test("Empty source string \"\"", () => {
    const df = $df.dataFrame({ s: [""] });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null, null]]);
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

test("All-null DataFrame", () => {
    const df = $df.dataFrame({ s: [null, null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [null, null]);
});

test("All-empty DataFrame", () => {
    const df = $df.dataFrame({ s: ["", ""] });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null, null], [null, null]]);
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c", "d"] });
    const out = df.slice(1, 3).select($df.col("s").str.extractMany(["b", "c"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["b", null], [null, "c"]]);
});

test("Empty filter()", () => {
    const df = $df.dataFrame({ s: ["a", "b"] });
    const out = df.filter($df.col("s").eq("none")).select($df.col("s").str.extractMany(["a"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

test("Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const out = df.slice(2, 2).select($df.col("s").str.extractMany(["a"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

test("Default column name preserved", () => {
    const df = $df.dataFrame({ s: ["ab"] });
    const dict = df.select($df.col("s").str.extractMany(["a", "b"])).toDict();
    assertDeepEqual(dict["s"], [["a", "b"]]);
});

test("withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["ab", "cd"] });
    const out = df.withColumns($df.col("s").str.extractMany(["a", "c"]).alias("ext")).toDict();
    assertDeepEqual(out["id"], [1, 2]);
    assertDeepEqual(out["ext"], [["a", null], [null, "c"]]);
});

test("filter using chained .arr.len()", () => {
    const df = $df.dataFrame({ s: ["ab", "cd"] });
    const out = df.filter($df.col("s").str.extractMany(["a", "b"]).arr.len().eq(2)).toDict()["s"];
    assertDeepEqual(out, ["ab", "cd"]);
});

test("groupBy with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], s: ["x", "y", "z"] });
    const out = df.groupBy("g").agg($df.col("s").str.extractMany(["x", "y"]).first().alias("ext")).sort({ by: "g" }).toDict();
    assertDeepEqual(out["g"], ["a", "b"]);
    assertDeepEqual(out["ext"], [[null, "y"], ["x", null]]);
});

test("Window .over()", () => {
    const df = $df.dataFrame({ g: [1, 1, 2], s: ["a", "b", "c"] });
    const out = df.select($df.col("s").str.extractMany(["a", "c"]).first().over("g").alias("ext")).toDict()["ext"];
    assertDeepEqual(out, [["a", null], ["a", null], [null, "c"]]);
});

test("Chaining with .arr.len()", () => {
    const df = $df.dataFrame({ s: ["ab", "cd", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.extractMany(["a", "b"]).arr.len().alias("len")).toDict()["len"];
    assertDeepEqual(out, [2, 2, null]);
});

test("Idempotency (calling twice gives identical result)", () => {
    const df = $df.dataFrame({ s: ["apple banana", "cherry"] });
    const expr = $df.col("s").str.extractMany(["apple", "cherry"]);
    const out1 = df.select(expr.alias("res")).toDict()["res"];
    const out2 = df.select(expr.alias("res")).toDict()["res"];
    assertDeepEqual(out1, out2);
});

test("Large input", () => {
    const n = 2000;
    const rows = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? "foo bar" : "baz"));
    const df = $df.dataFrame({ s: rows });
    const out = df.select($df.col("s").str.extractMany(["foo", "baz"]).alias("res")).toDict()["res"];
    assertEqual(out.length, n);
    assertDeepEqual(out[0], ["foo", null]);
    assertDeepEqual(out[1], [null, "baz"]);
    assertDeepEqual(out[n - 1], [null, "baz"]);
});

test("Mixed string and RegExp patterns in a single array", () => {
    const df = $df.dataFrame({ s: ["alpha 123 beta", "456", "gamma"] });
    const out = df.select($df.col("s").str.extractMany(["alpha", /\d+/, "beta"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        ["alpha", "123", "beta"],
        [null, "456", null],
        [null, null, null]
    ], "mixed string and RegExp patterns");
});

test("Adjacent (touching) non-overlapping matches", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["ab", "cd"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["ab", "cd"]], "adjacent touching matches should both extract");
});

test("Same-start tie-breaking: [\"ab\", \"abc\"] with leftmost: true", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["ab", "abc"], { leftmost: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["ab", null]], "leftmost: true same-start prefers first pattern");
});

test("Same-start tie-breaking: [\"abc\", \"ab\"] with leftmost: true", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["abc", "ab"], { leftmost: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["abc", null]], "leftmost: true same-start prefers first pattern (longer)");
});

test("Same-start tie-breaking: [\"ab\", \"abc\"] with leftmost: false", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["ab", "abc"], { leftmost: false }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["ab", null]], "leftmost: false same-start prefers first pattern");
});

test("Same-start tie-breaking: [\"abc\", \"ab\"] with leftmost: false", () => {
    const df = $df.dataFrame({ s: ["abcd"] });
    const out = df.select($df.col("s").str.extractMany(["abc", "ab"], { leftmost: false }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["abc", null]], "leftmost: false same-start prefers first pattern (longer)");
});

test("overlapping: true with leftmost: false", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.extractMany(["foo", "obar"], { overlapping: true, leftmost: false }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["foo", "obar"]], "overlapping: true, leftmost: false");
});

test("groupIndex out-of-bounds returns null", () => {
    const df = $df.dataFrame({ s: ["key=val"] });
    const out = df.select($df.col("s").str.extractMany([/key=(\w+)/], { groupIndex: 5 }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null]], "groupIndex out-of-bounds returns null");
});

test("groupIndex optional unmatched capture group returns null", () => {
    const df = $df.dataFrame({ s: ["ab", "a1b"] });
    const out = df.select($df.col("s").str.extractMany([/a(\d)?b/], { groupIndex: 1 }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [[null], ["1"]], "optional unmatched group returns null");
});

test("groupIndex combined with overlapping: true", () => {
    const df = $df.dataFrame({ s: ["foobar"] });
    const out = df.select($df.col("s").str.extractMany([/f(oo)b/, /o(ba)r/], { groupIndex: 1, overlapping: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["oo", "ba"]], "groupIndex with overlapping: true");
});

test("Stateful /g RegExp lastIndex safety across rows", () => {
    const re = /a\d/g;
    re.lastIndex = 5;
    const df = $df.dataFrame({ s: ["a1", "a2", "a3"] });
    const out = df.select($df.col("s").str.extractMany([re]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["a1"], ["a2"], ["a3"]], "stateful /g RegExp lastIndex safety");
});

test("Stateful /y RegExp lastIndex safety across rows", () => {
    const re = /a\d/y;
    re.lastIndex = 5;
    const df = $df.dataFrame({ s: ["a1", "a2", "a3"] });
    const out = df.select($df.col("s").str.extractMany([re]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [["a1"], ["a2"], ["a3"]], "stateful /y RegExp lastIndex safety");
});

test("asciiCaseInsensitive: true with non-ASCII characters (JS /i flag folds É/é)", () => {
    const df = $df.dataFrame({ s: ["É", "é", "A", "a"] });
    const out = df.select($df.col("s").str.extractMany(["é", "a"], { asciiCaseInsensitive: true }).alias("res")).toDict()["res"];
    assertDeepEqual(out, [
        ["É", null],
        ["é", null],
        [null, "A"],
        [null, "a"]
    ], "asciiCaseInsensitive folds non-ASCII via JS /i flag");
});

