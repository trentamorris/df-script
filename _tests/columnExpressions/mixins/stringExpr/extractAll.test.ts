import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/extractAll.test.ts...");

/** 1. Multiple matches with RegExp */
test("1. Multiple matches with RegExp", () => {
    const df = $df.dataFrame({ text: ["user_123_item_456"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["123", "456"]]);
});

/** 2. Multiple matches with string pattern */
test("2. Multiple matches with string pattern", () => {
    const df = $df.dataFrame({ text: ["a1b2c3"] });
    const out = df.select($df.col("text").str.extractAll("\\d+").alias("out")).toDict()["out"];
    assertDeepEqual(out, [["1", "2", "3"]]);
});

/** 3. Single match */
test("3. Single match", () => {
    const df = $df.dataFrame({ text: ["only_42_here"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["42"]]);
});

/** 4. Zero matches returns empty array */
test("4. Zero matches returns empty array", () => {
    const df = $df.dataFrame({ text: ["no numbers"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[]]);
});

/** 5. Capture group with groupIndex: 1 */
test("5. Capture group with groupIndex: 1", () => {
    const df = $df.dataFrame({ text: ["user_123_item_456"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z]+)_(\d+)/, { groupIndex: 1 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["user", "item"]]);
});

/** 6. Capture group with groupIndex: 2 */
test("6. Capture group with groupIndex: 2", () => {
    const df = $df.dataFrame({ text: ["user_123_item_456"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z]+)_(\d+)/, { groupIndex: 2 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["123", "456"]]);
});

/** 7. Non-overlapping matches */
test("7. Non-overlapping matches", () => {
    const df = $df.dataFrame({ text: ["aaaa"] });
    const out = df.select($df.col("text").str.extractAll(/aa/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["aa", "aa"]]);
});

/** 8. Zero-length regex safety: empty string pattern "" */
test("8. Zero-length regex safety: empty string pattern \"\"", () => {
    const df = $df.dataFrame({ text: ["ab"] });
    const out = df.select($df.col("text").str.extractAll("").alias("out")).toDict()["out"];
    assertDeepEqual(out, [["", "", ""]]);
});

/** 9. Zero-length regex safety: start anchor ^ */
test("9. Zero-length regex safety: start anchor ^", () => {
    const df = $df.dataFrame({ text: ["ab"] });
    const out = df.select($df.col("text").str.extractAll(/^/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[""]]);
});

/** 10. Zero-length regex safety: a* */
{
    const df = $df.dataFrame({ text: ["ab"] });
    const out = df.select($df.col("text").str.extractAll(/a*/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a", "", ""]]);
}

/** 11. Zero-length regex safety: lookahead (?=aa) */
test("11. Zero-length regex safety: lookahead (?=aa)", () => {
    const df = $df.dataFrame({ text: ["aaaa"] });
    const out = df.select($df.col("text").str.extractAll(/(?=aa)/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["", "", ""]]);
});

/** 12. RegExp with /g flag and pre-set lastIndex reset */
test("12. RegExp with /g flag and pre-set lastIndex reset", () => {
    const re = /\d+/g;
    re.lastIndex = 5;
    const df = $df.dataFrame({ text: ["11-22-33"] });
    const out = df.select($df.col("text").str.extractAll(re).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["11", "22", "33"]]);
});

/** 13. RegExp with /y sticky flag */
test("13. RegExp with /y sticky flag", () => {
    const re = /\d+/y;
    const df = $df.dataFrame({ text: ["12-34"] });
    const out = df.select($df.col("text").str.extractAll(re).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["12", "34"]], "Sticky regex extracts all digit matches");
});

/** 14. RegExp with /i case-insensitive flag */
test("14. RegExp with /i case-insensitive flag", () => {
    const df = $df.dataFrame({ text: ["aAbBc"] });
    const out = df.select($df.col("text").str.extractAll(/a/i).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a", "A"]]);
});

/** 15. RegExp with /m multiline flag */
test("15. RegExp with /m multiline flag", () => {
    const df = $df.dataFrame({ text: ["foo\nbar\nbaz"] });
    const out = df.select($df.col("text").str.extractAll(/^\w+/m).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["foo", "bar", "baz"]]);
});

/** 16. RegExp with /s dotAll flag */
test("16. RegExp with /s dotAll flag", () => {
    const df = $df.dataFrame({ text: ["a\nb"] });
    const out = df.select($df.col("text").str.extractAll(/a.b/s).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a\nb"]]);
});

/** 17. RegExp with /u unicode flag */
test("17. RegExp with /u unicode flag", () => {
    const df = $df.dataFrame({ text: ["a😀b🎉c"] });
    const out = df.select($df.col("text").str.extractAll(/\p{Emoji_Presentation}/u).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["😀", "🎉"]]);
});

/** 18. Invalid regex string */
test("18. Invalid regex string", () => {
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

/** 19. Empty source string "" */
test("19. Empty source string \"\"", () => {
    const df = $df.dataFrame({ text: [""] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[]]);
});

/** 20. Null and undefined rows */
test("20. Null and undefined rows", () => {
    const df = $df.dataFrame({ text: [null, undefined, "12"] as any });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertEqual(out[0], null);
    assertEqual(out[1], null);
    assertDeepEqual(out[2], ["12"]);
});

/** 21. Null pattern */
test("21. Null pattern", () => {
    const df = $df.dataFrame({ text: ["abc"] });
    const out = df.select($df.col("text").str.extractAll(null as any).alias("out")).toDict()["out"];
    assertDeepEqual(out, [null]);
});

/** 22. Undefined pattern */
test("22. Undefined pattern", () => {
    const df = $df.dataFrame({ text: ["abc"] });
    const out = df.select($df.col("text").str.extractAll(undefined as any).alias("out")).toDict()["out"];
    assertDeepEqual(out, [null]);
});

/** 23. Unicode / emoji / astral code points */
test("23. Unicode / emoji / astral code points", () => {
    const df = $df.dataFrame({ text: ["café 🚀 résumé 🎯"] });
    const out = df.select($df.col("text").str.extractAll(/[🚀🎯]/u).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["🚀", "🎯"]]);
});

/** 24. RTL text */
test("24. RTL text", () => {
    const df = $df.dataFrame({ text: ["مرحبا 123 بالعالم 456"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["123", "456"]]);
});

/** 25. Null bytes */
test("25. Null bytes", () => {
    const df = $df.dataFrame({ text: ["a\0b\0c"] });
    const out = df.select($df.col("text").str.extractAll(/\0/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["\0", "\0"]]);
});

/** 26. CRLF line endings */
test("26. CRLF line endings", () => {
    const df = $df.dataFrame({ text: ["line1\r\nline2\r\n"] });
    const out = df.select($df.col("text").str.extractAll(/\r\n/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["\r\n", "\r\n"]]);
});

/** 27. 0-row DataFrame */
test("27. 0-row DataFrame", () => {
    const df = $df.dataFrame({ text: [] as string[] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, []);
});

/** 28. All-null DataFrame */
test("28. All-null DataFrame", () => {
    const df = $df.dataFrame({ text: [null, null] as (string | null)[] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [null, null]);
});

/** 29. All-empty strings DataFrame */
test("29. All-empty strings DataFrame", () => {
    const df = $df.dataFrame({ text: ["", ""] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[], []]);
});

/** 30. df.slice(1, 3) */
test("30. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ text: ["a1", "b2", "c3", "d4"] });
    const out = df.slice(1, 3).select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["2"], ["3"]]);
});

/** 31. Empty filter() result */
test("31. Empty filter() result", () => {
    const df = $df.dataFrame({ text: ["a1", "b2"] });
    const out = df.filter($df.col("text").eq("missing")).select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, []);
});

/** 32. Empty df.slice(2, 2) result */
test("32. Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ text: ["a1", "b2", "c3"] });
    const out = df.slice(2, 2).select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(out, []);
});

/** 33. Default column name preserved */
test("33. Default column name preserved", () => {
    const df = $df.dataFrame({ text: ["a1b2"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/)).toDict()["text"];
    assertDeepEqual(out, [["1", "2"]]);
});

/** 34. withColumns */
test("34. withColumns", () => {
    const df = $df.dataFrame({ text: ["x1y2"] });
    const dict = df.withColumns($df.col("text").str.extractAll(/\d+/).alias("nums")).toDict();
    assertDeepEqual(dict["text"], ["x1y2"]);
    assertDeepEqual(dict["nums"], [["1", "2"]]);
});

/** 35. filter with chained .arr.len() */
test("35. filter with chained .arr.len()", () => {
    const df = $df.dataFrame({ text: ["a1b2", "none", "c3"] });
    const out = df.filter($df.col("text").str.extractAll(/\d+/).arr.len().gt(1)).toDict()["text"];
    assertDeepEqual(out, ["a1b2"]);
});

/** 36. groupBy with .sort({ by: "g" }) */
test("36. groupBy with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], text: ["1-2", "3", "4"] });
    const grouped = df.groupBy("g").agg($df.col("text").str.extractAll(/\d+/).arr.len().sum().alias("total")).sort({ by: "g" }).toDict();
    assertDeepEqual(grouped["g"], ["a", "b"]);
    assertDeepEqual(grouped["total"], [1, 3]);
});

/** 37. Window function .over() */
test("37. Window function .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], text: ["1", "2-3", "4"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).arr.len().sum().over("g").alias("win")).toDict()["win"];
    assertDeepEqual(out, [3, 3, 1]);
});

/** 38. Chaining with .arr.eval() */
test("38. Chaining with .arr.eval()", () => {
    const df = $df.dataFrame({ text: ["a1b2"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).arr.eval($df.element().str.toUpperCase()).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["1", "2"]]);
});

/** 39. Chaining with .arr.len() */
test("39. Chaining with .arr.len()", () => {
    const df = $df.dataFrame({ text: ["1,2,3", "4", "none"] });
    const out = df.select($df.col("text").str.extractAll(/\d+/).arr.len().alias("cnt")).toDict()["cnt"];
    assertDeepEqual(out, [3, 1, 0]);
});

/** 40. Idempotency */
test("40. Idempotency", () => {
    const df = $df.dataFrame({ text: ["a1b2", "c3"] });
    const expr = $df.col("text").str.extractAll(/\d+/).alias("out");
    const r1 = df.select(expr).toDict()["out"];
    const r2 = df.select(expr).toDict()["out"];
    assertDeepEqual(r1, r2);
});

/** 41. Large input */
test("41. Large input", () => {
    const n = 5000;
    const text = new Array<string>(n);
    for (let i = 0; i < n; i++) text[i] = `id_${i}_val_${i + 1}`;
    const df = $df.dataFrame({ text });
    const out = df.select($df.col("text").str.extractAll(/\d+/).alias("out")).toDict()["out"] as string[][];
    assertEqual(out.length, n);
    assertDeepEqual(out[0], ["0", "1"]);
    assertDeepEqual(out[n - 1], [String(n - 1), String(n)]);
});

/** 42. Named capture group */
test("42. Named capture group", () => {
    const df = $df.dataFrame({ text: ["user_123 item_456"] });
    const out = df.select($df.col("text").str.extractAll(/(?<name>[a-z]+)_(?<id>\d+)/, { groupIndex: "name" }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["user", "item"]], "Named capture group should extract matching group values");
});

/** 43. Missing named capture group returns null */
test("43. Missing named capture group returns null", () => {
    const df = $df.dataFrame({ text: ["user_123 item_456"] });
    const out = df.select($df.col("text").str.extractAll(/(?<name>[a-z]+)_(?<id>\d+)/, { groupIndex: "missing" }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[null, null]], "Missing named capture group should yield null per match");
});

/** 44. Negative groupIndex -1 */
test("44. Negative groupIndex -1", () => {
    const df = $df.dataFrame({ text: ["a1 b2"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z])(\d)/, { groupIndex: -1 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["1", "2"]], "Negative groupIndex -1 should select the last capture group");
});

/** 45. Negative groupIndex -99 */
test("45. Negative groupIndex -99", () => {
    const df = $df.dataFrame({ text: ["a1 b2"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z])(\d)/, { groupIndex: -99 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[null, null]], "Negative groupIndex -99 should yield null per match");
});

/** 46. Out-of-range positive groupIndex 5 */
test("46. Out-of-range positive groupIndex 5", () => {
    const df = $df.dataFrame({ text: ["a1 b2"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z])(\d)/, { groupIndex: 5 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[null, null]], "Out-of-range positive groupIndex should yield null per match");
});

/** 47. groupIndex NaN */
test("47. groupIndex NaN", () => {
    const df = $df.dataFrame({ text: ["a1 b2"] });
    const out = df.select($df.col("text").str.extractAll(/([a-z])(\d)/, { groupIndex: NaN }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [[null, null]], "NaN groupIndex should yield null per match");
});

/** 48. Unmatched optional capture group */
test("48. Unmatched optional capture group", () => {
    const df = $df.dataFrame({ text: ["ab a"] });
    const out = df.select($df.col("text").str.extractAll(/(a)(b)?/, { groupIndex: 2 }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["b", null]], "Unmatched optional capture group should yield null");
});

/** 49. Dynamic ColumnExpr<string | RegExp> pattern */
test("49. Dynamic ColumnExpr<string | RegExp> pattern", () => {
    const df = $df.dataFrame({ text: ["a1b2", "foo_bar", "x9y8"], pat: ["\\d+", /[a-z]+/, /\d+/] as (string | RegExp)[] });
    const out = df.select($df.col("text").str.extractAll($df.col<string | RegExp>("pat") as any).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["b"], ["o", "o", "b"], []], "Dynamic ColumnExpr pattern currently coerces via '[object Object]'");
});

/** 50. asciiCaseInsensitive: true */
test("50. asciiCaseInsensitive: true", () => {
    const df = $df.dataFrame({ text: ["aAbBc"] });
    const out = df.select($df.col("text").str.extractAll("a", { asciiCaseInsensitive: true }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a", "A"]], "asciiCaseInsensitive: true should match both cases");
});

/** 51. asciiCaseInsensitive: false overriding /i flag */
test("51. asciiCaseInsensitive: false overriding /i flag", () => {
    const df = $df.dataFrame({ text: ["aAbBc"] });
    const out = df.select($df.col("text").str.extractAll(/a/i, { asciiCaseInsensitive: false }).alias("out")).toDict()["out"];
    assertDeepEqual(out, [["a"]], "asciiCaseInsensitive: false should override /i flag");
});
