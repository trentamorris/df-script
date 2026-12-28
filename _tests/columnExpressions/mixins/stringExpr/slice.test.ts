import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/slice.test.ts...");

/** 1. Basic positive offset and length */
test("1. Basic positive offset and length", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "hello world"] });
    const res = df.select($df.col("s").str.slice(0, 8).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["DFScript", "hello wo"], "basic positive slice");
});

/** 2. Positive offset without length slices to end */
test("2. Positive offset without length slices to end", () => {
    const df = $df.dataFrame({ s: ["abcdef", "xy"] });
    const res = df.select($df.col("s").str.slice(2).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["cdef", ""], "positive offset without length");
});

/** 3. Negative offset with length (note: start < 0 wraps via JS String.prototype.slice) */
test("3. Negative offset with length (note: start < 0 wraps via JS String.prototype.slice)", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "abcdef"] });
    // For "abcdef": start = 6 + (-8) = -2 (wraps to 4), end = -2 + 7 = 5 -> "e"
    const res = df.select($df.col("s").str.slice(-8, 7).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["awesome", "e"], "negative offset with length");
});

/** 4. Negative offset without length (start < 0 wraps via JS slice) */
test("4. Negative offset without length (start < 0 wraps via JS slice)", () => {
    const df = $df.dataFrame({ s: ["abcdef", "xy"] });
    // For "xy": start = 2 + (-3) = -1 -> "xy".slice(-1) === "y"
    const res = df.select($df.col("s").str.slice(-3).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["def", "y"], "negative offset without length");
});

/** 5. Negative offset larger than string length wraps via JS slice */
test("5. Negative offset larger than string length wraps via JS slice", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    // start = 3 + (-4) = -1, end = undefined -> "abc".slice(-1) === "c"
    const res = df.select($df.col("s").str.slice(-4).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "c", "negative offset exceeding length wraps");
});

/** 6. Zero length returns empty string */
test("6. Zero length returns empty string", () => {
    const df = $df.dataFrame({ s: ["abcdef", ""] });
    const res = df.select($df.col("s").str.slice(2, 0).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["", ""], "zero length slice");
});

/** 7. Negative length with positive offset returns empty string */
test("7. Negative length with positive offset returns empty string", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const res = df.select($df.col("s").str.slice(2, -1).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "", "negative length slice");
});

/** 8. Offset past end of string returns empty string */
test("8. Offset past end of string returns empty string", () => {
    const df = $df.dataFrame({ s: ["abc", "a"] });
    const res = df.select($df.col("s").str.slice(10, 5).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["", ""], "offset past end");
});

/** 9. Length past end of string truncates cleanly */
test("9. Length past end of string truncates cleanly", () => {
    const df = $df.dataFrame({ s: ["abc", "abcdef"] });
    const res = df.select($df.col("s").str.slice(1, 100).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["bc", "bcdef"], "length past end");
});

/** 10. Empty string input */
test("10. Empty string input", () => {
    const df = $df.dataFrame({ s: ["", ""] });
    const res = df.select([
        $df.col("s").str.slice(0, 5).alias("a"),
        $df.col("s").str.slice(-2).alias("b")
    ]).toDicts() as any[];
    assertDeepEqual(res, [{ a: "", b: "" }, { a: "", b: "" }], "empty string input");
});

/** 11. Null and undefined propagation */
test("11. Null and undefined propagation", () => {
    const df = $df.dataFrame({ s: ["hello", null, undefined, "world"] });
    const res = df.select($df.col("s").str.slice(1, 3).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["ell", null, null, "orl"], "null and undefined propagation");
});

/** 12. Schema dtype is Utf8 */
test("12. Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["hello", "world"] });
    const res = df.select($df.col("s").str.slice(0, 2).alias("out"));
    assertEqual(res.schema.out, DataTypeRegistry.Utf8, "output schema dtype is Utf8");
});

/** 13. Default unaliased column name preserves source name */
test("13. Default unaliased column name preserves source name", () => {
    const df = $df.dataFrame({ phrase: ["abcdef"] });
    const res = df.select($df.col("phrase").str.slice(1, 3));
    assertDeepEqual(res.columns, ["phrase"], "default unaliased column name");
    assertEqual((res.toDicts() as any[])[0].phrase, "bcd", "default unaliased column value");
});

/** 14. Literal expression $df.lit().str.slice() */
test("14. Literal expression $df.lit().str.slice()", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select($df.lit("abcdef").str.slice(2, 3).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["cde"], "literal str.slice returns single-row literal");
});

/** 15. ObjectType coercion with NaN, -Infinity, -0, BigInt, custom toString */
test("15. ObjectType coercion with NaN, -Infinity, -0, BigInt, custom toString", () => {
    const customObj = { toString() { return "customValue"; } };
    const df = $df.dataFrame({ s: [NaN, -Infinity, -0, 123456n, customObj] as any[] });
    const res = df.select($df.col("s").str.slice(0, 4).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["NaN", "-Inf", "0", "1234", "cust"], "ObjectType coercion");
});

/** 16. NaN offset behaves as 0 in JS slice */
test("16. NaN offset behaves as 0 in JS slice", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const res = df.select($df.col("s").str.slice(NaN, 3).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "", "NaN offset with length 3 yields empty (start=NaN, end=NaN)");
});

/** 17. Infinity length slices to end */
test("17. Infinity length slices to end", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const res = df.select($df.col("s").str.slice(2, Infinity).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "cdef", "Infinity length");
});

/** 18. Unicode surrogate pairs (UTF-16 code unit slicing) */
test("18. Unicode surrogate pairs (UTF-16 code unit slicing)", () => {
    const df = $df.dataFrame({ s: ["😀abc"] });
    // "😀" is 2 UTF-16 code units
    const res = df.select($df.col("s").str.slice(0, 2).alias("emoji"), $df.col("s").str.slice(2, 3).alias("rest")).toDicts() as any[];
    assertEqual(res[0].emoji, "😀", "surrogate pair full slice");
    assertEqual(res[0].rest, "abc", "after surrogate pair");
});

/** 19. RTL text slicing */
test("19. RTL text slicing", () => {
    const df = $df.dataFrame({ s: ["مرحبا"] });
    const res = df.select($df.col("s").str.slice(0, 2).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "مر", "RTL text slice");
});

/** 20. Embedded null byte slicing */
test("20. Embedded null byte slicing", () => {
    const df = $df.dataFrame({ s: ["a\0b\0c"] });
    const res = df.select($df.col("s").str.slice(1, 3).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "\0b\0", "embedded null byte slice");
});

/** 21. NFC vs NFD slicing */
test("21. NFC vs NFD slicing", () => {
    const nfc = "\u00e9x";       // "éx" (length 2)
    const nfd = "e\u0301x";      // "éx" (length 3)
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const res = df.select($df.col("s").str.slice(0, 2).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "\u00e9x", "NFC slice length 2");
    assertEqual(res[1].out, "e\u0301", "NFD slice length 2");
});

/** 22. Chained slice calls */
test("22. Chained slice calls", () => {
    const df = $df.dataFrame({ s: ["abcdefghij"] });
    const res = df.select($df.col("s").str.slice(2, 6).str.slice(1, 3).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "def", "chained slice");
});

/** 23. Duplicate inputs produce identical outputs */
test("23. Duplicate inputs produce identical outputs", () => {
    const df = $df.dataFrame({ s: ["repeat", "repeat", "other"] });
    const res = df.select($df.col("s").str.slice(1, 3).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["epe", "epe", "the"], "duplicate inputs");
});

/** 24. Idempotency with offset 0 and full length */
test("24. Idempotency with offset 0 and full length", () => {
    const df = $df.dataFrame({ s: ["abc", "def"] });
    const once = df.select($df.col("s").str.slice(0, 3).alias("out")).toDicts() as any[];
    const twice = df.select($df.col("s").str.slice(0, 3).str.slice(0, 3).alias("out")).toDicts() as any[];
    assertDeepEqual(twice, once, "idempotency");
});

/** 25. Immutability of source DataFrame */
test("25. Immutability of source DataFrame", () => {
    const df = $df.dataFrame({ s: ["abcdef", "ghijkl"] });
    const _out = df.select($df.col("s").str.slice(0, 2).alias("out"));
    assertDeepEqual(df.toDicts(), [{ s: "abcdef" }, { s: "ghijkl" }], "source df unchanged");
});

/** 26. Filter with discriminating assertion */
test("26. Filter with discriminating assertion", () => {
    const df = $df.dataFrame({ s: ["apple", "apricot", "banana", "cherry"] });
    const res = df.filter($df.col("s").str.slice(0, 2).eq("ap")).toDicts() as any[];
    assertEqual(res.length, 2, "filter drops non-matching rows");
    assertDeepEqual(res.map(r => r.s), ["apple", "apricot"], "filter keeps matching rows");
});

/** 27. groupBy with discriminating assertion */
test("27. groupBy with discriminating assertion", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "a", "b"],
        s: ["blue", "alpha", "apricot", "berry"]
    });
    const res = df.groupBy("g").agg([
        $df.col("s").str.slice(0, 2).first().alias("prefix")
    ]).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res, [{ g: "a", prefix: "al" }, { g: "b", prefix: "bl" }], "groupBy distinct prefixes");
});

/** 28. Window function .over() with discriminating assertion */
test("28. Window function .over() with discriminating assertion", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        s: ["alpha", "apricot", "beta", "berry"]
    });
    const res = df.withColumns(
        $df.col("s").str.slice(0, 2).first().over("g").alias("grpPrefix")
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.grpPrefix), ["al", "al", "be", "be"], "over() distinct group prefixes");
});

/** 29. DataFrame slice(1, 3) before str.slice */
test("29. DataFrame slice(1, 3) before str.slice", () => {
    const df = $df.dataFrame({ s: ["zero", "one1", "two2", "three", "four"] });
    const res = df.slice(1, 3).select($df.col("s").str.slice(0, 3).alias("out")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), ["one", "two"], "df.slice(1, 3) then str.slice");
});

/** 30. Empty DataFrame via slice(2, 2) */
test("30. Empty DataFrame via slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const res = df.slice(2, 2).select($df.col("s").str.slice(0, 1).alias("out"));
    assertEqual(res.height, 0, "empty df via slice(2, 2)");
    assertEqual(res.schema.out, DataTypeRegistry.Utf8, "empty df schema preserved");
});

/** 31. Empty DataFrame via filter() */
test("31. Empty DataFrame via filter()", () => {
    const df = $df.dataFrame({ s: ["a", "b"] });
    const res = df.filter($df.col("s").eq("none")).select($df.col("s").str.slice(0, 1).alias("out"));
    assertEqual(res.height, 0, "empty df via filter()");
    assertEqual(res.schema.out, DataTypeRegistry.Utf8, "empty filter schema preserved");
});

/** 32. arr.eval() with inner nulls, empty array, and outer null */
test("32. arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        a: [["abcd", null, "efgh"], [], null] as any[]
    });
    const res = df.select(
        $df.col("a").arr.eval($df.element().str.slice(1, 2)).alias("out")
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.out), [["bc", null, "fg"], [], null], "arr.eval str.slice");
});

/** 33. Large string slice */
test("33. Large string slice", () => {
    const big = "x".repeat(100_000) + "TARGET" + "y".repeat(100_000);
    const df = $df.dataFrame({ s: [big] });
    const res = df.select($df.col("s").str.slice(100_000, 6).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "TARGET", "large string slice");
});

/** 34. 10,000 rows performance & correctness */
test("34. 10,000 rows performance & correctness", () => {
    const rows: string[] = [];
    for (let i = 0; i < 10_000; i++) {
        rows.push(`item_${i}`);
    }
    const df = $df.dataFrame({ s: rows });
    const res = df.select($df.col("s").str.slice(5).alias("out")).toDicts() as any[];
    assertEqual(res.length, 10_000, "10k rows length");
    assertEqual(res[0].out, "0", "10k rows first value");
    assertEqual(res[9_999].out, "9999", "10k rows last value");
});

/** 35. Fractional offset and length truncate toward zero, plus -0 */
test("35. Fractional offset and length truncate toward zero, plus -0", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const res = df.select([
        $df.col("s").str.slice(1.9, 2.9).alias("frac"),
        $df.col("s").str.slice(-0, -0).alias("negZero"),
    ]).toDicts() as any[];
    assertEqual(res[0].frac, "bcd", "fractional offset/length add before String.prototype.slice truncates (1.9..4.8 -> 1..4)");
    assertEqual(res[0].negZero, "", "-0 offset and -0 length return empty string");
});

/** 36. Special numeric bounds: Infinity/-Infinity offset, NaN/-Infinity length, explicit undefined length */
test("36. Special numeric bounds: Infinity/-Infinity offset, NaN/-Infinity length, explicit undefined length", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const res = df.select([
        $df.col("s").str.slice(Infinity, 3).alias("infOff"),
        $df.col("s").str.slice(-Infinity, 3).alias("negInfOff"),
        $df.col("s").str.slice(1, NaN).alias("nanLen"),
        $df.col("s").str.slice(1, -Infinity).alias("negInfLen"),
        $df.col("s").str.slice(2, undefined).alias("undefLen"),
    ]).toDicts() as any[];
    assertEqual(res[0].infOff, "", "Infinity offset returns empty");
    assertEqual(res[0].negInfOff, "", "-Infinity offset with finite length");
    assertEqual(res[0].nanLen, "", "NaN length returns empty");
    assertEqual(res[0].negInfLen, "", "-Infinity length returns empty");
    assertEqual(res[0].undefLen, "cdef", "explicit undefined length slices to end");
});

/** 37. Negative offset with negative length */
test("37. Negative offset with negative length", () => {
    const df = $df.dataFrame({ s: ["abcdef"] });
    const res = df.select($df.col("s").str.slice(-3, -1).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "", "negative offset with negative length returns empty");
});

/** 38. Slicing mid-surrogate pair and lone surrogates */
test("38. Slicing mid-surrogate pair and lone surrogates", () => {
    const df = $df.dataFrame({ s: ["😀abc", "\uD800x\uDFFF"] });
    const res = df.select($df.col("s").str.slice(0, 1).alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "\uD83D", "mid-surrogate slice yields high surrogate code unit");
    assertEqual(res[1].out, "\uD800", "lone surrogate preserved");
});

/** 39. Non-string Int32 and Boolean columns coerced via String() */
test("39. Non-string Int32 and Boolean columns coerced via String()", () => {
    const df = $df.dataFrame({ n: [12345, -99, null], b: [true, false, null] });
    const resN = df.select($df.col("n").str.slice(0, 2).alias("out")).toDict().out;
    const resB = df.select($df.col("b").str.slice(0, 3).alias("out")).toDict().out;
    assertDeepEqual(resN, ["12", "-9", null], "Int32 column coerced via String()");
    assertDeepEqual(resB, ["tru", "fal", null], "Boolean column coerced via String()");
});

/** 40. 0-row DataFrame and all-null column */
test("40. 0-row DataFrame and all-null column", () => {
    const emptyDf = $df.dataFrame({ s: [] as string[] });
    const emptyRes = emptyDf.select($df.col("s").str.slice(0, 2).alias("out"));
    assertEqual(emptyRes.height, 0, "0-row DataFrame height is 0");
    assertEqual(emptyRes.schema.out, DataTypeRegistry.Utf8, "0-row schema is Utf8");

    const nullDf = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    assertDeepEqual(nullDf.select($df.col("s").str.slice(0, 2).alias("out")).toDict().out, [null, null, null], "all-null column");
});

/** 41. withColumns preserves original columns */
test("41. withColumns preserves original columns", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["hello", "world"] });
    const dict = df.withColumns($df.col("s").str.slice(0, 3).alias("pre")).toDict();
    assertDeepEqual(dict.id, [1, 2], "withColumns preserves id");
    assertDeepEqual(dict.s, ["hello", "world"], "withColumns preserves s");
    assertDeepEqual(dict.pre, ["hel", "wor"], "withColumns adds sliced column");
});

console.log("All 41 slice tests passed!");
