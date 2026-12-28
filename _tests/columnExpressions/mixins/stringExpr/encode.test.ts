import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/encode.test.ts...");

/** 1. Hex encoding basic ASCII string */
test("1. Hex encoding basic ASCII string", () => {
    const df = $df.dataFrame({ text: ["hello world"] });
    const res = df.select($df.col("text").str.encode({ encoding: "hex" }).alias("hex")).toDict()["hex"];
    assertDeepEqual(res, ["68656c6c6f20776f726c64"], "hex encoding of 'hello world'");
});

/** 2. Base64 encoding basic ASCII string */
test("2. Base64 encoding basic ASCII string", () => {
    const df = $df.dataFrame({ text: ["hello world"] });
    const res = df.select($df.col("text").str.encode({ encoding: "base64" }).alias("b64")).toDict()["b64"];
    assertDeepEqual(res, ["aGVsbG8gd29ybGQ="], "base64 encoding of 'hello world'");
});

/** 3. Empty string encoding (hex and base64) */
test("3. Empty string encoding (hex and base64)", () => {
    const df = $df.dataFrame({ text: [""] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], [""], "hex of empty string");
    assertDeepEqual(res["b64"], [""], "base64 of empty string");
});

/** 4. Null and undefined rows preserved as null */
test("4. Null and undefined rows preserved as null", () => {
    const df = $df.dataFrame({ text: ["a", null, undefined, "b"] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], ["61", null, null, "62"], "hex preserves null/undefined as null");
    assertDeepEqual(res["b64"], ["YQ==", null, null, "Yg=="], "base64 preserves null/undefined as null");
});

/** 5. Base64 padding edge case: 1-byte length (==) */
test("5. Base64 padding edge case: 1-byte length (==)", () => {
    const df = $df.dataFrame({ text: ["a"] });
    const res = df.select($df.col("text").str.encode({ encoding: "base64" }).alias("b64")).toDict()["b64"];
    assertDeepEqual(res, ["YQ=="], "1-byte base64 should have == padding");
});

/** 6. Base64 padding edge case: 2-byte length (=) */
test("6. Base64 padding edge case: 2-byte length (=)", () => {
    const df = $df.dataFrame({ text: ["ab"] });
    const res = df.select($df.col("text").str.encode({ encoding: "base64" }).alias("b64")).toDict()["b64"];
    assertDeepEqual(res, ["YWI="], "2-byte base64 should have = padding");
});

/** 7. Base64 padding edge case: 3-byte length (no padding) */
test("7. Base64 padding edge case: 3-byte length (no padding)", () => {
    const df = $df.dataFrame({ text: ["abc"] });
    const res = df.select($df.col("text").str.encode({ encoding: "base64" }).alias("b64")).toDict()["b64"];
    assertDeepEqual(res, ["YWJj"], "3-byte base64 should have no padding");
});

/** 8. Base64 padding edge case: 4-byte length (==) */
test("8. Base64 padding edge case: 4-byte length (==)", () => {
    const df = $df.dataFrame({ text: ["abcd"] });
    const res = df.select($df.col("text").str.encode({ encoding: "base64" }).alias("b64")).toDict()["b64"];
    assertDeepEqual(res, ["YWJjZA=="], "4-byte base64 should have == padding");
});

/** 9. Unicode / multi-byte UTF-8 and emoji encoding */
test("9. Unicode / multi-byte UTF-8 and emoji encoding", () => {
    const df = $df.dataFrame({ text: ["DFScript 🚀", "café", "日本語"] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], [
        "444653637269707420f09f9a80",
        "636166c3a9",
        "e697a5e69cace8aa9e"
    ], "hex encodes multi-byte UTF-8 correctly");
    assertDeepEqual(res["b64"], [
        "REZTY3JpcHQg8J+agA==",
        "Y2Fmw6k=",
        "5pel5pys6Kqe"
    ], "base64 encodes multi-byte UTF-8 correctly");
});

/** 10. Null byte string encoding */
test("10. Null byte string encoding", () => {
    const df = $df.dataFrame({ text: ["\0", "a\0b"] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], ["00", "610062"], "hex encodes null bytes as 00");
    assertDeepEqual(res["b64"], ["AA==", "YQBi"], "base64 encodes null bytes correctly");
});

/** 11. Round-trip encode -> decode (hex) */
test("11. Round-trip encode -> decode (hex)", () => {
    const df = $df.dataFrame({ text: ["hello", "", "café 🚀", "\0x\0", null] });
    const res = df.select(
        $df.col("text").str.encode({ encoding: "hex" }).str.decode({ encoding: "hex" }).alias("rt")
    ).toDict()["rt"];
    assertDeepEqual(res, ["hello", "", "café 🚀", "\0x\0", null], "hex round-trip preserves values");
});

/** 12. Round-trip encode -> decode (base64) */
test("12. Round-trip encode -> decode (base64)", () => {
    const df = $df.dataFrame({ text: ["hello", "", "café 🚀", "\0x\0", null] });
    const res = df.select(
        $df.col("text").str.encode({ encoding: "base64" }).str.decode({ encoding: "base64" }).alias("rt")
    ).toDict()["rt"];
    assertDeepEqual(res, ["hello", "", "café 🚀", "\0x\0", null], "base64 round-trip preserves values");
});

/** 13. Unsupported encoding throws error */
test("13. Unsupported encoding throws error", () => {
    const df = $df.dataFrame({ text: ["hello"] });
    let threw = false;
    try {
        df.select($df.col("text").str.encode({ encoding: "base64url" as any }).alias("out"));
    } catch (e: any) {
        threw = true;
        assert(String(e?.message ?? e).includes("Unsupported encoding"), "error message mentions unsupported encoding");
    }
    assert(threw, "unsupported encoding must throw");
});

/** 14. 0-row DataFrame */
test("14. 0-row DataFrame", () => {
    const df = $df.dataFrame({ text: [] as string[] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], [], "0-row hex returns empty array");
    assertDeepEqual(res["b64"], [], "0-row base64 returns empty array");
});

/** 15. All-null column */
test("15. All-null column", () => {
    const df = $df.dataFrame({ text: [null, null, null] as (string | null)[] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], [null, null, null], "all-null hex");
    assertDeepEqual(res["b64"], [null, null, null], "all-null base64");
});

/** 16. All-empty string column */
test("16. All-empty string column", () => {
    const df = $df.dataFrame({ text: ["", "", ""] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], ["", "", ""], "all-empty hex");
    assertDeepEqual(res["b64"], ["", "", ""], "all-empty base64");
});

/** 17. Slice df.slice(1, 3) */
test("17. Slice df.slice(1, 3)", () => {
    const df = $df.dataFrame({ text: ["a", "b", "c", "d"] });
    const res = df.slice(1, 3).select($df.col("text").str.encode({ encoding: "hex" }).alias("hex")).toDict()["hex"];
    assertDeepEqual(res, ["62", "63"], "slice(1, 3) encodes rows 1 and 2");
});

/** 18. Empty filter() */
test("18. Empty filter()", () => {
    const df = $df.dataFrame({ text: ["a", "b", "c"] });
    const res = df.filter($df.col("text").eq("zzz")).select($df.col("text").str.encode({ encoding: "hex" }).alias("hex")).toDict()["hex"];
    assertDeepEqual(res, [], "empty filter() encodes to empty array");
});

/** 19. Empty df.slice(2, 2) */
test("19. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ text: ["a", "b", "c", "d"] });
    const res = df.slice(2, 2).select($df.col("text").str.encode({ encoding: "base64" }).alias("b64")).toDict()["b64"];
    assertDeepEqual(res, [], "empty slice(2, 2) encodes to empty array");
});

/** 20. Default column name without alias */
test("20. Default column name without alias", () => {
    const df = $df.dataFrame({ text: ["hi"] });
    const dict = df.select($df.col("text").str.encode({ encoding: "hex" })).toDict();
    const keys = Object.keys(dict);
    assertEqual(keys.length, 1, "single column returned");
    assertEqual(keys[0], "text", "default column name is source column name");
    assertDeepEqual(dict["text"], ["6869"], "value under default col name");
});

/** 21. withColumns usage */
test("21. withColumns usage", () => {
    const df = $df.dataFrame({ text: ["a", "b"] });
    const dict = df.withColumns($df.col("text").str.encode({ encoding: "hex" }).alias("hex")).toDict();
    assertDeepEqual(dict["text"], ["a", "b"], "original column preserved");
    assertDeepEqual(dict["hex"], ["61", "62"], "new encoded column added");
});

/** 22. filter() usage */
test("22. filter() usage", () => {
    const df = $df.dataFrame({ text: ["a", "b", "c"] });
    const res = df.filter($df.col("text").str.encode({ encoding: "hex" }).eq("62")).toDict()["text"];
    assertDeepEqual(res, ["b"], "filter using encoded column value");
});

/** 23. groupBy() usage */
test("23. groupBy() usage", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], text: ["a", "a", "b"] });
    const res = df.groupBy("g").agg([
        $df.col("text").str.encode({ encoding: "hex" }).first().alias("firstHex")
    ]).sort({ by: "g" }).toDict();
    assertDeepEqual(res["g"], ["x", "y"], "group keys sorted");
    assertDeepEqual(res["firstHex"], ["61", "62"], "encoded value in groupBy agg");
});

/** 24. Window .over() usage */
test("24. Window .over() usage", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], text: ["a", "b", "c"] });
    const res = df.select(
        $df.col("text").str.encode({ encoding: "hex" }).over("g").alias("hex")
    ).toDict()["hex"];
    assertDeepEqual(res, ["61", "62", "63"], "encode with .over()");
});

/** 25. Chaining with .str.toUpperCase() */
test("25. Chaining with .str.toUpperCase()", () => {
    const df = $df.dataFrame({ text: ["hi"] });
    const res = df.select(
        $df.col("text").str.encode({ encoding: "hex" }).str.toUpperCase().alias("hexUpper")
    ).toDict()["hexUpper"];
    assertDeepEqual(res, ["6869"], "chaining toUpperCase on numeric hex");
    const df2 = $df.dataFrame({ text: ["ok"] });
    const res2 = df2.select(
        $df.col("text").str.encode({ encoding: "hex" }).str.toUpperCase().alias("hexUpper")
    ).toDict()["hexUpper"];
    assertDeepEqual(res2, ["6F6B"], "chaining toUpperCase uppercases hex letters");
});

/** 26. Double encoding (non-idempotent) */
test("26. Double encoding (non-idempotent)", () => {
    const df = $df.dataFrame({ text: ["a"] });
    const once = df.select($df.col("text").str.encode({ encoding: "hex" }).alias("out")).toDict()["out"];
    const twice = df.select($df.col("text").str.encode({ encoding: "hex" }).str.encode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(once, ["61"], "single hex encode of 'a'");
    assertDeepEqual(twice, ["3631"], "double hex encode of 'a' encodes '61'");
});

/** 27. Large input (> 32KB chunk boundary for base64) */
test("27. Large input (> 32KB chunk boundary for base64)", () => {
    const big = "A".repeat(70000);
    const df = $df.dataFrame({ text: [big] });
    const b64 = df.select($df.col("text").str.encode({ encoding: "base64" }).alias("b64")).toDict()["b64"][0];
    assertEqual(b64, btoa(big), "large base64 encoding matches native btoa");
    const rt = df.select(
        $df.col("text").str.encode({ encoding: "base64" }).str.decode({ encoding: "base64" }).alias("rt")
    ).toDict()["rt"][0];
    assertEqual(rt, big, "large base64 round-trip preserves exact string");
});

/** 28. Low-value bytes zero-padded to 2 hex digits */
test("28. Low-value bytes zero-padded to 2 hex digits", () => {
    const df = $df.dataFrame({ text: ["\x00\x01\x09\x0a\x0f"] });
    const res = df.select($df.col("text").str.encode({ encoding: "hex" }).alias("hex")).toDict()["hex"];
    assertDeepEqual(res, ["0001090a0f"], "low-value bytes must be zero-padded to 2 hex digits");
});

/** 29. Standard Base64 alphabet produces + and / */
test("29. Standard Base64 alphabet produces + and /", () => {
    const df = $df.dataFrame({ text: [">>>", "???"] });
    const res = df.select($df.col("text").str.encode({ encoding: "base64" }).alias("b64")).toDict()["b64"];
    assertDeepEqual(res, ["Pj4+", "Pz8/"], "standard base64 produces + and /");
});

/** 30. Control characters (\\t\\r\\n) hex and base64 */
test("30. Control characters (\\\\t\\\\r\\\\n) hex and base64", () => {
    const df = $df.dataFrame({ text: ["\t\r\n"] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], ["090d0a"], "control characters hex encoding");
    assertDeepEqual(res["b64"], ["CQ0K"], "control characters base64 encoding");
});

/** 31. NFC vs NFD combining characters encode to distinct byte sequences */
test("31. NFC vs NFD combining characters encode to distinct byte sequences", () => {
    const nfc = "\u00e9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ text: [nfc, nfd] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], ["c3a9", "65cc81"], "NFC vs NFD hex bytes differ");
    assertDeepEqual(res["b64"], ["w6k=", "ZcyB"], "NFC vs NFD base64 differ");
});

/** 32. Lone UTF-16 surrogates replaced with U+FFFD */
test("32. Lone UTF-16 surrogates replaced with U+FFFD", () => {
    const df = $df.dataFrame({ text: ["\uD800", "\uDFFF"] });
    const res = df.select([
        $df.col("text").str.encode({ encoding: "hex" }).alias("hex"),
        $df.col("text").str.encode({ encoding: "base64" }).alias("b64")
    ]).toDict();
    assertDeepEqual(res["hex"], ["efbfbd", "efbfbd"], "lone surrogates hex encode as U+FFFD (efbfbd)");
    assertDeepEqual(res["b64"], ["77+9", "77+9"], "lone surrogates base64 encode as U+FFFD (77+9)");
});

/** 33. RTL text and ZWJ emoji sequences round-trip cleanly (hex & base64) */
test("33. RTL text and ZWJ emoji sequences round-trip cleanly (hex & base64)", () => {
    const values = ["مرحبا بالعالم", "שלום עולם", "👨‍👩‍👧‍👦"];
    const df = $df.dataFrame({ text: values });
    const hexRt = df.select(
        $df.col("text").str.encode({ encoding: "hex" }).str.decode({ encoding: "hex" }).alias("rt")
    ).toDict()["rt"];
    const b64Rt = df.select(
        $df.col("text").str.encode({ encoding: "base64" }).str.decode({ encoding: "base64" }).alias("rt")
    ).toDict()["rt"];
    assertDeepEqual(hexRt, values, "RTL and ZWJ emoji hex round-trip");
    assertDeepEqual(b64Rt, values, "RTL and ZWJ emoji base64 round-trip");
});

/** 34. Invalid / case-mismatched / empty encoding options throw */
test("34. Invalid / case-mismatched / empty encoding options throw", () => {
    const df = $df.dataFrame({ text: ["hello"] });
    const badEncodings: any[] = ["HEX", "Base64", "", null, undefined];
    for (let i = 0; i < badEncodings.length; i++) {
        let threw = false;
        try {
            df.select($df.col("text").str.encode({ encoding: badEncodings[i] }).alias("out"));
        } catch (_e) {
            threw = true;
        }
        assert(threw, `encoding ${String(badEncodings[i])} must throw`);
    }
});

/** 35. Unsupported encoding on 0-row DataFrame */
test("35. Unsupported encoding on 0-row DataFrame", () => {
    const df = $df.dataFrame({ text: [] as string[] });
    // Current behavior: does not throw on 0-row DataFrame and returns []
    const res = df.select($df.col("text").str.encode({ encoding: "base64url" as any }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "unsupported encoding currently returns empty array on 0-row DataFrame");
});

/** 36. Non-string columns (numbers, booleans) coerced via String() */
test("36. Non-string columns (numbers, booleans) coerced via String()", () => {
    const df = $df.dataFrame({ num: [42, 0, null], bool: [true, false, null] });
    const res = df.select([
        $df.col("num").str.encode({ encoding: "hex" }).alias("numHex"),
        $df.col("bool").str.encode({ encoding: "hex" }).alias("boolHex")
    ]).toDict();
    assertDeepEqual(res["numHex"], ["3432", "30", null], "numbers coerced via String() before hex encoding");
    assertDeepEqual(res["boolHex"], ["74727565", "66616c7365", null], "booleans coerced via String() before hex encoding");
});

/** 37. .arr.eval() with nulls and empty arrays */
test("37. .arr.eval() with nulls and empty arrays", () => {
    const df = $df.dataFrame({ arr: [["a", null, "b"], [], null] as (string | null)[][] });
    const res = df.select(
        $df.col("arr").arr.eval($df.element().str.encode({ encoding: "hex" })).alias("out")
    ).toDict()["out"];
    assertDeepEqual(res, [["61", null, "62"], [], null], ".arr.eval() encodes elements preserving nulls and empty arrays");
});

/** 38. Repeated evaluation idempotency */
test("38. Repeated evaluation idempotency", () => {
    const df = $df.dataFrame({ text: ["hello", "café", null] });
    const expr = $df.col("text").str.encode({ encoding: "hex" }).alias("hex");
    const first = df.select(expr).toDict()["hex"];
    const second = df.select(expr).toDict()["hex"];
    assertDeepEqual(first, second, "repeated evaluation of same encode expr returns identical results");
});

/** 39. Large multi-byte UTF-8 (> 32KB) for both hex and base64 */
test("39. Large multi-byte UTF-8 (> 32KB) for both hex and base64", () => {
    const bigUtf8 = "🚀".repeat(10000); // 40,000 UTF-8 bytes
    const df = $df.dataFrame({ text: [bigUtf8] });
    const hexRt = df.select(
        $df.col("text").str.encode({ encoding: "hex" }).str.decode({ encoding: "hex" }).alias("rt")
    ).toDict()["rt"][0];
    const b64Rt = df.select(
        $df.col("text").str.encode({ encoding: "base64" }).str.decode({ encoding: "base64" }).alias("rt")
    ).toDict()["rt"][0];
    assertEqual(hexRt, bigUtf8, "large multi-byte UTF-8 hex round-trip");
    assertEqual(b64Rt, bigUtf8, "large multi-byte UTF-8 base64 round-trip");
});

/** 40. Large row count (10,000 rows) */
test("40. Large row count (10,000 rows)", () => {
    const count = 10000;
    const rows = new Array<string>(count);
    for (let i = 0; i < count; i++) rows[i] = i % 2 === 0 ? "a" : "b";
    const df = $df.dataFrame({ text: rows });
    const res = df.select($df.col("text").str.encode({ encoding: "hex" }).alias("hex")).toDict()["hex"];
    assertEqual(res.length, count, "10,000-row encode returns 10,000 rows");
    assertEqual(res[0], "61", "first row encoded correctly");
    assertEqual(res[count - 1], "62", "last row encoded correctly");
});
