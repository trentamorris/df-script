import { $df, Utf8, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/containsAny.test.ts...");

/** 1. Basic string array matching — single match */
test("1. Basic string array matching — single match", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "Hello world!", "No match"] });
    const out = df.select($df.col("s").str.containsAny(["awesome"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, false, false]);
});

/** 2. Basic string array matching — multiple patterns */
test("2. Basic string array matching — multiple patterns", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!", "Hello world!", "Goodbye"] });
    const out = df.select($df.col("s").str.containsAny(["missing", "awesome", "world"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, false]);
});

/** 3. No pattern matches any row */
test("3. No pattern matches any row", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta", "gamma"] });
    const out = df.select($df.col("s").str.containsAny(["foo", "bar", "baz"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [false, false, false]);
});

/** 4. Empty patterns array returns false for non-null rows and null for null */
test("4. Empty patterns array returns false for non-null rows and null for null", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny([]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [false, false, null]);
});

/** 5. Empty string pattern inside array matches non-null strings */
test("5. Empty string pattern inside array matches non-null strings", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny([""]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, null]);
});

/** 6. Empty source string with non-empty patterns returns false */
test("6. Empty source string with non-empty patterns returns false", () => {
    const df = $df.dataFrame({ s: ["", "a"] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [false, true]);
});

/** 7. Null pattern argument returns null for all rows */
test("7. Null pattern argument returns null for all rows", () => {
    const df = $df.dataFrame({ s: ["DFScript", "Hello", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(null as any).alias("res")).toDict()["res"];
    assertDeepEqual(out, [null, null, null]);
});

/** 8. Mixed string literals and RegExp in the same array */
test("8. Mixed string literals and RegExp in the same array", () => {
    const df = $df.dataFrame({ s: ["ERR_404_NOT_FOUND", "function test() {}", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["SUCCESS", /ERR_\d+/, "OK"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, false, false, null]);
});

/** 9. Case-insensitive RegExp flag works */
test("9. Case-insensitive RegExp flag works", () => {
    const df = $df.dataFrame({ s: ["DFScript", "hello WORLD", "foo"] });
    const out = df.select($df.col("s").str.containsAny([/world/i, /dfscript/i]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, false]);
});

/** 10. Literal regex meta-characters in string patterns */
test("10. Literal regex meta-characters in string patterns", () => {
    const df = $df.dataFrame({ s: ["status: [FAIL]", "a+b=c", "plain text", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["[FAIL]", "a+b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, false, null]);
});

/** 11. RegExp patterns with global (g) flag do not suffer from lastIndex state bug */
test("11. RegExp patterns with global (g) flag do not suffer from lastIndex state bug", () => {
    const df = $df.dataFrame({ s: ["ERR_404", "ERR_500", "return 42", "ok"] });
    const pat1 = /ERR_\d+/g;
    const pat2 = /return/gi;
    const out = df.select($df.col("s").str.containsAny([pat1, pat2]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, true, false]);
});

/** 12. Unicode and emoji matching */
test("12. Unicode and emoji matching", () => {
    const df = $df.dataFrame({ s: ["café", "🚀 launch", "hello", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["café", "🚀"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, false, null]);
});

/** 13. Combining characters and RTL text */
test("13. Combining characters and RTL text", () => {
    const df = $df.dataFrame({ s: ["e\u0301clair", "مرحبا بالعالم", "ascii"] });
    const out = df.select($df.col("s").str.containsAny(["e\u0301", "مرحبا"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, false]);
});

/** 14. Null byte (\0) inside source and pattern */
test("14. Null byte (\\0) inside source and pattern", () => {
    const df = $df.dataFrame({ s: ["a\0b", "ab", "c\0"] });
    const out = df.select($df.col("s").str.containsAny(["\0b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, false, false]);
});

/** 15. Duplicate patterns in array behave identically */
test("15. Duplicate patterns in array behave identically", () => {
    const df = $df.dataFrame({ s: ["foo", "bar", "baz"] });
    const out = df.select($df.col("s").str.containsAny(["foo", "foo", "bar", "bar"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, false]);
});

/** 16. Null and undefined rows in source column */
test("16. Null and undefined rows in source column", () => {
    const df = $df.dataFrame({ s: ["match", null, undefined, "nope"] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["match"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, null, null, false]);
});

/** 17. Non-string scalars in ObjectType column return false or null safely */
test("17. Non-string scalars in ObjectType column return false or null safely", () => {
    const df = $df.dataFrame({ s: ["abc", 123, true, null] }, { s: ObjectType });
    const out = df.select($df.col("s").str.containsAny(["a", "12"]).alias("res")).toDict()["res"];
    assertEqual(out[0], true);
    assertEqual(out[1], true);
    assertEqual(out[2], false);
    assertEqual(out[3], null);
});

/** 18. Zero-row DataFrame */
test("18. Zero-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["a", "b"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

/** 19. All-null column */
test("19. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null, null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["a"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [null, null, null]);
});

/** 20. All-empty string column */
test("20. All-empty string column", () => {
    const df = $df.dataFrame({ s: ["", "", ""] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["a"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [false, false, false]);
});

/** 21. Works on df.slice(1, 3) */
test("21. Works on df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["skip", "apple", "banana", "cherry"] });
    const out = df.slice(1, 3).select($df.col("s").str.containsAny(["apple", "cherry"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, false]);
});

/** 22. Default output column name matches source column */
test("22. Default output column name matches source column", () => {
    const df = $df.dataFrame({ s: ["foo", "bar"] });
    const res = df.select($df.col("s").str.containsAny(["foo"]));
    assertDeepEqual(res.toDict()["s"], [true, false]);
});

/** 23. Works inside withColumns */
test("23. Works inside withColumns", () => {
    const df = $df.dataFrame({ s: ["user@example.com", "admin@other.org"] });
    const res = df.withColumns($df.col("s").str.containsAny(["@example.com", "@test.org"]).alias("isTarget"));
    assertDeepEqual(res.toDict()["isTarget"], [true, false]);
    assertDeepEqual(res.toDict()["s"], ["user@example.com", "admin@other.org"]);
});

/** 24. Works as filter predicate */
test("24. Works as filter predicate", () => {
    const df = $df.dataFrame({ s: ["apple", "banana", "cherry", "date"] });
    const res = df.filter($df.col("s").str.containsAny(["app", "err"]));
    assertDeepEqual(res.toDict()["s"], ["apple", "cherry"]);
});

/** 25. Works with groupBy (sorted by group key) */
test("25. Works with groupBy (sorted by group key)", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        s: ["foo", "nope", "other", "baz"]
    });
    const res = df.groupBy("g").agg(
        $df.col("s").str.containsAny(["foo", "bar"]).any().alias("hits")
    ).sort({ by: "g" });
    assertDeepEqual(res.toDict()["g"], ["a", "b"]);
    assertDeepEqual(res.toDict()["hits"], [false, true]);
});

/** 26. Works with window .over() */
test("26. Works with window .over()", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        s: ["x", "y", "z", "w"]
    });
    const res = df.withColumns(
        $df.col("s").str.containsAny(["x"]).any().over("g").alias("grpHits")
    );
    assertDeepEqual(res.toDict()["grpHits"], [true, true, false, false]);
});

/** 27. Works inside .arr.eval() */
test("27. Works inside .arr.eval()", () => {
    const df = $df.dataFrame({
        arr: [["foo", "bar"], ["baz", "qux"]]
    });
    const res = df.select(
        $df.col("arr").arr.eval($df.element().str.containsAny(["foo", "qux"])).alias("flags")
    );
    assertDeepEqual(res.toDict()["flags"], [[true, false], [false, true]]);
});

/** 28. Chaining with string transforms */
test("28. Chaining with string transforms", () => {
    const df = $df.dataFrame({ s: ["  FOO  ", "bar", "  BAZ"] });
    const out = df.select(
        $df.col("s").str.trim().str.toLowerCase().str.containsAny(["foo", "baz"]).alias("res")
    ).toDict()["res"];
    assertDeepEqual(out, [true, false, true]);
});

/** 29. Idempotency — calling twice yields identical results */
test("29. Idempotency — calling twice yields identical results", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta", "gamma"] });
    const expr = $df.col("s").str.containsAny(["alpha", /gam/g]);
    const r1 = df.select(expr.alias("r")).toDict()["r"];
    const r2 = df.select(expr.alias("r")).toDict()["r"];
    assertDeepEqual(r1, r2);
    assertDeepEqual(r1, [true, false, true]);
});

/** 30. Large string and many patterns */
test("30. Large string and many patterns", () => {
    const big = "x".repeat(50000) + "NEEDLE" + "y".repeat(50000);
    const patterns = Array.from({ length: 200 }, (_, i) => `PAT_${i}`);
    patterns.push("NEEDLE");
    const df = $df.dataFrame({ s: [big, "haystack"] });
    const out = df.select($df.col("s").str.containsAny(patterns).alias("res")).toDict()["res"];
    assert(Array.isArray(out) && out.length === 2, "Large string with many patterns length");
    assertDeepEqual(out, [true, false]);
});

/** 31. undefined patterns argument returns null for all rows */
test("31. undefined patterns argument returns null for all rows", () => {
    const df = $df.dataFrame({ s: ["DFScript", "Hello", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(undefined as any).alias("res")).toDict()["res"];
    assertDeepEqual(out, [null, null, null]);
});

/** 32. null, undefined, and sparse holes inside patterns array safely skipped */
test("32. null, undefined, and sparse holes inside patterns array safely skipped", () => {
    const patterns: any[] = [null, , undefined, "hit"];
    const df = $df.dataFrame({ s: ["hit", "miss", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(patterns).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, false, null]);
});

/** 33. Frozen patterns array (Object.freeze) */
test("33. Frozen patterns array (Object.freeze)", () => {
    const patterns = Object.freeze(["alpha", "gamma"]);
    const df = $df.dataFrame({ s: ["alpha", "beta", "gamma"] });
    const out = df.select($df.col("s").str.containsAny(patterns as string[]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, false, true]);
});

/** 34. Empty string "" mixed with non-matching patterns */
test("34. Empty string \"\" mixed with non-matching patterns", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["zzz", "", "yyy"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, null]);
});

/** 35. Case-sensitive string literals */
test("35. Case-sensitive string literals", () => {
    const df = $df.dataFrame({ s: ["Hello", "hello", "HELLO"] });
    const out = df.select($df.col("s").str.containsAny(["hello"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [false, true, false]);
});

/** 36. Full regex meta-character set treated literally in string patterns */
test("36. Full regex meta-character set treated literally in string patterns", () => {
    const meta = ".*+?^${}()|[]\\";
    const df = $df.dataFrame({ s: [`prefix ${meta} suffix`, "prefix a suffix", "plain"] });
    const out = df.select($df.col("s").str.containsAny([meta]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, false, false]);
});

/** 37. RegExp global (g) and sticky (y) with pre-set non-zero lastIndex */
test("37. RegExp global (g) and sticky (y) with pre-set non-zero lastIndex", () => {
    const gRe = /abc/g;
    gRe.lastIndex = 5;
    const yRe = /xyz/y;
    yRe.lastIndex = 3;
    const df = $df.dataFrame({ s: ["abc", "xyz", "012xyz", "none"] });
    const out = df.select($df.col("s").str.containsAny([gRe, yRe]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, false, false]);
});

/** 38. RegExp multiline (m), dotAll (s), unicode (u) */
test("38. RegExp multiline (m), dotAll (s), unicode (u)", () => {
    const df = $df.dataFrame({ s: ["first\nsecond", "a\nb", "🚀", "plain"] });
    const out = df.select($df.col("s").str.containsAny([/^second$/m, /a.b/s, /\p{Extended_Pictographic}/u]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, true, false]);
});

/** 39. Empty RegExp /(?:)/ */
test("39. Empty RegExp /(?:)/", () => {
    const df = $df.dataFrame({ s: ["hello", "", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny([/(?:)/]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, null]);
});

/** 40. Combining characters matched strictly by code unit (NFC vs NFD) */
test("40. Combining characters matched strictly by code unit (NFC vs NFD)", () => {
    const nfc = "\u00E9";       // é (single code point)
    const nfd = "e\u0301";      // e + combining acute accent
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const out = df.select($df.col("s").str.containsAny([nfd]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [false, true]);
});

/** 41. ObjectType coercion with NaN, -Infinity, 9007199254740993n, custom toString() */
test("41. ObjectType coercion with NaN, -Infinity, 9007199254740993n, custom toString()", () => {
    const custom = { toString() { return "CUSTOM_VAL"; } };
    const df = $df.dataFrame({ s: [NaN, -Infinity, 9007199254740993n, custom] }, { s: ObjectType });
    const out = df.select($df.col("s").str.containsAny(["NaN", "-Infinity", "9007199254740993", "CUSTOM_VAL"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, [true, true, true, true]);
});

/** 42. Empty result after filter() */
test("42. Empty result after filter()", () => {
    const df = $df.dataFrame({ s: ["apple", "banana"] });
    const out = df.filter($df.col("s").eq("missing")).select($df.col("s").str.containsAny(["app"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

/** 43. Empty df.slice(2, 2) */
test("43. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c", "d"] });
    const out = df.slice(2, 2).select($df.col("s").str.containsAny(["a", "c"]).alias("res")).toDict()["res"];
    assertDeepEqual(out, []);
});

/** 44. .arr.eval() with null inner elements, empty array, and null outer row */
test("44. .arr.eval() with null inner elements, empty array, and null outer row", () => {
    const df = $df.dataFrame({
        arr: [["hit", null, "miss"], [], null]
    });
    const out = df.select(
        $df.col("arr").arr.eval($df.element().str.containsAny(["hit"])).alias("flags")
    ).toDict()["flags"];
    assertDeepEqual(out, [[true, null, false], [], null]);
});

/** 45. Boolean composition .not() with null propagation */
test("45. Boolean composition .not() with null propagation", () => {
    const df = $df.dataFrame({ s: ["hit", "miss", null] }, { s: Utf8 });
    const out = df.select($df.col("s").str.containsAny(["hit"]).not().alias("res")).toDict()["res"];
    assertDeepEqual(out, [false, true, null]);
});

/** 46. Large row count (10,000 rows) with mixed string and /g RegExp patterns */
test("46. Large row count (10,000 rows) with mixed string and /g RegExp patterns", () => {
    const rows = Array.from({ length: 10000 }, (_, i) => i % 5 === 0 ? `ERR_${i}` : i % 5 === 1 ? `WARN_${i}` : `OK_${i}`);
    const df = $df.dataFrame({ s: rows });
    const out = df.select($df.col("s").str.containsAny(["WARN_", /ERR_\d+/g]).alias("res")).toDict()["res"];
    assertEqual(out.length, 10000);
    for (let i = 0; i < 10000; i++) {
        assertEqual(out[i], i % 5 === 0 || i % 5 === 1);
    }
});
