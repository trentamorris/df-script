import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/extractGroups.test.ts...");

/** 1. Named capture groups */
test("1. Named capture groups", () => {
    const df = $df.dataFrame({ s: ["id:100-name:alice"] });
    const res = df.select($df.col("s").str.extractGroups(/(?<id>\d+)-(?<name>name:\w+)/).alias("out")).toDict().out as any[];
    assert(res[0] !== null, "named match should not be null");
    assertEqual(res[0].id, "100", "named group id");
    assertEqual(res[0].name, "name:alice", "named group name");
});

/** 2. Numbered capture groups */
test("2. Numbered capture groups", () => {
    const df = $df.dataFrame({ s: ["2026-12-24"] });
    const res = df.select($df.col("s").str.extractGroups(/(\d{4})-(\d{2})-(\d{2})/).alias("out")).toDict().out as any[];
    assertEqual(res[0]["0"], "2026-12-24", "full match at 0");
    assertEqual(res[0]["1"], "2026", "group 1");
    assertEqual(res[0]["2"], "12", "group 2");
    assertEqual(res[0]["3"], "24", "group 3");
});

/** 3. Unmatched optional group produces null */
test("3. Unmatched optional group produces null", () => {
    const df = $df.dataFrame({ s: ["foo"] });
    const res = df.select($df.col("s").str.extractGroups(/^(?<head>foo)(?:-(?<tail>\w+))?$/).alias("out")).toDict().out as any[];
    assertEqual(res[0].head, "foo", "matched head group");
    assertEqual(res[0].tail, null, "unmatched optional named group should be null");
    assertEqual(res[0]["2"], null, "unmatched optional numbered group should be null");
});

/** 4. No match returns null */
test("4. No match returns null", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const res = df.select($df.col("s").str.extractGroups(/(\d+)/).alias("out")).toDict().out as any[];
    assertEqual(res[0], null, "non-matching row should return null");
});

/** 5. Pattern with no capture groups returns full match only */
test("5. Pattern with no capture groups returns full match only", () => {
    const df = $df.dataFrame({ s: ["hello 42 world"] });
    const res = df.select($df.col("s").str.extractGroups(/\d+/).alias("out")).toDict().out as any[];
    assert(res[0] !== null, "match with no capture groups should not be null");
    assertEqual(res[0]["0"], "42", "full match at key 0");
    assertDeepEqual(Object.keys(res[0]), ["0"], "only key 0 should be enumerable");
});

/** 6. RegExp with /g flag and pre-set lastIndex resets properly */
test("6. RegExp with /g flag and pre-set lastIndex resets properly", () => {
    const re = /(?<n>\d+)/g;
    re.lastIndex = 10;
    const df = $df.dataFrame({ s: ["a1 b2", "c3 d4"] });
    const res = df.select($df.col("s").str.extractGroups(re).alias("out")).toDict().out as any[];
    assertEqual(res[0].n, "1", "first row should match from start despite lastIndex");
    assertEqual(res[1].n, "3", "second row should match from start");
});

/** 7. RegExp with /y sticky flag and pre-set lastIndex */
test("7. RegExp with /y sticky flag and pre-set lastIndex", () => {
    const re = /(?<w>[a-z]+)/y;
    re.lastIndex = 5;
    const df = $df.dataFrame({ s: ["abc", "123"] });
    const res = df.select($df.col("s").str.extractGroups(re).alias("out")).toDict().out as any[];
    assertEqual(res[0].w, "abc", "sticky regex should reset lastIndex");
    assertEqual(res[1], null, "non-matching sticky row should be null");
});

/** 8. RegExp with /i case-insensitive flag */
test("8. RegExp with /i case-insensitive flag", () => {
    const df = $df.dataFrame({ s: ["HELLO world"] });
    const res = df.select($df.col("s").str.extractGroups(/(?<greet>hello)/i).alias("out")).toDict().out as any[];
    assertEqual(res[0].greet, "HELLO", "case-insensitive flag should match");
});

/** 9. RegExp with /m multiline flag */
test("9. RegExp with /m multiline flag", () => {
    const df = $df.dataFrame({ s: ["first\nsecond\nthird"] });
    const res = df.select($df.col("s").str.extractGroups(/^(?<line>second)$/m).alias("out")).toDict().out as any[];
    assertEqual(res[0].line, "second", "multiline flag should match start of line");
});

/** 10. RegExp with /s dotAll flag */
test("10. RegExp with /s dotAll flag", () => {
    const df = $df.dataFrame({ s: ["a\nb"] });
    const res = df.select($df.col("s").str.extractGroups(/a(?<mid>.)b/s).alias("out")).toDict().out as any[];
    assertEqual(res[0].mid, "\n", "dotAll flag should match newline");
});

/** 11. RegExp with /u unicode flag */
test("11. RegExp with /u unicode flag", () => {
    const df = $df.dataFrame({ s: ["rocket 🚀 end"] });
    const res = df.select($df.col("s").str.extractGroups(/(?<emoji>\p{Extended_Pictographic})/u).alias("out")).toDict().out as any[];
    assertEqual(res[0].emoji, "🚀", "unicode flag should match emoji property");
});

/** 12. Invalid regex string returns null */
test("12. Invalid regex string returns null", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.extractGroups("[unclosed").alias("out")).toDict().out as any[];
    assertEqual(res[0], null, "invalid regex string should return null");
});

/** 13. Empty source string */
test("13. Empty source string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.extractGroups(/^(?<empty>)$/).alias("out")).toDict().out as any[];
    assertEqual(res[0].empty, "", "empty string should match empty anchor pattern");
});

/** 14. Null and undefined rows */
test("14. Null and undefined rows", () => {
    const df = $df.dataFrame({ s: [null, undefined, "k=v"] });
    const res = df.select($df.col("s").str.extractGroups(/(?<k>\w+)=(?<v>\w+)/).alias("out")).toDict().out as any[];
    assertEqual(res[0], null, "null row returns null");
    assertEqual(res[1], null, "undefined row returns null");
    assertEqual(res[2].k, "k", "valid row extracts key");
});

/** 15. Null pattern */
test("15. Null pattern", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.extractGroups(null as any).alias("out")).toDict().out as any[];
    assertEqual(res[0], null, "null pattern returns null");
});

/** 16. Undefined pattern */
test("16. Undefined pattern", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.extractGroups(undefined as any).alias("out")).toDict().out as any[];
    assertEqual(res[0], null, "undefined pattern returns null");
});

/** 17. Unicode, emoji, astral code points, RTL, null bytes, CRLF */
test("17. Unicode, emoji, astral code points, RTL, null bytes, CRLF", () => {
    const df = $df.dataFrame({ s: ["\u0000مرحبا\r\n𝕏🚀"] });
    const res = df.select($df.col("s").str.extractGroups(/\u0000(?<rtl>[^\r]+)\r\n(?<astral>𝕏🚀)/).alias("out")).toDict().out as any[];
    assertEqual(res[0].rtl, "مرحبا", "should capture RTL text before CRLF");
    assertEqual(res[0].astral, "𝕏🚀", "should capture astral code points and emoji");
});

/** 18. 0-row DataFrame */
test("18. 0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.extractGroups(/(\w+)/).alias("out")).toDict().out as any[];
    assertDeepEqual(res, [], "0-row DataFrame should produce empty column");
});

/** 19. All-null rows */
test("19. All-null rows", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select($df.col("s").str.extractGroups(/(\w+)/).alias("out")).toDict().out as any[];
    assertDeepEqual(res, [null, null, null], "all-null rows should produce all nulls");
});

/** 20. All-empty rows */
test("20. All-empty rows", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.extractGroups(/(\w+)/).alias("out")).toDict().out as any[];
    assertDeepEqual(res, [null, null, null], "all-empty rows should produce all nulls for \\w+");
});

/** 21. df.slice(1, 3) */
test("21. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2", "c:3", "d:4"] });
    const res = df.slice(1, 3).select($df.col("s").str.extractGroups(/(?<k>[a-z]):(?<v>\d)/).alias("out")).toDict().out as any[];
    assertEqual(res.length, 2, "sliced length should be 2");
    assertEqual(res[0].k, "b", "first sliced row key");
    assertEqual(res[1].k, "c", "second sliced row key");
});

/** 22. Empty filter() */
test("22. Empty filter()", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2"] });
    const res = df.filter($df.col("s").eq("none")).select($df.col("s").str.extractGroups(/(\w+)/).alias("out")).toDict().out as any[];
    assertDeepEqual(res, [], "empty filtered DataFrame should produce empty array");
});

/** 23. Empty df.slice(2, 2) */
test("23. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2", "c:3"] });
    const res = df.slice(2, 2).select($df.col("s").str.extractGroups(/(\w+)/).alias("out")).toDict().out as any[];
    assertDeepEqual(res, [], "empty slice should produce empty array");
});

/** 24. Default column name preserved */
test("24. Default column name preserved", () => {
    const df = $df.dataFrame({ s: ["x=9"] });
    const dict = df.select($df.col("s").str.extractGroups(/(?<k>\w+)=(?<v>\d+)/)).toDict() as any;
    assert(Object.prototype.hasOwnProperty.call(dict, "s"), "default column name should remain s");
    assertEqual(dict.s[0].v, "9", "default column value extracted");
});

/** 25. withColumns */
test("25. withColumns", () => {
    const df = $df.dataFrame({ s: ["u1:admin", "u2:guest"] });
    const res = df.withColumns($df.col("s").str.extractGroups(/(?<u>u\d+):(?<r>\w+)/).alias("parsed")).toDict() as any;
    assertEqual(res.s[0], "u1:admin", "original column preserved");
    assertEqual(res.parsed[0].r, "admin", "new column row 0");
    assertEqual(res.parsed[1].r, "guest", "new column row 1");
});

/** 26. filter using extractGroups */
test("26. filter using extractGroups", () => {
    const df = $df.dataFrame({ s: ["ok:1", "bad", "ok:2"] });
    const res = df.filter($df.col("s").str.extractGroups(/(?<tag>ok):\d+/).isNull().not()).toDict().s as string[];
    assertDeepEqual(res, ["ok:1", "ok:2"], "filter should keep only matching rows");
});

/** 27. groupBy with extracted group field */
test("27. groupBy with extracted group field", () => {
    const df = $df.dataFrame({ s: ["a:1", "b:2", "a:3"] });
    const res = df
        .withColumns($df.col("s").str.extractGroups(/(?<g>[a-z]):\d+/).struct.field("g").alias("g"))
        .groupBy("g")
        .agg($df.col("s").first().alias("first_s"))
        .sort({ by: "g" })
        .toDict() as any;
    assertDeepEqual(res.g, ["a", "b"], "grouped keys sorted");
    assertDeepEqual(res.first_s, ["a:1", "b:2"], "grouped first values");
});

/** 28. Window expression .over() */
test("28. Window expression .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], s: ["k=1", "k=2", "k=3"] });
    const res = df.select($df.col("s").str.extractGroups(/k=(?<v>\d)/).struct.field("v").first().over("g").alias("out")).toDict().out as string[];
    assertDeepEqual(res, ["1", "1", "3"], "over() should broadcast first extracted value per partition");
});

/** 29. Inside .arr.eval() */
test("29. Inside .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["a=1", "b=2"], ["c=3"]] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.extractGroups(/(?<k>[a-z])=(?<v>\d)/)).alias("out")).toDict().out as any[];
    assertEqual(res[0][0].k, "a", "arr.eval row 0 elem 0");
    assertEqual(res[0][1].v, "2", "arr.eval row 0 elem 1");
    assertEqual(res[1][0].k, "c", "arr.eval row 1 elem 0");
});

/** 30. Chaining with .struct.field() */
test("30. Chaining with .struct.field()", () => {
    const df = $df.dataFrame({ s: ["user@example.com", "invalid"] });
    const res = df.select($df.col("s").str.extractGroups(/(?<user>\w+)@(?<domain>[\w.]+)/).struct.field("domain").alias("domain")).toDict().domain as any[];
    assertDeepEqual(res, ["example.com", null], "chaining struct.field should extract domain or null");
});

/** 31. Idempotency across repeated calls */
test("31. Idempotency across repeated calls", () => {
    const re = /(?<k>[a-z]+):(?<v>\d+)/g;
    const df = $df.dataFrame({ s: ["foo:1", "bar:2"] });
    const col = $df.col("s").str.extractGroups(re).struct.field("v").alias("v");
    const r1 = df.select(col).toDict().v;
    const r2 = df.select(col).toDict().v;
    assertDeepEqual(r1, r2, "repeated evaluations should be identical");
});

/** 32. Large input */
test("32. Large input", () => {
    const n = 2000;
    const rows = Array.from({ length: n }, (_, i) => `item_${i}=${i * 2}`);
    const df = $df.dataFrame({ s: rows });
    const res = df.select($df.col("s").str.extractGroups(/item_(?<id>\d+)=(?<val>\d+)/).alias("out")).toDict().out as any[];
    assertEqual(res.length, n, "large input length preserved");
    assertEqual(res[0].id, "0", "first row id");
    assertEqual(res[n - 1].val, String((n - 1) * 2), "last row val");
});

/** 33. asciiCaseInsensitive: true with string pattern */
test("33. asciiCaseInsensitive: true with string pattern", () => {
    const df = $df.dataFrame({ s: ["HELLO world"] });
    const res = df.select($df.col("s").str.extractGroups("(?<greet>hello)", { asciiCaseInsensitive: true }).alias("out")).toDict().out as any[];
    assert(res[0] !== null, "case-insensitive string pattern should match");
    assertEqual(res[0].greet, "HELLO", "case-insensitive string pattern should capture original casing");
});

/** 34. asciiCaseInsensitive: false overriding RegExp /i */
test("34. asciiCaseInsensitive: false overriding RegExp /i", () => {
    const df = $df.dataFrame({ s: ["HELLO", "hello"] });
    const res = df.select($df.col("s").str.extractGroups(/(?<greet>hello)/i, { asciiCaseInsensitive: false }).alias("out")).toDict().out as any[];
    assertEqual(res[0], null, "asciiCaseInsensitive: false should override /i and fail on uppercase");
    assertEqual(res[1].greet, "hello", "asciiCaseInsensitive: false should still match exact lowercase");
});

/** 35. global: true still returns only first match */
test("35. global: true still returns only first match", () => {
    const df = $df.dataFrame({ s: ["a1 b2 c3"] });
    const res = df.select($df.col("s").str.extractGroups("(?<n>\\d+)", { global: true }).alias("out")).toDict().out as any[];
    assert(res[0] !== null, "global: true should still match");
    assertEqual(res[0].n, "1", "global: true should return only the first match");
    assertEqual(res[0]["0"], "1", "full match at key 0 should be first match");
});

/** 36. Valid string pattern */
test("36. Valid string pattern", () => {
    const df = $df.dataFrame({ s: ["key=value"] });
    const res = df.select($df.col("s").str.extractGroups("(?<k>\\w+)=(?<v>\\w+)").alias("out")).toDict().out as any[];
    assert(res[0] !== null, "valid string pattern should match");
    assertEqual(res[0].k, "key", "valid string pattern named group k");
    assertEqual(res[0].v, "value", "valid string pattern named group v");
});

/** 37. Auto-/u for unicode property escape string pattern without /u */
test("37. Auto-/u for unicode property escape string pattern without /u", () => {
    const df = $df.dataFrame({ s: ["123 abc 456"] });
    const res = df.select($df.col("s").str.extractGroups("(?<word>\\p{Letter}+)").alias("out")).toDict().out as any[];
    assert(res[0] !== null, "unicode property escape string pattern should auto-enable /u and match");
    assertEqual(res[0].word, "abc", "auto-/u should capture letter sequence");
});

/** 38. Null-prototype match object */
test("38. Null-prototype match object", () => {
    const df = $df.dataFrame({ s: ["id=42"] });
    const res = df.select($df.col("s").str.extractGroups(/(?<id>\d+)/).alias("out")).toDict().out as any[];
    assert(res[0] !== null, "match object should not be null");
    assertEqual(Object.getPrototypeOf(res[0]), null, "match object should have null prototype");
});

/** 39. Non-enumerable _index and _length metadata */
test("39. Non-enumerable _index and _length metadata", () => {
    const df = $df.dataFrame({ s: ["xx123yy"] });
    const res = df.select($df.col("s").str.extractGroups(/\d+/).alias("out")).toDict().out as any[];
    assert(res[0] !== null, "match object should not be null");
    assertEqual(res[0]._index, "2", "_index metadata should reflect match start index");
    assertEqual(res[0]._length, 1, "_length metadata should reflect match array length");
    assertEqual(Object.prototype.propertyIsEnumerable.call(res[0], "_index"), false, "_index should be non-enumerable");
    assertEqual(Object.prototype.propertyIsEnumerable.call(res[0], "_length"), false, "_length should be non-enumerable");
});
