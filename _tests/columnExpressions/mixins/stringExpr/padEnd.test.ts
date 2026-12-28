import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/padEnd.test.ts...");

/** 1. Basic padding with single character */
test("1. Basic padding with single character", () => {
    const df = $df.dataFrame({ s: ["42", "abc"] });
    const res = df.select($df.col("s").str.padEnd(5, "-").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "42---");
    assertEqual(res[1].p, "abc--");
});

/** 2. Default space fill when fill argument is omitted */
test("2. Default space fill when fill argument is omitted", () => {
    const df = $df.dataFrame({ s: ["hi", "a"] });
    const res = df.select($df.col("s").str.padEnd(5).alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "hi   ");
    assertEqual(res[1].p, "a    ");
});

/** 3. Multi-character fill truncated evenly */
test("3. Multi-character fill truncated evenly", () => {
    const df = $df.dataFrame({ s: ["x"] });
    const res = df.select($df.col("s").str.padEnd(7, "ab").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "xababab");
});

/** 4. Multi-character fill truncated unevenly */
test("4. Multi-character fill truncated unevenly", () => {
    const df = $df.dataFrame({ s: ["x"] });
    const res = df.select($df.col("s").str.padEnd(6, "abc").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "xabcab");
});

/** 5. Empty string input padded with custom fill */
test("5. Empty string input padded with custom fill", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.padEnd(4, "0").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "0000");
});

/** 6. Empty string input padded with default space */
test("6. Empty string input padded with default space", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.padEnd(3).alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "   ");
});

/** 7. Exact length match returns unchanged string */
test("7. Exact length match returns unchanged string", () => {
    const df = $df.dataFrame({ s: ["hello"] });
    const res = df.select($df.col("s").str.padEnd(5, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "hello");
});

/** 8. Target length smaller than string length returns unchanged string */
test("8. Target length smaller than string length returns unchanged string", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    const res = df.select($df.col("s").str.padEnd(5, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "hello world");
});

/** 9. Target length 0 returns unchanged string */
test("9. Target length 0 returns unchanged string", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const res = df.select($df.col("s").str.padEnd(0, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc");
    assertEqual(res[1].p, "");
});

/** 10. Negative target length returns unchanged string */
test("10. Negative target length returns unchanged string", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const res = df.select($df.col("s").str.padEnd(-5, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc");
    assertEqual(res[1].p, "");
});

/** 11. Target length -0 returns unchanged string */
test("11. Target length -0 returns unchanged string", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const res = df.select($df.col("s").str.padEnd(-0, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc");
    assertEqual(res[1].p, "");
});

/** 12. Fractional target length truncates toward zero */
test("12. Fractional target length truncates toward zero", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const res = df.select($df.col("s").str.padEnd(4.9, "-").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "a---");
});

/** 13. NaN target length treated as 0 (no padding) */
test("13. NaN target length treated as 0 (no padding)", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.padEnd(NaN, "-").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc");
});

/** 14. undefined target length treated as 0 (no padding) */
test("14. undefined target length treated as 0 (no padding)", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.padEnd(undefined as any, "-").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc");
});

/** 15. Infinity target length throws RangeError */
test("15. Infinity target length throws RangeError", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    let threw = false;
    try {
        df.select($df.col("s").str.padEnd(Infinity, "-").alias("p"));
    } catch (e) {
        threw = e instanceof RangeError;
    }
    assert(threw, "Expected RangeError for Infinity targetLength");
});

/** 16. Explicit undefined fillChar defaults to space */
test("16. Explicit undefined fillChar defaults to space", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const res = df.select($df.col("s").str.padEnd(4, undefined).alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "a   ");
});

/** 17. Empty string fillChar is a no-op */
test("17. Empty string fillChar is a no-op", () => {
    const df = $df.dataFrame({ s: ["a", ""] });
    const res = df.select($df.col("s").str.padEnd(5, "").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "a");
    assertEqual(res[1].p, "");
});

/** 18. null fillChar coerces to string "null" */
test("18. null fillChar coerces to string \"null\"", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const res = df.select($df.col("s").str.padEnd(7, null as any).alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "anullnu");
});

/** 19. All-null column preserves nulls */
test("19. All-null column preserves nulls", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select($df.col("s").str.padEnd(5, "-").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), [null, null, null]);
});

/** 20. Empty DataFrame (0 rows) returns empty DataFrame with Utf8 schema */
test("20. Empty DataFrame (0 rows) returns empty DataFrame with Utf8 schema", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.padEnd(5, "-").alias("p"));
    assertEqual(res.height, 0);
    assertEqual(res.schema.p.name, "Utf8");
});

/** 21. Mixed null and undefined values preserve null */
test("21. Mixed null and undefined values preserve null", () => {
    const df = $df.dataFrame({ s: ["x", null, undefined, "yz"] });
    const res = df.select($df.col("s").str.padEnd(4, ".").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "x...");
    assertEqual(res[1].p, null);
    assertEqual(res[2].p, null);
    assertEqual(res[3].p, "yz..");
});

/** 22. Accented characters padded by UTF-16 code units */
test("22. Accented characters padded by UTF-16 code units", () => {
    const df = $df.dataFrame({ s: ["café"] });
    const res = df.select($df.col("s").str.padEnd(6, "é").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "cafééé");
});

/** 23. CJK characters */
test("23. CJK characters", () => {
    const df = $df.dataFrame({ s: ["你好"] });
    const res = df.select($df.col("s").str.padEnd(4, "好").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "你好好好");
});

/** 24. Astral emoji (UTF-16 code units vs code points) */
test("24. Astral emoji (UTF-16 code units vs code points)", () => {
    const df = $df.dataFrame({ s: ["😀"] });
    const res = df.select($df.col("s").str.padEnd(4, "a").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "😀aa");
    assertEqual(res[0].p.length, 4);
});

/** 25. Combining characters */
test("25. Combining characters", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const res = df.select($df.col("s").str.padEnd(4, "-").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "e\u0301--");
    assertEqual(res[0].p.length, 4);
});

/** 26. Lone surrogates preserved */
test("26. Lone surrogates preserved", () => {
    const df = $df.dataFrame({ s: ["\uD800"] });
    const res = df.select($df.col("s").str.padEnd(3, "x").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "\uD800xx");
});

/** 27. RTL text */
test("27. RTL text", () => {
    const df = $df.dataFrame({ s: ["א"] });
    const res = df.select($df.col("s").str.padEnd(3, "ב").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "אבב");
});

/** 28. Null byte \0 in input and fill */
test("28. Null byte \\0 in input and fill", () => {
    const df = $df.dataFrame({ s: ["a\0"] });
    const res = df.select($df.col("s").str.padEnd(4, "\0").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "a\0\0\0");
    assertEqual(res[0].p.length, 4);
});

/** 29. Whitespace and newlines */
test("29. Whitespace and newlines", () => {
    const df = $df.dataFrame({ s: ["\t\n"] });
    const res = df.select($df.col("s").str.padEnd(4, " ").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "\t\n  ");
});

/** 30. Non-string Int32 column coerces to string before padding */
test("30. Non-string Int32 column coerces to string before padding", () => {
    const df = $df.dataFrame({ n: [7, 42, 1000] });
    const res = df.select($df.col("n").str.padEnd(4, "0").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), ["7000", "4200", "1000"]);
});

/** 31. Non-string Boolean column coerces to string before padding */
test("31. Non-string Boolean column coerces to string before padding", () => {
    const df = $df.dataFrame({ b: [true, false] });
    const res = df.select($df.col("b").str.padEnd(6, ".").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), ["true..", "false."]);
});

/** 32. ObjectType coercion: NaN, -Infinity, -0 */
test("32. ObjectType coercion: NaN, -Infinity, -0", () => {
    const df = $df.dataFrame({ o: [NaN, -Infinity, -0] as any[] });
    const res = df.select($df.col("o").str.padEnd(10, "_").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "NaN_______");
    assertEqual(res[1].p, "-Infinity_");
    assertEqual(res[2].p, "0_________");
});

/** 33. ObjectType coercion: BigInt */
test("33. ObjectType coercion: BigInt", () => {
    const df = $df.dataFrame({ o: [BigInt(42)] as any[] });
    const res = df.select($df.col("o").str.padEnd(5, "0").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "42000");
});

/** 34. ObjectType coercion: custom toString */
test("34. ObjectType coercion: custom toString", () => {
    const obj = { toString: () => "hi" };
    const df = $df.dataFrame({ o: [obj] as any[] });
    const res = df.select($df.col("o").str.padEnd(5, "!").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "hi!!!");
});

/** 35. DataFrame integration: withColumns preserves existing columns */
test("35. DataFrame integration: withColumns preserves existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["a", "bb"] });
    const res = df.withColumns($df.col("s").str.padEnd(4, "-").alias("p")).toDicts() as any[];
    assertDeepEqual(res, [
        { id: 1, s: "a", p: "a---" },
        { id: 2, s: "bb", p: "bb--" },
    ]);
});

/** 36. DataFrame integration: filter using padEnd */
test("36. DataFrame integration: filter using padEnd", () => {
    const df = $df.dataFrame({ s: ["a", "ab", "abc"] });
    const res = df.filter($df.col("s").str.padEnd(3, "x").eq("axx")).toDicts() as any[];
    assertDeepEqual(res, [{ s: "a" }]);
});

/** 37. DataFrame integration: groupBy().agg() */
test("37. DataFrame integration: groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["k1", "k1", "k2"], s: ["a", "b", "c"] });
    const res = df.groupBy("g").agg($df.col("s").str.padEnd(3, "-").first().alias("fp")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res, [
        { g: "k1", fp: "a--" },
        { g: "k2", fp: "c--" },
    ]);
});

/** 38. DataFrame integration: window function .over() */
test("38. DataFrame integration: window function .over()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["x", "yy", "z"] });
    const res = df.withColumns($df.col("s").str.padEnd(3, "_").first().over("g").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), ["x__", "x__", "z__"]);
});

/** 39. DataFrame integration: .arr.eval() */
test("39. DataFrame integration: .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["a", "bb"], ["ccc"]] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.padEnd(3, ".")).alias("p")).toDicts() as any[];
    assertDeepEqual(res, [
        { p: ["a..", "bb."] },
        { p: ["ccc"] },
    ]);
});

/** 40. Literal expression $df.lit().str.padEnd() */
test("40. Literal expression $df.lit().str.padEnd()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select($df.lit("ok").str.padEnd(5, "!").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), ["ok!!!"]);
});

/** 41. Chaining with trim() and toUpperCase() */
test("41. Chaining with trim() and toUpperCase()", () => {
    const df = $df.dataFrame({ s: ["  ab "] });
    const res = df.select($df.col("s").str.trim().str.toUpperCase().str.padEnd(5, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "AB***");
});

/** 42. Idempotency: calling padEnd twice with same width */
test("42. Idempotency: calling padEnd twice with same width", () => {
    const df = $df.dataFrame({ s: ["a", "abcde"] });
    const res = df.select($df.col("s").str.padEnd(4, "-").str.padEnd(4, "-").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), ["a---", "abcde"]);
});

/** 43. Output schema dtype is Utf8 */
test("43. Output schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const res = df.select($df.col("s").str.padEnd(4, "-").alias("p"));
    assertEqual(res.schema.p.name, "Utf8");
});

/** 44. Large targetLength (100,000 characters) */
test("44. Large targetLength (100,000 characters)", () => {
    const df = $df.dataFrame({ s: ["z"] });
    const res = df.select($df.col("s").str.padEnd(100_000, "x").alias("p")).toDicts() as any[];
    assertEqual(res[0].p.length, 100_000);
    assert(res[0].p.startsWith("zxxx") && res[0].p.endsWith("xxx"), "Large padEnd content mismatch");
});

/** 45. Large row count (10,000 rows) */
test("45. Large row count (10,000 rows)", () => {
    const rows = new Array<string>(10_000);
    for (let i = 0; i < 10_000; i++) rows[i] = String(i);
    const df = $df.dataFrame({ s: rows });
    const res = df.select($df.col("s").str.padEnd(5, "_").alias("p"));
    assertEqual(res.height, 10_000);
    assertEqual((res.toDicts() as any[])[0].p, "0____");
    assertEqual((res.toDicts() as any[])[9999].p, "9999_");
});

/** 46. Immutability: original DataFrame is unchanged */
test("46. Immutability: original DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["a", "bb"] });
    df.select($df.col("s").str.padEnd(5, "-").alias("p"));
    assertDeepEqual(df.toDicts(), [{ s: "a" }, { s: "bb" }]);
});

/** 47. Duplicate inputs do not alias or interfere */
test("47. Duplicate inputs do not alias or interfere", () => {
    const df = $df.dataFrame({ s: ["dup", "dup"] });
    const col = $df.col("s");
    const res = df.select([
        col.str.padEnd(5, "-").alias("a"),
        col.str.padEnd(5, "*").alias("b"),
    ]).toDicts() as any[];
    assertDeepEqual(res, [
        { a: "dup--", b: "dup**" },
        { a: "dup--", b: "dup**" },
    ]);
});

/** 48. -Infinity targetLength returns unchanged string (does not throw) */
test("48. -Infinity targetLength returns unchanged string (does not throw)", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const res = df.select($df.col("s").str.padEnd(-Infinity, "-").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc");
    assertEqual(res[1].p, "");
});

/** 49. Astral emoji fillChar splits on UTF-16 code unit boundary when target length is odd */
test("49. Astral emoji fillChar splits on UTF-16 code unit boundary when target length is odd", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const even = df.select($df.col("s").str.padEnd(5, "😀").alias("p")).toDicts() as any[];
    const odd = df.select($df.col("s").str.padEnd(4, "😀").alias("p")).toDicts() as any[];
    assertEqual(even[0].p, "a😀😀", "Even remaining code units fit whole emojis");
    assertEqual(odd[0].p, "a".padEnd(4, "😀"), "Odd remaining code units truncate to UTF-16 boundary");
    assertEqual(odd[0].p.length, 4);
});

/** 50. Non-string fillChar (number / boolean) coerced via String() */
test("50. Non-string fillChar (number / boolean) coerced via String()", () => {
    const df = $df.dataFrame({ s: ["x"] });
    const numFill = df.select($df.col("s").str.padEnd(4, 0 as any).alias("p")).toDicts() as any[];
    const boolFill = df.select($df.col("s").str.padEnd(6, false as any).alias("p")).toDicts() as any[];
    assertEqual(numFill[0].p, "x000", "Numeric fillChar 0 coerces to '0'");
    assertEqual(boolFill[0].p, "xfalse", "Boolean fillChar false coerces to 'false'");
});

/** 51. Default output column name preserved without alias */
test("51. Default output column name preserved without alias", () => {
    const df = $df.dataFrame({ s: ["a", "bb"] });
    const dict = df.select($df.col("s").str.padEnd(4, "-")).toDict();
    assert("s" in dict, "Default column name 's' should be preserved");
    assertDeepEqual(dict.s, ["a---", "bb--"]);
});

/** 52. Sliced DataFrame df.slice(1, 3), empty df.slice(2, 2), and empty filter() */
test("52. Sliced DataFrame df.slice(1, 3), empty df.slice(2, 2), and empty filter()", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc", "dddd"] });
    const sliced = df.slice(1, 3).select($df.col("s").str.padEnd(4, "-").alias("p")).toDict().p;
    const emptySlice = df.slice(2, 2).select($df.col("s").str.padEnd(4, "-").alias("p")).toDict().p;
    const emptyFilter = df.filter($df.col("s").eq("none")).select($df.col("s").str.padEnd(4, "-").alias("p")).toDict().p;
    assertDeepEqual(sliced, ["bb--", "ccc-"], "slice(1, 3) aligns rows 1 and 2");
    assertDeepEqual(emptySlice, [], "empty slice(2, 2) returns []");
    assertDeepEqual(emptyFilter, [], "empty filter() returns []");
});

/** 53. .arr.eval() with null inner elements, empty arrays, and null outer row */
test("53. .arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ arr: [["a", null, ""], [], null] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.padEnd(3, ".")).alias("p")).toDict().p;
    assertDeepEqual(res, [["a..", null, "..."], [], null], "arr.eval preserves inner and outer nulls");
});

/** 54. Chaining padEnd with increasing widths and different fill chars */
test("54. Chaining padEnd with increasing widths and different fill chars", () => {
    const df = $df.dataFrame({ s: ["a", "abcd"] });
    const res = df.select($df.col("s").str.padEnd(3, "-").str.padEnd(5, "*").alias("p")).toDict().p;
    assertDeepEqual(res, ["a--**", "abcd*"], "Sequential padEnd layers fills cleanly");
});
