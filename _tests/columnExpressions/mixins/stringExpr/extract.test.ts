import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/extract.test.ts...");

/** 1. Default groupIndex extracts capture group 1 */
test("1. Default groupIndex extracts capture group 1", () => {
    const df = $df.dataFrame({ s: ["id:100", "val:200", "none"] });
    const res = df.select($df.col("s").str.extract(/(\w+):(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["id", "val", null], "default groupIndex should extract group 1");
});

/** 2. groupIndex 0 extracts full match */
test("2. groupIndex 0 extracts full match", () => {
    const df = $df.dataFrame({ s: ["id:100-x", "val:200-y", "none"] });
    const res = df.select($df.col("s").str.extract(/(\w+):(\d+)/, { groupIndex: 0 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["id:100", "val:200", null], "groupIndex 0 should extract full match");
});

/** 3. groupIndex 2 extracts second capture group */
test("3. groupIndex 2 extracts second capture group", () => {
    const df = $df.dataFrame({ s: ["id:100-name:alice", "val:200", "none"] });
    const res = df.select($df.col("s").str.extract(/(\w+):(\d+)/, { groupIndex: 2 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["100", "200", null], "groupIndex 2 should extract group 2");
});

/** 4. Out-of-range positive groupIndex returns null */
test("4. Out-of-range positive groupIndex returns null", () => {
    const df = $df.dataFrame({ s: ["id:100", "val:200"] });
    const res = df.select($df.col("s").str.extract(/(\w+):(\d+)/, { groupIndex: 5 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "out-of-range groupIndex should return null");
});

/** 5. Negative groupIndex -1 extracts last capture group */
test("5. Negative groupIndex -1 extracts last capture group", () => {
    const df = $df.dataFrame({ s: ["id:100", "val:200"] });
    const res = df.select($df.col("s").str.extract(/(\w+):(\d+)/, { groupIndex: -1 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["100", "200"], "negative groupIndex -1 should extract last capture group");
});

/** 6. Unmatched optional capture group returns null */
test("6. Unmatched optional capture group returns null", () => {
    const df = $df.dataFrame({ s: ["abc-123", "abc"] });
    const res = df.select($df.col("s").str.extract(/abc(?:-(\d+))?/, { groupIndex: 1 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["123", null], "unmatched optional group should return null");
});

/** 7. No match returns null */
test("7. No match returns null", () => {
    const df = $df.dataFrame({ s: ["hello", "world", "123"] });
    const res = df.select($df.col("s").str.extract(/xyz(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "no match should return null");
});

/** 8. Pattern without capture group returns null for default groupIndex 1 */
test("8. Pattern without capture group returns null for default groupIndex 1", () => {
    const df = $df.dataFrame({ s: ["hello 42", "world 99"] });
    const res = df.select($df.col("s").str.extract(/\d+/).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "pattern without capture group returns null for groupIndex 1");
});

/** 9. Named capture group via string groupIndex */
test("9. Named capture group via string groupIndex", () => {
    const df = $df.dataFrame({ s: ["id:100-name:alice", "id:200-name:bob", "no match"] });
    const res = df.select($df.col("s").str.extract(/id:(?<id>\d+)-name:(?<name>\w+)/, { groupIndex: "name" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["alice", "bob", null], "named capture group should extract correctly");
});

/** 10. Non-existent named capture group returns null */
test("10. Non-existent named capture group returns null", () => {
    const df = $df.dataFrame({ s: ["id:100"] });
    const res = df.select($df.col("s").str.extract(/id:(?<id>\d+)/, { groupIndex: "missing" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null], "missing named group should return null");
});

/** 11. RegExp with /g flag and pre-set lastIndex resets properly */
test("11. RegExp with /g flag and pre-set lastIndex resets properly", () => {
    const re = /id:(\d+)/g;
    re.lastIndex = 999;
    const df = $df.dataFrame({ s: ["id:10 id:20", "id:30", "none"] });
    const res = df.select($df.col("s").str.extract(re).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["10", "30", null], "RegExp with /g and pre-set lastIndex should extract first match");
});

/** 12. RegExp with /y sticky flag ignores lastIndex and matches anywhere */
test("12. RegExp with /y sticky flag ignores lastIndex and matches anywhere", () => {
    const re = /id:(\d+)/y;
    re.lastIndex = 5;
    const df = $df.dataFrame({ s: ["id:10", "x id:20"] });
    const res = df.select($df.col("s").str.extract(re).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["10", "20"], "RegExp with /y sticky flag should match both rows");
});

/** 13. RegExp with /i case-insensitive flag */
test("13. RegExp with /i case-insensitive flag", () => {
    const df = $df.dataFrame({ s: ["ID:10", "id:20", "Id:30"] });
    const res = df.select($df.col("s").str.extract(/id:(\d+)/i).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["10", "20", "30"], "RegExp with /i should match case-insensitively");
});

/** 14. RegExp with /m multiline flag */
test("14. RegExp with /m multiline flag", () => {
    const df = $df.dataFrame({ s: ["first\nkey:42", "key:7\nsecond"] });
    const res = df.select($df.col("s").str.extract(/^key:(\d+)/m).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["42", "7"], "RegExp with /m should match line starts");
});

/** 15. RegExp with /s dotAll flag */
test("15. RegExp with /s dotAll flag", () => {
    const df = $df.dataFrame({ s: ["<a>line1\nline2</a>", "<a>one</a>"] });
    const res = df.select($df.col("s").str.extract(/<a>(.*?)<\/a>/s).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["line1\nline2", "one"], "RegExp with /s should match across newlines");
});

/** 16. RegExp with /u unicode flag */
test("16. RegExp with /u unicode flag", () => {
    const df = $df.dataFrame({ s: ["emoji:🚀!", "emoji:🎉!"] });
    const res = df.select($df.col("s").str.extract(/emoji:(\p{Extended_Pictographic})/u).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["🚀", "🎉"], "RegExp with /u should match unicode property escapes");
});

/** 17. String pattern works like RegExp */
test("17. String pattern works like RegExp", () => {
    const df = $df.dataFrame({ s: ["user@example.com", "admin@test.org"] });
    const res = df.select($df.col("s").str.extract("@(\\w+)").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["example", "test"], "string pattern should extract capture group");
});

/** 18. Invalid regex string returns [null, null] */
test("18. Invalid regex string returns [null, null]", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const res = df.select($df.col("s").str.extract("[invalid").alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "invalid regex string should return [null, null]");
});

/** 19. Empty pattern "" with groupIndex 0 matches empty string */
test("19. Empty pattern \"\" with groupIndex 0 matches empty string", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const res = df.select($df.col("s").str.extract("", { groupIndex: 0 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["", ""], "empty pattern with groupIndex 0 should return empty strings");
});

/** 20. Empty source string "" returns null when pattern requires content */
test("20. Empty source string \"\" returns null when pattern requires content", () => {
    const df = $df.dataFrame({ s: ["", ""] });
    const res = df.select($df.col("s").str.extract(/(\w+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "empty source should return null for non-empty pattern");
});

/** 21. null and undefined rows return null */
test("21. null and undefined rows return null", () => {
    const df = $df.dataFrame({ s: ["id:1", null, undefined, "id:2"] });
    const res = df.select($df.col("s").str.extract(/id:(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["1", null, null, "2"], "null and undefined rows should return null");
});

/** 22. null pattern returns all nulls */
test("22. null pattern returns all nulls", () => {
    const df = $df.dataFrame({ s: ["id:1", "id:2", null] });
    const res = df.select($df.col("s").str.extract(null as any).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "null pattern should return all nulls");
});

/** 23. undefined pattern returns all nulls */
test("23. undefined pattern returns all nulls", () => {
    const df = $df.dataFrame({ s: ["id:1", "id:2", null] });
    const res = df.select($df.col("s").str.extract(undefined as any).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "undefined pattern should return all nulls");
});

/** 24. Unicode and emoji extraction */
test("24. Unicode and emoji extraction", () => {
    const df = $df.dataFrame({ s: ["café:10", "naïve:20", "🚀:30"] });
    const res = df.select($df.col("s").str.extract(/(.+):(\d+)/, { groupIndex: 1 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["café", "naïve", "🚀"], "unicode and emoji characters should extract properly");
});

/** 25. Astral code points extraction */
test("25. Astral code points extraction", () => {
    const df = $df.dataFrame({ s: ["[𝕳𝖊𝖑𝖑𝖔]", "[𝄞]"] });
    const res = df.select($df.col("s").str.extract(/\[(.+)\]/u).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["𝕳𝖊𝖑𝖑𝖔", "𝄞"], "astral code points should extract properly");
});

/** 26. RTL text extraction */
test("26. RTL text extraction", () => {
    const df = $df.dataFrame({ s: ["key:مرحبا", "key:שלום"] });
    const res = df.select($df.col("s").str.extract(/key:(.+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["مرحبا", "שלום"], "RTL text should extract properly");
});

/** 27. Null bytes in string */
test("27. Null bytes in string", () => {
    const df = $df.dataFrame({ s: ["a\0b:123", "c\0d:456"] });
    const res = df.select($df.col("s").str.extract(/:(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["123", "456"], "strings containing null bytes should extract properly");
});

/** 28. CRLF line endings */
test("28. CRLF line endings", () => {
    const df = $df.dataFrame({ s: ["a:1\r\nb:2", "c:3\r\nd:4"] });
    const res = df.select($df.col("s").str.extract(/b:(\d+)|d:(\d+)/, { groupIndex: 0 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["b:2", "d:4"], "CRLF strings should extract properly");
});

/** 29. Positive lookahead assertion */
test("29. Positive lookahead assertion", () => {
    const df = $df.dataFrame({ s: ["100px", "200em", "300px"] });
    const res = df.select($df.col("s").str.extract(/(\d+)(?=px)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["100", null, "300"], "lookahead assertion should extract matching prefix");
});

/** 30. Positive lookbehind assertion */
test("30. Positive lookbehind assertion", () => {
    const df = $df.dataFrame({ s: ["$100", "€200", "$300"] });
    const res = df.select($df.col("s").str.extract(/(?<=\$)\d+/, { groupIndex: 0 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["100", null, "300"], "lookbehind assertion should extract matching suffix");
});

/** 31. Empty 0-row DataFrame */
test("31. Empty 0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.extract(/(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

/** 32. All-null column */
test("32. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select($df.col("s").str.extract(/(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "all-null column should return all nulls");
});

/** 33. All-empty string column */
test("33. All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.extract(/(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "all-empty column should return all nulls");
});

/** 34. Sliced DataFrame df.slice(1, 3) */
test("34. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2", "c:3", "d:4"] }).slice(1, 3);
    const res = df.select($df.col("s").str.extract(/:(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["2", "3"], "slice(1, 3) should extract only rows 1 and 2");
});

/** 35. Empty result after filter() */
test("35. Empty result after filter()", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2"] }).filter($df.col("s").str.contains("zzz"));
    const res = df.select($df.col("s").str.extract(/:(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "empty filter() result should return empty array");
});

/** 36. Empty result after df.slice(2, 2) */
test("36. Empty result after df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2", "c:3"] }).slice(2, 2);
    const res = df.select($df.col("s").str.extract(/:(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "empty slice(2, 2) result should return empty array");
});

/** 37. Default column name without alias */
test("37. Default column name without alias", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2"] });
    const out = df.select($df.col("s").str.extract(/:(\d+)/));
    assert(out.columns.length === 1, "select without alias should produce 1 column");
    assertDeepEqual(out.toDict()[out.columns[0]], ["1", "2"], "default column name should contain extracted values");
});

/** 38. Used inside withColumns */
test("38. Used inside withColumns", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2"] });
    const out = df.withColumns($df.col("s").str.extract(/:(\d+)/).alias("num")).toDict();
    assertDeepEqual(out["s"], ["a:1", "b:2"], "withColumns should preserve original column");
    assertDeepEqual(out["num"], ["1", "2"], "withColumns should add extracted column");
});

/** 39. Used inside filter */
test("39. Used inside filter", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2", "c:1"] });
    const res = df.filter($df.col("s").str.extract(/:(\d+)/).eq("1")).toDict()["s"];
    assertDeepEqual(res, ["a:1", "c:1"], "filter with extract should keep matching rows");
});

/** 40. Used inside groupBy aggregation */
test("40. Used inside groupBy aggregation", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], s: ["k:1", "k:2", "k:3"] });
    const out = df.groupBy("g").agg($df.col("s").str.extract(/:(\d+)/).first().alias("first_num")).sort({ by: "g" }).toDict();
    assertDeepEqual(out["g"], ["a", "b"], "groupBy keys should be sorted");
    assertDeepEqual(out["first_num"], ["2", "1"], "groupBy agg with extract should match per group");
});

/** 41. Window expression with over() */
test("41. Window expression with over()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["k:1", "k:2", "k:3"] });
    const res = df.select($df.col("s").str.extract(/:(\d+)/).first().over("g").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["1", "1", "3"], "over() window with extract should broadcast group first");
});

/** 42. Inside arr.eval() */
test("42. Inside arr.eval()", () => {
    const df = $df.dataFrame({ tags: [["a:1", "b:2"], ["c:3"]] });
    const res = df.select($df.col("tags").arr.eval($df.element().str.extract(/:(\d+)/)).alias("out")).toDict()["out"];
    assertDeepEqual(res, [["1", "2"], ["3"]], "arr.eval with extract should extract per element");
});

/** 43. Chaining str.extract with str.toUpperCase */
test("43. Chaining str.extract with str.toUpperCase", () => {
    const df = $df.dataFrame({ s: ["id:abc", "id:def"] });
    const res = df.select($df.col("s").str.extract(/id:(\w+)/).str.toUpperCase().alias("out")).toDict()["out"];
    assertDeepEqual(res, ["ABC", "DEF"], "chaining extract with toUpperCase should work");
});

/** 44. Idempotency across repeated evaluations */
test("44. Idempotency across repeated evaluations", () => {
    const df = $df.dataFrame({ s: ["x:10", "y:20"] });
    const expr = $df.col("s").str.extract(/:(\d+)/).alias("out");
    const r1 = df.select(expr).toDict()["out"];
    const r2 = df.select(expr).toDict()["out"];
    assertDeepEqual(r1, r2, "repeated evaluation should be idempotent");
});

/** 45. Large input: 10k rows */
test("45. Large input: 10k rows", () => {
    const rows = new Array<string>(10000);
    for (let i = 0; i < 10000; i++) rows[i] = `row:${i}`;
    const df = $df.dataFrame({ s: rows });
    const res = df.select($df.col("s").str.extract(/row:(\d+)/).alias("out")).toDict()["out"];
    assertEqual(res.length, 10000, "10k rows should produce 10k outputs");
    assertEqual(res[0], "0", "first row should be '0'");
    assertEqual(res[9999], "9999", "last row should be '9999'");
});

/** 46. Large input: 100k char string */
test("46. Large input: 100k char string", () => {
    const big = "x".repeat(100000) + ":END42";
    const df = $df.dataFrame({ s: [big] });
    const res = df.select($df.col("s").str.extract(/:END(\d+)/).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["42"], "100k char string should extract trailing match");
});

/** 47. asciiCaseInsensitive: true with string pattern */
test("47. asciiCaseInsensitive: true with string pattern", () => {
    const df = $df.dataFrame({ s: ["ID:10", "id:20", "Id:30"] });
    const res = df.select($df.col("s").str.extract("id:(\\d+)", { asciiCaseInsensitive: true }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["10", "20", "30"], "asciiCaseInsensitive: true with string pattern should match case-insensitively");
});

/** 48. asciiCaseInsensitive: false overriding RegExp /i */
test("48. asciiCaseInsensitive: false overriding RegExp /i", () => {
    const df = $df.dataFrame({ s: ["ID:10", "id:20", "Id:30"] });
    const res = df.select($df.col("s").str.extract(/id:(\d+)/i, { asciiCaseInsensitive: false }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, "20", null], "asciiCaseInsensitive: false should override RegExp /i flag");
});

/** 49. global: true still returns first match */
test("49. global: true still returns first match", () => {
    const df = $df.dataFrame({ s: ["id:10 id:20", "id:30", "none"] });
    const res = df.select($df.col("s").str.extract("id:(\\d+)", { global: true }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["10", "30", null], "global: true should still extract first match");
});

/** 50. Auto-appending /u for \p{...} without explicit flag */
test("50. Auto-appending /u for \\p{...} without explicit flag", () => {
    const df = $df.dataFrame({ s: ["a:1", "emoji:🚀", "none"] });
    const res = df.select($df.col("s").str.extract("emoji:(\\p{Extended_Pictographic})").alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, "🚀", null], "unicode property escape \\p{...} should auto-append /u flag");
});

/** 51. Negative groupIndex out of bounds (-3 on 2-group regex) returns null */
test("51. Negative groupIndex out of bounds (-3 on 2-group regex) returns null", () => {
    const df = $df.dataFrame({ s: ["id:100", "val:200"] });
    const res = df.select($df.col("s").str.extract(/(\w+):(\d+)/, { groupIndex: -3 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "negative out-of-bounds groupIndex -3 should return null");
});

/** 52. Optional unmatched named group returns null */
test("52. Optional unmatched named group returns null", () => {
    const df = $df.dataFrame({ s: ["abc-123", "abc"] });
    const res = df.select($df.col("s").str.extract(/abc(?:-(?<num>\d+))?/, { groupIndex: "num" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["123", null], "optional unmatched named group should return null");
});

/** 53. NaN groupIndex returns null */
test("53. NaN groupIndex returns null", () => {
    const df = $df.dataFrame({ s: ["id:100", "val:200"] });
    const res = df.select($df.col("s").str.extract(/(\w+):(\d+)/, { groupIndex: Number.NaN }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "NaN groupIndex should return null");
});

/** 54. Float groupIndex (1.9) truncates to 1 */
test("54. Float groupIndex (1.9) truncates to 1", () => {
    const df = $df.dataFrame({ s: ["id:100", "val:200"] });
    const res = df.select($df.col("s").str.extract(/(\w+):(\d+)/, { groupIndex: 1.9 }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["id", "val"], "float groupIndex 1.9 should truncate to 1");
});

/** 55. Prototype-key named group "toString" returns null */
test("55. Prototype-key named group \"toString\" returns null", () => {
    const df = $df.dataFrame({ s: ["id:100"] });
    const res = df.select($df.col("s").str.extract(/id:(?<id>\d+)/, { groupIndex: "toString" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null], "prototype-key named group 'toString' should return null");
});

/** 56. Prototype-key named group "constructor" returns null */
test("56. Prototype-key named group \"constructor\" returns null", () => {
    const df = $df.dataFrame({ s: ["id:100"] });
    const res = df.select($df.col("s").str.extract(/id:(?<id>\d+)/, { groupIndex: "constructor" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null], "prototype-key named group 'constructor' should return null");
});
