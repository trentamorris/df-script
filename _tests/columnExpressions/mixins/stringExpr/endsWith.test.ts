import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/endsWith.test.ts...");

/** 1. Basic matching and non-matching strings */
test("1. Basic matching and non-matching strings", () => {
    const df = $df.dataFrame({ s: ["apple", "pineapple", "banana", "grape"] });
    const res = df.select([$df.col("s").str.endsWith("apple").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, true, false, false], "basic match/miss should return expected booleans");
});

/** 2. Empty suffix matches every non-null string */
test("2. Empty suffix matches every non-null string", () => {
    const df = $df.dataFrame({ s: ["hello", "", "a", " "] });
    const res = df.select([$df.col("s").str.endsWith("").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, true, true, true], "empty suffix should match every non-null string");
});

/** 3. Empty source string with non-empty suffix */
test("3. Empty source string with non-empty suffix", () => {
    const df = $df.dataFrame({ s: ["", "a"] });
    const res = df.select([$df.col("s").str.endsWith("a").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [false, true], "empty source should not match non-empty suffix");
});

/** 4. Suffix longer than source string */
test("4. Suffix longer than source string", () => {
    const df = $df.dataFrame({ s: ["hi", "hello", "h"] });
    const res = df.select([$df.col("s").str.endsWith("hello!").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [false, false, false], "suffix longer than source should return false");
});

/** 5. Exact match where source equals suffix */
test("5. Exact match where source equals suffix", () => {
    const df = $df.dataFrame({ s: ["exact", "exact!", "exact "] });
    const res = df.select([$df.col("s").str.endsWith("exact").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, false, false], "exact match should return true only when equal");
});

/** 6. Case sensitivity */
test("6. Case sensitivity", () => {
    const df = $df.dataFrame({ s: ["file.TXT", "file.txt", "file.Txt"] });
    const res = df.select([$df.col("s").str.endsWith(".txt").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [false, true, false], "endsWith should be case sensitive");
});

/** 7. Regex metacharacters are treated literally */
test("7. Regex metacharacters are treated literally", () => {
    const df = $df.dataFrame({ s: ["a.b", "axb", "c[0]", "c0", "end$", "end", "a+b", "aab"] });
    assertDeepEqual(df.select([$df.col("s").str.endsWith(".b").alias("out")]).toDict()["out"], [true, false, false, false, false, false, false, false], "dot should be literal");
    assertDeepEqual(df.select([$df.col("s").str.endsWith("[0]").alias("out")]).toDict()["out"], [false, false, true, false, false, false, false, false], "brackets should be literal");
    assertDeepEqual(df.select([$df.col("s").str.endsWith("d$").alias("out")]).toDict()["out"], [false, false, false, false, true, false, false, false], "dollar should be literal");
    assertDeepEqual(df.select([$df.col("s").str.endsWith("a+b").alias("out")]).toDict()["out"], [false, false, false, false, false, false, true, false], "plus should be literal");
});

/** 8. Unicode characters */
test("8. Unicode characters", () => {
    const df = $df.dataFrame({ s: ["café", "naïve", "東京", "über"] });
    assertDeepEqual(df.select([$df.col("s").str.endsWith("fé").alias("out")]).toDict()["out"], [true, false, false, false], "accented suffix should match");
    assertDeepEqual(df.select([$df.col("s").str.endsWith("京").alias("out")]).toDict()["out"], [false, false, true, false], "CJK suffix should match");
});

/** 9. Emoji and surrogate pairs */
test("9. Emoji and surrogate pairs", () => {
    const df = $df.dataFrame({ s: ["hi 👋", "go 🚀", "bye", "👋"] });
    const res = df.select([$df.col("s").str.endsWith("👋").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, false, false, true], "emoji surrogate pair suffix should match");
});

/** 10. NFC vs NFD normalization sensitivity */
test("10. NFC vs NFD normalization sensitivity", () => {
    const nfc = "\u00e9"; // é
    const nfd = "e\u0301"; // e + combining acute accent
    const df = $df.dataFrame({ s: ["caf" + nfc, "caf" + nfd] });
    assertDeepEqual(df.select([$df.col("s").str.endsWith(nfc).alias("out")]).toDict()["out"], [true, false], "NFC suffix should only match NFC string");
    assertDeepEqual(df.select([$df.col("s").str.endsWith(nfd).alias("out")]).toDict()["out"], [false, true], "NFD suffix should only match NFD string");
});

/** 11. Null byte \0 in source and suffix */
test("11. Null byte \\0 in source and suffix", () => {
    const df = $df.dataFrame({ s: ["abc\0", "abc", "\0"] });
    const res = df.select([$df.col("s").str.endsWith("\0").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, false, true], "null byte suffix should match literally");
});

/** 12. Null and undefined rows propagate null */
test("12. Null and undefined rows propagate null", () => {
    const df = $df.dataFrame({ s: ["hello!", null, undefined, "world"] });
    const res = df.select([$df.col("s").str.endsWith("!").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, null, null, false], "null and undefined rows should propagate null");
});

/** 13. Null suffix coerced by String.prototype.endsWith to 'null' */
test("13. Null suffix coerced by String.prototype.endsWith to 'null'", () => {
    const df = $df.dataFrame({ s: ["is_null", "other", null] });
    const res = df.select([$df.col("s").str.endsWith(null as any).alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, false, null], "null suffix should be coerced to 'null' for non-null rows");
});

/** 14. Undefined suffix coerced by String.prototype.endsWith to 'undefined' */
test("14. Undefined suffix coerced by String.prototype.endsWith to 'undefined'", () => {
    const df = $df.dataFrame({ s: ["is_undefined", "other", null] });
    const res = df.select([$df.col("s").str.endsWith(undefined as any).alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, false, null], "undefined suffix should be coerced to 'undefined' for non-null rows");
});

/** 15. Non-string numeric and boolean columns coerced via String() */
test("15. Non-string numeric and boolean columns coerced via String()", () => {
    const df = $df.dataFrame({ n: [100, 105, 200, null], b: [true, false, null, true] });
    assertDeepEqual(df.select([$df.col("n").str.endsWith("0").alias("out")]).toDict()["out"], [true, false, true, null], "numbers should be coerced via String()");
    assertDeepEqual(df.select([$df.col("b").str.endsWith("ue").alias("out")]).toDict()["out"], [true, false, null, true], "booleans should be coerced via String()");
});

/** 16. 0-row DataFrame */
test("16. 0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select([$df.col("s").str.endsWith("a").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

/** 17. All-null DataFrame */
test("17. All-null DataFrame", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select([$df.col("s").str.endsWith("a").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "all-null DataFrame should return all nulls");
});

/** 18. All-empty strings DataFrame */
test("18. All-empty strings DataFrame", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    assertDeepEqual(df.select([$df.col("s").str.endsWith("a").alias("out")]).toDict()["out"], [false, false, false], "all-empty should return false for non-empty suffix");
    assertDeepEqual(df.select([$df.col("s").str.endsWith("").alias("out")]).toDict()["out"], [true, true, true], "all-empty should return true for empty suffix");
});

/** 19. Sliced DataFrame df.slice(1, 3) */
test("19. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js", "c.ts", "d.js"] });
    const res = df.slice(1, 3).select([$df.col("s").str.endsWith(".ts").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [false, true], "df.slice(1, 3) should evaluate only rows 1 and 2");
});

/** 20. Empty result from filter() */
test("20. Empty result from filter()", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js"] });
    const res = df.filter($df.col("s").str.endsWith(".py")).select([$df.col("s").str.endsWith(".ts").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [], "empty filter() result should return empty array");
});

/** 21. Empty result from df.slice(2, 2) */
test("21. Empty result from df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js", "c.ts"] });
    const res = df.slice(2, 2).select([$df.col("s").str.endsWith(".ts").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [], "empty df.slice(2, 2) should return empty array");
});

/** 22. Default column name without alias */
test("22. Default column name without alias", () => {
    const df = $df.dataFrame({ s: ["foo.ts", "bar.js"] });
    const out = df.select([$df.col("s").str.endsWith(".ts")]).toDict();
    assert("s" in out, "default column name should preserve source column name");
    assertDeepEqual(out["s"], [true, false], "default column values should match");
});

/** 23. Usage in withColumns */
test("23. Usage in withColumns", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js"] });
    const out = df.withColumns($df.col("s").str.endsWith(".ts").alias("isTs")).toDict();
    assertDeepEqual(out["s"], ["a.ts", "b.js"], "original column should be preserved");
    assertDeepEqual(out["isTs"], [true, false], "added column should contain endsWith results");
});

/** 24. Usage as filter predicate */
test("24. Usage as filter predicate", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js", "c.ts", null] });
    const res = df.filter($df.col("s").str.endsWith(".ts")).toDict()["s"];
    assertDeepEqual(res, ["a.ts", "c.ts"], "filter predicate should keep only matching rows");
});

/** 25. Usage with groupBy */
test("25. Usage with groupBy", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y", "y"],
        s: ["a.ts", "b.js", "c.ts", "d.ts"]
    });
    const res = df.groupBy("g").agg($df.col("s").str.endsWith(".ts").sum().alias("tsCount")).sort({ by: "g" }).toDict();
    assertDeepEqual(res["g"], ["x", "y"], "groupBy keys should be sorted");
    assertDeepEqual(res["tsCount"], [1, 2], "groupBy aggregation over endsWith should return numeric sum");
});

/** 26. Usage with .over() window */
test("26. Usage with .over() window", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        s: ["a.ts", "b.js", "c.js"]
    });
    const res = df.withColumns($df.col("s").str.endsWith(".ts").over("g").alias("isTs")).toDict()["isTs"];
    assertDeepEqual(res, [true, false, false], ".over() result on endsWith");
});

/** 27. Usage inside .arr.eval() */
test("27. Usage inside .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["a.ts", "b.js"], ["c.ts"], []] });
    const res = df.select([$df.col("arr").arr.eval($df.element().str.endsWith(".ts")).alias("out")]).toDict()["out"];
    assertDeepEqual(res, [[true, false], [true], []], ".arr.eval() should apply endsWith to each element");
});

/** 28. Chaining with .not() */
test("28. Chaining with .not()", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js", null] });
    const res = df.select([$df.col("s").str.endsWith(".ts").not().alias("notTs")]).toDict()["notTs"];
    assertDeepEqual(res, [false, true, null], "chaining .not() should negate booleans and preserve null");
});

/** 29. Idempotency across repeated evaluations */
test("29. Idempotency across repeated evaluations", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js", null] });
    const expr = $df.col("s").str.endsWith(".ts").alias("out");
    const r1 = df.select([expr]).toDict()["out"];
    const r2 = df.select([expr]).toDict()["out"];
    assertDeepEqual(r1, [true, false, null], "first evaluation should match expected");
    assertDeepEqual(r2, r1, "second evaluation should match first");
});

/** 30. Large dataset (10,000 rows) */
test("30. Large dataset (10,000 rows)", () => {
    const n = 10000;
    const data = new Array<string>(n);
    for (let i = 0; i < n; i++) {
        data[i] = i % 2 === 0 ? `file_${i}.ts` : `file_${i}.js`;
    }
    const df = $df.dataFrame({ s: data });
    const res = df.select([$df.col("s").str.endsWith(".ts").alias("out")]).toDict()["out"] as boolean[];
    assertEqual(res.length, n, "10k rows output length should be 10000");
    assertEqual(res[0], true, "row 0 should match .ts");
    assertEqual(res[1], false, "row 1 should not match .ts");
    assertEqual(res[9998], true, "row 9998 should match .ts");
    assertEqual(res[9999], false, "row 9999 should not match .ts");
});

/** 31. Lone UTF-16 surrogates */
test("31. Lone UTF-16 surrogates", () => {
    const df = $df.dataFrame({ s: ["a\uD800", "a\uDFFF", "abc", "\uD800\uDFFF"] });
    assertDeepEqual(df.select([$df.col("s").str.endsWith("\uD800").alias("out")]).toDict()["out"], [true, false, false, false], "lone high surrogate suffix should match only trailing \\uD800");
    assertDeepEqual(df.select([$df.col("s").str.endsWith("\uDFFF").alias("out")]).toDict()["out"], [false, true, false, true], "lone low surrogate suffix should match trailing \\uDFFF");
});

/** 32. ZWJ emoji sequence partial suffix match */
test("32. ZWJ emoji sequence partial suffix match", () => {
    const family = "👨‍👩‍👧";
    const girl = "👧";
    const df = $df.dataFrame({ s: [family, "hi " + family, "hi " + girl, "bye"] });
    assertDeepEqual(df.select([$df.col("s").str.endsWith(family).alias("out")]).toDict()["out"], [true, true, false, false], "full ZWJ emoji sequence suffix should match");
    assertDeepEqual(df.select([$df.col("s").str.endsWith(girl).alias("out")]).toDict()["out"], [true, true, true, false], "partial ZWJ emoji suffix should match trailing code point");
});

/** 33. Whitespace-only and CRLF suffixes */
test("33. Whitespace-only and CRLF suffixes", () => {
    const df = $df.dataFrame({ s: ["a  ", "a\r\n", "a\t", "a\n", "a"] });
    assertDeepEqual(df.select([$df.col("s").str.endsWith("  ").alias("out")]).toDict()["out"], [true, false, false, false, false], "double space suffix should match");
    assertDeepEqual(df.select([$df.col("s").str.endsWith("\r\n").alias("out")]).toDict()["out"], [false, true, false, false, false], "CRLF suffix should match");
    assertDeepEqual(df.select([$df.col("s").str.endsWith("\t").alias("out")]).toDict()["out"], [false, false, true, false, false], "tab suffix should match");
});

/** 34. ObjectType coercion (NaN, -Infinity, -0, BigInt, custom toString) */
test("34. ObjectType coercion (NaN, -Infinity, -0, BigInt, custom toString)", () => {
    const df = $df.dataFrame({
        v: [NaN, -Infinity, -0, 9007199254740993n, { toString: () => "foo.ts" }]
    });
    assertDeepEqual(df.select([$df.col("v").str.endsWith("NaN").alias("out")]).toDict()["out"], [true, false, false, false, false], "NaN should coerce to 'NaN'");
    assertDeepEqual(df.select([$df.col("v").str.endsWith("Infinity").alias("out")]).toDict()["out"], [false, true, false, false, false], "-Infinity should coerce to '-Infinity'");
    assertDeepEqual(df.select([$df.col("v").str.endsWith("0").alias("out")]).toDict()["out"], [false, false, true, false, false], "-0 should coerce to '0'");
    assertDeepEqual(df.select([$df.col("v").str.endsWith("993").alias("out")]).toDict()["out"], [false, false, false, true, false], "BigInt should coerce to its decimal string");
    assertDeepEqual(df.select([$df.col("v").str.endsWith(".ts").alias("out")]).toDict()["out"], [false, false, false, false, true], "object with toString should coerce via toString()");
});

/** 35. Chaining str.concat() -> str.endsWith() across the concatenation boundary */
test("35. Chaining str.concat() -> str.endsWith() across the concatenation boundary", () => {
    const df = $df.dataFrame({ a: ["foo", "bar", null], b: [".ts", ".js", ".ts"] });
    const res = df.select([$df.col("a").str.concat($df.col("b")).str.endsWith("oo.ts").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, false, null], "endsWith should match across concat boundary and propagate null");
});

/** 36. Boolean composition (.and() / .or()) with null propagation */
test("36. Boolean composition (.and() / .or()) with null propagation", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js", "c.py", null] });
    const isTs = $df.col("s").str.endsWith(".ts");
    const isJs = $df.col("s").str.endsWith(".js");
    assertDeepEqual(df.select([isTs.or(isJs).alias("out")]).toDict()["out"], [true, true, false, null], ".or() should combine endsWith predicates and propagate null");
    assertDeepEqual(df.select([isTs.and(isJs).alias("out")]).toDict()["out"], [false, false, false, null], ".and() should combine endsWith predicates and propagate null");
});

/** 37. Very long individual string (100k+ chars) with matching and non-matching suffix */
test("37. Very long individual string (100k+ chars) with matching and non-matching suffix", () => {
    const prefix = "x".repeat(100_000);
    const df = $df.dataFrame({ s: [prefix + ".ts", prefix + ".js"] });
    const res = df.select([$df.col("s").str.endsWith(".ts").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, false], "100k+ char strings should match and miss suffix accurately");
});

/** 38. RTL text suffix check */
test("38. RTL text suffix check", () => {
    const df = $df.dataFrame({ s: ["أهلاً مرحبا", "مرحبا بكم", "مرحبا"] });
    const res = df.select([$df.col("s").str.endsWith("مرحبا").alias("out")]).toDict()["out"];
    assertDeepEqual(res, [true, false, true], "RTL Arabic suffix should match accurately");
});

/** 39. Match at start or middle returns false; overlapping suffix returns true */
test("39. Match at start or middle returns false; overlapping suffix returns true", () => {
    const df = $df.dataFrame({ s: ["apple_pie", "my_apple_pie", "ababa", "abab"] });
    assertDeepEqual(
        df.select([$df.col("s").str.endsWith("apple").alias("out")]).toDict()["out"],
        [false, false, false, false],
        "prefix/infix matches should return false"
    );
    assertDeepEqual(
        df.select([$df.col("s").str.endsWith("aba").alias("out")]).toDict()["out"],
        [false, false, true, false],
        "overlapping suffix 'aba' in 'ababa' should return true"
    );
});

/** 40. Remaining regex metacharacters (*, ?, ^, (), |, {}, \) treated literally */
{
    const df = $df.dataFrame({ s: ["a*?", "^(x|y){1,2}\\", "plain"] });
    assertDeepEqual(
        df.select([$df.col("s").str.endsWith("*?").alias("out")]).toDict()["out"],
        [true, false, false],
        "*? should be literal"
    );
    assertDeepEqual(
        df.select([$df.col("s").str.endsWith("(x|y){1,2}\\").alias("out")]).toDict()["out"],
        [false, true, false],
        "(), |, {}, and \\ should be literal"
    );
}

/** 41. Chaining with .str.trim() and .str.toLowerCase() */
test("41. Chaining with .str.trim() and .str.toLowerCase()", () => {
    const df = $df.dataFrame({ s: ["  FILE.TS  ", "file.js ", null] });
    const res = df
        .select([$df.col("s").str.trim().str.toLowerCase().str.endsWith(".ts").alias("out")])
        .toDict()["out"];
    assertDeepEqual(res, [true, false, null], "chained trim + toLowerCase + endsWith");
});

/** 42. groupBy with .all() distinguishing true vs false groups */
test("42. groupBy with .all() distinguishing true vs false groups", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y", "y"],
        s: ["a.ts", "b.js", "c.ts", "d.ts"]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.endsWith(".ts").all().alias("allTs"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res["g"], ["x", "y"], "groupBy keys sorted");
    assertDeepEqual(res["allTs"], [false, true], "groupBy .all() distinguishes mixed vs all-true groups");
});
