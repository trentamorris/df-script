import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/normalize.test.ts...");

/** 1. Default form is NFC */
test("1. Default form is NFC", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "a\u0300", "n\u0303"] });
    const res = df.select($df.col("s").str.normalize().alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00E0", "\u00F1"], "default normalize should apply NFC");
});

/** 2. Explicit NFC form composes decomposed sequences */
test("2. Explicit NFC form composes decomposed sequences", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "o\u0308", "u\u0302"] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00F6", "\u00FB"], "NFC should compose combining sequences");
});

/** 3. Explicit NFD form decomposes precomposed characters */
test("3. Explicit NFD form decomposes precomposed characters", () => {
    const df = $df.dataFrame({ s: ["\u00E9", "\u00E0", "\u00F1"] });
    const res = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["e\u0301", "a\u0300", "n\u0303"], "NFD should decompose precomposed characters");
});

/** 4. Explicit NFKC form applies compatibility decomposition and composition */
test("4. Explicit NFKC form applies compatibility decomposition and composition", () => {
    const df = $df.dataFrame({ s: ["\uFB01", "\u00B2", "\uFF21", "e\u0301"] });
    const res = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["fi", "2", "A", "\u00E9"], "NFKC should normalize compatibility chars and compose");
});

/** 5. Explicit NFKD form applies compatibility decomposition without recomposing */
test("5. Explicit NFKD form applies compatibility decomposition without recomposing", () => {
    const df = $df.dataFrame({ s: ["\uFB01", "\u00B2", "\uFF21", "\u00E9"] });
    const res = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["fi", "2", "A", "e\u0301"], "NFKD should decompose compatibility chars and accents");
});

/** 6. Compatibility ligature character */
test("6. Compatibility ligature character", () => {
    const df = $df.dataFrame({ s: ["\uFB01nd", "\uFB02ow"] });
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["find", "flow"], "NFKC should expand fi/fl ligatures");
});

/** 7. Compatibility superscript character */
test("7. Compatibility superscript character", () => {
    const df = $df.dataFrame({ s: ["x\u00B2", "m\u00B3"] });
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["x2", "m3"], "NFKC should expand superscripts");
});

/** 8. Compatibility fullwidth ASCII character */
test("8. Compatibility fullwidth ASCII character", () => {
    const df = $df.dataFrame({ s: ["\uFF21\uFF22\uFF23"] });
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["ABC"], "NFKC should normalize fullwidth letters to ASCII");
});

/** 9. Already normalized string idempotency */
test("9. Already normalized string idempotency", () => {
    const df = $df.dataFrame({ s: ["\u00E9", "fi", "A"] });
    const once = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    const twice = df.select($df.col("s").str.normalize("NFC").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(once, ["\u00E9", "fi", "A"], "already normalized NFC should stay unchanged");
    assertDeepEqual(twice, once, "normalize(NFC) should be idempotent");
});

/** 10. Empty string */
test("10. Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    assertDeepEqual(res, [""], "empty string should normalize to empty string");
});

/** 11. Pure ASCII strings remain unchanged in NFC */
test("11. Pure ASCII strings remain unchanged in NFC", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD", "123!@#"] });
    const nfc = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(nfc, ["hello", "WORLD", "123!@#"], "ASCII unchanged in NFC");
});

/** 12. Pure ASCII strings remain unchanged in NFD */
test("12. Pure ASCII strings remain unchanged in NFD", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD", "123!@#"] });
    const nfd = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(nfd, ["hello", "WORLD", "123!@#"], "ASCII unchanged in NFD");
});

/** 13. Pure ASCII strings remain unchanged in NFKC */
test("13. Pure ASCII strings remain unchanged in NFKC", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD", "123!@#"] });
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["hello", "WORLD", "123!@#"], "ASCII unchanged in NFKC");
});

/** 14. Pure ASCII strings remain unchanged in NFKD */
test("14. Pure ASCII strings remain unchanged in NFKD", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD", "123!@#"] });
    const nfkd = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    assertDeepEqual(nfkd, ["hello", "WORLD", "123!@#"], "ASCII unchanged in NFKD");
});

/** 15. Emoji, astral plane, and ZWJ sequences */
test("15. Emoji, astral plane, and ZWJ sequences", () => {
    const zwj = "\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67";
    const df = $df.dataFrame({ s: ["\uD83D\uDE00", zwj] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\uD83D\uDE00", zwj], "emoji and ZWJ sequences should be preserved");
});

/** 16. RTL Arabic presentation form normalized with NFKC */
test("16. RTL Arabic presentation form normalized with NFKC", () => {
    const df = $df.dataFrame({ s: ["\uFE8E"] }); // Arabic letter Alef isolated presentation form
    const nfkc = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(nfkc, ["\u0627"], "NFKC should normalize Arabic presentation form to base letter");
});

/** 17. RTL Arabic presentation form preserved with NFC */
test("17. RTL Arabic presentation form preserved with NFC", () => {
    const df = $df.dataFrame({ s: ["\uFE8E"] }); // Arabic letter Alef isolated presentation form
    const nfc = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(nfc, ["\uFE8E"], "NFC should preserve Arabic presentation form");
});

/** 18. Combining diacritics canonical ordering */
test("18. Combining diacritics canonical ordering", () => {
    // U+0323 (dot below, ccc=220) and U+0307 (dot above, ccc=230) in reverse order
    const df = $df.dataFrame({ s: ["q\u0307\u0323"] });
    const nfd = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(nfd, ["q\u0323\u0307"], "NFD should reorder combining marks canonically");
});

/** 19. Invalid normalization form throws RangeError */
test("19. Invalid normalization form throws RangeError", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    let threw = false;
    try {
        df.select($df.col("s").str.normalize("INVALID" as any).alias("out"));
    } catch (e) {
        threw = e instanceof RangeError;
    }
    assert(threw, "invalid normalization form should throw RangeError");
});

/** 20. Null rows remain null */
test("20. Null rows remain null", () => {
    const df = $df.dataFrame({ s: ["e\u0301", null, "a\u0300"] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertEqual(res[0], "\u00E9", "row 0 should normalize");
    assertEqual(res[1], null, "null should remain null");
    assertEqual(res[2], "\u00E0", "row 2 should normalize");
});

/** 21. Undefined rows remain nullish */
test("21. Undefined rows remain nullish", () => {
    const df = $df.dataFrame({ s: ["e\u0301", undefined, "a\u0300"] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertEqual(res[0], "\u00E9", "row 0 should normalize");
    assert(res[1] === null || res[1] === undefined, "undefined should remain nullish");
    assertEqual(res[2], "\u00E0", "row 2 should normalize");
});

/** 22. Non-string columns coerced to string */
test("22. Non-string columns coerced to string", () => {
    const df = $df.dataFrame({ n: [1, 2, null] });
    const res = df.select($df.col("n").str.normalize("NFC").alias("out")).toDict()["out"];
    assertEqual(res[0], "1", "number 1 should coerce to '1'");
    assertEqual(res[1], "2", "number 2 should coerce to '2'");
    assertEqual(res[2], null, "null should remain null");
});

/** 23. 0-row DataFrame */
test("23. 0-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "0-row DataFrame should return empty array");
});

/** 24. All-null column */
test("24. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, [null, null, null], "all-null column should stay all null");
});

/** 25. All-empty string column */
test("25. All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] });
    const res = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["", "", ""], "all-empty column should stay all empty");
});

/** 26. Non-empty df.slice(1, 3) */
test("26. Non-empty df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a\u0300", "e\u0301", "i\u0302", "o\u0308"] });
    const res = df.slice(1, 3).select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00EE"], "slice(1, 3) should normalize rows 1 and 2");
});

/** 27. Empty filter() result */
test("27. Empty filter() result", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "a\u0300"], x: [1, 2] });
    const res = df.filter($df.col("x").gt(10)).select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "empty filter() should return empty array");
});

/** 28. Empty df.slice(2, 2) result */
test("28. Empty df.slice(2, 2) result", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "a\u0300", "i\u0302"] });
    const res = df.slice(2, 2).select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, [], "empty slice(2, 2) should return empty array");
});

/** 29. Default column name without alias */
test("29. Default column name without alias", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const dict = df.select($df.col("s").str.normalize("NFC")).toDict();
    assertDeepEqual(dict["s"], ["\u00E9"], "default column name should remain 's'");
});

/** 30. withColumns keeps original column and adds normalized column */
test("30. withColumns keeps original column and adds normalized column", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "\uFB01"] });
    const dict = df.withColumns($df.col("s").str.normalize("NFKC").alias("norm")).toDict();
    assertDeepEqual(dict["s"], ["e\u0301", "\uFB01"], "original column should be unchanged");
    assertDeepEqual(dict["norm"], ["\u00E9", "fi"], "new column should contain normalized values");
});

/** 31. filter predicate using normalize */
test("31. filter predicate using normalize", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "x", "\u00E9"] });
    const res = df.filter($df.col("s").str.normalize("NFC").eq("\u00E9")).toDict()["s"];
    assertDeepEqual(res, ["e\u0301", "\u00E9"], "filter should match both decomposed and precomposed forms");
});

/** 32. groupBy using normalized column */
test("32. groupBy using normalized column", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["e\u0301", "\u00E9", "e\u0301"] });
    const res = df.groupBy("g").agg($df.col("s").str.normalize("NFC").first().alias("first")).sort({ by: "g" }).toDict();
    assertDeepEqual(res["g"], ["a", "b"], "groupBy keys should be sorted");
    assertDeepEqual(res["first"], ["\u00E9", "\u00E9"], "normalized group first values should be NFC");
});

/** 33. Window function .over() */
test("33. Window function .over()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["e\u0301", "a\u0300", "\uFB01"] });
    const res = df.select($df.col("s").str.normalize("NFKC").over("g").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00E0", "fi"], "normalize with .over() should preserve normalized values per group");
});

/** 34. Inside .arr.eval() */
test("34. Inside .arr.eval()", () => {
    const df = $df.dataFrame({ a: [["e\u0301", "\uFB01"], ["\uFF21"]] });
    const res = df.select($df.col("a").arr.eval($df.element().str.normalize("NFKC")).alias("out")).toDict()["out"];
    assertDeepEqual(res, [["\u00E9", "fi"], ["A"]], "normalize inside .arr.eval() should normalize list elements");
});

/** 35. Chaining NFC with .str.lenBytes() */
test("35. Chaining NFC with .str.lenBytes()", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const nfcBytes = df.select($df.col("s").str.normalize("NFC").str.lenBytes().alias("out")).toDict()["out"];
    assertDeepEqual(nfcBytes, [2], "NFC 'é' should be 2 UTF-8 bytes");
});

/** 36. Chaining NFD with .str.lenBytes() */
test("36. Chaining NFD with .str.lenBytes()", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const nfdBytes = df.select($df.col("s").str.normalize("NFD").str.lenBytes().alias("out")).toDict()["out"];
    assertDeepEqual(nfdBytes, [3], "NFD 'e\\u0301' should be 3 UTF-8 bytes");
});

/** 37. Chaining NFC with .str.lenChars() */
test("37. Chaining NFC with .str.lenChars()", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const nfcChars = df.select($df.col("s").str.normalize("NFC").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(nfcChars, [1], "NFC 'é' should be 1 char");
});

/** 38. Chaining NFD with .str.lenChars() */
test("38. Chaining NFD with .str.lenChars()", () => {
    const df = $df.dataFrame({ s: ["e\u0301"] });
    const nfdChars = df.select($df.col("s").str.normalize("NFD").str.lenChars().alias("out")).toDict()["out"];
    assertDeepEqual(nfdChars, [2], "NFD 'e\\u0301' should be 2 chars");
});

/** 39. Large input */
test("39. Large input", () => {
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

/** 40. Explicit undefined form defaults to NFC */
test("40. Explicit undefined form defaults to NFC", () => {
    const df = $df.dataFrame({ s: ["e\u0301", "a\u0300"] });
    const res = df.select($df.col("s").str.normalize(undefined).alias("out")).toDict()["out"];
    assertDeepEqual(res, ["\u00E9", "\u00E0"], "explicit undefined form should default to NFC");
});

/** 41. Hangul syllable decomposition (NFD) */
test("41. Hangul syllable decomposition (NFD)", () => {
    const df = $df.dataFrame({ s: ["\uAC00"] });
    const nfd = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(nfd, ["\u1100\u1161"], "NFD should decompose Hangul syllable to Jamo");
});

/** 42. Hangul syllable recomposition (NFC) */
test("42. Hangul syllable recomposition (NFC)", () => {
    const df = $df.dataFrame({ s: ["\uAC00"] });
    const nfc = df.select($df.col("s").str.normalize("NFD").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(nfc, ["\uAC00"], "NFC should recompose Hangul Jamo to syllable");
});

/** 43. Singleton canonical decompositions in NFC (Angstrom, Ohm) */
test("43. Singleton canonical decompositions in NFC (Angstrom, Ohm)", () => {
    const df = $df.dataFrame({ s: ["\u212B", "\u2126"] });
    const nfc = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(nfc, ["\u00C5", "\u03A9"], "NFC maps Angstrom and Ohm singletons to canonical forms");
});

/** 44. Singleton canonical decompositions in NFD (Angstrom, Ohm) */
test("44. Singleton canonical decompositions in NFD (Angstrom, Ohm)", () => {
    const df = $df.dataFrame({ s: ["\u212B", "\u2126"] });
    const nfd = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(nfd, ["A\u030A", "\u03A9"], "NFD decomposes Angstrom to A + ring above");
});

/** 45. Lone UTF-16 surrogates preserved in NFC */
test("45. Lone UTF-16 surrogates preserved in NFC", () => {
    const df = $df.dataFrame({ s: ["\uD800", "a\uDFFFb"] });
    const nfc = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    const expected = ["\uD800".normalize("NFC"), "a\uDFFFb".normalize("NFC")];
    assertDeepEqual(nfc, expected, "Lone surrogates follow runtime normalize('NFC')");
});

/** 46. Lone UTF-16 surrogates preserved in NFKD */
test("46. Lone UTF-16 surrogates preserved in NFKD", () => {
    const df = $df.dataFrame({ s: ["\uD800", "a\uDFFFb"] });
    const nfkd = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    const expected = ["\uD800".normalize("NFKD"), "a\uDFFFb".normalize("NFKD")];
    assertDeepEqual(nfkd, expected, "Lone surrogates follow runtime normalize('NFKD')");
});

/** 47. Null bytes and control chars preserved while accents compose */
test("47. Null bytes and control chars preserved while accents compose", () => {
    const df = $df.dataFrame({ s: ["a\0e\u0301\t\r\n"] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["a\0\u00E9\t\r\n"], "Null bytes and control chars preserved while accents compose");
});

/** 48. Case-sensitive form validation throws RangeError */
test("48. Case-sensitive form validation throws RangeError", () => {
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

/** 49. Idempotency for NFD */
test("49. Idempotency for NFD", () => {
    const df = $df.dataFrame({ s: ["\u00E9\uFB01\u00B2"] });
    const once = df.select($df.col("s").str.normalize("NFD").alias("out")).toDict()["out"];
    const twice = df.select($df.col("s").str.normalize("NFD").str.normalize("NFD").alias("out")).toDict()["out"];
    assertDeepEqual(twice, once, "normalize(NFD) should be idempotent");
});

/** 50. Idempotency for NFKC */
test("50. Idempotency for NFKC", () => {
    const df = $df.dataFrame({ s: ["\u00E9\uFB01\u00B2"] });
    const once = df.select($df.col("s").str.normalize("NFKC").alias("out")).toDict()["out"];
    const twice = df.select($df.col("s").str.normalize("NFKC").str.normalize("NFKC").alias("out")).toDict()["out"];
    assertDeepEqual(twice, once, "normalize(NFKC) should be idempotent");
});

/** 51. Idempotency for NFKD */
test("51. Idempotency for NFKD", () => {
    const df = $df.dataFrame({ s: ["\u00E9\uFB01\u00B2"] });
    const once = df.select($df.col("s").str.normalize("NFKD").alias("out")).toDict()["out"];
    const twice = df.select($df.col("s").str.normalize("NFKD").str.normalize("NFKD").alias("out")).toDict()["out"];
    assertDeepEqual(twice, once, "normalize(NFKD) should be idempotent");
});

/** 52. Boolean column coerced to string */
test("52. Boolean column coerced to string", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const res = df.select($df.col("b").str.normalize("NFC").alias("out")).toDict()["out"];
    assertDeepEqual(res, ["true", "false", null], "Boolean column coerced to string");
});

/** 53. .arr.eval() with null inner elements, empty arrays, and null outer row */
test("53. .arr.eval() with null inner elements, empty arrays, and null outer row", () => {
    const df = $df.dataFrame({ a: [["e\u0301", null, "\uFB01"], [], null] });
    const res = df
        .select($df.col("a").arr.eval($df.element().str.normalize("NFKC")).alias("out"))
        .toDict()["out"];
    assertDeepEqual(res, [["\u00E9", null, "fi"], [], null], "arr.eval preserves inner and outer nulls");
});

/** 54. Very long single string (50,000 decomposed chars -> 50,000 composed chars) */
test("54. Very long single string (50,000 decomposed chars -> 50,000 composed chars)", () => {
    const longNfd = "e\u0301".repeat(50_000);
    const df = $df.dataFrame({ s: [longNfd] });
    const res = df.select($df.col("s").str.normalize("NFC").alias("out")).toDict()["out"] as string[];
    assertEqual(res[0].length, 50_000, "50k decomposed 'e\\u0301' should compose to length 50,000");
    assertEqual(res[0][0], "\u00E9", "First char composed");
    assertEqual(res[0][49_999], "\u00E9", "Last char composed");
});
