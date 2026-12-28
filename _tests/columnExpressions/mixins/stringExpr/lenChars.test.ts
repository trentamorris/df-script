import { $df, Object as ObjectType } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/lenChars.test.ts...");

/** 1. Empty string returns 0 */
test("1. Empty string returns 0", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [0], "empty string should have length 0");
});

/** 2. ASCII string returns exact character count */
test("2. ASCII string returns exact character count", () => {
    const df = $df.dataFrame({ s: ["hello", "df-script", "a"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [5, 9, 1], "ASCII lengths should match character counts");
});

/** 3. 2-byte UTF-8 character ("é") counts as 1 char */
test("3. 2-byte UTF-8 character (\"é\") counts as 1 char", () => {
    const df = $df.dataFrame({ s: ["é", "café"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [1, 4], "2-byte UTF-8 characters should count as 1 char each");
});

/** 4. 3-byte UTF-8 character ("日") counts as 1 char */
test("4. 3-byte UTF-8 character (\"日\") counts as 1 char", () => {
    const df = $df.dataFrame({ s: ["日", "日本語"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [1, 3], "3-byte UTF-8 characters should count as 1 char each");
});

/** 5. 4-byte UTF-8 emoji ("😀") counts as 1 code point, not 2 UTF-16 code units */
test("5. 4-byte UTF-8 emoji (\"😀\") counts as 1 code point, not 2 UTF-16 code units", () => {
    const emoji = "😀";
    assertEqual(emoji.length, 2, "JS UTF-16 length of 😀 is 2");
    const df = $df.dataFrame({ s: [emoji, "😀😀"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [1, 2], "4-byte UTF-8 emoji should count as 1 code point");
});

/** 6. Mixed UTF-8 byte widths count accurately by code point */
test("6. Mixed UTF-8 byte widths count accurately by code point", () => {
    const df = $df.dataFrame({ s: ["aéb日😀"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [5], "mixed-width string should have 5 code points");
});

/** 7. ZWJ emoji sequence counts each underlying code point */
test("7. ZWJ emoji sequence counts each underlying code point", () => {
    const family = "👨‍👩‍👧‍👦";
    const expected = Array.from(family).length;
    const df = $df.dataFrame({ s: [family] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [expected], "ZWJ emoji sequence should count code points");
});

/** 8. NFC vs NFD combining characters differ in code point count */
test("8. NFC vs NFD combining characters differ in code point count", () => {
    const nfc = "\u00E9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [1, 2], "NFC should be 1 char and NFD should be 2 chars");
});

/** 9. Lone UTF-16 surrogate counts as 1 */
test("9. Lone UTF-16 surrogate counts as 1", () => {
    const df = $df.dataFrame({ s: ["\uD800", "a\uD800b"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [1, 3], "lone UTF-16 surrogate should count as 1");
});

/** 10. Control characters count individually */
test("10. Control characters count individually", () => {
    const df = $df.dataFrame({ s: ["\t", "\n", "\r", "\0", "\t\n\r\0"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [1, 1, 1, 1, 4], "control characters should each count as 1");
});

/** 11. RTL text counts code points accurately */
test("11. RTL text counts code points accurately", () => {
    const df = $df.dataFrame({ s: ["مرحبا", "שלום"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [5, 4], "RTL text should count code points accurately");
});

/** 12. Null and undefined rows produce null */
test("12. Null and undefined rows produce null", () => {
    const df = $df.dataFrame({ s: ["a", null, undefined, "bc"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [1, null, null, 2], "null and undefined rows should yield null");
});

/** 13. Numeric column is coerced to strings before counting */
test("13. Numeric column is coerced to strings before counting", () => {
    const df = $df.dataFrame({ n: [123, 0, -45] });
    const nRes = df.select($df.col("n").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(nRes, [3, 1, 3], "numbers should be coerced to string before counting");
});

/** 14. Boolean column is coerced to strings before counting */
test("14. Boolean column is coerced to strings before counting", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const bRes = df.select($df.col("b").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(bRes, [4, 5, null], "booleans should be coerced to string before counting");
});

/** 15. Zero-row DataFrame returns empty array */
test("15. Zero-row DataFrame returns empty array", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

/** 16. All-null column returns all nulls */
test("16. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "all-null column should return all nulls");
});

/** 17. All-empty string column returns all zeros */
test("17. All-empty string column returns all zeros", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [0, 0, 0], "all-empty string column should return all zeros");
});

/** 18. Sliced DataFrame df.slice(1, 3) */
test("18. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc", "dddd"] });
    const res = df.slice(1, 3).select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [2, 3], "slice(1, 3) should evaluate on rows 1 and 2");
});

/** 19. Empty filter() result */
test("19. Empty filter() result", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc"] });
    const res = df.filter($df.col("s").eq("nope")).select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "empty filter() result should return empty array");
});

/** 20. Empty df.slice(2, 2) result */
test("20. Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc"] });
    const res = df.slice(2, 2).select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "empty slice(2, 2) should return empty array");
});

/** 21. Default output column name preserves source column name */
test("21. Default output column name preserves source column name", () => {
    const df = $df.dataFrame({ s: ["hi", "there"] });
    const res = df.select($df.col("s").str.lenChars()).toDict()["s"];
    assertDeepEqual(res, [2, 5], "default column name should be 's'");
});

/** 22. Works inside withColumns */
test("22. Works inside withColumns", () => {
    const df = $df.dataFrame({ s: ["cat", "hello"] });
    const out = df.withColumns($df.col("s").str.lenChars().alias("len")).toDict();
    assertDeepEqual(out["s"], ["cat", "hello"], "withColumns should preserve original column");
    assertDeepEqual(out["len"], [3, 5], "withColumns should append len column");
});

/** 23. Works as a filter predicate */
test("23. Works as a filter predicate", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc", "dddd"] });
    const res = df.filter($df.col("s").str.lenChars().gt(2)).toDict()["s"];
    assertDeepEqual(res, ["ccc", "dddd"], "filter predicate should keep strings with lenChars > 2");
});

/** 24. Works inside groupBy aggregation */
test("24. Works inside groupBy aggregation", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], s: ["hi", "a", "hello", "bbb"] });
    const res = df.groupBy("g").agg($df.col("s").str.lenChars().sum().alias("total")).sort({ by: "g" }).toDict();
    assertDeepEqual(res["g"], ["a", "b"], "groupBy keys should be sorted");
    assertDeepEqual(res["total"], [4, 7], "groupBy sum of lenChars should match");
});

/** 25. Works with window function .over() */
test("25. Works with window function .over()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["hi", "hey", "worlds"] });
    const res = df.select($df.col("s").str.lenChars().sum().over("g").alias("win")).toDict()["win"];
    assertDeepEqual(res, [5, 5, 6], "window sum over group should match");
});

/** 26. Works inside .arr.eval() */
test("26. Works inside .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["a", "bb"], ["😀", "éé"]] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.lenChars()).alias("lens")).toDict()["lens"];
    assertDeepEqual(res, [[1, 2], [1, 2]], "arr.eval with lenChars should return code point lengths");
});

/** 27. Chaining with arithmetic .add(1) */
test("27. Chaining with arithmetic .add(1)", () => {
    const df = $df.dataFrame({ s: ["a", "bb", null] });
    const res = df.select($df.col("s").str.lenChars().add(1).alias("out")).toDict()["out"];
    assertDeepEqual(res, [2, 3, null], "chaining .add(1) should increment non-null lengths");
});

/** 28. Idempotency across repeated evaluations */
test("28. Idempotency across repeated evaluations", () => {
    const df = $df.dataFrame({ s: ["hello", "😀", "café", null] });
    const expr = $df.col("s").str.lenChars().alias("out");
    const r1 = df.select(expr).toDict()["out"];
    const r2 = df.select(expr).toDict()["out"];
    assertDeepEqual(r1, r2, "repeated evaluations should return identical results");
});

/** 29. Large string (100k+ chars) */
test("29. Large string (100k+ chars)", () => {
    const big = "a".repeat(100_005);
    const df = $df.dataFrame({ s: [big] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assert(res[0] === 100_005, "large 100k+ char string should return exact length");
});

/** 30. Output column schema dtype is Int32 */
test("30. Output column schema dtype is Int32", () => {
    const df = $df.dataFrame({ s: ["hello", null] });
    const outDf = df.select($df.col("s").str.lenChars().alias("out"));
    assertEqual(outDf.schema.out, $df.Int32, "lenChars output column dtype should be Int32");
});

/** 31. Reversed UTF-16 surrogate pair counts as 2 */
test("31. Reversed UTF-16 surrogate pair counts as 2", () => {
    const df = $df.dataFrame({ s: ["\uDE00\uD83D"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [2], "reversed UTF-16 surrogate pair should count as 2");
});

/** 32. Works on literal expression ($df.lit) */
test("32. Works on literal expression ($df.lit)", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.select($df.lit("😀é").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [2], "lit string expression should evaluate code point length");
});

/** 33. High surrogate at end of string, lone low surrogate, and double-high + low surrogate */
test("33. High surrogate at end of string, lone low surrogate, and double-high + low surrogate", () => {
    const df = $df.dataFrame({ s: ["a\uD800", "\uDFFF", String.fromCodePoint(0xD83D, 0x1F600), String.fromCodePoint(0x1F600, 0xDE00)] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [2, 1, 2, 2], "surrogate boundary sequences should count exact code points");
});

/** 34. Regional indicator flags (2 code points each) and variation selectors (emoji + U+FE0F = 2) */
test("34. Regional indicator flags (2 code points each) and variation selectors (emoji + U+FE0F = 2)", () => {
    const df = $df.dataFrame({ s: ["🇺🇸", "❤️"] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [2, 2], "flag and variation-selector emoji count underlying code points");
});

/** 35. ObjectType coercion (NaN, -Infinity, -0, BigInt, custom toString) */
test("35. ObjectType coercion (NaN, -Infinity, -0, BigInt, custom toString)", () => {
    const df = $df.dataFrame(
        { s: [NaN, -Infinity, -0, 9007199254740993n, { toString: () => "hi😀" }, null] },
        { s: ObjectType }
    );
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [3, 9, 1, 16, 3, null], "ObjectType values coerce via String() before counting");
});

/** 36. .arr.eval() with null inner elements, empty arrays, and null outer row */
test("36. .arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ arr: [["😀", null, ""], [], null] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.lenChars()).alias("lens")).toDict()["lens"];
    assertDeepEqual(res, [[1, null, 0], [], null], "arr.eval should preserve inner and outer nulls");
});

/** 37. Chaining with str.trim() */
test("37. Chaining with str.trim()", () => {
    const df = $df.dataFrame({ s: ["  e\u0301  "] });
    const res = df.select($df.col("s").str.trim().str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [2], "trimmed decomposed accent should have 2 code points");
});

/** 38. Chaining with str.trim() and str.normalize("NFC") */
test("38. Chaining with str.trim() and str.normalize(\"NFC\")", () => {
    const df = $df.dataFrame({ s: ["  e\u0301  "] });
    const res = df.select($df.col("s").str.trim().str.normalize("NFC").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(res, [1], "trimmed and NFC-normalized accent should have 1 code point");
});

/** 39. Large astral/emoji string (60k emojis) */
test("39. Large astral/emoji string (60k emojis)", () => {
    const big = "😀".repeat(60_000);
    const df = $df.dataFrame({ s: [big] });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"];
    assertEqual(res[0], 60_000, "large 60k emoji string should count code points not UTF-16 units");
});

/** 40. Large row count (10,000 rows) */
test("40. Large row count (10,000 rows)", () => {
    const rows = Array.from({ length: 10_000 }, (_, i) => (i % 2 === 0 ? "abc" : "😀é"));
    const df = $df.dataFrame({ s: rows });
    const res = df.select($df.col("s").str.lenChars().alias("out")).toDict()["out"] as number[];
    assertEqual(res.length, 10_000, "large row count output length");
    for (let i = 0; i < 10_000; i++) {
        const expected = i % 2 === 0 ? 3 : 2;
        if (res[i] !== expected) {
            throw new Error(`Row ${i} mismatch: got ${res[i]}, expected ${expected}`);
        }
    }
});
