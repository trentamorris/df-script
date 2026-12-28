import { $df, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/lenBytes.test.ts...");

/** 1. empty string returns 0 */
test("1. empty string returns 0", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [0], "empty string should have 0 bytes");
});

/** 2. ASCII characters are 1 byte each */
test("2. ASCII characters are 1 byte each", () => {
    const df = $df.dataFrame({ s: ["a", "hello", "ABC123"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [1, 5, 6], "ASCII chars should be 1 byte each");
});

/** 3. 2-byte UTF-8 character ("é") */
test("3. 2-byte UTF-8 character (\"é\")", () => {
    const df = $df.dataFrame({ s: ["é", "café"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [2, 5], "2-byte UTF-8 char é should count as 2 bytes");
});

/** 4. 3-byte UTF-8 character ("日") */
test("4. 3-byte UTF-8 character (\"日\")", () => {
    const df = $df.dataFrame({ s: ["日", "日本語"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [3, 9], "3-byte UTF-8 char 日 should count as 3 bytes");
});

/** 5. 4-byte UTF-8 character ("😀") */
test("5. 4-byte UTF-8 character (\"😀\")", () => {
    const df = $df.dataFrame({ s: ["😀", "🚀🔥"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [4, 8], "4-byte UTF-8 emoji should count as 4 bytes");
});

/** 6. mixed 1/2/3/4-byte UTF-8 string */
test("6. mixed 1/2/3/4-byte UTF-8 string", () => {
    const df = $df.dataFrame({ s: ["aé日😀"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [10], "mixed 1+2+3+4-byte string should be 10 bytes");
});

/** 7. ZWJ emoji sequence */
test("7. ZWJ emoji sequence", () => {
    const family = "👨‍👩‍👧‍👦";
    const df = $df.dataFrame({ s: [family] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [25], "ZWJ family emoji should be 25 UTF-8 bytes");
});

/** 8. NFC vs NFD combining characters have different byte lengths */
test("8. NFC vs NFD combining characters have different byte lengths", () => {
    const nfc = "\u00E9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [2, 3], "NFC é should be 2 bytes and NFD e+combining acute should be 3 bytes");
});

/** 9. lone UTF-16 surrogate encodes as 3-byte U+FFFD */
test("9. lone UTF-16 surrogate encodes as 3-byte U+FFFD", () => {
    const df = $df.dataFrame({ s: ["\uD800", "a\uD800b"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [3, 5], "lone UTF-16 surrogate should encode to 3-byte U+FFFD");
});

/** 10. control characters are 1 byte each */
test("10. control characters are 1 byte each", () => {
    const df = $df.dataFrame({ s: ["\t", "\n", "\r", "\0", "\t\n\r\0"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [1, 1, 1, 1, 4], "control chars should be 1 byte each");
});

/** 11. RTL text byte length */
test("11. RTL text byte length", () => {
    const df = $df.dataFrame({ s: ["مرحبا"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [10], "RTL Arabic word مرحبا should be 10 bytes");
});

/** 12. null row propagates as null */
test("12. null row propagates as null", () => {
    const df = $df.dataFrame({ s: ["hi", null, "ok"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [2, null, 2], "null row should return null");
});

/** 13. undefined row propagates as null */
test("13. undefined row propagates as null", () => {
    const df = $df.dataFrame({ s: ["hi", undefined, "ok"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [2, null, 2], "undefined row should return null");
});

/** 14. numeric column coerced to string */
test("14. numeric column coerced to string", () => {
    const df = $df.dataFrame({ n: [123, 0, null] });
    const res = df.select([$df.col("n").str.lenBytes().alias("nb")]).toDict().nb;
    assertDeepEqual(res, [3, 1, null], "numeric column should coerce to string byte length");
});

/** 15. boolean column coerced to string */
test("15. boolean column coerced to string", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const res = df.select([$df.col("b").str.lenBytes().alias("bb")]).toDict().bb;
    assertDeepEqual(res, [4, 5, null], "boolean column should coerce to string byte length");
});

/** 16. 0-row DataFrame returns empty array */
test("16. 0-row DataFrame returns empty array", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

/** 17. all-null column returns all nulls */
test("17. all-null column returns all nulls", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [null, null, null], "all-null column should return all nulls");
});

/** 18. all-empty string column returns all zeros */
test("18. all-empty string column returns all zeros", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [0, 0, 0], "all-empty column should return all zeros");
});

/** 19. df.slice(1, 3) end exclusive */
test("19. df.slice(1, 3) end exclusive", () => {
    const df = $df.dataFrame({ s: ["a", "é", "日", "😀"] });
    const res = df.slice(1, 3).select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [2, 3], "slice(1, 3) should include indices 1 and 2 only");
});

/** 20. empty filter() result */
test("20. empty filter() result", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc"] });
    const res = df.filter($df.col("s").str.lenBytes().gt(100)).select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [], "empty filter result should return empty array");
});

/** 21. empty df.slice(2, 2) result */
test("21. empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ s: ["a", "bb", "ccc"] });
    const res = df.slice(2, 2).select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [], "empty slice(2, 2) should return empty array");
});

/** 22. default column name without alias */
test("22. default column name without alias", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select([$df.col("s").str.lenBytes()]).toDict();
    assert("s" in res, "default column name should be 's'");
    assertDeepEqual(res.s, [3], "default column value should be [3]");
});

/** 23. withColumns preserves existing columns */
test("23. withColumns preserves existing columns", () => {
    const df = $df.dataFrame({ s: ["a", "café"] });
    const res = df.withColumns($df.col("s").str.lenBytes().alias("lb")).toDict();
    assertDeepEqual(res.s, ["a", "café"], "original column should be preserved");
    assertDeepEqual(res.lb, [1, 5], "added column should contain byte lengths");
});

/** 24. filter predicate using lenBytes */
test("24. filter predicate using lenBytes", () => {
    const df = $df.dataFrame({ s: ["a", "é", "日", "😀"] });
    const res = df.filter($df.col("s").str.lenBytes().ge(3)).toDict().s;
    assertDeepEqual(res, ["日", "😀"], "filter predicate should keep rows with >= 3 bytes");
});

/** 25. groupBy aggregation with lenBytes */
test("25. groupBy aggregation with lenBytes", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], s: ["é", "a", "日", "bb"] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.lenBytes().sum().alias("totalBytes"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res.g, ["a", "b"], "group keys should be sorted");
    assertDeepEqual(res.totalBytes, [3, 5], "group byte totals should match");
});

/** 26. over() window expression */
test("26. over() window expression", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["é", "a", "😀"] });
    const res = df.withColumns($df.col("s").str.lenBytes().sum().over("g").alias("groupBytes")).toDict().groupBytes;
    assertDeepEqual(res, [3, 3, 4], "over() window should sum byte lengths per group");
});

/** 27. arr.eval() with lenBytes */
test("27. arr.eval() with lenBytes", () => {
    const df = $df.dataFrame({ arr: [["a", "é"], ["日", "😀"]] });
    const res = df.select([$df.col("arr").arr.eval($df.element().str.lenBytes()).alias("bytes")]).toDict().bytes;
    assertDeepEqual(res, [[1, 2], [3, 4]], "arr.eval should compute byte length for each element");
});

/** 28. chaining with arithmetic add(1) */
test("28. chaining with arithmetic add(1)", () => {
    const df = $df.dataFrame({ s: ["a", "é", null] });
    const res = df.select([$df.col("s").str.lenBytes().add(1).alias("lb1")]).toDict().lb1;
    assertDeepEqual(res, [2, 3, null], "chaining add(1) should increment non-null byte lengths");
});

/** 29. idempotency */
test("29. idempotency", () => {
    const df = $df.dataFrame({ s: ["hello", "café", "😀", null] });
    const r1 = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    const r2 = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(r1, r2, "repeated lenBytes calls should produce identical results");
});

/** 30. large ASCII string (100k chars) */
test("30. large ASCII string (100k chars)", () => {
    const largeAscii = "a".repeat(100_000);
    const df = $df.dataFrame({ s: [largeAscii] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertEqual(res[0], 100_000, "100k ASCII chars should be 100,000 bytes");
});

/** 31. large 2-byte UTF-8 string (50k chars) */
test("31. large 2-byte UTF-8 string (50k chars)", () => {
    const largeUtf8 = "é".repeat(50_000);
    const df = $df.dataFrame({ s: [largeUtf8] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertEqual(res[0], 100_000, "50k 2-byte UTF-8 chars should be 100,000 bytes");
});

/** 32. output column schema dtype is Int32 */
test("32. output column schema dtype is Int32", () => {
    const df = $df.dataFrame({ s: ["hello", "café"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]);
    assertEqual(res.schema.lb, $df.Int32, "lenBytes output column dtype should be Int32");
});

/** 33. UTF-8 byte-length boundary code points */
test("33. UTF-8 byte-length boundary code points", () => {
    const df = $df.dataFrame({
        s: [
            "\u007F",
            "\u0080",
            "\u07FF",
            "\u0800",
            "\uFFFF",
            String.fromCodePoint(0x10000),
            String.fromCodePoint(0x10FFFF),
        ],
    });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [1, 2, 2, 3, 3, 4, 4], "UTF-8 boundary code points should match exact byte widths");
});

/** 34. lone low surrogate encodes as 3-byte U+FFFD */
test("34. lone low surrogate encodes as 3-byte U+FFFD", () => {
    const df = $df.dataFrame({ s: ["\uDC00"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [3], "lone low surrogate should be 3 bytes");
});

/** 35. reversed surrogate pair encodes as two 3-byte U+FFFD */
test("35. reversed surrogate pair encodes as two 3-byte U+FFFD", () => {
    const df = $df.dataFrame({ s: ["\uDC00\uD800"] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [6], "reversed surrogate pair should be 6 bytes");
});

/** 36. Surrogate boundary sequences: trailing high, double-high + low, valid pair + trailing low */
test("36. Surrogate boundary sequences: trailing high, double-high + low, valid pair + trailing low", () => {
    const df = $df.dataFrame({ s: ["a\uD800", String.fromCodePoint(0xD83D, 0x1F600), String.fromCodePoint(0x1F600, 0xDE00)] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [4, 7, 7], "Surrogate boundary sequences should compute exact UTF-8 byte lengths");
});

/** 37. ObjectType coercion (NaN, -Infinity, -0, BigInt, custom toString with multi-byte UTF-8) */
test("37. ObjectType coercion (NaN, -Infinity, -0, BigInt, custom toString with multi-byte UTF-8)", () => {
    const df = $df.dataFrame(
        { s: [NaN, -Infinity, -0, 9007199254740993n, { toString: () => "hi😀" }, null] },
        { s: ObjectType }
    );
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [3, 9, 1, 16, 6, null], "ObjectType values coerce via String() before counting bytes");
});

/** 38. .arr.eval() with null inner elements, empty arrays, and null outer row */
test("38. .arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ arr: [["😀", null, ""], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().str.lenBytes()).alias("bytes")]).toDict().bytes;
    assertDeepEqual(res, [[4, null, 0], [], null], "arr.eval should preserve inner and outer nulls");
});

/** 39. Works on literal expression ($df.lit) */
test("39. Works on literal expression ($df.lit)", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.select([$df.lit("😀é").str.lenBytes().alias("lb")]).toDict().lb;
    assertDeepEqual(res, [6], "lit string expression collapses to 1-row UTF-8 byte length (4 + 2 = 6)");
});

/** 40. Large 4-byte UTF-8 emoji string (30k emojis = 120,000 bytes) */
test("40. Large 4-byte UTF-8 emoji string (30k emojis = 120,000 bytes)", () => {
    const bigEmoji = "😀".repeat(30_000);
    const df = $df.dataFrame({ s: [bigEmoji] });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb;
    assertEqual(res[0], 120_000, "30k 4-byte emojis should be 120,000 bytes");
});

/** 41. Large row count (10,000 rows) */
test("41. Large row count (10,000 rows)", () => {
    const n = 10_000;
    const data = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? "😀é" : "abc"));
    const df = $df.dataFrame({ s: data });
    const res = df.select([$df.col("s").str.lenBytes().alias("lb")]).toDict().lb as number[];
    assertEqual(res.length, n, "10k rows length");
    assert(res[0] === 6 && res[1] === 3 && res[n - 1] === 3, "10k rows sampled");
});
