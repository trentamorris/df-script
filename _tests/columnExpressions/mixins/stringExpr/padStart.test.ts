import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/padStart.test.ts...");

/** 1. Basic padding with single character */
test("1. Basic padding with single character", () => {
    const df = $df.dataFrame({ digits: ["42", "7", "1234"] });
    const res = df.select($df.col("digits").str.padStart(5, "*").alias("p")).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.p),
        ["***42", "****7", "*1234"],
        "Basic single-char padStart"
    );
});

/** 2. Default space fill when fillChar is omitted */
test("2. Default space fill when fillChar is omitted", () => {
    const df = $df.dataFrame({ s: ["hi", "a"] });
    const res = df.select($df.col("s").str.padStart(5).alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["   hi", "    a"], "Default space fill");
});

/** 3. Multi-character fillChar truncated evenly */
test("3. Multi-character fillChar truncated evenly", () => {
    const df = $df.dataFrame({ s: ["x"] });
    const res = df.select($df.col("s").str.padStart(5, "ab").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "ababx", "Multi-char fill truncated evenly");
});

/** 4. Multi-character fillChar truncated unevenly */
test("4. Multi-character fillChar truncated unevenly", () => {
    const df = $df.dataFrame({ s: ["x"] });
    const res = df.select($df.col("s").str.padStart(6, "abc").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abcabx", "Multi-char fill truncated unevenly");
});

/** 5. Empty string input padded with single and multi-char fill */
test("5. Empty string input padded with single and multi-char fill", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select([
        $df.col("s").str.padStart(4, "0").alias("p1"),
        $df.col("s").str.padStart(5, "ab").alias("p2"),
        $df.col("s").str.padStart(3).alias("p3"),
    ]).toDicts() as any[];
    assertEqual(res[0].p1, "0000", "Empty string single char");
    assertEqual(res[0].p2, "ababa", "Empty string multi char");
    assertEqual(res[0].p3, "   ", "Empty string default space");
});

/** 6. Exact length match returns original string */
test("6. Exact length match returns original string", () => {
    const df = $df.dataFrame({ s: ["hello"] });
    const res = df.select($df.col("s").str.padStart(5, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "hello", "Exact length match");
});

/** 7. targetLength smaller than string length leaves string unchanged */
test("7. targetLength smaller than string length leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["hello"] });
    const res = df.select($df.col("s").str.padStart(3, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "hello", "targetLength < length");
});

/** 8. targetLength of 0 leaves string unchanged */
test("8. targetLength of 0 leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const res = df.select($df.col("s").str.padStart(0, "*").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["abc", ""], "targetLength 0");
});

/** 9. Negative targetLength leaves string unchanged */
test("9. Negative targetLength leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const res = df.select($df.col("s").str.padStart(-5, "*").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["abc", ""], "Negative targetLength");
});

/** 10. Negative zero (-0) targetLength leaves string unchanged */
test("10. Negative zero (-0) targetLength leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.padStart(-0, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc", "-0 targetLength");
});

/** 11. Fractional targetLength truncates toward zero */
test("11. Fractional targetLength truncates toward zero", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const res = df.select([
        $df.col("s").str.padStart(4.9, "0").alias("p1"),
        $df.col("s").str.padStart(4.1, "0").alias("p2"),
    ]).toDicts() as any[];
    assertEqual(res[0].p1, "000a", "Fractional 4.9 -> 4");
    assertEqual(res[0].p2, "000a", "Fractional 4.1 -> 4");
});

/** 12. NaN targetLength leaves string unchanged */
test("12. NaN targetLength leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.padStart(NaN, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc", "NaN targetLength");
});

/** 13. undefined targetLength leaves string unchanged */
test("13. undefined targetLength leaves string unchanged", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.padStart(undefined as unknown as number, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc", "undefined targetLength");
});

/** 14. Infinity targetLength throws RangeError */
test("14. Infinity targetLength throws RangeError", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    let threw = false;
    try {
        df.select($df.col("s").str.padStart(Infinity, "*").alias("p"));
    } catch (e) {
        threw = e instanceof RangeError;
    }
    assert(threw, "Infinity targetLength should throw RangeError");
});

/** 15. Explicit undefined fillChar defaults to space */
test("15. Explicit undefined fillChar defaults to space", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const res = df.select($df.col("s").str.padStart(4, undefined).alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "   a", "Explicit undefined fillChar uses space");
});

/** 16. Empty string fillChar is a no-op */
test("16. Empty string fillChar is a no-op", () => {
    const df = $df.dataFrame({ s: ["a", ""] });
    const res = df.select($df.col("s").str.padStart(5, "").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["a", ""], "Empty fillChar is no-op");
});

/** 17. null fillChar coerces to "null" */
test("17. null fillChar coerces to \"null\"", () => {
    const df = $df.dataFrame({ s: ["x"] });
    const res = df.select($df.col("s").str.padStart(6, null as unknown as string).alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "nullnx", "null fillChar coerces to 'null'");
});

/** 18. All-null column preserves nulls */
test("18. All-null column preserves nulls", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select($df.col("s").str.padStart(5, "*").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), [null, null, null], "All-null column");
});

/** 19. Empty DataFrame (0 rows) returns 0 rows with Utf8 schema */
test("19. Empty DataFrame (0 rows) returns 0 rows with Utf8 schema", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const out = df.select($df.col("s").str.padStart(5, "*").alias("p"));
    assertEqual(out.height, 0, "Empty DF height");
    assertEqual(out.schema.p.name, "Utf8", "Empty DF schema dtype");
});

/** 20. Mixed null and undefined values become null */
test("20. Mixed null and undefined values become null", () => {
    const df = $df.dataFrame({ s: ["a", null, undefined, "b"] });
    const res = df.select($df.col("s").str.padStart(3, "0").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["00a", null, null, "00b"], "Mixed null and undefined");
});

/** 21. Unicode accented characters */
test("21. Unicode accented characters", () => {
    const df = $df.dataFrame({ s: ["café"] });
    const res = df.select($df.col("s").str.padStart(6, "é").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "éécafé", "Unicode accented characters");
});

/** 22. CJK characters */
test("22. CJK characters", () => {
    const df = $df.dataFrame({ s: ["你好"] });
    const res = df.select($df.col("s").str.padStart(4, "中").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "中中你好", "CJK characters");
});

/** 23. Astral emoji uses UTF-16 code units */
test("23. Astral emoji uses UTF-16 code units", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const res = df.select($df.col("s").str.padStart(4, "😀").alias("p")).toDicts() as any[];
    assertEqual(res[0].p.length, 4, "Astral emoji pads by UTF-16 code units");
    assertEqual(res[0].p, "a".padStart(4, "😀"), "Matches native JS padStart");
});

/** 24. Combining characters counted by UTF-16 code units */
test("24. Combining characters counted by UTF-16 code units", () => {
    const input = "e\u0301";
    const df = $df.dataFrame({ s: [input] });
    const res = df.select($df.col("s").str.padStart(4, "_").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "__" + input, "Combining char padding");
});

/** 25. Lone surrogates preserved */
test("25. Lone surrogates preserved", () => {
    const lone = "\uD800";
    const df = $df.dataFrame({ s: [lone] });
    const res = df.select($df.col("s").str.padStart(3, "x").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "xx" + lone, "Lone surrogate preserved");
});

/** 26. RTL text */
test("26. RTL text", () => {
    const df = $df.dataFrame({ s: ["مرحبا"] });
    const res = df.select($df.col("s").str.padStart(7, "*").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "**مرحبا", "RTL text padding");
});

/** 27. Null byte in input and fillChar */
test("27. Null byte in input and fillChar", () => {
    const df = $df.dataFrame({ s: ["a\0b"] });
    const res = df.select($df.col("s").str.padStart(5, "\0").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "\0\0a\0b", "Null byte padding");
});

/** 28. Whitespace and newline characters */
test("28. Whitespace and newline characters", () => {
    const df = $df.dataFrame({ s: ["\n\t"] });
    const res = df.select($df.col("s").str.padStart(4, " ").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "  \n\t", "Whitespace and newlines");
});

/** 29. Int32 column coerced via String() */
test("29. Int32 column coerced via String()", () => {
    const df = $df.dataFrame({ n: [1, 42, 123] });
    const res = df.select($df.col("n").str.padStart(4, "0").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["0001", "0042", "0123"], "Int32 coercion");
});

/** 30. Boolean column coerced via String() */
test("30. Boolean column coerced via String()", () => {
    const df = $df.dataFrame({ b: [true, false] });
    const res = df.select($df.col("b").str.padStart(6, "_").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["__true", "_false"], "Boolean coercion");
});

/** 31. ObjectType coercion for NaN, -Infinity, -0, BigInt, custom toString */
test("31. ObjectType coercion for NaN, -Infinity, -0, BigInt, custom toString", () => {
    const custom = { toString: () => "hi" };
    const df = $df.dataFrame({ v: [NaN, -Infinity, -0, 12n, custom] as unknown[] });
    const res = df.select($df.col("v").str.padStart(10, ".").alias("p")).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.p),
        [".......NaN", ".-Infinity", ".........0", "........12", "........hi"],
        "ObjectType coercion"
    );
});

/** 32. DataFrame integration: withColumns */
test("32. DataFrame integration: withColumns", () => {
    const df = $df.dataFrame({ id: ["1", "2"] });
    const res = df.withColumns($df.col("id").str.padStart(3, "0").alias("padded")).toDicts() as any[];
    assertDeepEqual(res, [
        { id: "1", padded: "001" },
        { id: "2", padded: "002" },
    ], "withColumns integration");
});

/** 33. DataFrame integration: filter */
test("33. DataFrame integration: filter", () => {
    const df = $df.dataFrame({ code: ["1", "123", "22"] });
    const res = df.filter($df.col("code").str.padStart(3, "0").eq("001")).toDicts() as any[];
    assertDeepEqual(res, [{ code: "1" }], "filter integration");
});

/** 34. DataFrame integration: groupBy().agg() */
test("34. DataFrame integration: groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["1", "2", "3"] });
    const res = df.groupBy("g").agg($df.col("s").str.padStart(3, "0").first().alias("padded")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.padded), ["001", "003"], "groupBy agg with first()");
});

/** 35. DataFrame integration: .over() window */
test("35. DataFrame integration: .over() window", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["1", "22", "3"] });
    const res = df.withColumns($df.col("s").str.padStart(3, "0").over("g").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["001", "022", "003"], ".over() integration");
});

/** 36. DataFrame integration: .arr.eval() */
test("36. DataFrame integration: .arr.eval()", () => {
    const df = $df.dataFrame({ a: [["1", "22"], ["333"]] });
    const res = df.select($df.col("a").arr.eval($df.element().str.padStart(3, "0")).alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), [["001", "022"], ["333"]], ".arr.eval() integration");
});

/** 37. $df.lit() integration */
test("37. $df.lit() integration", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select($df.lit("7").str.padStart(3, "0").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["007"], "$df.lit() integration");
});

/** 38. Chaining with trim and toUpperCase */
test("38. Chaining with trim and toUpperCase", () => {
    const df = $df.dataFrame({ s: ["  ab  "] });
    const res = df.select($df.col("s").str.trim().str.toUpperCase().str.padStart(5, "_").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "___AB", "Chaining trim -> toUpperCase -> padStart");
});

/** 39. Idempotency */
test("39. Idempotency", () => {
    const df = $df.dataFrame({ s: ["7", "42"] });
    const res = df.select(
        $df.col("s").str.padStart(5, "0").str.padStart(5, "0").alias("p")
    ).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.p), ["00007", "00042"], "Idempotency");
});

/** 40. Schema dtype is Utf8 */
test("40. Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["a"] });
    const out = df.select($df.col("s").str.padStart(3, "0").alias("p"));
    assertEqual(out.schema.p.name, "Utf8", "Schema dtype is Utf8");
});

/** 41. Large targetLength (100k chars) */
test("41. Large targetLength (100k chars)", () => {
    const df = $df.dataFrame({ s: ["z"] });
    const res = df.select($df.col("s").str.padStart(100_000, "0").alias("p")).toDicts() as any[];
    assertEqual(res[0].p.length, 100_000, "Large targetLength length");
    assertEqual(res[0].p[0], "0", "Large targetLength starts with 0");
    assertEqual(res[0].p[99_999], "z", "Large targetLength ends with z");
});

/** 42. Large row count (10k rows) */
test("42. Large row count (10k rows)", () => {
    const N = 10_000;
    const data = Array.from({ length: N }, (_, i) => String(i));
    const df = $df.dataFrame({ s: data });
    const res = df.select($df.col("s").str.padStart(5, "0").alias("p")).toDicts() as any[];
    assertEqual(res.length, N, "Large row count length");
    assertEqual(res[0].p, "00000", "Large row count first");
    assertEqual(res[N - 1].p, "09999", "Large row count last");
});

/** 43. Immutability: original DataFrame not mutated */
test("43. Immutability: original DataFrame not mutated", () => {
    const df = $df.dataFrame({ s: ["1", "2"] });
    const _out = df.select($df.col("s").str.padStart(4, "0").alias("p"));
    assertDeepEqual(df.toDicts(), [{ s: "1" }, { s: "2" }], "Original DataFrame unchanged");
});

/** 44. Duplicate inputs do not alias or interfere */
test("44. Duplicate inputs do not alias or interfere", () => {
    const df = $df.dataFrame({ s: ["a", "a", "a"] });
    const res = df.select([
        $df.col("s").str.padStart(3, "x").alias("px"),
        $df.col("s").str.padStart(3, "y").alias("py"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.px), ["xxa", "xxa", "xxa"], "First padStart output");
    assertDeepEqual(res.map((r) => r.py), ["yya", "yya", "yya"], "Second padStart output");
});

/** 45. -Infinity targetLength returns unchanged string (does not throw) */
test("45. -Infinity targetLength returns unchanged string (does not throw)", () => {
    const df = $df.dataFrame({ s: ["abc", ""] });
    const res = df.select($df.col("s").str.padStart(-Infinity, "-").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "abc", "-Infinity leaves non-empty string unchanged");
    assertEqual(res[1].p, "", "-Infinity leaves empty string unchanged");
});

/** 46. Astral emoji as source string (UTF-16 code units: "😀" has length 2) */
test("46. Astral emoji as source string (UTF-16 code units: \"😀\" has length 2)", () => {
    const df = $df.dataFrame({ s: ["😀"] });
    const res = df.select($df.col("s").str.padStart(4, "a").alias("p")).toDicts() as any[];
    assertEqual(res[0].p, "aa😀", "Astral emoji source counts as 2 UTF-16 code units");
    assertEqual(res[0].p.length, 4, "Total UTF-16 length is 4");
});

/** 47. Non-string fillChar (number / boolean) coerced via String() */
test("47. Non-string fillChar (number / boolean) coerced via String()", () => {
    const df = $df.dataFrame({ s: ["x"] });
    const numFill = df.select($df.col("s").str.padStart(4, 0 as any).alias("p")).toDicts() as any[];
    const boolFill = df.select($df.col("s").str.padStart(6, false as any).alias("p")).toDicts() as any[];
    assertEqual(numFill[0].p, "000x", "Numeric fillChar 0 coerces to '0'");
    assertEqual(boolFill[0].p, "falsex", "Boolean fillChar false coerces to 'false'");
});

/** 48. Default output column name preserved without alias */
test("48. Default output column name preserved without alias", () => {
    const df = $df.dataFrame({ s: ["a", "bb"] });
    const dict = df.select($df.col("s").str.padStart(4, "-")).toDict();
    assert("s" in dict, "Default column name 's' should be preserved");
    assertDeepEqual(dict.s, ["---a", "--bb"], "Default column values match");
});

/** 49. Sliced DataFrame df.slice(1, 3), empty df.slice(2, 2), and empty filter() */
test("49. Sliced DataFrame df.slice(1, 3), empty df.slice(2, 2), and empty filter()", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc", "dddd"] });
    const sliced = df.slice(1, 3).select($df.col("s").str.padStart(4, "-").alias("p")).toDict().p;
    const emptySlice = df.slice(2, 2).select($df.col("s").str.padStart(4, "-").alias("p")).toDict().p;
    const emptyFilter = df.filter($df.col("s").eq("none")).select($df.col("s").str.padStart(4, "-").alias("p")).toDict().p;
    assertDeepEqual(sliced, ["--bb", "-ccc"], "slice(1, 3) aligns rows 1 and 2");
    assertDeepEqual(emptySlice, [], "empty slice(2, 2) returns []");
    assertDeepEqual(emptyFilter, [], "empty filter() returns []");
});

/** 50. .arr.eval() with null inner elements, empty arrays, and null outer row */
test("50. .arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ a: [["1", null, ""], [], null] });
    const res = df.select($df.col("a").arr.eval($df.element().str.padStart(3, "0")).alias("p")).toDict().p;
    assertDeepEqual(res, [["001", null, "000"], [], null], "arr.eval preserves inner and outer nulls");
});

/** 51. Chaining padStart with increasing widths and combining with padEnd */
test("51. Chaining padStart with increasing widths and combining with padEnd", () => {
    const df = $df.dataFrame({ s: ["a", "abcd"] });
    const layered = df.select($df.col("s").str.padStart(3, "-").str.padStart(5, "*").alias("p")).toDict().p;
    const centered = df.select($df.col("s").str.padStart(3, "[").str.padEnd(5, "]").alias("p")).toDict().p;
    assertDeepEqual(layered, ["**--a", "*abcd"], "Sequential padStart layers fills cleanly");
    assertDeepEqual(centered, ["[[a]]", "abcd]"], "padStart chained with padEnd");
});

console.log("All padStart tests passed!");
