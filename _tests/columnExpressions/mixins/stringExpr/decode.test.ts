import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic hex decoding", () => {
    const df = $df.dataFrame({ hex: ["68656c6c6f", "776f726c64", "4446536372697074"] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["hello", "world", "DFScript"], "Basic hex decoding failed");
});

test("Basic base64 decoding", () => {
    const df = $df.dataFrame({ b64: ["aGVsbG8=", "d29ybGQ=", "WUVTIQ=="] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["hello", "world", "YES!"], "Basic base64 decoding failed");
});

test("Hex empty string decodes to empty string", () => {
    const df = $df.dataFrame({ hex: [""] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [""], "Hex empty string should decode to empty string");
});

test("Base64 empty string decodes to empty string", () => {
    const df = $df.dataFrame({ b64: [""] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [""], "Base64 empty string should decode to empty string");
});

test("Null and undefined rows preserved as null (hex)", () => {
    const df = $df.dataFrame({ hex: ["61", null, undefined, "62"] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a", null, null, "b"], "Null/undefined rows should decode to null for hex");
});

test("Null and undefined rows preserved as null (base64)", () => {
    const df = $df.dataFrame({ b64: ["YQ==", null, undefined, "Yg=="] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a", null, null, "b"], "Null/undefined rows should decode to null for base64");
});

test("Invalid hex throws by default (strict: true)", () => {
    const df = $df.dataFrame({ hex: ["6865", "xyz!"] });
    let threw = false;
    try {
        df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "Invalid hex should throw in strict mode");
});

test("Odd-length hex throws by default (strict: true)", () => {
    const df = $df.dataFrame({ hex: ["abc"] });
    let threw = false;
    try {
        df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "Odd-length hex should throw in strict mode");
});

test("Invalid hex returns null when strict: false", () => {
    const df = $df.dataFrame({ hex: ["6869", "xyz!", "abc"] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex", strict: false }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["hi", null, null], "Invalid hex should return null when strict: false");
});

test("Invalid base64 throws by default (strict: true)", () => {
    const df = $df.dataFrame({ b64: ["!!!"] });
    let threw = false;
    try {
        df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "Invalid base64 should throw in strict mode");
});

test("Invalid base64 returns null when strict: false", () => {
    const df = $df.dataFrame({ b64: ["aGk=", "!!!", "abc"] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64", strict: false }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["hi", null, null], "Invalid base64 should return null when strict: false");
});

test("Unsupported encoding throws in strict mode", () => {
    const df = $df.dataFrame({ s: ["hello"] });
    let threw = false;
    try {
        df.select($df.col("s").str.decode({ encoding: "base64url" as any }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "Unsupported encoding should throw in strict mode");
});

test("Unsupported encoding returns null when strict: false", () => {
    const df = $df.dataFrame({ s: ["hello"] });
    const res = df.select($df.col("s").str.decode({ encoding: "base64url" as any, strict: false }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null], "Unsupported encoding should return null when strict: false");
});

test("Leading and trailing whitespace is trimmed before decoding", () => {
    const df = $df.dataFrame({ hex: ["  6869  "], b64: ["\taGk=\n"] });
    const resHex = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    const resB64 = df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(resHex, ["hi"], "Hex whitespace trimming failed");
    assertDeepEqual(resB64, ["hi"], "Base64 whitespace trimming failed");
});

test("Hex decoding is case-insensitive (upper, lower, mixed)", () => {
    const df = $df.dataFrame({ hex: ["616263", "616263".toUpperCase(), "6a6B6c"] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["abc", "abc", "jkl"], "Hex case insensitivity failed");
});

test("Unicode and emoji round-trip with encode (hex)", () => {
    const df = $df.dataFrame({ s: ["café", "日本語", "🚀✨"] });
    const res = df.select($df.col("s").str.encode({ encoding: "hex" }).str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["café", "日本語", "🚀✨"], "Hex unicode/emoji round-trip failed");
});

test("Unicode and emoji round-trip with encode (base64)", () => {
    const df = $df.dataFrame({ s: ["café", "日本語", "🚀✨"] });
    const res = df.select($df.col("s").str.encode({ encoding: "base64" }).str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["café", "日本語", "🚀✨"], "Base64 unicode/emoji round-trip failed");
});

test("Null bytes preserved in hex decoding", () => {
    const df = $df.dataFrame({ hex: ["610062"] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a\0b"], "Hex null byte preservation failed");
});

test("Invalid UTF-8 bytes in strict vs non-strict mode", () => {
    const df = $df.dataFrame({ hex: ["fffe"] });
    let threw = false;
    try {
        df.select($df.col("hex").str.decode({ encoding: "hex", strict: true }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "Invalid UTF-8 should throw in strict mode");
    const nonStrict = df.select($df.col("hex").str.decode({ encoding: "hex", strict: false }).alias("out")).toDict()["out"];
    assertEqual(nonStrict[0], "\ufffd\ufffd", "Invalid UTF-8 should decode to replacement chars when strict: false");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ hex: [] as string[] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

test("All-null column", () => {
    const df = $df.dataFrame({ hex: [null, null, null] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "All-null column should return all nulls");
});

test("All-empty string column", () => {
    const df = $df.dataFrame({ b64: ["", "", ""] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["", "", ""], "All-empty column should return all empty strings");
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ hex: ["61", "62", "63", "64"] }).slice(1, 3);
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["b", "c"], "slice(1, 3) decode failed");
});

test("Empty filter()", () => {
    const df = $df.dataFrame({ hex: ["61", "62"] }).filter($df.col("hex").eq("none"));
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "Empty filter() decode failed");
});

test("Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ hex: ["61", "62", "63"] }).slice(2, 2);
    const res = df.select($df.col("hex").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "Empty slice(2, 2) decode failed");
});

test("Default column name without alias", () => {
    const df = $df.dataFrame({ hex: ["61"] });
    const outDf = df.select($df.col("hex").str.decode({ encoding: "hex" }));
    assertEqual(outDf.columns[0], "hex", "Default column name should match source column");
    assertDeepEqual(outDf.toDict()["hex"], ["a"], "Default column decode value failed");
});

test("Used inside withColumns", () => {
    const df = $df.dataFrame({ hex: ["6869", "627965"] });
    const out = df.withColumns($df.col("hex").str.decode({ encoding: "hex" }).alias("dec"));
    assertDeepEqual(out.toDict()["hex"], ["6869", "627965"], "Original column should be preserved");
    assertDeepEqual(out.toDict()["dec"], ["hi", "bye"], "withColumns decoded column failed");
});

test("Used inside filter", () => {
    const df = $df.dataFrame({ hex: ["61", "62", "61"] });
    const out = df.filter($df.col("hex").str.decode({ encoding: "hex" }).eq("a"));
    assertDeepEqual(out.toDict()["hex"], ["61", "61"], "filter with decode failed");
});

test("Used inside groupBy", () => {
    const df = $df.dataFrame({
        g: ["x", "y", "x"],
        hex: ["61", "62", "61"]
    });
    const out = df.groupBy("g").agg([
        $df.col("hex").str.decode({ encoding: "hex" }).first().alias("first_dec")
    ]).sort({ by: "g" });
    assertDeepEqual(out.toDict()["g"], ["x", "y"], "groupBy keys failed");
    assertDeepEqual(out.toDict()["first_dec"], ["a", "b"], "groupBy decode agg failed");
});

test("Used with .over() window expression", () => {
    const df = $df.dataFrame({
        g: [1, 1, 2],
        hex: ["61", "62", "63"]
    });
    const out = df.withColumns(
        $df.col("hex").str.decode({ encoding: "hex" }).first().over("g").alias("dec")
    );
    assertDeepEqual(out.toDict()["dec"], ["a", "a", "c"], ".over() decode failed");
});

test("Used inside .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["61", "62"], ["63"]] });
    const out = df.select(
        $df.col("arr").arr.eval($df.element().str.decode({ encoding: "hex" })).alias("dec")
    );
    assertDeepEqual(out.toDict()["dec"], [["a", "b"], ["c"]], ".arr.eval() decode failed");
});

test("Chaining after decode", () => {
    const df = $df.dataFrame({ b64: ["aGVsbG8="] });
    const res = df.select(
        $df.col("b64").str.decode({ encoding: "base64" }).str.toUpperCase().alias("out")
    ).toDict()["out"];
    assertDeepEqual(res, ["HELLO"], "Chaining toUpperCase after decode failed");
});

test("Large input decoding", () => {
    const expected = "df-script!".repeat(500);
    const encoded = $df.dataFrame({ s: [expected] })
        .select($df.col("s").str.encode({ encoding: "base64" }).alias("e"))
        .toDict()["e"][0];
    const df = $df.dataFrame({ b64: [encoded] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertEqual(res[0], expected, "Large base64 input decode failed");
});

test("Whitespace-only hex and base64 trim to empty string", () => {
    const df = $df.dataFrame({ s: ["   ", "\t\n\r "] });
    const hexRes = df.select($df.col("s").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    const b64Res = df.select($df.col("s").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(hexRes, ["", ""], "Whitespace-only hex should trim to empty string");
    assertDeepEqual(b64Res, ["", ""], "Whitespace-only base64 should trim to empty string");
});

test("Hex with 0x prefix or internal whitespace rejected when strict is false", () => {
    const df = $df.dataFrame({ hex: ["0x61", "61 62", "61\t62", "0Xff"] });
    const res = df.select($df.col("hex").str.decode({ encoding: "hex", strict: false }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null, null], "Hex with 0x prefix or internal whitespace should decode to null when strict: false");
});

test("Standard Base64 + and / characters", () => {
    const df = $df.dataFrame({ b64: ["Pj4+", "Pz8/"] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [">>>", "???"], "Standard Base64 + and / should decode to >>> and ???");
});

test("Base64 null bytes preserved", () => {
    const df = $df.dataFrame({ b64: ["AA==", "YQBi"] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\0", "a\0b"], "Base64 null bytes should be preserved");
});

test("Malformed Base64 padding with strict: false", () => {
    const df = $df.dataFrame({ b64: ["aG=s", "a===", "a", "Pj4-"] });
    const res = df.select($df.col("b64").str.decode({ encoding: "base64", strict: false }).alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null, null], "Malformed Base64 padding should decode to null when strict: false");
});

test("Invalid UTF-8 bytes via Base64", () => {
    const df = $df.dataFrame({ b64: ["//4="] });
    let threw = false;
    try {
        df.select($df.col("b64").str.decode({ encoding: "base64", strict: true }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "Invalid UTF-8 bytes via Base64 should throw in strict mode");
    const nonStrict = df.select($df.col("b64").str.decode({ encoding: "base64", strict: false }).alias("out")).toDict()["out"];
    assertDeepEqual(nonStrict, ["\ufffd\ufffd"], "Invalid UTF-8 bytes via Base64 should use replacement chars in non-strict mode");
});

test("Truncated multi-byte UTF-8 sequence in hex", () => {
    const df = $df.dataFrame({ hex: ["f09f9a"] });
    let threw = false;
    try {
        df.select($df.col("hex").str.decode({ encoding: "hex", strict: true }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "Truncated multi-byte UTF-8 sequence should throw in strict mode");
    const nonStrict = df.select($df.col("hex").str.decode({ encoding: "hex", strict: false }).alias("out")).toDict()["out"];
    assertDeepEqual(nonStrict, ["\ufffd"], "Truncated multi-byte UTF-8 sequence should use replacement char in non-strict mode");
});

test("Strict mode throws even when invalid row appears after valid and null rows", () => {
    const df = $df.dataFrame({ hex: ["61", null, "62", "zz"] });
    let threw = false;
    try {
        df.select($df.col("hex").str.decode({ encoding: "hex", strict: true }).alias("out"));
    } catch {
        threw = true;
    }
    assert(threw, "Strict mode should throw even when invalid row appears after valid and null rows");
});

test(".arr.eval() with null inner elements, empty arrays, null outer row, and strict: false", () => {
    const df = $df.dataFrame({
        arr: [["61", null, "zz"], [], null, ["62"]]
    });
    const res = df.select(
        $df.col("arr").arr.eval($df.element().str.decode({ encoding: "hex", strict: false })).alias("dec")
    ).toDict()["dec"];
    assertDeepEqual(res, [["a", null, null], [], null, ["b"]], ".arr.eval() decode with nulls, empty array, and strict: false failed");
});

test("Repeated evaluation idempotency", () => {
    const df = $df.dataFrame({ hex: ["68656c6c6f", null, "776f726c64"] });
    const expr = $df.col("hex").str.decode({ encoding: "hex" }).alias("dec");
    const first = df.select(expr).toDict()["dec"];
    const second = df.select(expr).toDict()["dec"];
    assertDeepEqual(first, ["hello", null, "world"], "First evaluation of decode failed");
    assertDeepEqual(second, ["hello", null, "world"], "Repeated evaluation of decode should be idempotent");
});

test("Large input > 64KB chunk boundary (hex and base64, multi-byte UTF-8)", () => {
    const expected = "café🚀".repeat(12000); // > 64KB UTF-8 bytes
    const srcDf = $df.dataFrame({ s: [expected] });
    const hexEnc = srcDf.select($df.col("s").str.encode({ encoding: "hex" }).alias("e")).toDict()["e"][0];
    const b64Enc = srcDf.select($df.col("s").str.encode({ encoding: "base64" }).alias("e")).toDict()["e"][0];
    const hexRes = $df.dataFrame({ h: [hexEnc] }).select($df.col("h").str.decode({ encoding: "hex" }).alias("out")).toDict()["out"];
    const b64Res = $df.dataFrame({ b: [b64Enc] }).select($df.col("b").str.decode({ encoding: "base64" }).alias("out")).toDict()["out"];
    assertEqual(hexRes[0], expected, "Large >64KB multi-byte hex decode failed");
    assertEqual(b64Res[0], expected, "Large >64KB multi-byte base64 decode failed");
});

test("Large row count (10,000 rows)", () => {
    const n = 10000;
    const inputs: (string | null)[] = new Array(n);
    const expected: (string | null)[] = new Array(n);
    for (let i = 0; i < n; i++) {
        if (i % 5 === 0) {
            inputs[i] = null;
            expected[i] = null;
        } else {
            inputs[i] = "6162";
            expected[i] = "ab";
        }
    }
    const res = $df.dataFrame({ hex: inputs })
        .select($df.col("hex").str.decode({ encoding: "hex" }).alias("out"))
        .toDict()["out"];
    assertEqual(res.length, n, "Large row count decode length mismatch");
    assertDeepEqual(res, expected, "Large row count decode values mismatch");
});
