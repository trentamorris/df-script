import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";


test("Basic percent-encoded ASCII", () => {
    const df = $df.dataFrame({ s: ["hello%20world%21"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["hello world!"]);
});

test("Reserved URI characters (?, &, =, /, #, :, @, +)", () => {
    const df = $df.dataFrame({ s: ["%3F%26%3D%2F%23%3A%40%2B"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["?&=/#:@+"]);
});

test("Literal '+' is preserved (decodeURIComponent does not treat '+' as space)", () => {
    const df = $df.dataFrame({ s: ["a+b+c"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["a+b+c"]);
});

test("Double-encoded string decodes only once", () => {
    const df = $df.dataFrame({ s: ["%2520"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["%20"]);
});

test("Malformed bare percent returns original string", () => {
    const df = $df.dataFrame({ s: ["%"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["%"]);
});

test("Malformed truncated UTF-8 sequence returns original string", () => {
    const df = $df.dataFrame({ s: ["%E0%A4%A"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["%E0%A4%A"]);
});

test("Malformed non-hex percent sequence returns original string", () => {
    const df = $df.dataFrame({ s: ["%ZZ"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["%ZZ"]);
});

test("Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, [""]);
});

test("null and undefined rows yield null", () => {
    const df = $df.dataFrame({ s: ["a%20b", null, undefined, "c"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["a b", null, null, "c"]);
});

test("Unicode / multi-byte UTF-8", () => {
    const df = $df.dataFrame({ s: ["%C3%A9", "%E4%B8%AD%E6%96%87"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["é", "中文"]);
});

test("Emoji (4-byte UTF-8)", () => {
    const df = $df.dataFrame({ s: ["%F0%9F%98%80"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["😀"]);
});

test("Null byte %00", () => {
    const df = $df.dataFrame({ s: ["a%00b"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["a\0b"]);
});

test("Round-trip with encodeUriComponent", () => {
    const input = ["hello world", "a&b=c?d#e/f", "café 😀", ""];
    const df = $df.dataFrame({ s: input });
    const res = df
        .select($df.col("s").str.encodeUriComponent().str.decodeUriComponent().alias("rt"))
        .toDict()["rt"];
    assertDeepEqual(res, input);
});

test("Lowercase hex digits", () => {
    const df = $df.dataFrame({ s: ["%2f%3a"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["/:"]);
});

test("Mixed-case hex digits", () => {
    const df = $df.dataFrame({ s: ["%2F%3a%20"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["/: "]);
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, []);
});

test("All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, [null, null, null]);
});

test("All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["", "", ""]);
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a%201", "b%202", "c%203", "d%204"] });
    const res = df.slice(1, 3).select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["b 2", "c 3"]);
});

test("Empty filter() result", () => {
    const df = $df.dataFrame({ s: ["a%201", "b%202"] });
    const res = df
        .filter($df.col("s").eq("none"))
        .select($df.col("s").str.decodeUriComponent().alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, []);
});

test("Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ s: ["a%201", "b%202", "c%203"] });
    const res = df.slice(2, 2).select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, []);
});

test("Default column name preserved when unaliased", () => {
    const df = $df.dataFrame({ s: ["hi%20there"] });
    const res = df.select($df.col("s").str.decodeUriComponent()).toDict()["s"];
    assertDeepEqual(res, ["hi there"]);
});

test("withColumns preserves original columns", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["a%20b", "c%20d"] });
    const dict = df.withColumns($df.col("s").str.decodeUriComponent().alias("dec")).toDict();
    assertDeepEqual(dict["id"], [1, 2]);
    assertDeepEqual(dict["s"], ["a%20b", "c%20d"]);
    assertDeepEqual(dict["dec"], ["a b", "c d"]);
});

test("filter() using decodeUriComponent", () => {
    const df = $df.dataFrame({ s: ["hello%20world", "foo%20bar", "hello world"] });
    const res = df
        .filter($df.col("s").str.decodeUriComponent().eq("hello world"))
        .toDict()["s"];
    assertDeepEqual(res, ["hello%20world", "hello world"]);
});

test("groupBy() with decodeUriComponent and sort({ by: \"g\" })", () => {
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

test(".over() window expression", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b"],
        s: ["hello%20a", "world%20a", "hi%20b"],
    });
    const res = df
        .select($df.col("s").str.decodeUriComponent().over("g").alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, ["hello a", "world a", "hi b"]);
});

test(".arr.eval() on list-of-strings column", () => {
    const df = $df.dataFrame({
        arr: [["a%201", "b%202"], ["c%21"]],
    });
    const res = df
        .select($df.col("arr").arr.eval($df.element().str.decodeUriComponent()).alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, [["a 1", "b 2"], ["c!"]]);
});

test("Chaining with trim and toUpperCase", () => {
    const df = $df.dataFrame({ s: ["%20hello%20world%20"] });
    const res = df
        .select($df.col("s").str.decodeUriComponent().str.trim().str.toUpperCase().alias("out"))
        .toDict()["out"];
    assertDeepEqual(res, ["HELLO WORLD"]);
});

test("Idempotency on unencoded plain ASCII", () => {
    const df = $df.dataFrame({ s: ["plain-text_123.foo~bar"] });
    const res = df
        .select($df.col("s").str.decodeUriComponent().str.decodeUriComponent().alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, ["plain-text_123.foo~bar"]);
});

test("Large input (5000 rows)", () => {
    const n = 5000;
    const data = new Array<string>(n);
    for (let i = 0; i < n; i++) data[i] = `item%20${i}%21`;
    const df = $df.dataFrame({ s: data });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"] as string[];
    assertEqual(res.length, n);
    assert(res[0] === "item 0!", "first row mismatch");
    assert(res[n - 1] === `item ${n - 1}!`, "last row mismatch");
});

test("Overlong UTF-8, invalid continuation bytes, encoded lone surrogates fall back to original", () => {
    const input = ["%C0%AF", "%FF", "%ED%A0%80", "abc%2"];
    const df = $df.dataFrame({ s: input });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, input);
});

test("Valid + malformed mixed in same string returns original untouched", () => {
    const input = ["hello%20world%ZZ", "%20%2"];
    const df = $df.dataFrame({ s: input });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, input);
});

test("Encoded control characters", () => {
    const df = $df.dataFrame({ s: ["a%09b%0Ac%0Dd"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"];
    assertDeepEqual(res, ["a\tb\nc\rd"]);
});

test("NFC vs NFD percent-encoded sequences", () => {
    const df = $df.dataFrame({ s: ["%C3%A9", "e%CC%81"] });
    const res = df.select($df.col("s").str.decodeUriComponent().alias("dec")).toDict()["dec"] as string[];
    assertDeepEqual(res, ["\u00E9", "e\u0301"]);
    assert(res[0] !== res[1], "NFC and NFD should remain distinct");
});

test("Non-string columns coerced via String()", () => {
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

test(".arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({
        arr: [["a%201", null, "b%21"], [], null],
    });
    const res = df
        .select($df.col("arr").arr.eval($df.element().str.decodeUriComponent()).alias("dec"))
        .toDict()["dec"];
    assertDeepEqual(res, [["a 1", null, "b!"], [], null]);
});

test("Very long individual string", () => {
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
