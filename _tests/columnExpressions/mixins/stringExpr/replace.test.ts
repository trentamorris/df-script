import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/replace.test.ts...");

/** 1. Default replaces only the first occurrence of a string pattern */
test("1. Default replaces only the first occurrence of a string pattern", () => {
    const df = $df.dataFrame({ s: ["foo bar foo baz foo"] });
    const out = df.select($df.col("s").str.replace("foo", "qux").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["qux bar foo baz foo"], "Should replace only the first occurrence by default");
});

/** 2. Default replaces only the first occurrence of a RegExp pattern */
test("2. Default replaces only the first occurrence of a RegExp pattern", () => {
    const df = $df.dataFrame({ s: ["a1 b2 c3"] });
    const out = df.select($df.col("s").str.replace(/\d/, "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["aX b2 c3"], "Should replace only the first regex match by default");
});

/** 3. Case-insensitive RegExp pattern */
test("3. Case-insensitive RegExp pattern", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "THIS IS great"] });
    const out = df.select($df.col("s").str.replace(/IS/i, "was").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["DFScript was awesome!", "THwas IS great"], "Should match case-insensitively with /i flag");
});

/** 4. String pattern is treated as regex by default (dot matches any char) */
test("4. String pattern is treated as regex by default (dot matches any char)", () => {
    const df = $df.dataFrame({ s: ["a-b-c", "a.b.c"] });
    const out = df.select($df.col("s").str.replace(".", "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-b-c", "X.b.c"], "Unescaped dot should match first char when literal is false");
});

/** 5. literal: true escapes regex metacharacters */
test("5. literal: true escapes regex metacharacters", () => {
    const df = $df.dataFrame({ s: ["a.b.c", "a-b-c"] });
    const out = df.select($df.col("s").str.replace(".", "X", { literal: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["aXb.c", "a-b-c"], "literal: true should only match literal dot");
});

/** 6. literal: true escapes complex regex metacharacters */
test("6. literal: true escapes complex regex metacharacters", () => {
    const df = $df.dataFrame({ s: ["cost is $5.00 (USD) [ok]"] });
    const out = df.select($df.col("s").str.replace("$5.00 (USD) [ok]", "FREE", { literal: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["cost is FREE"], "literal: true should escape $, ., (, ), [, ]");
});

/** 7. literal: true does not expand replacement tokens like $& or $1 */
test("7. literal: true does not expand replacement tokens like $& or $1", () => {
    const df = $df.dataFrame({ s: ["a.b"] });
    const out = df.select($df.col("s").str.replace(".", "$&-$1", { literal: true }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["a$&-$1b"], "literal: true with string replacement should keep $& and $1 literal");
});

/** 8. Regex replacement expands capture groups ($1, $2) */
test("8. Regex replacement expands capture groups ($1, $2)", () => {
    const df = $df.dataFrame({ s: ["2026-12-24"] });
    const out = df.select($df.col("s").str.replace(/(\d{4})-(\d{2})-(\d{2})/, "$2/$3/$1").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["12/24/2026"], "Should expand positional capture groups");
});

/** 9. Regex replacement expands named capture groups ($<name>) */
test("9. Regex replacement expands named capture groups ($<name>)", () => {
    const df = $df.dataFrame({ s: ["Alice Smith"] });
    const out = df.select($df.col("s").str.replace(/(?<first>\w+) (?<last>\w+)/, "$<last>, $<first>").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["Smith, Alice"], "Should expand named capture groups");
});

/** 10. Regex replacement expands $& (full match) and $$ (literal dollar) */
test("10. Regex replacement expands $& (full match) and $$ (literal dollar)", () => {
    const df = $df.dataFrame({ s: ["price: 10"] });
    const out = df.select($df.col("s").str.replace(/\d+/, "$$$&").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["price: $10"], "Should expand $$ to literal $ and $& to matched text");
});

/** 11. Replacement function receives match and transforms it */
test("11. Replacement function receives match and transforms it", () => {
    const df = $df.dataFrame({ s: ["hello world", "abc 123"] });
    const out = df.select(
        $df.col("s").str.replace(/\w+/, (m: string) => m.toUpperCase()).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, ["HELLO world", "ABC 123"], "Replacement function should transform first match");
});

/** 12. Replacement function with n: -1 transforms all matches */
test("12. Replacement function with n: -1 transforms all matches", () => {
    const df = $df.dataFrame({ s: ["a1 b2 c3"] });
    const out = df.select(
        $df.col("s").str.replace(/\d/, (m: string) => String(Number(m) * 10), { n: -1 }).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, ["a10 b20 c30"], "Replacement function with n: -1 should transform all matches");
});

/** 13. options.n = 0 leaves string unchanged */
test("13. options.n = 0 leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["aaa"] });
    const out = df.select($df.col("s").str.replace("a", "b", { n: 0 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["aaa"], "n: 0 should not replace any occurrence");
});

/** 14. options.n = 2 replaces first two occurrences */
test("14. options.n = 2 replaces first two occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: 2 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-a-a"], "n: 2 should replace exactly two occurrences");
});

/** 15. options.n = -1 replaces all occurrences */
test("15. options.n = -1 replaces all occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-X-X"], "n: -1 should replace all occurrences");
});

/** 16. options.n = Infinity replaces all occurrences */
test("16. options.n = Infinity replaces all occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: Infinity }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-X"], "n: Infinity should replace all occurrences");
});

/** 17. options.n decimal is truncated toward zero */
test("17. options.n decimal is truncated toward zero", () => {
    const df = $df.dataFrame({ s: ["a-a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: 2.9 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-a-a"], "n: 2.9 should truncate to 2");
});

/** 18. options.n = NaN falls back to 1 */
test("18. options.n = NaN falls back to 1", () => {
    const df = $df.dataFrame({ s: ["a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: NaN }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-a-a"], "n: NaN should fall back to replacing 1 occurrence");
});

/** 19. Empty string replacement deletes the match */
test("19. Empty string replacement deletes the match", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    const out = df.select($df.col("s").str.replace("world", "").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hello "], "Empty replacement should delete matched substring");
});

/** 20. Empty string pattern inserts replacement at start */
test("20. Empty string pattern inserts replacement at start", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const out = df.select($df.col("s").str.replace("", "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["Xabc"], "Empty pattern should insert replacement at start of string");
});

/** 21. No match leaves string unchanged */
test("21. No match leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    const out = df.select($df.col("s").str.replace("xyz", "123").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hello world"], "Non-matching pattern should leave string unchanged");
});

/** 22. Empty string input */
test("22. Empty string input", () => {
    const df = $df.dataFrame({ s: [""] });
    const out = df.select($df.col("s").str.replace("a", "b").alias("r")).toDict()["r"];
    assertDeepEqual(out, [""], "Empty input with non-matching pattern should stay empty");
});

/** 23. Null values in column are preserved as null */
test("23. Null values in column are preserved as null", () => {
    const df = $df.dataFrame({ s: ["foo", null, "bar"] });
    const out = df.select($df.col("s").str.replace("foo", "baz").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["baz", null, "bar"], "Null elements should remain null");
});

/** 24. Null pattern returns all nulls */
test("24. Null pattern returns all nulls", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", null] });
    const out = df.select($df.col("s").str.replace(null as any, "bar").alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, null], "Null pattern should return all nulls");
});

/** 25. Null replacement falls back to original string */
test("25. Null replacement falls back to original string", () => {
    const df = $df.dataFrame({ s: ["hello", null] });
    const out = df.select($df.col("s").str.replace("hello", null as any).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hello", null], "Null replacement falls back to original string via ?? str");
});

/** 26. Unicode and emoji replacement */
test("26. Unicode and emoji replacement", () => {
    const df = $df.dataFrame({ s: ["hi 🌍 world 🌍"] });
    const out = df.select($df.col("s").str.replace("🌍", "🚀").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hi 🚀 world 🌍"], "Should replace first emoji occurrence cleanly");
});

/** 27. Empty DataFrame returns empty array */
test("27. Empty DataFrame returns empty array", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const out = df.select($df.col("s").str.replace("a", "b").alias("r")).toDict()["r"];
    assertEqual(out.length, 0, "Empty DataFrame should return empty result");
});

/** 28. Chained str.replace calls work sequentially */
test("28. Chained str.replace calls work sequentially", () => {
    const df = $df.dataFrame({ s: ["a-b-c"] });
    const out = df.select(
        $df.col("s").str.replace("a", "X").str.replace("c", "Z").alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, ["X-b-Z"], "Chained str.replace calls should apply sequentially");
});

/** 29. withColumns preserves other columns and adds replaced column */
test("29. withColumns preserves other columns and adds replaced column", () => {
    const df = $df.dataFrame({ g: [2, 1], s: ["b-b", "a-a"] });
    const out = df.withColumns(
        $df.col("s").str.replace("a", "A").alias("r")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(out, [
        { g: 1, s: "a-a", r: "A-a" },
        { g: 2, s: "b-b", r: "b-b" }
    ], "withColumns should preserve existing columns and add replaced column");
});

/** 30. undefined values in column are preserved as null */
test("30. undefined values in column are preserved as null", () => {
    const df = $df.dataFrame({ s: ["foo", undefined, "bar"] as any[] });
    const out = df.select($df.col("s").str.replace("foo", "baz").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["baz", null, "bar"], "undefined elements should be treated as null");
});

/** 31. All-null column returns all nulls */
test("31. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    const out = df.select($df.col("s").str.replace("a", "b").alias("r")).toDict()["r"];
    assertDeepEqual(out, [null, null, null], "All-null column should return all nulls");
});

/** 32. Sticky /y regex with pre-set lastIndex */
test("32. Sticky /y regex with pre-set lastIndex", () => {
    const re = /foo/y;
    re.lastIndex = 4;
    const df = $df.dataFrame({ s: ["foo bar foo", "bar foo"] });
    const out = df.select($df.col("s").str.replace(re, "qux").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["qux bar foo", "bar qux"], "Sticky /y regex should be normalized and not depend on pre-set lastIndex");
});

/** 33. Multiline /m flag matches start of line */
test("33. Multiline /m flag matches start of line", () => {
    const df = $df.dataFrame({ s: ["first\nsecond\nthird"] });
    const out = df.select($df.col("s").str.replace(/^second/m, "SECOND").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["first\nSECOND\nthird"], "Multiline /m flag should match start of inner line");
});

/** 34. DotAll /s flag allows dot to match newlines */
test("34. DotAll /s flag allows dot to match newlines", () => {
    const df = $df.dataFrame({ s: ["a\nb\nc"] });
    const out = df.select($df.col("s").str.replace(/a.b/s, "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X\nc"], "DotAll /s flag should allow dot to match newline");
});

/** 35. Invalid regex string pattern leaves string unchanged */
test("35. Invalid regex string pattern leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["hello [world"] });
    const out = df.select($df.col("s").str.replace("[unclosed", "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["hello [world"], "Invalid regex string pattern should safely leave string unchanged");
});

/** 36. Replacement function receives match, capture group, offset, and full string */
test("36. Replacement function receives match, capture group, offset, and full string", () => {
    const captured: any[] = [];
    const df = $df.dataFrame({ s: ["id=42"] });
    const out = df.select(
        $df.col("s").str.replace(/id=(\d+)/, ((match: string, p1: string, offset: number, full: string) => {
            captured.push({ match, p1, offset, full });
            return `ID:${p1}`;
        }) as any).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, ["ID:42"], "Replacement function should return transformed string");
    assertDeepEqual(captured, [{ match: "id=42", p1: "42", offset: 0, full: "id=42" }], "Replacement function should receive match, group, offset, and full string");
});

/** 37. Negative n values other than -1 replace all occurrences */
test("37. Negative n values other than -1 replace all occurrences", () => {
    const df = $df.dataFrame({ s: ["a-a-a-a"] });
    const out = df.select($df.col("s").str.replace("a", "X", { n: -5 }).alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X-X-X-X"], "n: -5 should replace all occurrences");
});

/** 38. Non-string / ObjectType column coercion */
test("38. Non-string / ObjectType column coercion", () => {
    const df = $df.dataFrame({ v: [123, true, { toString: () => "obj_val" }] as any[] });
    const out = df.select($df.col("v").str.replace(/\d+|true|val/, "X").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["X", "X", "obj_X"], "Non-string values should be coerced via String() before replacing");
});

/** 39. .arr.eval() with .str.replace() on array-of-strings column */
test("39. .arr.eval() with .str.replace() on array-of-strings column", () => {
    const df = $df.dataFrame({ tags: [["a-1", "b-2"], ["c-3"]] });
    const out = df.select(
        $df.col("tags").arr.eval($df.element().str.replace("-", ":")).alias("r")
    ).toDict()["r"];
    assertDeepEqual(out, [["a:1", "b:2"], ["c:3"]], ".arr.eval() should apply str.replace to each array element");
});

/** 40. .over() window expression with .str.replace() */
test("40. .over() window expression with .str.replace()", () => {
    const df = $df.dataFrame({ g: [2, 1, 1], s: ["b-1", "a-1", "a-2"] });
    const out = df.withColumns(
        $df.col("s").str.replace("-", "_").over("g").alias("r")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(out, [
        { g: 1, s: "a-1", r: "a_1" },
        { g: 1, s: "a-2", r: "a_2" },
        { g: 2, s: "b-1", r: "b_1" }
    ], ".over() should preserve group-aligned replaced strings");
});

/** 41. $df.lit() expression with .str.replace() */
test("41. $df.lit() expression with .str.replace()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const out = df.select($df.lit("foo-bar").str.replace("foo", "baz").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["baz-bar"], "$df.lit().str.replace() should evaluate to replaced literal");
});

/** 42. Sliced DataFrame via df.slice(1, 3) */
test("42. Sliced DataFrame via df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a-1", "b-1", "c-1", "d-1"] });
    const out = df.slice(1, 3).select($df.col("s").str.replace("-1", "!").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["b!", "c!"], "str.replace on sliced DataFrame should only transform sliced rows");
});

/** 43. Empty filter result returns empty array */
test("43. Empty filter result returns empty array", () => {
    const df = $df.dataFrame({ x: [1, 2], s: ["a-1", "b-1"] });
    const out = df.filter($df.col("x").gt(10)).select($df.col("s").str.replace("-", ":").alias("r")).toDict()["r"];
    assertEqual(out.length, 0, "Empty filter result should return empty array");
});

/** 44. Default unaliased column name preserves source column name */
test("44. Default unaliased column name preserves source column name", () => {
    const df = $df.dataFrame({ s: ["foo-bar"] });
    const res = df.select($df.col("s").str.replace("foo", "baz")).toDict();
    assertDeepEqual(Object.keys(res), ["s"], "Unaliased str.replace should keep source column name");
    assertDeepEqual(res["s"], ["baz-bar"], "Unaliased str.replace should hold replaced value");
});

/** 45. Large string and 10k rows */
test("45. Large string and 10k rows", () => {
    const rows = new Array(10000);
    for (let i = 0; i < 10000; i++) {
        rows[i] = `row_${i}_target`;
    }
    const df = $df.dataFrame({ s: rows });
    const out = df.select($df.col("s").str.replace("target", "done").alias("r")).toDict()["r"];
    assertEqual(out.length, 10000, "10k rows should all be returned");
    assertEqual(out[0], "row_0_done", "First row of 10k should be replaced");
    assertEqual(out[9999], "row_9999_done", "Last row of 10k should be replaced");
});

/** 46. Immutability: original DataFrame is not mutated */
test("46. Immutability: original DataFrame is not mutated", () => {
    const df = $df.dataFrame({ s: ["foo bar", "foo baz"] });
    df.select($df.col("s").str.replace("foo", "qux").alias("r"));
    assertDeepEqual(df.toDict()["s"], ["foo bar", "foo baz"], "Original DataFrame should remain unchanged");
});

/** 47. Duplicate inputs do not alias or share mutated state */
test("47. Duplicate inputs do not alias or share mutated state", () => {
    const df = $df.dataFrame({ s: ["same", "same", "same"] });
    const out = df.select($df.col("s").str.replace("same", "diff").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["diff", "diff", "diff"], "Duplicate input strings should all be replaced independently");
});

/** 48. Special characters: RTL text, null byte, and lone surrogate */
test("48. Special characters: RTL text, null byte, and lone surrogate", () => {
    const df = $df.dataFrame({ s: ["مرحبا world", "a\0b", "x\uD800y"] });
    const out = df.select($df.col("s").str.replace(/world|\0|\uD800/, "Z").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["مرحبا Z", "aZb", "xZy"], "Should handle RTL text, null byte, and lone surrogate");
});

/** 49. Stateful RegExp /g with pre-set lastIndex resets cleanly across rows */
test("49. Stateful RegExp /g with pre-set lastIndex resets cleanly across rows", () => {
    const reG = /a/g;
    reG.lastIndex = 5;
    const df = $df.dataFrame({ s: ["a-a", "a-a", "b-a"] });
    const outG = df.select($df.col("s").str.replace(reG, "X").alias("r")).toDict()["r"];
    assertDeepEqual(outG, ["X-a", "X-a", "b-X"], "/g resets lastIndex across rows with default n: 1");
});

/** 50. RegExp /u (unicode) flag matches astral code point */
test("50. RegExp /u (unicode) flag matches astral code point", () => {
    const df = $df.dataFrame({ s: ["hi 😀!"] });
    const outU = df.select($df.col("s").str.replace(/\u{1F600}/u, "🚀").alias("r")).toDict()["r"];
    assertDeepEqual(outU, ["hi 🚀!"], "/u matches astral code point");
});

/** 51. Zero-length pattern "" with n: -1 (no infinite loop) */
test("51. Zero-length pattern \"\" with n: -1 (no infinite loop)", () => {
    const df = $df.dataFrame({ s: ["ab", ""] });
    const all = df.select($df.col("s").str.replace("", "-", { n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(all, ["-a-b-", "-"], "Empty pattern with n: -1 terminates safely");
});

/** 52. Zero-length pattern "" with n: 2 */
test("52. Zero-length pattern \"\" with n: 2", () => {
    const df = $df.dataFrame({ s: ["ab", ""] });
    const two = df.select($df.col("s").str.replace("", "-", { n: 2 }).alias("r")).toDict()["r"];
    assertDeepEqual(two, ["-a-b", "-"], "Empty pattern with n: 2 replaces first two positions");
});

/** 53. Zero-length regex /a* / with n: -1 (no infinite loop) */
{
    const df = $df.dataFrame({ s: ["ba", "l1\nl2"] });
    const outStar = df.select($df.col("s").str.replace(/a*/, "X", { n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(outStar, ["XbXX", "XlX1X\nXlX2X"], "Zero-length /a*/ with n: -1 terminates safely");
}

/** 54. Zero-length regex /^/m with n: -1 prefixes every line */
test("54. Zero-length regex /^/m with n: -1 prefixes every line", () => {
    const df = $df.dataFrame({ s: ["ba", "l1\nl2"] });
    const outLine = df.select($df.col("s").str.replace(/^/m, "> ", { n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(outLine, ["> ba", "> l1\n> l2"], "/^/m with n: -1 prefixes every line");
});

/** 55. Replacement tokens $` (before match) and $' (after match) */
test("55. Replacement tokens $` (before match) and $' (after match)", () => {
    const df = $df.dataFrame({ s: ["ab-cd"] });
    const out = df.select($df.col("s").str.replace("-", "[$`|$']").alias("r")).toDict()["r"];
    assertDeepEqual(out, ["ab[ab|cd]cd"], "Should expand $` and $' tokens");
});

/** 56. literal: true combined with n: 2 and n: -1 */
test("56. literal: true combined with n: 2 and n: -1", () => {
    const df = $df.dataFrame({ s: ["a.b.c.d"] });
    const two = df.select($df.col("s").str.replace(".", "_", { literal: true, n: 2 }).alias("r")).toDict()["r"];
    const all = df.select($df.col("s").str.replace(".", "_", { literal: true, n: -1 }).alias("r")).toDict()["r"];
    assertDeepEqual(two, ["a_b_c.d"], "literal: true with n: 2");
    assertDeepEqual(all, ["a_b_c_d"], "literal: true with n: -1");
});

/** 57. options.n greater than actual match count */
test("57. options.n greater than actual match count", () => {
    const df = $df.dataFrame({ s: ["a-a"] });
    const largeN = df.select($df.col("s").str.replace("a", "X", { n: 100 }).alias("r")).toDict()["r"];
    assertDeepEqual(largeN, ["X-X"], "n > match count replaces all available matches");
});

/** 58. Undefined pattern returns all nulls */
test("58. Undefined pattern returns all nulls", () => {
    const df = $df.dataFrame({ s: ["foo", undefined, null] as (string | null | undefined)[] });
    assertDeepEqual(df.select($df.col("s").str.replace(undefined as any, "bar").alias("r")).toDict()["r"], [null, null, null], "Undefined pattern returns all nulls");
});

/** 59. NFC does not match NFD under literal: true */
test("59. NFC does not match NFD under literal: true", () => {
    const nfc = "\u00E9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    assertDeepEqual(df.select($df.col("s").str.replace(nfc, "E", { literal: true }).alias("r")).toDict()["r"], ["E", nfd], "NFC does not match NFD");
});

/** 60. Idempotency across repeated evaluations of the same expression */
test("60. Idempotency across repeated evaluations of the same expression", () => {
    const df = $df.dataFrame({ s: ["foo bar foo", null] });
    const expr = $df.col("s").str.replace(/foo/g, "baz").alias("r");
    const r1 = df.select(expr).toDict()["r"];
    const r2 = df.select(expr).toDict()["r"];
    assertDeepEqual(r1, ["baz bar foo", null], "First evaluation matches");
    assertDeepEqual(r2, r1, "Repeated evaluation is idempotent");
});

console.log("columnExpressions/mixins/stringExpr/replace.test.ts PASSED!");
