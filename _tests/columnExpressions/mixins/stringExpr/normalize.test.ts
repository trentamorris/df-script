import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Default form is NFC", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "a\u0300", "n\u0303"] });
    const res = df.select($df.col("s").str.normalize().alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00E0", "\u00F1"], "default normalize should apply NFC");
});

test("Explicit NFC form composes decomposed sequences", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "o\u0308", "u\u0302"] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00F6", "\u00FB"], "NFC should compose combining sequences");
});

test("Explicit NFD form decomposes precomposed characters", () => {
    const df = $df.dataFrame({ s: ["\u00E9", "\u00E0", "\u00F1"] });
    const res = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["e\u0301", "a\u0300", "n\u0303"], "NFD should decompose precomposed characters");
});

test("Explicit NFKC form applies compatibility decomposition and composition", () => {
    const df = $df.dataFrame({ s: ["\uFB01", "\u00B2", "\uFF21", "e\u0301"] });
    const res = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["fi", "2", "A", "\u00E9"], "NFKC should normalize compatibility chars and compose");
});

test("Explicit NFKD form applies compatibility decomposition without recomposing", () => {
    const df = $df.dataFrame({ s: ["\uFB01", "\u00B2", "\uFF21", "\u00E9"] });
    const res = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["fi", "2", "A", "e\u0301"], "NFKD should decompose compatibility chars and accents");
});

test("Compatibility ligature character", () => {
    const df = $df.dataFrame({ s: ["\uFB01nd", "\uFB02ow"] });
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["find", "flow"], "NFKC should expand fi/fl ligatures");
});

test("Compatibility superscript character", () => {
    const df = $df.dataFrame({ s: ["x\u00B2", "m\u00B3"] });
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["x2", "m3"], "NFKC should expand superscripts");
});

test("Compatibility fullwidth ASCII character", () => {
    const df = $df.dataFrame({ s: ["\uFF21\uFF22\uFF23"] });
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["ABC"], "NFKC should normalize fullwidth letters to ASCII");
});

test("Already normalized string idempotency", () => {
    const df = $df.dataFrame({ s: ["\u00E9", "fi", "A"] });
    const once = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    const twice = df.select($df.col("s").str.normalize("NFC").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(once, ["\u00E9", "fi", "A"], "already normalized NFC should stay unchanged");
    assertDeepEqual(twice, once, "normalize(NFC) should be idempotent");
});

test("Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    assertDeepEqual(res, [""], "empty string should normalize to empty string");
});

test("Pure ASCII strings remain unchanged in NFC", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD", "123!@#"] });
    const nfc = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(nfc, ["hello", "WORLD", "123!@#"], "ASCII unchanged in NFC");
});

test("Pure ASCII strings remain unchanged in NFD", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD", "123!@#"] });
    const nfd = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(nfd, ["hello", "WORLD", "123!@#"], "ASCII unchanged in NFD");
});

test("Pure ASCII strings remain unchanged in NFKC", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD", "123!@#"] });
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["hello", "WORLD", "123!@#"], "ASCII unchanged in NFKC");
});

test("Pure ASCII strings remain unchanged in NFKD", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD", "123!@#"] });
    const nfkd = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    assertDeepEqual(nfkd, ["hello", "WORLD", "123!@#"], "ASCII unchanged in NFKD");
});

test("Emoji, astral plane, and ZWJ sequences", () => {
    const zwj = "\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67";
    const df = $df.dataFrame({ s: ["\uD83D\uDE00", zwj] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\uD83D\uDE00", zwj], "emoji and ZWJ sequences should be preserved");
});

test("RTL Arabic presentation form normalized with NFKC", () => {
    const df = $df.dataFrame({ s: ["\uFE8E"] }); // Arabic letter Alef isolated presentation form
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["\u0627"], "NFKC should normalize Arabic presentation form to base letter");
});

test("RTL Arabic presentation form preserved with NFC", () => {
    const df = $df.dataFrame({ s: ["\uFE8E"] }); // Arabic letter Alef isolated presentation form
    const nfc = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(nfc, ["\uFE8E"], "NFC should preserve Arabic presentation form");
});

test("Combining diacritics canonical ordering", () => {
    // U+0323 (dot below, ccc=220) and U+0307 (dot above, ccc=230) in reverse order
    const df = $df.dataFrame({ s: ["q\u0307\u0323"] });
    const nfd = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(nfd, ["q\u0323\u0307"], "NFD should reorder combining marks canonically");
});

test("Invalid normalization form throws RangeError", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    let threw = false;
    try {
        df.select($df.col("s").str.normalize("INVALID" as any).alias("out"));
    } catch (e) {
        threw = e instanceof RangeError;
    }
    assert(threw, "invalid normalization form should throw RangeError");
});

test("Null rows remain null", () => {
    const df = $df.dataFrame({ s: ["e\u0301", null, "a\u0300"] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertEqual(res[0], "\u00E9", "row 0 should normalize");
    assertEqual(res[1], null, "null should remain null");
    assertEqual(res[2], "\u00E0", "row 2 should normalize");
});

test("Undefined rows remain nullish", () => {
    const df = $df.dataFrame({ s: ["e\u0301", undefined, "a\u0300"] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertEqual(res[0], "\u00E9", "row 0 should normalize");
    assert(res[1] === null || res[1] === undefined, "undefined should remain nullish");
    assertEqual(res[2], "\u00E0", "row 2 should normalize");
});

test("Non-string columns coerced to string", () => {
    const df = $df.dataFrame({ n: [1, 2, null] });
    const res = df.select($df.col("n").str.normalize("NFC").alias("out")).toDict()["out"];
    assertEqual(res[0], "1", "number 1 should coerce to '1'");
    assertEqual(res[1], "2", "number 2 should coerce to '2'");
    assertEqual(res[2], null, "null should remain null");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

test("All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "all-null column should stay all null");
});

test("All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["", "", ""], "all-empty column should stay all empty");
});

test("Non-empty df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a\u0300", "e\u0301", "i\u0302", "o\u0308"] });
    const res = df.slice(1, 3).select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00EE"], "slice(1, 3) should normalize rows 1 and 2");
});

test("Empty filter() result", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "a\u0300"], x: [1, 2] });
    const res = df.filter($df.col("x").gt(10)).select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "empty filter() should return empty array");
});

test("Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "a\u0300", "i\u0302"] });
    const res = df.slice(2, 2).select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "empty slice(2, 2) should return empty array");
});

test("Default column name without alias", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const dict = df.select($df.col("s").str.normalize("NFC")).toDict();
    assertDeepEqual(dict["s"], ["\u00E9"], "default column name should remain 's'");
});

test("withColumns keeps original column and adds normalized column", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "\uFB01"] });
    const dict = df.withColumns($df.col("s").str.normalize("NFKC").alias("norm")).toDict();
    assertDeepEqual(dict["s"], ["e\u0301", "\uFB01"], "original column should be unchanged");
    assertDeepEqual(dict["norm"], ["\u00E9", "fi"], "new column should contain normalized values");
});

test("filter predicate using normalize", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "x", "\u00E9"] });
    const res = df.filter($df.col("s").str.normalize("NFC").eq("\u00E9")).toDict()["s"];
    assertDeepEqual(res, ["e\u0301", "\u00E9"], "filter should match both decomposed and precomposed forms");
});

test("groupBy using normalized column", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["e\u0301", "\u00E9", "e\u0301"] });
    const res = df.groupBy("g").agg($df.col("s").str.normalize("NFC").first().alias("first")).sort({ by: "g" }).toDict();
    assertDeepEqual(res["g"], ["a", "b"], "groupBy keys should be sorted");
    assertDeepEqual(res["first"], ["\u00E9", "\u00E9"], "normalized group first values should be NFC");
});

test("Window function .over()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["e\u0301", "a\u0300", "\uFB01"] });
    const res = df.select($df.col("s").str.normalize("NFKC").over("g").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00E0", "fi"], "normalize with .over() should preserve normalized values per group");
});

test("Inside .arr.eval()", () => {
    const df = $df.dataFrame({ a: [["e\u0301", "\uFB01"], ["\uFF21"]] });
    const res = df.select($df.col("a").arr.eval($df.element().str.normalize("NFKC")).alias("out")).toDict()["out"];
    assertDeepEqual(res, [["\u00E9", "fi"], ["A"]], "normalize inside .arr.eval() should normalize list elements");
});

test("Chaining NFC with .str.lenBytes()", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const nfcBytes = df.select($df.col("s").str.normalize("NFC").str.lenBytes().alias("out")).toDict()["out"];
    assertDeepEqual(nfcBytes, [2], "NFC 'é' should be 2 UTF-8 bytes");
});

test("Chaining NFD with .str.lenBytes()", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const nfdBytes = df.select($df.col("s").str.normalize("NFD").str.lenBytes().alias("out")).toDict()["out"];
    assertDeepEqual(nfdBytes, [3], "NFD 'e\\u0301' should be 3 UTF-8 bytes");
});

test("Chaining NFC with .str.lenChars()", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const nfcChars = df.select($df.col("s").str.normalize("NFC").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(nfcChars, [1], "NFC 'é' should be 1 char");
});

test("Chaining NFD with .str.lenChars()", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const nfdChars = df.select($df.col("s").str.normalize("NFD").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(nfdChars, [2], "NFD 'e\\u0301' should be 2 chars");
});

test("Large input", () => {
    const n = 5000;
    const data = new Array<string>(n);
    for (let i = 0; i < n; i++) {
        data[i] = i % 2 === 0 ? "e\u0301" : "\uFB01";
    }
    const df = $df.dataFrame({ s: data });
    const res = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertEqual(res.length, n, "large input should preserve row count");
    assertEqual(res[0], "\u00E9", "large input even row should be composed");
    assertEqual(res[1], "fi", "large input odd row should expand ligature");
    assertEqual(res[n - 1], "fi", "large input last row should expand ligature");
});

test("Explicit undefined form defaults to NFC", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "a\u0300"] });
    const res = df.select($df.col("s").str.normalize(undefined).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00E0"], "explicit undefined form should default to NFC");
});

test("Hangul syllable decomposition (NFD)", () => {
    const df = $df.dataFrame({ s: ["\uAC00"] });
    const nfd = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(nfd, ["\u1100\u1161"], "NFD should decompose Hangul syllable to Jamo");
});

test("Hangul syllable recomposition (NFC)", () => {
    const df = $df.dataFrame({ s: ["\uAC00"] });
    const nfc = df.select($df.col("s").str.normalize("NFD").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(nfc, ["\uAC00"], "NFC should recompose Hangul Jamo to syllable");
});

test("Singleton canonical decompositions in NFC (Angstrom, Ohm)", () => {
    const df = $df.dataFrame({ s: ["\u212B", "\u2126"] });
    const nfc = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(nfc, ["\u00C5", "\u03A9"], "NFC maps Angstrom and Ohm singletons to canonical forms");
});

test("Singleton canonical decompositions in NFD (Angstrom, Ohm)", () => {
    const df = $df.dataFrame({ s: ["\u212B", "\u2126"] });
    const nfd = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(nfd, ["A\u030A", "\u03A9"], "NFD decomposes Angstrom to A + ring above");
});

test("Lone UTF-16 surrogates preserved in NFC", () => {
    const df = $df.dataFrame({ s: ["\uD800", "a\uDFFFb"] });
    const nfc = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    const expected = ["\uD800".normalize("NFC"), "a\uDFFFb".normalize("NFC")];
    assertDeepEqual(nfc, expected, "Lone surrogates follow runtime normalize('NFC')");
});

test("Lone UTF-16 surrogates preserved in NFKD", () => {
    const df = $df.dataFrame({ s: ["\uD800", "a\uDFFFb"] });
    const nfkd = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    const expected = ["\uD800".normalize("NFKD"), "a\uDFFFb".normalize("NFKD")];
    assertDeepEqual(nfkd, expected, "Lone surrogates follow runtime normalize('NFKD')");
});

test("Null bytes and control chars preserved while accents compose", () => {
    const df = $df.dataFrame({ s: ["a\0e\u0301\t\r\n"] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a\0\u00E9\t\r\n"], "Null bytes and control chars preserved while accents compose");
});

test("Case-sensitive form validation throws RangeError", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    for (const bad of ["nfc", "nfd", "", null]) {
        let threw = false;
        try {
            df.select($df.col("s").str.normalize(bad as any).alias("out"));
        } catch (e) {
            threw = e instanceof RangeError;
        }
        assert(threw, `Form ${JSON.stringify(bad)} should throw RangeError`);
    }
});

test("Idempotency for NFD", () => {
    const df = $df.dataFrame({ s: ["\u00E9\uFB01\u00B2"] });
    const once = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    const twice = df.select($df.col("s").str.normalize("NFD").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(twice, once, "normalize(NFD) should be idempotent");
});

test("Idempotency for NFKC", () => {
    const df = $df.dataFrame({ s: ["\u00E9\uFB01\u00B2"] });
    const once = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    const twice = df.select($df.col("s").str.normalize("NFKC").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(twice, once, "normalize(NFKC) should be idempotent");
});

test("Idempotency for NFKD", () => {
    const df = $df.dataFrame({ s: ["\u00E9\uFB01\u00B2"] });
    const once = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    const twice = df.select($df.col("s").str.normalize("NFKD").str.normalize("NFKD").alias("out")).toDict()["out"];
    assertDeepEqual(twice, once, "normalize(NFKD) should be idempotent");
});

test("Boolean column coerced to string", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const res = df.select($df.col("b").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["true", "false", null], "Boolean column coerced to string");
});

test(".arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ a: [["e\u0301", null, "\uFB01"], [], null] });
    const res = df
        .select($df.col("a").arr.eval($df.element().str.normalize("NFKC")).alias("out"))
        .toDict()["out"];
    assertDeepEqual(res, [["\u00E9", null, "fi"], [], null], "arr.eval preserves inner and outer nulls");
});

test("Very long single string (50,000 decomposed chars -> 50,000 composed chars)", () => {
    const longNfd = "e\u0301".repeat(50_000);
    const df = $df.dataFrame({ s: [longNfd] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"] as string[];
    assertEqual(res[0].length, 50_000, "50k decomposed 'e\\u0301' should compose to length 50,000");
    assertEqual(res[0][0], "\u00E9", "First char composed");
    assertEqual(res[0][49_999], "\u00E9", "Last char composed");
});
