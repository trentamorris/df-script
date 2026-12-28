import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/decodeUriComponent.test.ts...");

/** 1. Basic percent-encoded ASCII */
test("1. Basic percent-encoded ASCII", () => {
    const df = $df.dataFrame({ s: ["hello%20world%21"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["hello world!"]);
});

/** 2. Reserved URI characters (?, &, =, /, #, :, @, +) */
test("2. Reserved URI characters (?, &, =, /, #, :, @, +)", () => {
    const df = $df.dataFrame({ s: ["%3F%26%3D%2F%23%3A%40%2B"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["?&=/#:@+"]);
});

/** 3. Literal '+' is preserved (decodeURIComponent does not treat '+' as space) */
test("3. Literal '+' is preserved (decodeURIComponent does not treat '+' as space)", () => {
    const df = $df.dataFrame({ s: ["a+b+c"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["a+b+c"]);
});

/** 4. Double-encoded string decodes only once */
test("4. Double-encoded string decodes only once", () => {
    const df = $df.dataFrame({ s: ["%2520"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["%20"]);
});

/** 5. Malformed bare percent returns original string */
test("5. Malformed bare percent returns original string", () => {
    const df = $df.dataFrame({ s: ["%"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["%"]);
});

/** 6. Malformed truncated UTF-8 sequence returns original string */
test("6. Malformed truncated UTF-8 sequence returns original string", () => {
    const df = $df.dataFrame({ s: ["%E0%A4%A"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["%E0%A4%A"]);
});

/** 7. Malformed non-hex percent sequence returns original string */
test("7. Malformed non-hex percent sequence returns original string", () => {
    const df = $df.dataFrame({ s: ["%ZZ"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["%ZZ"]);
});

/** 8. Empty string */
test("8. Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, [""]);
});

/** 9. null and undefined rows yield null */
test("9. null and undefined rows yield null", () => {
    const df = $df.dataFrame({ s: ["a%20b", null, undefined, "c"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["a b", null, null, "c"]);
});

/** 10. Unicode / multi-byte UTF-8 */
test("10. Unicode / multi-byte UTF-8", () => {
    const df = $df.dataFrame({ s: ["%C3%A9", "%E4%B8%AD%E6%96%87"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["é", "中文"]);
});

/** 11. Emoji (4-byte UTF-8) */
test("11. Emoji (4-byte UTF-8)", () => {
    const df = $df.dataFrame({ s: ["%F0%9F%98%80"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["😀"]);
});

/** 12. Null byte %00 */
test("12. Null byte %00", () => {
    const df = $df.dataFrame({ s: ["a%00b"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["a\0b"]);
});

/** 13. Round-trip with encodeUriComponent */
test("13. Round-trip with encodeUriComponent", () => {
    const input = ["hello world", "a&b=c?d#e/f", "café 😀", ""];
    const df = $df.dataFrame({ s: input });
    const res = df
        .select($df.col("s").str.encodeUriComponent().str.decodeUriComponent().alias("rt"))
        .toDict()["rt"];
    assertDeepEqual(res, input);
});

/** 14. Lowercase hex digits */
test("14. Lowercase hex digits", () => {
    const df = $df.dataFrame({ s: ["%2f%3a"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["/:"]);
});

/** 15. Mixed-case hex digits */
test("15. Mixed-case hex digits", () => {
    const df = $df.dataFrame({ s: ["%2F%3a%20"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["/: "]);
});

/** 16. 0-row DataFrame */
test("16. 0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, []);
});

/** 17. All-null column */
test("17. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, [null, null, null]);
});

/** 18. All-empty string column */
test("18. All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["", "", ""]);
});

/** 19. df.slice(1, 3) */
test("19. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a%201", "b%202", "c%203", "d%204"] });
    const res = df.slice(1, 3).select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["b 2", "c 3"]);
});

/** 20. Empty filter() result */
test("20. Empty filter() result", () => {
    const df = $df.dataFrame({ s: ["a%201", "b%202"] });
    const res = df
        .filter($df.col("s").eq("none"))
        .select($df.col("s").str.decodeUriComponent().alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, []);
});

/** 21. Empty df.slice(2, 2) result */
test("21. Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ s: ["a%201", "b%202", "c%203"] });
    const res = df.slice(2, 2).select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, []);
});

/** 22. Default column name preserved when unaliased */
test("22. Default column name preserved when unaliased", () => {
    const df = $df.dataFrame({ s: ["hi%20there"] });
    const res = df.select($df.col("s").str.decodeUriComponent()).toDict()["s"];
    assertDeepEqual(res, ["hi there"]);
});

/** 23. withColumns preserves original columns */
test("23. withColumns preserves original columns", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["a%20b", "c%20d"] });
    const dict = df.withColumns($df.col("s").str.decodeUriComponent().alias("dec")).toDict();
    assertDeepEqual(dict["id"], [1, 2]);
    assertDeepEqual(dict["s"], ["a%20b", "c%20d"]);
    assertDeepEqual(dict["dec"], ["a b", "c d"]);
});

/** 24. filter() using decodeUriComponent */
test("24. filter() using decodeUriComponent", () => {
    const df = $df.dataFrame({ s: ["hello%20world", "foo%20bar", "hello world"] });
    const res = df
        .filter($df.col("s").str.decodeUriComponent().eq("hello world"))
        .toDict()["s"];
    assertDeepEqual(res, ["hello%20world", "hello world"]);
});

/** 25. groupBy() with decodeUriComponent and sort({ by: "g" }) */
test("25. groupBy() with decodeUriComponent and sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "a"],
        s: ["x%201", "y%202", "y%202"],
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.decodeUriComponent().first().alias("firstDec"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res["g"], ["a", "b"]);
    assertDeepEqual(res["firstDec"], ["y 2", "x 1"]);
});

/** 26. .over() window expression */
test("26. .over() window expression", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b"],
        s: ["hello%20a", "world%20a", "hi%20b"],
    });
    const res = df
        .select($df.col("s").str.decodeUriComponent().over("g").alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, ["hello a", "world a", "hi b"]);
});

/** 27. .arr.eval() on list-of-strings column */
test("27. .arr.eval() on list-of-strings column", () => {
    const df = $df.dataFrame({
        arr: [["a%201", "b%202"], ["c%21"]],
    });
    const res = df
        .select($df.col("arr").arr.eval($df.element().str.decodeUriComponent()).alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, [["a 1", "b 2"], ["c!"]]);
});

/** 28. Chaining with trim and toUpperCase */
test("28. Chaining with trim and toUpperCase", () => {
    const df = $df.dataFrame({ s: ["%20hello%20world%20"] });
    const res = df
        .select($df.col("s").str.decodeUriComponent().str.trim().str.toUpperCase().alias("out"))
        .toDict()["out"];
    assertDeepEqual(res, ["HELLO WORLD"]);
});

/** 29. Idempotency on unencoded plain ASCII */
test("29. Idempotency on unencoded plain ASCII", () => {
    const df = $df.dataFrame({ s: ["plain-text_123.foo~bar"] });
    const res = df
        .select($df.col("s").str.decodeUriComponent().str.decodeUriComponent().alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, ["plain-text_123.foo~bar"]);
});

/** 30. Large input (5000 rows) */
test("30. Large input (5000 rows)", () => {
    const n = 5000;
    const data = new Array<string>(n);
    for (let i = 0; i < n; i++) data[i] = `item%20${i}%21`;
    const df = $df.dataFrame({ s: data });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"] as string[];
    assertEqual(res.length, n);
    assert(res[0] === "item 0!", "first row mismatch");
    assert(res[n - 1] === `item ${n - 1}!`, "last row mismatch");
});

/** 31. Overlong UTF-8, invalid continuation bytes, encoded lone surrogates fall back to original */
test("31. Overlong UTF-8, invalid continuation bytes, encoded lone surrogates fall back to original", () => {
    const input = ["%C0%AF", "%FF", "%ED%A0%80", "abc%2"];
    const df = $df.dataFrame({ s: input });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, input);
});

/** 32. Valid + malformed mixed in same string returns original untouched */
test("32. Valid + malformed mixed in same string returns original untouched", () => {
    const input = ["hello%20world%ZZ", "%20%2"];
    const df = $df.dataFrame({ s: input });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, input);
});

/** 33. Encoded control characters */
test("33. Encoded control characters", () => {
    const df = $df.dataFrame({ s: ["a%09b%0Ac%0Dd"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["a\tb\nc\rd"]);
});

/** 34. NFC vs NFD percent-encoded sequences */
test("34. NFC vs NFD percent-encoded sequences", () => {
    const df = $df.dataFrame({ s: ["%C3%A9", "e%CC%81"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"] as string[];
    assertDeepEqual(res, ["\u00E9", "e\u0301"]);
    assert(res[0] !== res[1], "NFC and NFD should remain distinct");
});

/** 35. Non-string columns coerced via String() */
test("35. Non-string columns coerced via String()", () => {
    const df = $df.dataFrame({
        num: [42, 0, null],
        bool: [true, false, null],
    });
    const dict = df
        .select(
            $df.col("num").str.decodeUriComponent().alias("numDec"),
            $df.col("bool").str.decodeUriComponent().alias("boolDec"),
        )
        .toDict();
    assertDeepEqual(dict["numDec"], ["42", "0", null]);
    assertDeepEqual(dict["boolDec"], ["true", "false", null]);
});

/** 36. .arr.eval() with null inner elements, empty arrays, and null outer row */
test("36. .arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({
        arr: [["a%201", null, "b%21"], [], null],
    });
    const res = df
        .select($df.col("arr").arr.eval($df.element().str.decodeUriComponent()).alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, [["a 1", null, "b!"], [], null]);
});

/** 37. Very long individual string */
test("37. Very long individual string", () => {
    const segment = "a%20b%26c%3Dd%2F";
    const decodedSegment = "a b&c=d/";
    const repeats = 5000;
    const input = segment.repeat(repeats);
    const expected = decodedSegment.repeat(repeats);
    const df = $df.dataFrame({ s: [input] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"] as string[];
    assertEqual(res.length, 1);
    assert(res[0] === expected, "very long decoded string mismatch");
});
