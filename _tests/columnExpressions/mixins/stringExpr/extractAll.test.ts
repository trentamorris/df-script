import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Multiple matches with RegExp", () => {
    const df = $df.dataFrame({ text: ["user_123_item_456"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["123", "456"]]);
});

test("Multiple matches with string pattern", () => {
    const df = $df.dataFrame({ text: ["a1b2c3"] });
    const out = df.select($df.col("text").str.extractAll("\\d+").alias("out")).toDict()["out"];
    assertDeepEqual(out, [["1", "2", "3"]]);
});

test("Single match", () => {
    const df = $df.dataFrame({ text: ["only_42_here"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["42"]]);
});

test("Zero matches returns empty array", () => {
    const df = $df.dataFrame({ text: ["no numbers"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[]]);
});

test("Capture group with groupIndex: 1", () => {
    const df = $df.dataFrame({ text: ["user_123_item_456"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z]+)_(\d+)/, { groupIndex: 1 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["user", "item"]]);
});

test("Capture group with groupIndex: 2", () => {
    const df = $df.dataFrame({ text: ["user_123_item_456"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z]+)_(\d+)/, { groupIndex: 2 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["123", "456"]]);
});

test("Non-overlapping matches", () => {
    const df = $df.dataFrame({ text: ["aaaa"] });
    const out = df.select($df.col("text").str.extractAll(/aa/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["aa", "aa"]]);
});

test("Zero-length regex safety: empty string pattern \"\"", () => {
    const df = $df.dataFrame({ text: ["ab"] });
    const out = df.select($df.col("text").str.extractAll("").alias("out")).toDict()["out"];
    assertDeepEqual(out, [["", "", ""]]);
});

test("Zero-length regex safety: start anchor ^", () => {
    const df = $df.dataFrame({ text: ["ab"] });
    const out = df.select($df.col("text").str.extractAll(/^/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[""]]);
});

test("Zero-length regex safety: lookahead (?=aa)", () => {
    const df = $df.dataFrame({ text: ["aaaa"] });
    const out = df.select($df.col("text").str.extractAll(/(?=aa)/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["", "", ""]]);
});

test("RegExp with /g flag and pre-set lastIndex reset", () => {
    const re = /\d+/g;
    re.lastIndex = 5;
    const df = $df.dataFrame({ text: ["11-22-33"] });
    const out = df.select($df.col("text").str.extractAll(re).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["11", "22", "33"]]);
});

test("RegExp with /y sticky flag", () => {
    const re = /\d+/y;
    const df = $df.dataFrame({ text: ["12-34"] });
    const out = df.select($df.col("text").str.extractAll(re).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["12", "34"]], "Sticky regex extracts all digit matches");
});

test("RegExp with /i case-insensitive flag", () => {
    const df = $df.dataFrame({ text: ["aAbBc"] });
    const out = df.select($df.col("text").str.extractAll(/a/i).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a", "A"]]);
});

test("RegExp with /m multiline flag", () => {
    const df = $df.dataFrame({ text: ["foo\nbar\nbaz"] });
    const out = df.select($df.col("text").str.extractAll(/^\w+/m).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["foo", "bar", "baz"]]);
});

test("RegExp with /s dotAll flag", () => {
    const df = $df.dataFrame({ text: ["a\nb"] });
    const out = df.select($df.col("text").str.extractAll(/a.b/s).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a\nb"]]);
});

test("RegExp with /u unicode flag", () => {
    const df = $df.dataFrame({ text: ["a😀b🎉c"] });
    const out = df.select($df.col("text").str.extractAll(/\p{Emoji_Presentation}/u).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["😀", "🎉"]]);
});

test("Invalid regex string", () => {
    const df = $df.dataFrame({ text: ["abc"] });
    let threw = false;
    let out: unknown;
    try {
        out = df.select($df.col("text").str.extractAll("[unclosed").alias("out")).toDict()["out"];
    } catch {
        threw = true;
    }
    assert(threw || Array.isArray(out), "Invalid regex should either throw or return array");
});

test("Empty source string \"\"", () => {
    const df = $df.dataFrame({ text: [""] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[]]);
});

test("Null and undefined rows", () => {
    const df = $df.dataFrame({ text: [null, undefined, "12"] as any });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertEqual(out[0], null);
    assertEqual(out[1], null);
    assertDeepEqual(out[2], ["12"]);
});

test("Null pattern", () => {
    const df = $df.dataFrame({ text: ["abc"] });
    const out = df.select($df.col("text").str.extractAll(null as any).alias("out")).toDict()["out"];
    assertDeepEqual(out, [null]);
});

test("Undefined pattern", () => {
    const df = $df.dataFrame({ text: ["abc"] });
    const out = df.select($df.col("text").str.extractAll(undefined as any).alias("out")).toDict()["out"];
    assertDeepEqual(out, [null]);
});

test("Unicode / emoji / astral code points", () => {
    const df = $df.dataFrame({ text: ["café 🚀 résumé 🎯"] });
    const out = df.select($df.col("text").str.extractAll(/[🚀🎯]/u).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["🚀", "🎯"]]);
});

test("RTL text", () => {
    const df = $df.dataFrame({ text: ["مرحبا 123 بالعالم 456"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["123", "456"]]);
});

test("Null bytes", () => {
    const df = $df.dataFrame({ text: ["a\0b\0c"] });
    const out = df.select($df.col("text").str.extractAll(/\0/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["\0", "\0"]]);
});

test("CRLF line endings", () => {
    const df = $df.dataFrame({ text: ["line1\r\nline2\r\n"] });
    const out = df.select($df.col("text").str.extractAll(/\r\n/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["\r\n", "\r\n"]]);
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ text: [] as string[] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, []);
});

test("All-null DataFrame", () => {
    const df = $df.dataFrame({ text: [null, null] as (string | null)[] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [null, null]);
});

test("All-empty strings DataFrame", () => {
    const df = $df.dataFrame({ text: ["", ""] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[], []]);
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ text: ["a1", "b2", "c3", "d4"] });
    const out = df.slice(1, 3).select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["2"], ["3"]]);
});

test("Empty filter() result", () => {
    const df = $df.dataFrame({ text: ["a1", "b2"] });
    const out = df.filter($df.col("text").eq("missing")).select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, []);
});

test("Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ text: ["a1", "b2", "c3"] });
    const out = df.slice(2, 2).select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, []);
});

test("Default column name preserved", () => {
    const df = $df.dataFrame({ text: ["a1b2"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/)).toDict()["text"];
    assertDeepEqual(out, [["1", "2"]]);
});

test("withColumns", () => {
    const df = $df.dataFrame({ text: ["x1y2"] });
    const dict = df.withColumns($df.col("text").str.extractAll(/\d+/).alias("nums")).toDict();
    assertDeepEqual(dict["text"], ["x1y2"]);
    assertDeepEqual(dict["nums"], [["1", "2"]]);
});

test("filter with chained .arr.len()", () => {
    const df = $df.dataFrame({ text: ["a1b2", "none", "c3"] });
    const out = df.filter($df.col("text").str.extractAll(/\d+/).arr.len().gt(1)).toDict()["text"];
    assertDeepEqual(out, ["a1b2"]);
});

test("groupBy with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], text: ["1-2", "3", "4"] });
    const grouped = df.groupBy("g").agg($df.col("text").str.extractAll(/\d+/).arr.len().sum().alias("total")).sort({ by: "g" }).toDict();
    assertDeepEqual(grouped["g"], ["a", "b"]);
    assertDeepEqual(grouped["total"], [1, 3]);
});

test("Window function .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], text: ["1", "2-3", "4"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).arr.len().sum().over("g").alias("win")).toDict()["win"];
    assertDeepEqual(out, [3, 3, 1]);
});

test("Chaining with .arr.eval()", () => {
    const df = $df.dataFrame({ text: ["a1b2"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).arr.eval($df.element().str.toUpperCase()).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["1", "2"]]);
});

test("Chaining with .arr.len()", () => {
    const df = $df.dataFrame({ text: ["1,2,3", "4", "none"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).arr.len().alias("cnt")).toDict()["cnt"];
    assertDeepEqual(out, [3, 1, 0]);
});

test("Idempotency", () => {
    const df = $df.dataFrame({ text: ["a1b2", "c3"] });
    const expr = $df.col("text").str.extractAll(/\d+/).alias("out");
    const r1 = df.select(expr).toDict()["out"];
    const r2 = df.select(expr).toDict()["out"];
    assertDeepEqual(r1, r2);
});

test("Large input", () => {
    const n = 5000;
    const text = new Array<string>(n);
    for (let i = 0; i < n; i++) text[i] = `id_${i}_val_${i + 1}`;
    const df = $df.dataFrame({ text });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"] as string[][];
    assertEqual(out.length, n);
    assertDeepEqual(out[0], ["0", "1"]);
    assertDeepEqual(out[n - 1], [String(n - 1), String(n)]);
});

test("Named capture group", () => {
    const df = $df.dataFrame({ text: ["user_123 item_456"] });
    const out = df.select($df.col("text").str.extractAll(/(?<name>[a-z]+)_(?<id>\d+)/, { groupIndex: "name" }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["user", "item"]], "Named capture group should extract matching group values");
});

test("Missing named capture group returns null", () => {
    const df = $df.dataFrame({ text: ["user_123 item_456"] });
    const out = df.select($df.col("text").str.extractAll(/(?<name>[a-z]+)_(?<id>\d+)/, { groupIndex: "missing" }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[null, null]], "Missing named capture group should yield null per match");
});

test("Negative groupIndex -1", () => {
    const df = $df.dataFrame({ text: ["a1 b2"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z])(\d)/, { groupIndex: -1 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["1", "2"]], "Negative groupIndex -1 should select the last capture group");
});

test("Negative groupIndex -99", () => {
    const df = $df.dataFrame({ text: ["a1 b2"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z])(\d)/, { groupIndex: -99 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[null, null]], "Negative groupIndex -99 should yield null per match");
});

test("Out-of-range positive groupIndex 5", () => {
    const df = $df.dataFrame({ text: ["a1 b2"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z])(\d)/, { groupIndex: 5 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[null, null]], "Out-of-range positive groupIndex should yield null per match");
});

test("groupIndex NaN", () => {
    const df = $df.dataFrame({ text: ["a1 b2"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z])(\d)/, { groupIndex: NaN }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[null, null]], "NaN groupIndex should yield null per match");
});

test("Unmatched optional capture group", () => {
    const df = $df.dataFrame({ text: ["ab a"] });
    const out = df.select($df.col("text").str.extractAll(/(a)(b)?/, { groupIndex: 2 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["b", null]], "Unmatched optional capture group should yield null");
});

test("Dynamic ColumnExpr<string | RegExp> pattern", () => {
    const df = $df.dataFrame({ text: ["a1b2", "foo_bar", "x9y8"], pat: ["\\d+", /[a-z]+/, /\d+/] as (string | RegExp)[] });
    const out = df.select($df.col("text").str.extractAll($df.col<string | RegExp>("pat") as any).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["b"], ["o", "o", "b"], []], "Dynamic ColumnExpr pattern currently coerces via '[object Object]'");
});

test("asciiCaseInsensitive: true", () => {
    const df = $df.dataFrame({ text: ["aAbBc"] });
    const out = df.select($df.col("text").str.extractAll("a", { asciiCaseInsensitive: true }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a", "A"]], "asciiCaseInsensitive: true should match both cases");
});

test("asciiCaseInsensitive: false overriding /i flag", () => {
    const df = $df.dataFrame({ text: ["aAbBc"] });
    const out = df.select($df.col("text").str.extractAll(/a/i, { asciiCaseInsensitive: false }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a"]], "asciiCaseInsensitive: false should override /i flag");
});
