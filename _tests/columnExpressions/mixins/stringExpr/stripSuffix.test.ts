import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/stripSuffix.test.ts...");

/** 1. stripSuffix basic behavior */
test("1. stripSuffix basic behavior", () => {
    const df = $df.dataFrame([
        { text: "pre-middle-suf" },
        { text: "no-suf" },
        { text: "no-match" },
        { text: null }
    ]);
    const res = df.select([$df.col("text").str.stripSuffix("-suf").alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.s), ["pre-middle", "no", "no-match", null], "basic stripSuffix mismatch");
});

/** 2. Strips only once when suffix is repeated */
test("2. Strips only once when suffix is repeated", () => {
    const df = $df.dataFrame({ s: ["foo.bak.bak", "foo.bak.bak.bak", ".bak.bak"] });
    const res = df.select($df.col("s").str.stripSuffix(".bak").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["foo.bak", "foo.bak.bak", ".bak"], "should strip only once");
});

/** 3. Idempotency with non-repeated suffix vs repeated suffix */
test("3. Idempotency with non-repeated suffix vs repeated suffix", () => {
    const df = $df.dataFrame({ s: ["file.txt", "readme.md", "plain"] });
    const once = df.select($df.col("s").str.stripSuffix(".txt").alias("out")).toDicts() as any[];
    const twice = df.select($df.col("s").str.stripSuffix(".txt").str.stripSuffix(".txt").alias("out")).toDicts() as any[];
    assertDeepEqual(once, twice, "idempotent for non-repeated suffix");
});

/** 4. Exact match with suffix returns empty string */
test("4. Exact match with suffix returns empty string", () => {
    const df = $df.dataFrame({ s: [".ts", ".ts"] });
    const res = df.select($df.col("s").str.stripSuffix(".ts").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["", ""], "exact match should return empty string");
});

/** 5. Empty suffix leaves strings unchanged */
test("5. Empty suffix leaves strings unchanged", () => {
    const df = $df.dataFrame({ s: ["hello", "", "a", null] });
    const res = df.select($df.col("s").str.stripSuffix("").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["hello", "", "a", null], "empty suffix should not modify strings");
});

/** 6. Empty string input remains empty string */
test("6. Empty string input remains empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.stripSuffix(".json").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "", "empty string input");
});

/** 7. Suffix longer than input string leaves input unchanged */
test("7. Suffix longer than input string leaves input unchanged", () => {
    const df = $df.dataFrame({ s: ["ab", "c"] });
    const res = df.select($df.col("s").str.stripSuffix("abcdef").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["ab", "c"], "suffix longer than input");
});

/** 8. Case sensitivity */
test("8. Case sensitivity", () => {
    const df = $df.dataFrame({ s: ["file.TXT", "file.txt", "file.Txt"] });
    const res = df.select($df.col("s").str.stripSuffix(".txt").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["file.TXT", "file", "file.Txt"], "should be case sensitive");
});

/** 9. Suffix appearing in prefix or middle is not stripped */
test("9. Suffix appearing in prefix or middle is not stripped", () => {
    const df = $df.dataFrame({ s: ["-suf-mid", "mid-suf-end", "start"] });
    const res = df.select($df.col("s").str.stripSuffix("-suf").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["-suf-mid", "mid-suf-end", "start"], "non-trailing suffix untouched");
});

/** 10. Regex metacharacters treated literally */
test("10. Regex metacharacters treated literally", () => {
    const df = $df.dataFrame({
        s: ["a.b", "axb", "val[0]+$", "val0", "price($10)", "a\\b"]
    });
    const rDot = df.select($df.col("s").str.stripSuffix(".b").alias("out")).toDicts() as any[];
    assertEqual(rDot[0].out, "a", "literal dot strips");
    assertEqual(rDot[1].out, "axb", "dot must not match x");

    const rBracket = df.select($df.col("s").str.stripSuffix("[0]+$").alias("out")).toDicts() as any[];
    assertEqual(rBracket[2].out, "val", "literal [0]+$ strips");
    assertEqual(rBracket[3].out, "val0", "metachar not regex");

    const rParen = df.select($df.col("s").str.stripSuffix("($10)").alias("out")).toDicts() as any[];
    assertEqual(rParen[4].out, "price", "literal ($10) strips");

    const rSlash = df.select($df.col("s").str.stripSuffix("\\b").alias("out")).toDicts() as any[];
    assertEqual(rSlash[5].out, "a", "literal backslash strips");
});

/** 11. Whitespace and newline suffix */
test("11. Whitespace and newline suffix", () => {
    const df = $df.dataFrame({ s: ["line\r\n", "line\n", "word   ", "clean"] });
    const rCrlf = df.select($df.col("s").str.stripSuffix("\r\n").alias("out")).toDicts() as any[];
    assertDeepEqual(rCrlf.map((r) => r.out), ["line", "line\n", "word   ", "clean"], "CRLF suffix");
    const rSp = df.select($df.col("s").str.stripSuffix("   ").alias("out")).toDicts() as any[];
    assertDeepEqual(rSp.map((r) => r.out), ["line\r\n", "line\n", "word", "clean"], "space suffix");
});

/** 12. Unicode, emoji surrogate pairs, and RTL text */
test("12. Unicode, emoji surrogate pairs, and RTL text", () => {
    const df = $df.dataFrame({ s: ["hello🎉", "مرحبا_العالم", "日本語テスト"] });
    const rEmoji = df.select($df.col("s").str.stripSuffix("🎉").alias("out")).toDicts() as any[];
    assertEqual(rEmoji[0].out, "hello", "emoji suffix");
    const rRtl = df.select($df.col("s").str.stripSuffix("_العالم").alias("out")).toDicts() as any[];
    assertEqual(rRtl[1].out, "مرحبا", "RTL suffix");
    const rJp = df.select($df.col("s").str.stripSuffix("テスト").alias("out")).toDicts() as any[];
    assertEqual(rJp[2].out, "日本語", "CJK suffix");
});

/** 13. Null-byte suffix */
test("13. Null-byte suffix", () => {
    const df = $df.dataFrame({ s: ["abc\0", "abc", "\0"] });
    const res = df.select($df.col("s").str.stripSuffix("\0").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["abc", "abc", ""], "null-byte suffix");
});

/** 14. NFC vs NFD normalization not conflated */
test("14. NFC vs NFD normalization not conflated", () => {
    const nfc = "caf\u00e9";
    const nfd = "cafe\u0301";
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const res = df.select($df.col("s").str.stripSuffix("\u00e9").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, "caf", "NFC matches NFC");
    assertEqual(res[1].out, nfd, "NFD does not match NFC");
});

/** 15. Null and undefined handling */
test("15. Null and undefined handling", () => {
    const df = $df.dataFrame({ s: [null, undefined, "a.x"] });
    const res = df.select($df.col("s").str.stripSuffix(".x").alias("out")).toDicts() as any[];
    assertEqual(res[0].out, null, "null preserved");
    assertEqual(res[1].out, null, "undefined becomes null");
    assertEqual(res[2].out, "a", "string stripped");
});

/** 16. Schema dtype is Utf8 */
test("16. Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["a.ts", "b.js"] });
    const res = df.select($df.col("s").str.stripSuffix(".ts").alias("out"));
    assertEqual((res.schema.out as any).name, "Utf8", "schema dtype should be Utf8");
});

/** 17. Default unaliased column name */
test("17. Default unaliased column name", () => {
    const df = $df.dataFrame({ s: ["foo.bar"] });
    const res = df.select($df.col("s").str.stripSuffix(".bar"));
    assertDeepEqual(res.columns, ["s"], "default unaliased column name");
    assertEqual((res.toDicts() as any[])[0].s, "foo", "default unaliased value");
});

/** 18. $df.lit() usage */
test("18. $df.lit() usage", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select($df.lit("report.csv").str.stripSuffix(".csv").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["report"], "lit stripSuffix");
});

/** 19. ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString */
test("19. ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString", () => {
    const df = $df.dataFrame({
        v: [NaN, -Infinity, -0, BigInt(12345), { toString: () => "obj_suf" }]
    });
    const res = df.select($df.col("v").str.stripSuffix("_suf").alias("out")).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.out),
        ["NaN", "-Infinity", "0", "12345", "obj"],
        "ObjectType coercion mismatch"
    );
});

/** 20. .arr.eval() with inner nulls, empty array, and outer null */
test("20. .arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        arr: [["a.x", null, "b.x"], [], null, ["c"]]
    });
    const res = df.select(
        $df.col("arr").arr.eval($df.element().str.stripSuffix(".x")).alias("out")
    ).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.out),
        [["a", null, "b"], [], null, ["c"]],
        "arr.eval stripSuffix mismatch"
    );
});

/** 21. df.slice(1, 3) */
test("21. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a.x", "b.x", "c.x", "d.x"] });
    const res = df.slice(1, 3).select($df.col("s").str.stripSuffix(".x").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["b", "c"], "slice(1,3) mismatch");
});

/** 22. Empty slice(2, 2) */
test("22. Empty slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a.x", "b.x", "c.x"] });
    const res = df.slice(2, 2).select($df.col("s").str.stripSuffix(".x").alias("out"));
    assertEqual(res.height, 0, "empty slice height");
});

/** 23. Empty filter() */
test("23. Empty filter()", () => {
    const df = $df.dataFrame({ s: ["a.x", "b.x"] });
    const res = df.filter($df.col("s").eq("missing")).select($df.col("s").str.stripSuffix(".x").alias("out"));
    assertEqual(res.height, 0, "empty filter height");
});

/** 24. Discriminating filter() drops non-matching rows */
test("24. Discriminating filter() drops non-matching rows", () => {
    const df = $df.dataFrame({ s: ["keep.x", "drop.y", "stay.x"] });
    const res = df
        .filter($df.col("s").str.stripSuffix(".x").eq($df.col("s")).not())
        .select($df.col("s").str.stripSuffix(".x").alias("out"))
        .toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["keep", "stay"], "filter dropped non-matching row");
});

/** 25. Discriminating groupBy() with distinct outputs */
test("25. Discriminating groupBy() with distinct outputs", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        s: ["x1.suf", "y1.suf", "x2.suf", "y2.suf"]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.stripSuffix(".suf").first().alias("first_s"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g: "a", first_s: "y1" },
            { g: "b", first_s: "x1" }
        ],
        "groupBy distinct values"
    );
});

/** 26. Discriminating .over() window expression */
test("26. Discriminating .over() window expression", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        s: ["p1.suf", "p2.suf", "q1.suf", "q2.suf"]
    });
    const res = df
        .withColumns($df.col("s").str.stripSuffix(".suf").first().over("g").alias("win"))
        .toDicts() as any[];
    assertDeepEqual(res.map((r) => r.win), ["p1", "p1", "q1", "q1"], "over() window distinct values");
});

/** 27. Source DataFrame immutability */
test("27. Source DataFrame immutability", () => {
    const df = $df.dataFrame({ s: ["one.suf", "two.suf"] });
    const before = df.toDicts();
    df.select($df.col("s").str.stripSuffix(".suf").alias("out"));
    assertDeepEqual(df.toDicts(), before, "source DataFrame unchanged");
});

/** 28. Duplicate inputs produce identical outputs */
test("28. Duplicate inputs produce identical outputs", () => {
    const df = $df.dataFrame({ s: ["dup.x", "dup.x", "dup.x"] });
    const res = df.select($df.col("s").str.stripSuffix(".x").alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), ["dup", "dup", "dup"], "duplicate inputs");
});

/** 29. Large string handling */
test("29. Large string handling", () => {
    const big = "a".repeat(100_000);
    const df = $df.dataFrame({ s: [big + "_END"] });
    const res = df.select($df.col("s").str.stripSuffix("_END").alias("out")).toDicts() as any[];
    assertEqual(res[0].out.length, 100_000, "large string length");
    assert(res[0].out === big, "large string content");
});

/** 30. 10k rows performance & correctness */
test("30. 10k rows performance & correctness", () => {
    const n = 10_000;
    const arr = new Array<string>(n);
    for (let i = 0; i < n; i++) arr[i] = i % 2 === 0 ? `row${i}.bak` : `row${i}.txt`;
    const df = $df.dataFrame({ s: arr });
    const res = df.select($df.col("s").str.stripSuffix(".bak").alias("out")).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].out, "row0", "10k row 0 stripped");
    assertEqual(res[1].out, "row1.txt", "10k row 1 untouched");
    assertEqual(res[n - 2].out, `row${n - 2}`, "10k last even stripped");
    assertEqual(res[n - 1].out, `row${n - 1}.txt`, "10k last odd untouched");
});

console.log("columnExpressions/mixins/stringExpr/stripSuffix.test.ts passed!");
