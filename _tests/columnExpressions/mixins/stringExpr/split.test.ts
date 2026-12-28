import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/split.test.ts...");

/** 1. Basic literal split with null and undefined inputs */
test("1. Basic literal split with null and undefined inputs", () => {
    const df = $df.dataFrame([
        { phrase: "DFScript is awesome!" },
        { phrase: null },
        { phrase: undefined }
    ]);

    const res = df.select([$df.col("phrase").str.split(" ").alias("s")]).toDicts() as any[];
    assertDeepEqual(res[0].s, ["DFScript", "is", "awesome!"], "basic split failed");
    assertEqual(res[1].s, null, "null should produce null");
    assertEqual(res[2].s, null, "undefined should produce null");
});

/** 2. Empty string, delimiter not found, consecutive, leading/trailing, and all delimiters */
test("2. Empty string, delimiter not found, consecutive, leading/trailing, and all delimiters", () => {
    const df = $df.dataFrame([
        { s: "" },
        { s: "abc" },
        { s: ",a,,b," },
        { s: ",,," }
    ]);

    const res = df.select([$df.col("s").str.split(",").alias("parts")]).toDicts() as any[];
    assertDeepEqual(res[0].parts, [""], "empty string split failed");
    assertDeepEqual(res[1].parts, ["abc"], "delimiter not found failed");
    assertDeepEqual(res[2].parts, ["", "a", "", "b", ""], "consecutive/leading/trailing delimiters failed");
    assertDeepEqual(res[3].parts, ["", "", "", ""], "all delimiters failed");
});

/** 3. Empty delimiter "" with ASCII, astral-plane Unicode/emoji, and empty string */
test("3. Empty delimiter \"\" with ASCII, astral-plane Unicode/emoji, and empty string", () => {
    const df = $df.dataFrame([
        { s: "abc" },
        { s: "🚀a𝄞" },
        { s: "" }
    ]);

    const res = df.select([$df.col("s").str.split("").alias("chars")]).toDicts() as any[];
    assertDeepEqual(res[0].chars, ["a", "b", "c"], "empty delimiter ASCII failed");
    assertDeepEqual(res[1].chars, ["🚀", "a", "𝄞"], "empty delimiter astral failed");
    assertDeepEqual(res[2].chars, [""], "empty delimiter on empty string failed");
});

/** 4. Literal default (literal: true) escapes regex metacharacters */
test("4. Literal default (literal: true) escapes regex metacharacters", () => {
    const df = $df.dataFrame([
        { s: "a.b.c" },
        { s: "a*b*c" },
        { s: "a+b+c" },
        { s: "a?b?c" },
        { s: "a|b|c" },
        { s: "a(b)c" }
    ]);

    assertDeepEqual(df.slice(0, 1).select([$df.col("s").str.split(".").alias("p")]).toDicts()[0].p, ["a", "b", "c"], "literal dot failed");
    assertDeepEqual(df.slice(1, 2).select([$df.col("s").str.split("*").alias("p")]).toDicts()[0].p, ["a", "b", "c"], "literal star failed");
    assertDeepEqual(df.slice(2, 3).select([$df.col("s").str.split("+").alias("p")]).toDicts()[0].p, ["a", "b", "c"], "literal plus failed");
    assertDeepEqual(df.slice(3, 4).select([$df.col("s").str.split("?").alias("p")]).toDicts()[0].p, ["a", "b", "c"], "literal question failed");
    assertDeepEqual(df.slice(4, 5).select([$df.col("s").str.split("|").alias("p")]).toDicts()[0].p, ["a", "b", "c"], "literal pipe failed");
    assertDeepEqual(df.slice(5, 6).select([$df.col("s").str.split("(b)").alias("p")]).toDicts()[0].p, ["a", "c"], "literal parens failed");
});

/** 5. Regex delimiter (literal: false) with character classes and quantifiers */
test("5. Regex delimiter (literal: false) with character classes and quantifiers", () => {
    const df = $df.dataFrame([
        { s: "a, b; c" },
        { s: "one   two\tthree" }
    ]);

    const res = df.select([
        $df.col("s").str.split("[,;]\\s*", { literal: false }).alias("reg1"),
        $df.col("s").str.split("\\s+", { literal: false }).alias("reg2")
    ]).toDicts() as any[];

    assertDeepEqual(res[0].reg1, ["a", "b", "c"], "regex punctuation split failed");
    assertDeepEqual(res[1].reg2, ["one", "two", "three"], "regex whitespace split failed");
});

/** 6. inclusive: true keeps delimiter attached to preceding part (literal and regex) */
test("6. inclusive: true keeps delimiter attached to preceding part (literal and regex)", () => {
    const df = $df.dataFrame([{ s: "a-b-c" }, { s: "a, b; c" }]);
    const res = df.select([
        $df.col("s").str.split("-", { inclusive: true }).alias("lit"),
        $df.col("s").str.split("[,;]\\s*", { literal: false, inclusive: true }).alias("reg")
    ]).toDicts() as any[];

    assertDeepEqual(res[0].lit, ["a-", "b-", "c"], "inclusive literal split failed");
    assertDeepEqual(res[1].reg, ["a, ", "b; ", "c"], "inclusive regex split failed");
});

/** 7. inclusive: true with leading, trailing, and consecutive delimiters */
test("7. inclusive: true with leading, trailing, and consecutive delimiters", () => {
    const df = $df.dataFrame([{ s: "-a--b-" }]);
    const res = df.select([
        $df.col("s").str.split("-", { inclusive: true }).alias("inc")
    ]).toDicts() as any[];

    assertDeepEqual(res[0].inc, ["-", "a-", "-", "b-", ""], "inclusive edge delimiters failed");
});

/** 8. Positive limit restricts number of splits */
test("8. Positive limit restricts number of splits", () => {
    const df = $df.dataFrame([{ s: "a/b/c/d" }]);
    const res = df.select([
        $df.col("s").str.split("/", { limit: 1 }).alias("lim1"),
        $df.col("s").str.split("/", { limit: 2 }).alias("lim2")
    ]).toDicts() as any[];

    assertDeepEqual(res[0].lim1, ["a", "b/c/d"], "limit 1 failed");
    assertDeepEqual(res[0].lim2, ["a", "b", "c/d"], "limit 2 failed");
});

/** 9. limit: 0 performs no split */
test("9. limit: 0 performs no split", () => {
    const df = $df.dataFrame([{ s: "a/b/c" }]);
    const res = df.select([$df.col("s").str.split("/", { limit: 0 }).alias("lim0")]).toDicts() as any[];
    assertDeepEqual(res[0].lim0, ["a/b/c"], "limit 0 failed");
});

/** 10. Negative limit behaves as unlimited */
test("10. Negative limit behaves as unlimited", () => {
    const df = $df.dataFrame([{ s: "a/b/c/d" }]);
    const res = df.select([
        $df.col("s").str.split("/", { limit: -1 }).alias("neg1"),
        $df.col("s").str.split("/", { limit: -5 }).alias("neg5")
    ]).toDicts() as any[];

    assertDeepEqual(res[0].neg1, ["a", "b", "c", "d"], "limit -1 failed");
    assertDeepEqual(res[0].neg5, ["a", "b", "c", "d"], "limit -5 failed");
});

/** 11. limit larger than available splits without exact */
test("11. limit larger than available splits without exact", () => {
    const df = $df.dataFrame([{ s: "a/b" }]);
    const res = df.select([$df.col("s").str.split("/", { limit: 5 }).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b"], "limit > actual without exact failed");
});

/** 12. exact: true pads with null up to limit + 1 */
test("12. exact: true pads with null up to limit + 1", () => {
    const df = $df.dataFrame([{ s: "x" }, { s: "x/y" }]);
    const res = df.select([$df.col("s").str.split("/", { limit: 2, exact: true }).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["x", null, null], "exact padding for 1 part failed");
    assertDeepEqual(res[1].p, ["x", "y", null], "exact padding for 2 parts failed");
});

/** 13. exact: true with limit: 0 returns single element */
test("13. exact: true with limit: 0 returns single element", () => {
    const df = $df.dataFrame([{ s: "x/y" }]);
    const res = df.select([$df.col("s").str.split("/", { limit: 0, exact: true }).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["x/y"], "exact with limit 0 failed");
});

/** 14. strict: true throws when fewer than limit + 1 parts exist */
test("14. strict: true throws when fewer than limit + 1 parts exist", () => {
    const df = $df.dataFrame([{ s: "only_one" }]);
    let threw = false;
    try {
        df.select([$df.col("s").str.split("/", { limit: 2, strict: true })]);
    } catch {
        threw = true;
    }
    assert(threw, "strict: true should throw when parts < limit + 1");
});

/** 15. strict: true succeeds when exact number of parts exist */
test("15. strict: true succeeds when exact number of parts exist", () => {
    const df = $df.dataFrame([{ s: "a/b/c" }]);
    const res = df.select([$df.col("s").str.split("/", { limit: 2, strict: true }).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b", "c"], "strict: true should succeed with enough parts");
});

/** 16. asciiCaseInsensitive: true with literal delimiter */
test("16. asciiCaseInsensitive: true with literal delimiter", () => {
    const df = $df.dataFrame([{ s: "aXbxc" }]);
    const res = df.select([
        $df.col("s").str.split("x", { asciiCaseInsensitive: true }).alias("p")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b", "c"], "asciiCaseInsensitive literal split failed");
});

/** 17. asciiCaseInsensitive: true with regex delimiter */
test("17. asciiCaseInsensitive: true with regex delimiter", () => {
    const df = $df.dataFrame([{ s: "aSEP1bsep2c" }]);
    const res = df.select([
        $df.col("s").str.split("sep\\d", { literal: false, asciiCaseInsensitive: true }).alias("p")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b", "c"], "asciiCaseInsensitive regex split failed");
});

/** 18. null and undefined delimiter return null at runtime */
test("18. null and undefined delimiter return null at runtime", () => {
    const df = $df.dataFrame([{ s: "a,b" }]);
    const res = df.select([
        $df.col("s").str.split(null as any).alias("n"),
        $df.col("s").str.split(undefined as any).alias("u")
    ]).toDicts() as any[];
    assertEqual(res[0].n, null, "null delimiter should return null");
    assertEqual(res[0].u, null, "undefined delimiter should return null");
});

/** 19. Multi-character literal delimiter and overlapping pattern */
test("19. Multi-character literal delimiter and overlapping pattern", () => {
    const df = $df.dataFrame([{ s: "a::b:::c::d" }]);
    const res = df.select([$df.col("s").str.split("::").alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b", ":c", "d"], "multi-char delimiter failed");
});

/** 20. Unicode, RTL (Arabic/Hebrew), null-byte, newlines, and tabs */
test("20. Unicode, RTL (Arabic/Hebrew), null-byte, newlines, and tabs", () => {
    const df = $df.dataFrame([
        { s: "مرحبا\u0000العالم" },
        { s: "line1\nline2\r\nline3" },
        { s: "col1\tcol2\tcol3" }
    ]);

    assertDeepEqual(df.slice(0, 1).select([$df.col("s").str.split("\u0000").alias("p")]).toDicts()[0].p, ["مرحبا", "العالم"], "RTL + null-byte split failed");
    assertDeepEqual(df.slice(1, 2).select([$df.col("s").str.split("\\r?\\n", { literal: false }).alias("p")]).toDicts()[0].p, ["line1", "line2", "line3"], "newline split failed");
    assertDeepEqual(df.slice(2, 3).select([$df.col("s").str.split("\t").alias("p")]).toDicts()[0].p, ["col1", "col2", "col3"], "tab split failed");
});

/** 21. Default unaliased column name preserves source name */
test("21. Default unaliased column name preserves source name", () => {
    const df = $df.dataFrame([{ email: "a@b.com" }]);
    const res = df.select([$df.col("email").str.split("@")]);
    assertDeepEqual(res.columns, ["email"], "default unaliased column name failed");
    assertDeepEqual((res.toDicts()[0] as any).email, ["a", "b.com"], "default unaliased value failed");
});

/** 22. Schema dtype is Array(Utf8) */
test("22. Schema dtype is Array(Utf8)", () => {
    const df = $df.dataFrame([{ s: "a,b" }]);
    const res = df.select([$df.col("s").str.split(",").alias("parts")]);
    assertDeepEqual(res.schema.parts, DataTypeRegistry.Array(DataTypeRegistry.Utf8), "schema dtype should be Array(Utf8)");
});

/** 23. $df.lit() with str.split() */
test("23. $df.lit() with str.split()", () => {
    const df = $df.dataFrame([{ id: 1 }, { id: 2 }]);
    const res = df.withColumns($df.lit("x|y|z").str.split("|").alias("p")).toDicts() as any[];
    assertDeepEqual(res[0].p, ["x", "y", "z"], "lit split row 0 failed");
    assertDeepEqual(res[1].p, ["x", "y", "z"], "lit split row 1 failed");
});

/** 24. ObjectType coercion (NaN, -Infinity, -0, BigInt, custom toString) */
test("24. ObjectType coercion (NaN, -Infinity, -0, BigInt, custom toString)", () => {
    const df = $df.dataFrame({
        v: [NaN, -Infinity, -0, BigInt(42), { toString: () => "foo:bar" }] as any[]
    });
    const res = df.select([$df.col("v").str.split(":").alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["NaN"], "NaN coercion failed");
    assertDeepEqual(res[1].p, ["-Infinity"], "-Infinity coercion failed");
    assertDeepEqual(res[2].p, ["0"], "-0 coercion failed");
    assertDeepEqual(res[3].p, ["42"], "BigInt coercion failed");
    assertDeepEqual(res[4].p, ["foo", "bar"], "custom toString coercion failed");
});

/** 25. arr.eval() chaining with inner nulls, empty array, and outer null */
test("25. arr.eval() chaining with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        arr: [["a:b", null], [], null] as (string | null)[][]
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().str.split(":")).alias("out")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].out, [["a", "b"], null], "arr.eval with inner null failed");
    assertDeepEqual(res[1].out, [], "arr.eval with empty array failed");
    assertEqual(res[2].out, null, "arr.eval with outer null failed");
});

/** 26. df.slice(1, 3) preserves split semantics */
test("26. df.slice(1, 3) preserves split semantics", () => {
    const df = $df.dataFrame({ s: ["a,b", "c,d", "e,f", "g,h"] });
    const res = df.slice(1, 3).select([$df.col("s").str.split(",").alias("p")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice length should be 2");
    assertDeepEqual(res[0].p, ["c", "d"], "slice row 0 failed");
    assertDeepEqual(res[1].p, ["e", "f"], "slice row 1 failed");
});

/** 27. Empty df.slice(2, 2) returns height 0 */
test("27. Empty df.slice(2, 2) returns height 0", () => {
    const df = $df.dataFrame({ s: ["a,b", "c,d", "e,f"] });
    const res = df.slice(2, 2).select([$df.col("s").str.split(",").alias("p")]);
    assertEqual(res.height, 0, "empty slice height should be 0");
    assertDeepEqual(res.columns, ["p"], "empty slice columns preserved");
});

/** 28. Empty df.filter() returns height 0 */
test("28. Empty df.filter() returns height 0", () => {
    const df = $df.dataFrame({ s: ["a,b", "c,d"] });
    const res = df.filter($df.col("s").str.startsWith("zzz")).select([$df.col("s").str.split(",").alias("p")]);
    assertEqual(res.height, 0, "empty filter height should be 0");
});

/** 29. Discriminating df.filter() drops non-matching rows */
test("29. Discriminating df.filter() drops non-matching rows", () => {
    const df = $df.dataFrame({ s: ["a,b", "no-delim", "c,d,e"] });
    const res = df
        .filter($df.col("s").str.contains(","))
        .select([$df.col("s").str.split(",").alias("p")])
        .toDicts() as any[];
    assertEqual(res.length, 2, "filter should drop 1 row");
    assertDeepEqual(res[0].p, ["a", "b"], "filtered row 0 failed");
    assertDeepEqual(res[1].p, ["c", "d", "e"], "filtered row 1 failed");
});

/** 30. Discriminating window .over("g") with .sort({ by: "g" }) */
test("30. Discriminating window .over(\"g\") with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame([
        { g: "B", s: "x:y:z" },
        { g: "A", s: "1:2" },
        { g: "C", s: null }
    ]);
    const res = df
        .select([$df.col("g"), $df.col("s").str.split(":").over("g").alias("parts")])
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res[0].parts, ["1", "2"], "group A failed");
    assertDeepEqual(res[1].parts, ["x", "y", "z"], "group B failed");
    assertEqual(res[2].parts, null, "group C null failed");
});

/** 31. Idempotency */
test("31. Idempotency", () => {
    const df = $df.dataFrame({ s: ["a,b,c"] });
    const expr = $df.col("s").str.split(",").alias("p");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    assertDeepEqual(r1[0].p, r2[0].p, "idempotency failed");
});

/** 32. Immutability of source DataFrame */
test("32. Immutability of source DataFrame", () => {
    const df = $df.dataFrame({ s: ["a,b"] });
    const before = df.toDicts() as any[];
    df.withColumns($df.col("s").str.split(",").alias("p"));
    const after = df.toDicts() as any[];
    assertDeepEqual(before, after, "source DataFrame should remain immutable");
    assertDeepEqual(df.columns, ["s"], "source columns should remain unchanged");
});

/** 33. Duplicate inputs produce distinct array instances */
test("33. Duplicate inputs produce distinct array instances", () => {
    const df = $df.dataFrame({ s: ["a,b", "a,b"] });
    const res = df.select([$df.col("s").str.split(",").alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b"], "dup row 0 failed");
    assertDeepEqual(res[1].p, ["a", "b"], "dup row 1 failed");
    res[0].p.push("mutated");
    assertDeepEqual(res[1].p, ["a", "b"], "duplicate outputs must not share mutable array reference");
});

/** 34. Empty DataFrame returns height 0 */
test("34. Empty DataFrame returns height 0", () => {
    const emptyDf = $df.dataFrame({ s: [] as string[] });
    const emptyRes = emptyDf.select([$df.col("s").str.split(",").alias("parts")]);
    assertEqual(emptyRes.height, 0, "empty DataFrame height should be 0");
});

/** 35. Large string (10k chars) split */
test("35. Large string (10k chars) split", () => {
    const big = Array.from({ length: 2000 }, (_, i) => `v${i}`).join(",");
    const df = $df.dataFrame({ s: [big] });
    const res = df.select([$df.col("s").str.split(",").alias("p")]).toDicts() as any[];
    assertEqual(res[0].p.length, 2000, "large string part count failed");
    assertEqual(res[0].p[0], "v0", "large string first part failed");
    assertEqual(res[0].p[1999], "v1999", "large string last part failed");
});

/** 36. Large DataFrame (10,000 rows) split */
test("36. Large DataFrame (10,000 rows) split", () => {
    const rows = Array.from({ length: 10000 }, (_, i) => `a${i},b${i}`);
    const df = $df.dataFrame({ s: rows });
    const res = df.select([$df.col("s").str.split(",").alias("p")]).toDicts() as any[];
    assertEqual(res.length, 10000, "10k rows length failed");
    assertDeepEqual(res[0].p, ["a0", "b0"], "10k first row failed");
    assertDeepEqual(res[9999].p, ["a9999", "b9999"], "10k last row failed");
});

/** 37. inclusive: true combined with limit and exact */
test("37. inclusive: true combined with limit and exact", () => {
    const df = $df.dataFrame([{ s: "a-b-c-d" }, { s: "a-b" }]);
    const resLim = df.select([$df.col("s").str.split("-", { inclusive: true, limit: 2 }).alias("p")]).toDicts() as any[];
    assertDeepEqual(resLim[0].p, ["a-", "b-", "c-d"], "inclusive + limit: 2");
    assertDeepEqual(resLim[1].p, ["a-", "b"], "inclusive + limit: 2 fewer parts");

    const resExact = df.select([$df.col("s").str.split("-", { inclusive: true, limit: 2, exact: true }).alias("p")]).toDicts() as any[];
    assertDeepEqual(resExact[1].p, ["a-", "b", null], "inclusive + limit: 2 + exact: true pads null");
});

/** 38. strict: true skips null rows without throwing, and allows > limit delimiters */
test("38. strict: true skips null rows without throwing, and allows > limit delimiters", () => {
    const df = $df.dataFrame([{ s: "a/b/c/d" }, { s: null }]);
    const res = df.select([$df.col("s").str.split("/", { limit: 2, strict: true }).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b", "c/d"], "strict: true succeeds when > limit delimiters exist");
    assertEqual(res[1].p, null, "strict: true preserves null row without throwing");
});

/** 39. Fractional, NaN, and Infinity limit values */
test("39. Fractional, NaN, and Infinity limit values", () => {
    const df = $df.dataFrame([{ s: "a/b/c/d" }]);
    const res = df.select([
        $df.col("s").str.split("/", { limit: 1.9 }).alias("frac"),
        $df.col("s").str.split("/", { limit: Infinity }).alias("inf"),
        $df.col("s").str.split("/", { limit: NaN }).alias("nan")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].frac, ["a", "b", "c/d"], "fractional limit 1.9 allows 2 splits (loop checks count < limit)");
    assertDeepEqual(res[0].inf, ["a", "b", "c", "d"], "Infinity limit splits all");
    assertDeepEqual(res[0].nan, ["a", "b", "c", "d"], "NaN limit treated as unlimited");
});

/** 40. Regex with zero-length lookahead (camelCase split, no infinite loop) */
test("40. Regex with zero-length lookahead (camelCase split, no infinite loop)", () => {
    const df = $df.dataFrame([{ s: "camelCaseWord" }]);
    const res = df.select([$df.col("s").str.split("(?=[A-Z])", { literal: false }).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["camel", "Case", "Word"], "zero-length lookahead regex split");
});

/** 41. Regex with capturing group does not leak captured delimiters into result */
test("41. Regex with capturing group does not leak captured delimiters into result", () => {
    const df = $df.dataFrame([{ s: "a,b;c" }]);
    const res = df.select([$df.col("s").str.split("(,|;)", { literal: false }).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b", "c"], "capturing group in regex delimiter should not splice delimiter");
});

/** 42. asciiCaseInsensitive: true folds both ASCII and non-ASCII Unicode (É and é) via RegExp /i */
test("42. asciiCaseInsensitive: true folds both ASCII and non-ASCII Unicode (É and é) via RegExp /i", () => {
    const df = $df.dataFrame([{ s: "aÉbéc" }]);
    const res = df.select([$df.col("s").str.split("é", { asciiCaseInsensitive: true }).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b", "c"], "asciiCaseInsensitive folds É to é via RegExp /i");
});

/** 43. Empty delimiter "" with limit on astral emoji and lone surrogates */
test("43. Empty delimiter \"\" with limit on astral emoji and lone surrogates", () => {
    const df = $df.dataFrame([{ s: "🚀a𝄞" }, { s: "a\uD800b" }]);
    const resLim = df.slice(0, 1).select([$df.col("s").str.split("", { limit: 1 }).alias("p")]).toDicts() as any[];
    assertDeepEqual(resLim[0].p, ["🚀", "a𝄞"], "empty delimiter with limit: 1 preserves astral emoji");

    const resLone = df.slice(1, 2).select([$df.col("s").str.split("").alias("p")]).toDicts() as any[];
    assertDeepEqual(resLone[0].p, ["a", "\uD800", "b"], "empty delimiter preserves lone surrogate");
});

/** 44. NFC vs NFD delimiter sensitivity */
test("44. NFC vs NFD delimiter sensitivity", () => {
    const df = $df.dataFrame([{ s: "a\u00e9b" }, { s: "ae\u0301b" }]);
    const res = df.select([$df.col("s").str.split("\u00e9").alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, ["a", "b"], "NFC delimiter splits NFC string");
    assertDeepEqual(res[1].p, ["ae\u0301b"], "NFC delimiter does not split NFD string");
});

/** 45. All-null column, groupBy().agg(), and filter() directly on str.split().arr.len() */
test("45. All-null column, groupBy().agg(), and filter() directly on str.split().arr.len()", () => {
    const allNull = $df.dataFrame({ s: [null, null, null] as (string | null)[] });
    assertDeepEqual(allNull.select([$df.col("s").str.split(",").alias("p")]).toDict().p, [null, null, null], "all-null column");

    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["x,y,z", "1,2", "3,4,5"] });
    const filtered = df.filter($df.col("s").str.split(",").arr.len().gt(2)).toDict().s;
    assertDeepEqual(filtered, ["x,y,z", "3,4,5"], "filter directly on str.split().arr.len()");

    const grp = df.groupBy("g").agg($df.col("s").str.split(",").first().alias("p")).sort({ by: "g" }).toDict();
    assertDeepEqual(grp.g, ["a", "b"], "groupBy keys sorted");
    assertDeepEqual(grp.p, [["1", "2"], ["x", "y", "z"]], "groupBy agg with str.split()");
});

/** 46. Round-trip str.split(",").arr.join(",") restores original strings */
test("46. Round-trip str.split(\",\").arr.join(\",\") restores original strings", () => {
    const input = ["a,b,c", "", ",leading", "trailing,", null];
    const df = $df.dataFrame({ s: input });
    const res = df.select([$df.col("s").str.split(",").arr.join(",").alias("rt")]).toDict().rt;
    assertDeepEqual(res, input, "split().arr.join() round-trip failed");
});
