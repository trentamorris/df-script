import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic regex array replacement", () => {
    const df = $df.dataFrame({ text: ["the quick brown fox", "quick fox jumps"] });
    const res = df.select(
        $df.col("text").str.replaceMany([/quick/, /fox/], ["slow", "dog"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["the slow brown dog", "slow dog jumps"], "basic regex array replacement");
});

test("String array replacement", () => {
    const df = $df.dataFrame({ text: ["apple banana cherry", "banana only"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["apple", "banana"], ["A", "B"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["A B cherry", "B only"], "string array replacement");
});

test("Plain object dictionary mapping", () => {
    const df = $df.dataFrame({ text: ["cat and dog", "bird and cat"] });
    const res = df.select(
        $df.col("text").str.replaceMany({ cat: "feline", dog: "canine" }).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["feline and canine", "bird and feline"], "dictionary mapping replacement");
});

test("Null and undefined inputs preserved as null", () => {
    const df = $df.dataFrame({ text: ["hello", null, undefined, "world"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["hello", "world"], ["hi", "earth"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["hi", null, null, "earth"], "null and undefined preserved");
});

test("Empty input string", () => {
    const df = $df.dataFrame({ text: ["", "a"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["a"], ["b"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["", "b"], "empty input string unchanged");
});

test("Empty patterns array returns unchanged string", () => {
    const df = $df.dataFrame({ text: ["hello", "world"] });
    const res = df.select(
        $df.col("text").str.replaceMany([], []).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["hello", "world"], "empty patterns array");
});

test("Empty dictionary object returns unchanged string", () => {
    const df = $df.dataFrame({ text: ["hello", "world"] });
    const res = df.select(
        $df.col("text").str.replaceMany({}).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["hello", "world"], "empty dictionary object");
});

test("Broadcast single string replacement to multiple patterns", () => {
    const df = $df.dataFrame({ text: ["a-b-c", "x-y-z"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["a", "b", "x"], "*" as any).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["*-*-c", "*-y-z"], "broadcast single string replacement");
});

test("Broadcast single-element replacement array to multiple patterns", () => {
    const df = $df.dataFrame({ text: ["foo bar baz"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["foo", "baz"], ["X"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["X bar X"], "broadcast single-element replacement array");
});

test("Length mismatch throws an error", () => {
    const df = $df.dataFrame({ text: ["abc"] });
    let threw = false;
    try {
        df.select(
            $df.col("text").str.replaceMany(["a", "b", "c"], ["1", "2"]).alias("out")
        ).toDict();
    } catch {
        threw = true;
    }
    assert(threw, "length mismatch should throw");
});

test("Overlapping patterns select non-overlapping matches", () => {
    const df = $df.dataFrame({ text: ["abcdef"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["abc", "bcd"], ["X", "Y"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "Xdef", "overlapping patterns non-overlapping selection");
});

test("asciiCaseInsensitive option", () => {
    const df = $df.dataFrame({ text: ["Hello WORLD", "hello world"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["hello", "world"], ["hi", "earth"], { asciiCaseInsensitive: true }).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["hi earth", "hi earth"], "asciiCaseInsensitive option");
});

test("literal option disables $ capture expansion in replacement", () => {
    const df = $df.dataFrame({ text: ["abc"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["ab"], ["$2$1"], { literal: true }).alias("out")
    ).toDict().out;
    assertEqual(res[0], "$2$1c", "literal option prevents capture expansion");
});

test("Regex capture groups expanded when literal is omitted", () => {
    const df = $df.dataFrame({ text: ["foo123 bar456"] });
    const res = df.select(
        $df.col("text").str.replaceMany([/([a-z]+)(\d+)/], ["$2:$1"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "123:foo 456:bar", "capture group expansion");
});

test("Named capture groups expanded", () => {
    const df = $df.dataFrame({ text: ["2026-12-24"] });
    const res = df.select(
        $df.col("text").str.replaceMany([/(?<y>\d{4})-(?<m>\d{2})-(?<d>\d{2})/], ["$<d>/$<m>/$<y>"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "24/12/2026", "named capture group expansion");
});

test("Replacement callback function", () => {
    const df = $df.dataFrame({ text: ["item 1 and item 2"] });
    const res = df.select(
        $df.col("text").str.replaceMany([/\d+/], [(m: string) => String(Number(m) * 10)]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "item 10 and item 20", "callback replacement function");
});

test("Special regex characters in string patterns", () => {
    const df = $df.dataFrame({ text: ["a.b+c?d"] });
    const res = df.select(
        $df.col("text").str.replaceMany([".", "+", "?"], ["_", "-", "!"], { literal: true }).alias("out")
    ).toDict().out;
    assertEqual(res[0], "a_b-c!d", "special regex characters with literal");
});

test("Multiple occurrences of the same pattern replaced", () => {
    const df = $df.dataFrame({ text: ["ha ha ha"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["ha"], ["ho"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "ho ho ho", "multiple occurrences replaced");
});

test("No matches found returns original string", () => {
    const df = $df.dataFrame({ text: ["nothing here"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["xyz", "123"], ["A", "B"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "nothing here", "no matches returns original");
});

test("Null entries inside patterns or replacements array are skipped", () => {
    const df = $df.dataFrame({ text: ["a b c"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["a", null as any, "c"], ["X", "Y", null as any]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "X b c", "null entries in patterns/replacements skipped");
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ text: [] as string[] });
    const res = df.select(
        $df.col("text").str.replaceMany(["a"], ["b"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, [], "empty DataFrame");
});

test("Unicode and emoji patterns and replacements", () => {
    const df = $df.dataFrame({ text: ["café 😊"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["café", "😊"], ["coffee", "🎉"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "coffee 🎉", "unicode and emoji replacement");
});

test("Non-string column coerced to string", () => {
    const df = $df.dataFrame({ n: [101, 202] });
    const res = df.select(
        $df.col("n").str.replaceMany(["1", "2"], ["A", "B"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["A0A", "B0B"], "non-string column coerced");
});

test("RegExp i flag is not preserved (use asciiCaseInsensitive option instead)", () => {
    const df = $df.dataFrame({ text: ["Foo FOO foo"] });
    const res = df.select(
        $df.col("text").str.replaceMany([/foo/i], ["bar"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "Foo FOO bar", "regex i flag is stripped by replaceMany");
});

test("Chained with other .str methods", () => {
    const df = $df.dataFrame({ text: ["hello world"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["hello", "world"], ["hi", "there"]).str.toUpperCase().alias("out")
    ).toDict().out;
    assertEqual(res[0], "HI THERE", "chained with toUpperCase");
});

test("Works with sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: [2, 1], text: ["cat", "dog"] });
    const res = df.select([
        $df.col("g"),
        $df.col("text").str.replaceMany({ cat: "feline", dog: "canine" }).alias("out")
    ]).sort({ by: "g" }).toDict().out;
    assertDeepEqual(res, ["canine", "feline"], "works with sort({ by })");
});

test("Empty pattern \"\" in array", () => {
    const df = $df.dataFrame({ text: ["ab"] });
    const res = df.select(
        $df.col("text").str.replaceMany([""], ["-"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "-a-b-", "empty pattern in array inserts replacement at every boundary");
});

test("Empty pattern \"\" in dictionary", () => {
    const df = $df.dataFrame({ text: ["ab"] });
    const res = df.select(
        $df.col("text").str.replaceMany({ "": "-" }).alias("out")
    ).toDict().out;
    assertEqual(res[0], "-a-b-", "empty pattern in dictionary inserts replacement at every boundary");
});

test("Sticky /y regex with pre-set lastIndex", () => {
    const df = $df.dataFrame({ text: ["foo bar foo"] });
    const re = /foo/y;
    re.lastIndex = 4;
    const res = df.select(
        $df.col("text").str.replaceMany([re], ["baz"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "baz bar baz", "sticky regex with pre-set lastIndex replaces all matches");
});

test("Multiline /m flag regex", () => {
    const df = $df.dataFrame({ text: ["foo\nfoo\nbar"] });
    const res = df.select(
        $df.col("text").str.replaceMany([/^foo/m], ["baz"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "baz\nbaz\nbar", "multiline /m flag regex replaces line starts");
});

test("DotAll /s flag regex", () => {
    const df = $df.dataFrame({ text: ["a\nb"] });
    const res = df.select(
        $df.col("text").str.replaceMany([/a.b/s], ["X"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "X", "dotAll /s flag regex matches across newline");
});

test("ObjectType column coerced to string", () => {
    const df = $df.dataFrame({ obj: [{ a: 1 }, { b: 2 }] });
    const res = df.select(
        $df.col("obj").str.replaceMany(["object"], ["OBJ"]).alias("out")
    ).toDict().out;
    assertEqual(res.length, 2, "object column coerced to string length");
});

test("Inside .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [["cat", "dog"], ["bird", "cat"]] });
    const res = df.select(
        $df.col("arr").arr.eval($df.element().str.replaceMany({ cat: "feline", dog: "canine" })).alias("out")
    ).toDict().out;
    assertDeepEqual(res, [["feline", "canine"], ["bird", "feline"]], "replaceMany inside arr.eval");
});

test("Inside .over() window expression", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], text: ["cat", "dog", "cat"] });
    const res = df.select([
        $df.col("g"),
        $df.col("text").str.replaceMany({ cat: "feline", dog: "canine" }).over("g").alias("out")
    ]).sort({ by: "g" }).toDict().out;
    assertDeepEqual(res, ["feline", "canine", "feline"], "replaceMany with over window");
});

test("Applied to $df.lit()", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select(
        $df.lit("cat and dog").str.replaceMany({ cat: "feline", dog: "canine" }).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["feline and canine"], "replaceMany on lit()");
});

test("With df.slice(1, 3)", () => {
    const df = $df.dataFrame({ text: ["a", "b", "c", "d"] });
    const res = df.slice(1, 3).select(
        $df.col("text").str.replaceMany(["b", "c"], ["B", "C"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["B", "C"], "replaceMany with slice(1, 3)");
});

test("With empty slice df.slice(0, 0)", () => {
    const df = $df.dataFrame({ text: ["a", "b"] });
    const res = df.slice(0, 0).select(
        $df.col("text").str.replaceMany(["a"], ["A"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, [], "replaceMany with empty slice");
});

test("With empty filter result", () => {
    const df = $df.dataFrame({ x: [1, 2], text: ["a", "b"] });
    const res = df.filter($df.col("x").gt(10)).select(
        $df.col("text").str.replaceMany(["a"], ["A"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, [], "replaceMany with empty filter");
});

test("Default unaliased column name", () => {
    const df = $df.dataFrame({ text: ["cat"] });
    const res = df.select(
        $df.col("text").str.replaceMany({ cat: "feline" })
    );
    assert(res.columns.length === 1, "default unaliased column exists");
    assertEqual(res.toDict()[res.columns[0]][0], "feline", "default unaliased column value");
});

test("Inside groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [2, 1, 1], text: ["cat", "dog", "cat"] });
    const res = df.groupBy("g").agg(
        $df.col("text").str.replaceMany({ cat: "feline", dog: "canine" }).first().alias("out")
    ).sort({ by: "g" }).toDict().out;
    assertDeepEqual(res, ["canine", "feline"], "replaceMany inside groupBy().agg()");
});

test("Large string", () => {
    const large = "abc ".repeat(10000);
    const df = $df.dataFrame({ text: [large] });
    const res = df.select(
        $df.col("text").str.replaceMany(["abc"], ["XYZ"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "XYZ ".repeat(10000), "large string replacement");
});

test("10k rows", () => {
    const n = 10000;
    const text = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? "cat" : "dog"));
    const df = $df.dataFrame({ text });
    const res = df.select(
        $df.col("text").str.replaceMany({ cat: "feline", dog: "canine" }).alias("out")
    ).toDict().out;
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0], "feline", "10k rows first");
    assertEqual(res[9999], "canine", "10k rows last");
});

test("Immutability (original DataFrame unchanged)", () => {
    const df = $df.dataFrame({ text: ["cat and dog"] });
    df.select($df.col("text").str.replaceMany({ cat: "feline" }).alias("out")).toDict();
    assertDeepEqual(df.toDict().text, ["cat and dog"], "original DataFrame unchanged");
});

test("Duplicate input patterns in array", () => {
    const df = $df.dataFrame({ text: ["foo bar"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["foo", "foo"], ["A", "B"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "A bar", "duplicate patterns first wins");
});

test("Lone surrogates", () => {
    const df = $df.dataFrame({ text: ["a\uD800b"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["a"], ["A"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "A\uD800b", "lone surrogate preserved");
});

test("Null byte \\0", () => {
    const df = $df.dataFrame({ text: ["a\0b\0c"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["\0"], ["-"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "a-b-c", "null byte replaced");
});

test("RTL (right-to-left) text", () => {
    const df = $df.dataFrame({ text: ["مرحبا بالعالم"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["مرحبا"], ["أهلا"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "أهلا بالعالم", "RTL text replacement");
});

test("Invalid regex syntax as string pattern with literal false leaves text unchanged", () => {
    const df = $df.dataFrame({ text: ["abc [unclosed def"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["[unclosed"], ["X"], { literal: false }).alias("out")
    ).toDict().out;
    assertEqual(res[0], "abc [unclosed def", "invalid regex string pattern leaves text unchanged");
});

test("__proto__ key in dictionary", () => {
    const dict = Object.create(null);
    dict["__proto__"] = "SAFE";
    const df = $df.dataFrame({ text: ["__proto__ test"] });
    const res = df.select(
        $df.col("text").str.replaceMany(dict).alias("out")
    ).toDict().out;
    assertEqual(res[0], "SAFE test", "__proto__ key in dictionary");
});

test("constructor key in dictionary", () => {
    const df = $df.dataFrame({ text: ["constructor test"] });
    const res = df.select(
        $df.col("text").str.replaceMany({ constructor: "CTOR" }).alias("out")
    ).toDict().out;
    assertEqual(res[0], "CTOR test", "constructor key in dictionary");
});

test("toString key in dictionary", () => {
    const df = $df.dataFrame({ text: ["toString test"] });
    const res = df.select(
        $df.col("text").str.replaceMany({ toString: "STR" }).alias("out")
    ).toDict().out;
    assertEqual(res[0], "STR test", "toString key in dictionary");
});

test("Simultaneous swap (single-pass, non-cascading): a -> b and b -> a on \"ab\" => \"ba\"", () => {
    const df = $df.dataFrame({ text: ["ab", "aabb"] });
    const resDict = df.select(
        $df.col("text").str.replaceMany({ a: "b", b: "a" }).alias("out")
    ).toDict().out;
    const resArr = df.select(
        $df.col("text").str.replaceMany(["a", "b"], ["b", "a"]).alias("out")
    ).toDict().out;
    assertDeepEqual(resDict, ["ba", "bbaa"], "Dictionary swap must be single-pass, not cascading");
    assertDeepEqual(resArr, ["ba", "bbaa"], "Array swap must be single-pass, not cascading");
});

test("Replacement text containing another pattern is not re-replaced", () => {
    const df = $df.dataFrame({ text: ["foo"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["foo", "bar"], ["bar", "baz"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "bar", "Replacement output should not be re-matched by later patterns");
});

test("Same-start tie-breaking: earlier pattern index wins (\"foo\" vs \"foobar\")", () => {
    const df = $df.dataFrame({ text: ["foobar"] });
    const r1 = df.select($df.col("text").str.replaceMany(["foo", "foobar"], ["A", "B"]).alias("out")).toDict().out;
    const r2 = df.select($df.col("text").str.replaceMany(["foobar", "foo"], ["B", "A"]).alias("out")).toDict().out;
    assertEqual(r1[0], "Abar", "Earlier pattern 'foo' wins at index 0");
    assertEqual(r2[0], "B", "Earlier pattern 'foobar' wins at index 0");
});

test("Earliest-position match wins over earlier-index later match", () => {
    const df = $df.dataFrame({ text: ["abcdef"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["cde", "abc"], ["Y", "X"]).alias("out")
    ).toDict().out;
    assertEqual(res[0], "Xdef", "Leftmost match 'abc' at 0 wins over 'cde' at 2");
});

test("Mixed string literals and RegExp in the same patterns array", () => {
    const df = $df.dataFrame({ text: ["ERR_404: timeout", "OK 200"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["timeout", /\d+/], ["RETRY", "#"]).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["ERR_#: RETRY", "OK #"], "Mixed string and RegExp patterns");
});

test("Empty string replacements delete all matched patterns", () => {
    const df = $df.dataFrame({ text: ["a1b2c3"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["1", "2", "3"], "" as any).alias("out")
    ).toDict().out;
    assertEqual(res[0], "abc", "Broadcasting empty string deletes all matches");
});

test("asciiCaseInsensitive: true matches both ASCII and non-ASCII case variants (É and é)", () => {
    const df = $df.dataFrame({ text: ["CAFÉ café"] });
    const res = df.select(
        $df.col("text").str.replaceMany(["café"], ["TEA"], { asciiCaseInsensitive: true }).alias("out")
    ).toDict().out;
    assertEqual(res[0], "TEA TEA", "asciiCaseInsensitive folds É to é via RegExp /i");
});

test("NFC vs NFD normalization sensitivity", () => {
    const nfc = "\u00E9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ text: [nfc, nfd] });
    const res = df.select(
        $df.col("text").str.replaceMany([nfc], ["E"], { literal: true }).alias("out")
    ).toDict().out;
    assertDeepEqual(res, ["E", nfd], "NFC pattern does not match NFD");
});

test("All-null column stays all-null", () => {
    const df = $df.dataFrame({ text: [null, null, null] as (string | null)[] });
    const res = df.select(
        $df.col("text").str.replaceMany({ a: "b" }).alias("out")
    ).toDict().out;
    assertDeepEqual(res, [null, null, null], "All-null column stays all-null");
});

test("Works with withColumns(), filter(), and .arr.eval() with nulls", () => {
    const df = $df.dataFrame({ id: [1, 2], text: ["cat", "dog"] });
    const withCol = df.withColumns($df.col("text").str.replaceMany({ cat: "feline" }).alias("out")).toDict();
    assertDeepEqual(withCol.id, [1, 2], "withColumns preserves id");
    assertDeepEqual(withCol.out, ["feline", "dog"], "withColumns adds replaced column");

    const filtered = df.filter($df.col("text").str.replaceMany({ cat: "feline" }).eq("feline")).toDict().id;
    assertDeepEqual(filtered, [1], "filter using replaceMany");

    const arrDf = $df.dataFrame({ arr: [["cat", null, "dog"], [], null] });
    const arrRes = arrDf.select(
        $df.col("arr").arr.eval($df.element().str.replaceMany({ cat: "feline" })).alias("out")
    ).toDict().out;
    assertDeepEqual(arrRes, [["feline", null, "dog"], [], null], "arr.eval preserves inner and outer nulls");
});

test("Idempotency across repeated evaluations of the same expression", () => {
    const df = $df.dataFrame({ text: ["cat and dog", null, "cat"] });
    const expr = $df.col("text").str.replaceMany([/cat/g, /dog/g], ["feline", "canine"]).alias("out");
    const r1 = df.select(expr).toDict().out;
    const r2 = df.select(expr).toDict().out;
    assertDeepEqual(r1, ["feline and canine", null, "feline"], "First evaluation matches");
    assertDeepEqual(r2, r1, "Repeated evaluation is idempotent");
});
