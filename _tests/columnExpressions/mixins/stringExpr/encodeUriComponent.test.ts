import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic ASCII alphanumeric characters remain unchanged", () => {
    const df = $df.dataFrame({ s: ["abc", "XYZ", "0123456789"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["abc", "XYZ", "0123456789"], "ASCII alphanumeric should remain unchanged");
});

test("Spaces are encoded as %20", () => {
    const df = $df.dataFrame({ s: ["hello world", "  ", "a b c"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["hello%20world", "%20%20", "a%20b%20c"], "Spaces should encode to %20");
});

test("Reserved URI characters are percent-encoded", () => {
    const df = $df.dataFrame({ s: ["?", "&", "=", "/", "#", ":", "@", "+", "?a=1&b=2"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(
        res,
        ["%3F", "%26", "%3D", "%2F", "%23", "%3A", "%40", "%2B", "%3Fa%3D1%26b%3D2"],
        "Reserved URI characters should be percent-encoded"
    );
});

test("Unreserved URI characters remain unchanged", () => {
    const df = $df.dataFrame({ s: ["-", "_", ".", "~", "!", "'", "(", ")", "*"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(
        res,
        ["-", "_", ".", "~", "!", "'", "(", ")", "*"],
        "Unreserved URI characters should remain unchanged"
    );
});

test("Empty string remains empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, [""], "Empty string should remain empty");
});

test("null and undefined rows are preserved as null/undefined", () => {
    const df = $df.dataFrame({ s: ["hello world", null, undefined] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertEqual(res[0], "hello%20world", "Non-null row should encode");
    assert(res[1] === null, "null row should remain null");
    assert(res[2] === null || res[2] === undefined, "undefined row should remain null or undefined");
});

test("Unicode and multi-byte UTF-8 characters are percent-encoded", () => {
    const df = $df.dataFrame({ s: ["café", "日本語"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, [encodeURIComponent("café"), encodeURIComponent("日本語")], "Unicode UTF-8 should encode correctly");
});

test("Emoji (surrogate pairs) are percent-encoded", () => {
    const df = $df.dataFrame({ s: ["😀", "a🚀b"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, [encodeURIComponent("😀"), encodeURIComponent("a🚀b")], "Emoji should encode correctly");
});

test("Lone surrogate falls back to returning original string", () => {
    const lone = "\uD800";
    const df = $df.dataFrame({ s: [lone] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, [lone], "Lone surrogate should return original string on URIError");
});

test("Null byte is encoded as %00", () => {
    const df = $df.dataFrame({ s: ["\0", "a\0b"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["%00", "a%00b"], "Null byte should encode to %00");
});

test("Round-trip with .str.decodeUriComponent() restores original strings", () => {
    const inputs = ["hello world", "a=1&b=2/c#d", "café 😀", "100%", ""];
    const df = $df.dataFrame({ s: inputs });
    const res = df
        .select($df.col("s").str.encodeUriComponent().str.decodeUriComponent().alias("rt"))
        .toDict()["rt"];
    assertDeepEqual(res, inputs, "Round-trip encode/decode should restore original strings");
});

test("0-row DataFrame returns empty column", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

test("All-null column stays all-null", () => {
    const df = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, [null, null, null], "All-null column should stay all-null");
});

test("All-empty string column stays all-empty", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["", "", ""], "All-empty column should stay all-empty");
});

test("Works after df.slice(1, 3) (end exclusive)", () => {
    const df = $df.dataFrame({ s: ["a b", "c d", "e f", "g h"] });
    const res = df.slice(1, 3).select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["c%20d", "e%20f"], "slice(1, 3) should encode rows 1 and 2");
});

test("Works on empty filter() result", () => {
    const df = $df.dataFrame({ s: ["a b", "c d"] });
    const res = df
        .filter($df.col("s").eq("missing"))
        .select($df.col("s").str.encodeUriComponent().alias("enc"))
        .toDict()["enc"];
    assertDeepEqual(res, [], "Empty filter result should return empty array");
});

test("Works on empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ s: ["a b", "c d", "e f"] });
    const res = df.slice(2, 2).select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, [], "Empty slice(2, 2) should return empty array");
});

test("Default column name without alias", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    const dict = df.select($df.col("s").str.encodeUriComponent()).toDict();
    assertDeepEqual(dict["s"], ["hello%20world"], "Default column name should match source column");
});

test("Works inside withColumns()", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["a b", "c&d"] });
    const dict = df.withColumns($df.col("s").str.encodeUriComponent().alias("enc")).toDict();
    assertDeepEqual(dict["id"], [1, 2], "withColumns should preserve existing columns");
    assertDeepEqual(dict["enc"], ["a%20b", "c%26d"], "withColumns should add encoded column");
});

test("Works inside filter()", () => {
    const df = $df.dataFrame({ s: ["a b", "ab", "c d"] });
    const res = df.filter($df.col("s").str.encodeUriComponent().eq("a%20b")).toDict()["s"];
    assertDeepEqual(res, ["a b"], "filter should match on encoded value");
});

test("Works inside groupBy() with sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], s: ["x y", "z w", "p q"] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.encodeUriComponent().first().alias("enc"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res["g"], ["a", "b"], "groupBy keys should be sorted");
    assertDeepEqual(res["enc"], ["z%20w", "x%20y"], "groupBy agg should encode first value per group");
});

test("Works with .over() window expression", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["x y", "z", "p q"] });
    const res = df
        .withColumns($df.col("s").str.encodeUriComponent().first().over("g").alias("enc_first"))
        .toDict()["enc_first"];
    assertDeepEqual(res, ["x%20y", "x%20y", "p%20q"], ".over() should partition encoded values");
});

test("Works inside .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["a b", "c&d"], ["e=f"]] });
    const res = df
        .select($df.col("arr").arr.eval($df.element().str.encodeUriComponent()).alias("enc_arr"))
        .toDict()["enc_arr"];
    assertDeepEqual(res, [["a%20b", "c%26d"], ["e%3Df"]], ".arr.eval() should encode each element");
});

test("Chaining with .str.trim()", () => {
    const df = $df.dataFrame({ s: ["  hello world  "] });
    const res = df.select($df.col("s").str.trim().str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["hello%20world"], "Chained trim + encodeUriComponent should work");
});

test("Double encoding encodes percent signs (% -> %25)", () => {
    const df = $df.dataFrame({ s: ["a b"] });
    const res = df
        .select($df.col("s").str.encodeUriComponent().str.encodeUriComponent().alias("enc2"))
        .toDict()["enc2"];
    assertDeepEqual(res, ["a%2520b"], "Double encodeUriComponent should encode % as %25");
});

test("Large input string encodes correctly", () => {
    const large = "a b&c=d/".repeat(5000);
    const df = $df.dataFrame({ s: [large] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertEqual(res[0], encodeURIComponent(large), "Large input should encode identically to native encodeURIComponent");
});

test("Lone low surrogate, reversed surrogate pair, and lone surrogate inside valid text are returned unchanged", () => {
    const df = $df.dataFrame({ s: ["\uDFFF", "\uDFFF\uD800", "hello \uD800 world"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["\uDFFF", "\uDFFF\uD800", "hello \uD800 world"], "Malformed surrogate sequences should be returned unchanged");
});

test("Control characters are percent-encoded", () => {
    const df = $df.dataFrame({ s: ["a\tb\nc\rd"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["a%09b%0Ac%0Dd"], "Control characters should be percent-encoded");
});

test("NFC vs NFD combining characters encode distinctly", () => {
    const df = $df.dataFrame({ s: ["\u00e9", "e\u0301"] });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertDeepEqual(res, ["%C3%A9", "e%CC%81"], "NFC and NFD combining characters should encode to their respective UTF-8 byte sequences");
});

test("Non-string columns are coerced via String()", () => {
    const df = $df.dataFrame({ n: [42, -1, null], b: [true, false, null] });
    const dict = df
        .select(
            $df.col("n").str.encodeUriComponent().alias("enc_n"),
            $df.col("b").str.encodeUriComponent().alias("enc_b")
        )
        .toDict();
    assertDeepEqual(dict["enc_n"], ["42", "-1", null], "Numeric column should be coerced via String() with null preserved");
    assertDeepEqual(dict["enc_b"], ["true", "false", null], "Boolean column should be coerced via String() with null preserved");
});

test(".arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ arr: [["a b", null, "c&d"], [], null] });
    const res = df
        .select($df.col("arr").arr.eval($df.element().str.encodeUriComponent()).alias("enc_arr"))
        .toDict()["enc_arr"];
    assertDeepEqual(res, [["a%20b", null, "c%26d"], [], null], ".arr.eval() should preserve null inner elements, empty arrays, and null outer rows");
});

test("Repeated evaluation is idempotent", () => {
    const df = $df.dataFrame({ s: ["a b", "c&d", null, "e=f"] });
    const expr = $df.col("s").str.encodeUriComponent().alias("enc");
    const first = df.select(expr).toDict()["enc"];
    const second = df.select(expr).toDict()["enc"];
    assertDeepEqual(first, second, "Repeated evaluation of the same expression should produce identical results");
});

test("Large row count (5,000 rows) encodes correctly", () => {
    const rows = Array.from({ length: 5000 }, (_, i) => `item ${i}&k=${i}`);
    const expected = Array.from({ length: 5000 }, (_, i) => encodeURIComponent(`item ${i}&k=${i}`));
    const df = $df.dataFrame({ s: rows });
    const res = df.select($df.col("s").str.encodeUriComponent().alias("enc")).toDict()["enc"];
    assertEqual(res.length, 5000, "Result should have 5,000 rows");
    assertDeepEqual(res, expected, "All 5,000 rows should encode identically to native encodeURIComponent");
});
