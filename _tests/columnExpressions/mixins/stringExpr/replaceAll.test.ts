import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/replaceAll.test.ts...");

/** 1. Basic string literal replacement of all occurrences */
test("1. Basic string literal replacement of all occurrences", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "banana"] });
    const res = df.select($df.col("s").str.replaceAll("a", "@").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["DFScript is @wesome!", "b@n@n@"], "replaceAll basic string failed");
});

/** 2. Basic RegExp replacement with global and ignoreCase flags */
test("2. Basic RegExp replacement with global and ignoreCase flags", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "EEEeee"] });
    const res = df.select($df.col("s").str.replaceAll(/E/gi, "3").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["DFScript is aw3som3!", "333333"], "replaceAll regex gi failed");
});

/** 3. RegExp without global flag still replaces all occurrences */
test("3. RegExp without global flag still replaces all occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a", "b-b"] });
    const res = df.select($df.col("s").str.replaceAll(/a/, "x").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["x-x-x", "b-b"], "replaceAll non-global regex should replace all");
});

/** 4. Null and undefined values propagate as null */
test("4. Null and undefined values propagate as null", () => {
    const df = $df.dataFrame({ s: ["hello", null, undefined, "world"] });
    const res = df.select($df.col("s").str.replaceAll("l", "L").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["heLLo", null, null, "worLd"], "replaceAll null/undefined propagation failed");
});

/** 5. All-null column stays all-null */
test("5. All-null column stays all-null", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.replaceAll("a", "b").alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "replaceAll all-null failed");
});

/** 6. Empty DataFrame produces empty output */
test("6. Empty DataFrame produces empty output", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.replaceAll("a", "b").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "replaceAll empty DataFrame failed");
});

/** 7. Empty input string stays empty when pattern does not match */
test("7. Empty input string stays empty when pattern does not match", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.replaceAll("a", "b").alias("out")).toDict()["out"];
    assertDeepEqual(res, [""], "replaceAll empty string non-matching failed");
});

/** 8. Empty string pattern inserts replacement at every boundary */
test("8. Empty string pattern inserts replacement at every boundary", () => {
    const df = $df.dataFrame({ s: ["ab", ""] });
    const res = df.select($df.col("s").str.replaceAll("", "-").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["-a-b-", "-"], "replaceAll empty pattern failed");
});

/** 9. Replacement with empty string deletes all matches */
test("9. Replacement with empty string deletes all matches", () => {
    const df = $df.dataFrame({ s: ["a1b2c3", "123"] });
    const res = df.select($df.col("s").str.replaceAll(/\d/g, "").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["abc", ""], "replaceAll deletion failed");
});

/** 10. Pattern with no matches leaves strings unchanged */
test("10. Pattern with no matches leaves strings unchanged", () => {
    const df = $df.dataFrame({ s: ["hello", "world"] });
    const res = df.select($df.col("s").str.replaceAll("z", "Z").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["hello", "world"], "replaceAll no-match failed");
});

/** 11. Regex special characters in literal mode are escaped */
test("11. Regex special characters in literal mode are escaped", () => {
    const df = $df.dataFrame({ s: ["a.b.c", "axbxc", "1+2+3", "(test)+(test)"] });
    const res1 = df.select($df.col("s").str.replaceAll(".", "-", { literal: true }).alias("out")).toDict()["out"];
    assertDeepEqual(res1, ["a-b-c", "axbxc", "1+2+3", "(test)+(test)"], "replaceAll literal dot failed");
    const res2 = df.select($df.col("s").str.replaceAll("+", " plus ", { literal: true }).alias("out")).toDict()["out"];
    assertDeepEqual(res2, ["a.b.c", "axbxc", "1 plus 2 plus 3", "(test) plus (test)"], "replaceAll literal plus failed");
});

/** 12. Regex special characters in regex mode act as regex */
test("12. Regex special characters in regex mode act as regex", () => {
    const df = $df.dataFrame({ s: ["a1b2", "axb"] });
    const res = df.select($df.col("s").str.replaceAll(".", "X").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["XXXX", "XXX"], "replaceAll regex dot failed");
});

/** 13. Literal mode disables $ capture expansion in replacement */
test("13. Literal mode disables $ capture expansion in replacement", () => {
    const df = $df.dataFrame({ s: ["foo foo"] });
    const res = df.select($df.col("s").str.replaceAll("foo", "$&-$1", { literal: true }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["$&-$1 $&-$1"], "replaceAll literal replacement should not expand $");
});

/** 14. Numbered capture groups ($1, $2) in regex replacement */
test("14. Numbered capture groups ($1, $2) in regex replacement", () => {
    const df = $df.dataFrame({ s: ["2024-01 and 2025-12"] });
    const res = df.select($df.col("s").str.replaceAll(/(\d{4})-(\d{2})/g, "$2/$1").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["01/2024 and 12/2025"], "replaceAll numbered capture groups failed");
});

/** 15. Whole-match placeholder ($&) in replacement */
test("15. Whole-match placeholder ($&) in replacement", () => {
    const df = $df.dataFrame({ s: ["cat and dog"] });
    const res = df.select($df.col("s").str.replaceAll(/\b(cat|dog)\b/g, "[$&]").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["[cat] and [dog]"], "replaceAll $& placeholder failed");
});

/** 16. Named capture groups ($<name>) in regex replacement */
test("16. Named capture groups ($<name>) in regex replacement", () => {
    const df = $df.dataFrame({ s: ["john:30 jane:25"] });
    const res = df.select($df.col("s").str.replaceAll(/(?<name>\w+):(?<age>\d+)/g, "$<age>=$<name>").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["30=john 25=jane"], "replaceAll named capture groups failed");
});

/** 17. Callback function replacement */
test("17. Callback function replacement", () => {
    const df = $df.dataFrame({ s: ["a1 b2 c3"] });
    const res = df.select(
        $df.col("s").str.replaceAll(/\d+/g, (m) => String(Number(m) * 10)).alias("out")
    ).toDict()["out"];
    assertDeepEqual(res, ["a10 b20 c30"], "replaceAll callback failed");
});

/** 18. Callback replacement with capture groups */
test("18. Callback replacement with capture groups", () => {
    const df = $df.dataFrame({ s: ["x=1, y=2"] });
    const res = df.select(
        $df.col("s").str.replaceAll(/(\w+)=(\d+)/g, (_m, k, v) => `${String(k).toUpperCase()}:${v}`).alias("out")
    ).toDict()["out"];
    assertDeepEqual(res, ["X:1, Y:2"], "replaceAll callback with captures failed");
});

/** 19. Non-overlapping replacement semantics */
test("19. Non-overlapping replacement semantics", () => {
    const df = $df.dataFrame({ s: ["aaaa", "aaa"] });
    const res = df.select($df.col("s").str.replaceAll("aa", "b").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["bb", "ba"], "replaceAll non-overlapping failed");
});

/** 20. Unicode and emoji replacement */
test("20. Unicode and emoji replacement", () => {
    const df = $df.dataFrame({ s: ["café résumé café", "hi 🚀 bye 🚀"] });
    const res1 = df.select($df.col("s").str.replaceAll("café", "tea").alias("out")).toDict()["out"];
    assertDeepEqual(res1, ["tea résumé tea", "hi 🚀 bye 🚀"], "replaceAll unicode failed");
    const res2 = df.select($df.col("s").str.replaceAll("🚀", "✨").alias("out")).toDict()["out"];
    assertDeepEqual(res2, ["café résumé café", "hi ✨ bye ✨"], "replaceAll emoji failed");
});

/** 21. Whitespace and multiline string replacement */
test("21. Whitespace and multiline string replacement", () => {
    const df = $df.dataFrame({ s: ["a\nb\nc", "a   b\tc"] });
    const res1 = df.select($df.col("s").str.replaceAll(/\s+/g, " ").alias("out")).toDict()["out"];
    assertDeepEqual(res1, ["a b c", "a b c"], "replaceAll whitespace failed");
});

/** 22. Chained replaceAll calls */
test("22. Chained replaceAll calls", () => {
    const df = $df.dataFrame({ s: ["a-b-c"] });
    const res = df.select(
        $df.col("s").str.replaceAll("a", "1").str.replaceAll("b", "2").str.replaceAll("c", "3").alias("out")
    ).toDict()["out"];
    assertDeepEqual(res, ["1-2-3"], "replaceAll chaining failed");
});

/** 23. Works inside withColumns while preserving other columns */
test("23. Works inside withColumns while preserving other columns", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["foo-bar", "baz-qux"] });
    const res = df.withColumns($df.col("s").str.replaceAll("-", "_").alias("clean")).toDicts();
    assertEqual(res.length, 2, "withColumns length mismatch");
    assertEqual(res[0].id, 1, "withColumns id preserved");
    assertEqual(res[0].s, "foo-bar", "withColumns original column preserved");
    assertEqual(res[0].clean, "foo_bar", "withColumns clean[0] mismatch");
    assertEqual(res[1].clean, "baz_qux", "withColumns clean[1] mismatch");
});

/** 24. Works inside groupBy after sort */
test("24. Works inside groupBy after sort", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], s: ["x-x", "y-y", "z-z"] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.replaceAll("-", ":").first().alias("firstVal"))
        .sort({ by: "g" })
        .toDicts();
    assertEqual(res.length, 2, "groupBy length mismatch");
    assertEqual(res[0].g, "a", "groupBy first group mismatch");
    assertEqual(res[0].firstVal, "y:y", "groupBy first group val mismatch");
    assertEqual(res[1].g, "b", "groupBy second group mismatch");
    assertEqual(res[1].firstVal, "x:x", "groupBy second group val mismatch");
});

/** 25. Null replacement leaves original string unchanged via ?? str fallback */
test("25. Null replacement leaves original string unchanged via ?? str fallback", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.replaceAll("a", null as any).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["abc"], "replaceAll null replacement should keep original string");
});

/** 26. Invalid regex string does not crash (returns original string) */
test("26. Invalid regex string does not crash (returns original string)", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.replaceAll("[unclosed", "X").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["abc"], "replaceAll invalid regex should keep original string");
});

/** 27. Output preserves row count and alias name */
test("27. Output preserves row count and alias name", () => {
    const df = $df.dataFrame({ s: ["one", "two", "three"] });
    const out = df.select($df.col("s").str.replaceAll("e", "E").alias("renamed"));
    assert(out.height === 3, "replaceAll row count should be 3");
    assertDeepEqual(out.columns, ["renamed"], "replaceAll column alias mismatch");
});

/** 28. Sticky /y regex with pre-set lastIndex */
test("28. Sticky /y regex with pre-set lastIndex", () => {
    const re = /a/gy;
    re.lastIndex = 2;
    const df = $df.dataFrame({ s: ["aaab", "aba"] });
    const res = df.select($df.col("s").str.replaceAll(re, "X").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["XXXb", "XbX"], "replaceAll sticky /y with pre-set lastIndex failed");
});

/** 29. Multiline /m flag anchors match per line */
test("29. Multiline /m flag anchors match per line", () => {
    const df = $df.dataFrame({ s: ["a\nb\nc", "x\ny"] });
    const res = df.select($df.col("s").str.replaceAll(/^/gm, ">").alias("out")).toDict()["out"];
    assertDeepEqual(res, [">a\n>b\n>c", ">x\n>y"], "replaceAll multiline /m failed");
});

/** 30. DotAll /s flag allows dot to match newlines */
test("30. DotAll /s flag allows dot to match newlines", () => {
    const df = $df.dataFrame({ s: ["a\nb", "c\nd"] });
    const res = df.select($df.col("s").str.replaceAll(/./gs, "X").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["XXX", "XXX"], "replaceAll dotAll /s failed");
});

/** 31. Case-insensitive /i flag replaces mixed case */
test("31. Case-insensitive /i flag replaces mixed case", () => {
    const df = $df.dataFrame({ s: ["AbC aBc ABC", "abc"] });
    const res = df.select($df.col("s").str.replaceAll(/abc/gi, "X").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["X X X", "X"], "replaceAll /i flag failed");
});

/** 32. $$ replacement token outputs literal dollar sign */
test("32. $$ replacement token outputs literal dollar sign", () => {
    const df = $df.dataFrame({ s: ["10 and 20"] });
    const res = df.select($df.col("s").str.replaceAll(/\d+/g, "$$$&").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["$10 and $20"], "replaceAll $$ token failed");
});

/** 33. $` replacement token inserts preceding substring */
test("33. $` replacement token inserts preceding substring", () => {
    const df = $df.dataFrame({ s: ["a-b-c"] });
    const res = df.select($df.col("s").str.replaceAll(/-/g, "[$`]").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a[a]b[a-b]c"], "replaceAll $` token failed");
});

/** 34. $' replacement token inserts following substring */
test("34. $' replacement token inserts following substring", () => {
    const df = $df.dataFrame({ s: ["a-b-c"] });
    const res = df.select($df.col("s").str.replaceAll(/-/g, "[$']").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a[b-c]b[c]c"], "replaceAll $' token failed");
});

/** 35. Lone surrogate characters are preserved and replaced cleanly */
test("35. Lone surrogate characters are preserved and replaced cleanly", () => {
    const df = $df.dataFrame({ s: ["a\uD800b\uD800c"] });
    const res = df.select($df.col("s").str.replaceAll("\uD800", "-").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a-b-c"], "replaceAll lone surrogate failed");
});

/** 36. Null byte replacement */
test("36. Null byte replacement", () => {
    const df = $df.dataFrame({ s: ["a\0b\0c"] });
    const res = df.select($df.col("s").str.replaceAll("\0", "|").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a|b|c"], "replaceAll null byte failed");
});

/** 37. RTL text replacement */
test("37. RTL text replacement", () => {
    const df = $df.dataFrame({ s: ["مرحبا عالم مرحبا"] });
    const res = df.select($df.col("s").str.replaceAll("مرحبا", "أهلاً").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["أهلاً عالم أهلاً"], "replaceAll RTL text failed");
});

/** 38. Non-string ObjectType values are coerced to string */
test("38. Non-string ObjectType values are coerced to string", () => {
    const df = $df.dataFrame({ s: [{ toString: () => "foo-bar" }, { toString: () => "baz-qux" }] });
    const res = df.select($df.col("s").str.replaceAll("-", "_").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["foo_bar", "baz_qux"], "replaceAll ObjectType coercion failed");
});

/** 39. Works inside .arr.eval() */
test("39. Works inside .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["a-1", "b-2"], ["c-3"]] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.replaceAll("-", ":")).alias("out")).toDict()["out"];
    assertDeepEqual(res, [["a:1", "b:2"], ["c:3"]], "replaceAll inside arr.eval failed");
});

/** 40. Works inside .over() window expression */
test("40. Works inside .over() window expression", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], s: ["x-1", "y-2", "z-3"] });
    const res = df
        .withColumns($df.col("s").str.replaceAll("-", "_").over("g").alias("out"))
        .sort({ by: "g" })
        .toDicts();
    assertEqual(res.length, 3, "replaceAll .over() length mismatch");
    assertEqual(res[0].out, "y_2", "replaceAll .over() group a mismatch");
    assertEqual(res[1].out, "x_1", "replaceAll .over() group b[0] mismatch");
    assertEqual(res[2].out, "z_3", "replaceAll .over() group b[1] mismatch");
});

/** 41. Works on $df.lit() */
test("41. Works on $df.lit()", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.select($df.lit("a-b-c").str.replaceAll("-", ":").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a:b:c"], "replaceAll on $df.lit() failed");
});

/** 42. Works on df.slice(1, 3) */
test("42. Works on df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a-a", "b-b", "c-c", "d-d", "e-e"] });
    const res = df.slice(1, 3).select($df.col("s").str.replaceAll("-", "_").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["b_b", "c_c"], "replaceAll on df.slice(1, 3) failed");
});

/** 43. Works on empty slice */
test("43. Works on empty slice", () => {
    const df = $df.dataFrame({ s: ["a-a", "b-b"] });
    const res = df.slice(0, 0).select($df.col("s").str.replaceAll("-", "_").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "replaceAll on empty slice failed");
});

/** 44. Works on empty filter result */
test("44. Works on empty filter result", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["a-a", "b-b"] });
    const res = df.filter($df.col("id").gt(999)).select($df.col("s").str.replaceAll("-", "_").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "replaceAll on empty filter failed");
});

/** 45. Large string replacement */
test("45. Large string replacement", () => {
    const big = "a-".repeat(5000);
    const expected = "a_".repeat(5000);
    const df = $df.dataFrame({ s: [big] });
    const res = df.select($df.col("s").str.replaceAll("-", "_").alias("out")).toDict()["out"];
    assertEqual(res[0], expected, "replaceAll large string failed");
});

/** 46. 10k rows performance and correctness */
test("46. 10k rows performance and correctness", () => {
    const n = 10000;
    const data = new Array<string>(n);
    for (let i = 0; i < n; i++) data[i] = `row-${i}-val`;
    const df = $df.dataFrame({ s: data });
    const res = df.select($df.col("s").str.replaceAll("-", "_").alias("out")).toDict()["out"];
    assertEqual(res.length, n, "replaceAll 10k rows length mismatch");
    assertEqual(res[0], "row_0_val", "replaceAll 10k rows first row mismatch");
    assertEqual(res[n - 1], `row_${n - 1}_val`, "replaceAll 10k rows last row mismatch");
});

/** 47. Immutability: original DataFrame is unchanged */
test("47. Immutability: original DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["a-b", "c-d"] });
    const out = df.select($df.col("s").str.replaceAll("-", "_").alias("out"));
    assertDeepEqual(df.toDict()["s"], ["a-b", "c-d"], "replaceAll mutated original DataFrame");
    assertDeepEqual(out.toDict()["out"], ["a_b", "c_d"], "replaceAll output mismatch");
});

/** 48. Duplicate input rows are all replaced independently */
test("48. Duplicate input rows are all replaced independently", () => {
    const df = $df.dataFrame({ s: ["dup-x", "dup-x", "dup-x"] });
    const res = df.select($df.col("s").str.replaceAll("-", "+").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["dup+x", "dup+x", "dup+x"], "replaceAll duplicate inputs failed");
});

/** 49. Null pattern propagates as null */
test("49. Null pattern propagates as null", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const res = df.select($df.col("s").str.replaceAll(null as any, "X").alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "replaceAll null pattern should propagate as null");
});

/** 50. Undefined pattern propagates as null */
test("50. Undefined pattern propagates as null", () => {
    const df = $df.dataFrame({ s: ["abc", null] });
    const res = df.select($df.col("s").str.replaceAll(undefined as any, "X").alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null], "replaceAll undefined pattern should propagate as null");
});

/** 51. Stateful /g RegExp (non-sticky) with pre-set lastIndex across multiple rows */
test("51. Stateful /g RegExp (non-sticky) with pre-set lastIndex across multiple rows", () => {
    const re = /a/g;
    re.lastIndex = 5;
    const df = $df.dataFrame({ s: ["a-a", "a-b", "b-a"] });
    const res = df.select($df.col("s").str.replaceAll(re, "X").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["X-X", "X-b", "b-X"], "replaceAll /g resets lastIndex across rows");
});

/** 52. RegExp /u (unicode) flag with astral code points and Unicode property escapes */
test("52. RegExp /u (unicode) flag with astral code points and Unicode property escapes", () => {
    const df = $df.dataFrame({ s: ["hi 😀 and 😀", "αβγ 123"] });
    const resEmoji = df.select($df.col("s").str.replaceAll(/\u{1F600}/gu, "🚀").alias("out")).toDict()["out"];
    const resGreek = df.select($df.col("s").str.replaceAll(/\p{Script=Greek}/gu, "*").alias("out")).toDict()["out"];
    assertDeepEqual(resEmoji, ["hi 🚀 and 🚀", "αβγ 123"], "replaceAll /u astral escape");
    assertDeepEqual(resGreek, ["hi 😀 and 😀", "*** 123"], "replaceAll /u Unicode property escape");
});

/** 53. Zero-length regex /a* / and positive lookahead /(?=a)/ terminate safely without infinite loop */
{
    const df = $df.dataFrame({ s: ["ba", "aba"] });
    const resStar = df.select($df.col("s").str.replaceAll(/a*/g, "X").alias("out")).toDict()["out"];
    const resLookahead = df.select($df.col("s").str.replaceAll(/(?=a)/g, "_").alias("out")).toDict()["out"];
    assertDeepEqual(resStar, ["XbXX", "XXbXX"], "replaceAll /a*/g terminates safely");
    assertDeepEqual(resLookahead, ["b_a", "_ab_a"], "replaceAll lookahead inserts before each 'a'");
}

/** 54. literal: true escapes full regex metacharacter set and empty options {} defaults to regex mode */
test("54. literal: true escapes full regex metacharacter set and empty options {} defaults to regex mode", () => {
    const df = $df.dataFrame({ s: ["^$()[]{}|\\*? ^$()[]{}|\\*?"] });
    const resLit = df.select($df.col("s").str.replaceAll("^$()[]{}|\\*?", "OK", { literal: true }).alias("out")).toDict()["out"];
    assertDeepEqual(resLit, ["OK OK"], "literal: true escapes all regex metacharacters");

    const df2 = $df.dataFrame({ s: ["a.b"] });
    const resEmptyOpts = df2.select($df.col("s").str.replaceAll(".", "X", {}).alias("out")).toDict()["out"];
    assertDeepEqual(resEmptyOpts, ["XXX"], "Empty options {} defaults to regex mode");
});

/** 55. NFC vs NFD normalization sensitivity */
test("55. NFC vs NFD normalization sensitivity", () => {
    const nfc = "\u00E9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc + nfc, nfd + nfd] });
    const res = df.select($df.col("s").str.replaceAll(nfc, "E", { literal: true }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["EE", nfd + nfd], "NFC pattern does not match NFD");
});

/** 56. Non-string primitive columns (Int32, Boolean) coerced via String() */
test("56. Non-string primitive columns (Int32, Boolean) coerced via String()", () => {
    const df = $df.dataFrame({ n: [1010, null], b: [true, false] });
    assertDeepEqual(df.select($df.col("n").str.replaceAll("0", "9").alias("out")).toDict()["out"], ["1919", null], "Numeric column coerced");
    assertDeepEqual(df.select($df.col("b").str.replaceAll("e", "E").alias("out")).toDict()["out"], ["truE", "falsE"], "Boolean column coerced");
});

/** 57. Default output column name preserved without alias & filter() predicate usage */
test("57. Default output column name preserved without alias & filter() predicate usage", () => {
    const df = $df.dataFrame({ s: ["a-1", "b-1", "a-2"] });
    const dict = df.select($df.col("s").str.replaceAll("-", "_")).toDict();
    assert("s" in dict, "Default column name 's' preserved");
    assertDeepEqual(dict["s"], ["a_1", "b_1", "a_2"], "Default column values match");

    const filtered = df.filter($df.col("s").str.replaceAll("-", "_").eq("a_1")).toDict()["s"];
    assertDeepEqual(filtered, ["a-1"], "filter() using str.replaceAll()");
});

/** 58. .arr.eval() with null inner elements, empty arrays, and null outer row */
test("58. .arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ arr: [["a-1", null, "a-2"], [], null] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.replaceAll("-", ":")).alias("out")).toDict()["out"];
    assertDeepEqual(res, [["a:1", null, "a:2"], [], null], "arr.eval preserves inner and outer nulls");
});

/** 59. Idempotency across repeated evaluations of the same expression with stateful /g RegExp */
test("59. Idempotency across repeated evaluations of the same expression with stateful /g RegExp", () => {
    const df = $df.dataFrame({ s: ["a-a", null, "b-a"] });
    const expr = $df.col("s").str.replaceAll(/a/g, "X").alias("out");
    const r1 = df.select(expr).toDict()["out"];
    const r2 = df.select(expr).toDict()["out"];
    assertDeepEqual(r1, ["X-X", null, "b-X"], "First evaluation matches");
    assertDeepEqual(r2, r1, "Repeated evaluation is idempotent");
});
