import { $df } from "df-script";

console.log("Running columnExpressions/mixins/stringExpr/escapeRegex.test.ts...");

/** 1. Default vs explicit mode & all regex metacharacters */
{
    const df = $df.dataFrame([
        { raw: "hello.world*foo+bar?baz^1$2|3(4)[5]{6}/7-8\\9" },
        { raw: "plain text" },
        { raw: null }
    ]);

    const res = df.select([
        $df.col("raw").str.escapeRegex().alias("escaped"),
        $df.col("raw").str.escapeRegex({}).alias("escaped_empty_opts"),
        $df.col("raw").str.escapeRegex({ mode: undefined }).alias("escaped_undef_mode"),
        $df.col("raw").str.escapeRegex({ mode: "tc39" }).alias("escaped_tc39"),
        $df.col("raw").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("escaped_ascii")
    ]).toDicts() as any[];

    const expected = "hello\\.world\\*foo\\+bar\\?baz\\^1\\$2\\|3\\(4\\)\\[5\\]\\{6\\}\\/7\\-8\\\\9";
    if (res[0].escaped !== expected) throw new Error("escapeRegex failed: " + res[0].escaped);
    if (res[0].escaped_empty_opts !== expected) throw new Error("escapeRegex {} failed");
    if (res[0].escaped_undef_mode !== expected) throw new Error("escapeRegex { mode: undefined } failed");
    if (res[0].escaped_tc39 !== expected) throw new Error("escapeRegex tc39 failed");
    if (res[1].escaped !== "plain text" || res[1].escaped_tc39 !== "plain text" || res[1].escaped_undef_mode !== "plain text") {
        throw new Error("tc39 space should remain unescaped");
    }
    if (res[1].escaped_ascii !== "plain\\ text") throw new Error("escapeRegex ascii failed");
    if (res[2].escaped !== null || res[2].escaped_ascii !== null) {
        throw new Error("escapeRegex null failed across modes");
    }
}

/** 2. Leading ASCII alphanumeric (letter & digit) contract */
{
    const df = $df.dataFrame([
        { raw: "abc" },
        { raw: "123" },
        { raw: "0x1F" }
    ]);

    const res = df.select([
        $df.col("raw").str.escapeRegex().alias("tc39"),
        $df.col("raw").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("ascii")
    ]).toDicts() as any[];

    if (res[0].tc39 !== "abc" || res[0].ascii !== "abc") throw new Error("Leading letter failed");
    if (res[1].tc39 !== "123" || res[1].ascii !== "123") throw new Error("Leading digit failed");
    if (res[2].tc39 !== "0x1F" || res[2].ascii !== "0x1F") throw new Error("Alphanumeric mix failed");
}

/** 3. Control characters, line terminators, & Unicode whitespace */
{
    const df = $df.dataFrame([
        { raw: "\x00\x01\t\n\v\f\r\x1f\x7f" },
        { raw: "\u2028\u2029\u00A0\uFEFF\u200B" }
    ]);

    const res = df.select([
        $df.col("raw").str.escapeRegex().alias("tc39"),
        $df.col("raw").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("ascii")
    ]).toDicts() as any[];

    const expectedCtrl = "\\x00\\x01\\t\\n\\v\\f\\r\\x1f\\x7f";
    if (res[0].tc39 !== expectedCtrl || res[0].ascii !== expectedCtrl) {
        throw new Error("Control chars failed: " + res[0].tc39);
    }
    // Non-ASCII line terminators and Unicode whitespace pass through untouched
    if (res[1].tc39 !== "\u2028\u2029\u00A0\uFEFF\u200B" || res[1].ascii !== "\u2028\u2029\u00A0\uFEFF\u200B") {
        throw new Error("Unicode whitespace failed");
    }
}

/** 4. Extended ASCII punctuation & nonAlphanumericAscii boundaries */
{
    const punct = "!#%&,:;<=>@~\"'`";
    const alnum = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const df = $df.dataFrame([
        { raw: punct + " _" + alnum }
    ]);

    const res = df.select([
        $df.col("raw").str.escapeRegex({ mode: "tc39" }).alias("tc39"),
        $df.col("raw").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("ascii")
    ]).toDicts() as any[];

    const escapedPunct = "\\!\\#\\%\\&\\,\\:\\;\\<\\=\\>\\@\\~\\\"\\'\\`";
    if (res[0].tc39 !== escapedPunct + " _" + alnum) {
        throw new Error("tc39 extended punct failed: " + res[0].tc39);
    }
    if (res[0].ascii !== escapedPunct + "\\ \\_" + alnum) {
        throw new Error("nonAlphanumericAscii boundary failed: " + res[0].ascii);
    }
}

/** 5. Backslash traps, already-escaped strings, repeated metacharacters, & single chars */
{
    const df = $df.dataFrame([
        { raw: "\\." },
        { raw: "\\\\" },
        { raw: "^$.*+?()[]{}|\\\\" },
        { raw: "...." },
        { raw: "(((())))" },
        { raw: "" },
        { raw: "a" },
        { raw: "." },
        { raw: "\\" },
        { raw: " " }
    ]);

    const res = df.select([
        $df.col("raw").str.escapeRegex().alias("tc39"),
        $df.col("raw").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("ascii")
    ]).toDicts() as any[];

    if (res[0].tc39 !== "\\\\\\.") throw new Error("Already-escaped \\. failed: " + res[0].tc39);
    if (res[1].tc39 !== "\\\\\\\\") throw new Error("Already-escaped \\\\ failed: " + res[1].tc39);
    if (res[2].tc39 !== "\\^\\$\\.\\*\\+\\?\\(\\)\\[\\]\\{\\}\\|\\\\\\\\") {
        throw new Error("Only metacharacters failed: " + res[2].tc39);
    }
    if (res[3].tc39 !== "\\.\\.\\.\\.") throw new Error("Repeated dots failed");
    if (res[4].tc39 !== "\\(\\(\\(\\(\\)\\)\\)\\)") throw new Error("Repeated parens failed");
    if (res[5].tc39 !== "" || res[5].ascii !== "") throw new Error("Empty string failed");
    if (res[6].tc39 !== "a" || res[7].tc39 !== "\\." || res[8].tc39 !== "\\\\") {
        throw new Error("Single char failed");
    }
    if (res[9].tc39 !== " " || res[9].ascii !== "\\ ") throw new Error("Single space failed");
}

/** 6. Large input stress test (10,000+ chars of metacharacters) */
{
    const big = ".*+?^${}()|[]\\".repeat(800); // 11,200 chars
    const df = $df.dataFrame([{ raw: big }]);
    const res = df.select([$df.col("raw").str.escapeRegex().alias("escaped")]).toDicts() as any[];
    if (res[0].escaped.length !== big.length * 2) {
        throw new Error("Large input stress test length mismatch");
    }
    const re = new RegExp(`^${res[0].escaped}$`);
    if (!re.test(big)) throw new Error("Large input stress test RegExp match failed");
}

/** 7. Unicode, non-Latin scripts, astral-plane emoji, ZWJ, combining marks, & lone surrogates */
{
    const df = $df.dataFrame([
        { raw: "café" },
        { raw: "日本語" },
        { raw: "العربية" },
        { raw: "🎉" },
        { raw: "👨‍👩‍👧‍👦" },
        { raw: "e\u0301" },
        { raw: "\uD800" },
        { raw: "\uDC00" },
        { raw: "\uD800a\uDFFF" }
    ]);

    const res = df.select([
        $df.col("raw").str.escapeRegex().alias("tc39"),
        $df.col("raw").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("ascii")
    ]).toDicts() as any[];

    if (res[0].tc39 !== "café" || res[0].ascii !== "café") throw new Error("café failed");
    if (res[1].tc39 !== "日本語" || res[1].ascii !== "日本語") throw new Error("日本語 failed");
    if (res[2].tc39 !== "العربية" || res[2].ascii !== "العربية") throw new Error("العربية failed");
    if (res[3].tc39 !== "🎉" || res[4].tc39 !== "👨‍👩‍👧‍👦") throw new Error("Emoji/ZWJ failed");
    if (res[5].tc39 !== "e\u0301") throw new Error("Combining mark failed");
    if (res[6].tc39 !== "\\ud800" || res[7].tc39 !== "\\udc00") throw new Error("Lone surrogate failed");
    if (res[8].tc39 !== "\\ud800a\\udfff") throw new Error("Mixed lone surrogates failed");

    // Lone surrogates escaped must compile cleanly with 'u' flag
    const reU = new RegExp(`^${res[6].tc39}$`, "u");
    if (reU.test("a")) throw new Error("Escaped lone surrogate should not match 'a'");
}

/** 8. Round-trip RegExp verification, negative near-misses, & concatenation safety */
{
    const samples = [
        "price is $19.99 (USD) [50% off]!",
        "line1\n\tline2\r\n",
        "path\\to\\file/*.{ts,js}",
        "emoji 🚀 + unicode café",
        "^foo$"
    ];
    const df = $df.dataFrame(samples.map(s => ({ raw: s })));
    const res = df.select([
        $df.col("raw").alias("raw"),
        $df.col("raw").str.escapeRegex().alias("escaped")
    ]).toDicts() as any[];

    for (let i = 0; i < res.length; i++) {
        const re = new RegExp(`^${res[i].escaped}$`);
        if (!re.test(res[i].raw)) throw new Error(`Round-trip failed for sample ${i}`);
        if (re.test(res[i].raw + "x")) throw new Error(`Round-trip matched extra char for sample ${i}`);

        const concatRe = new RegExp(`prefix_${res[i].escaped}_suffix`);
        if (!concatRe.test(`prefix_${res[i].raw}_suffix`)) {
            throw new Error(`Concatenation safety failed for sample ${i}`);
        }
    }

    // Unicode /u flag round-trip for standard regex metacharacters
    const uRe = new RegExp(`^${res[4].escaped}$`, "u");
    if (!uRe.test("^foo$") || uRe.test("foo")) {
        throw new Error("Unicode /u flag round-trip failed for ^foo$");
    }

    // Negative / near-miss assertions
    const negDf = $df.dataFrame([
        { pat: "a.b", miss: "axb" },
        { pat: "a+b", miss: "aab" },
        { pat: "[a-z]", miss: "m" },
        { pat: "^foo$", miss: "foo" }
    ]);
    const negRes = negDf.select([
        $df.col("pat").str.escapeRegex().alias("escaped"),
        $df.col("miss").alias("miss")
    ]).toDicts() as any[];

    for (const row of negRes) {
        const re = new RegExp(`^${row.escaped}$`);
        if (re.test(row.miss)) {
            throw new Error(`Near-miss should NOT have matched: ${row.escaped} vs ${row.miss}`);
        }
    }
}

/** 9. Nulls, undefined, all-null columns, & non-string value coercion */
{
    const allNullDf = $df.dataFrame([{ raw: null }, { raw: null }]);
    const allNullSel = allNullDf.select([$df.col("raw").str.escapeRegex().alias("escaped")]);
    if (allNullSel.schema.escaped !== $df.Null && allNullSel.schema.escaped !== $df.Utf8) {
        throw new Error("All-null column dtype should be Null or Utf8, got: " + allNullSel.schema.escaped);
    }
    const allNullRes = allNullSel.toDicts() as any[];
    if (allNullRes[0].escaped !== null || allNullRes[1].escaped !== null) {
        throw new Error("All-null column failed");
    }

    const mixedDf = $df.dataFrame([
        { raw: undefined },
        { raw: 1.5 },
        { raw: -1 },
        { raw: NaN },
        { raw: true },
        { raw: false },
        { raw: {} },
        { raw: [1, 2] },
        { raw: /a.b/i }
    ]);
    const mixedRes = mixedDf.select([
        $df.col("raw").str.escapeRegex().alias("tc39"),
        $df.col("raw").str.escapeRegex({ mode: "nonAlphanumericAscii" }).alias("ascii")
    ]).toDicts() as any[];

    if (mixedRes[0].tc39 !== null || mixedRes[0].ascii !== null) throw new Error("undefined failed");
    if (mixedRes[1].tc39 !== "1\\.5") throw new Error("number 1.5 failed: " + mixedRes[1].tc39);
    if (mixedRes[2].tc39 !== "\\-1") throw new Error("number -1 failed: " + mixedRes[2].tc39);
    if (mixedRes[3].tc39 !== "NaN") throw new Error("NaN failed");
    if (mixedRes[4].tc39 !== "true" || mixedRes[5].tc39 !== "false") throw new Error("boolean failed");
    if (mixedRes[6].tc39 !== "\\[object Object\\]") throw new Error("object failed: " + mixedRes[6].tc39);
    if (mixedRes[6].ascii !== "\\[object\\ Object\\]") throw new Error("object ascii failed: " + mixedRes[6].ascii);
    if (mixedRes[7].tc39 !== "1\\,2") throw new Error("array failed: " + mixedRes[7].tc39);
    if (mixedRes[8].tc39 !== "\\/a\\.b\\/i") throw new Error("RegExp value failed: " + mixedRes[8].tc39);
}

/** 10. Empty DataFrame preserves height 0 */
{
    const emptyDf = $df.dataFrame({ raw: [] as string[] });
    const emptyRes = emptyDf.select([$df.col("raw").str.escapeRegex().alias("escaped")]);
    if (emptyRes.height !== 0) throw new Error("Empty DataFrame height should be 0");
    if (emptyRes.schema.escaped !== $df.Utf8) throw new Error("Empty DataFrame dtype should be Utf8");
}

/** 11. End-to-end chaining with str.contains & str.replace */
{
    const chainDf = $df.dataFrame([
        { text: "cost is $5.00", pat: "$5.00" },
        { text: "cost is 5000", pat: "$5.00" }
    ]).withColumns($df.col("pat").str.escapeRegex().alias("escaped_pat"));

    const escapedPat = (chainDf.toDicts() as any[])[0].escaped_pat as string;
    const chainRes = chainDf.select([
        $df.col("text").str.contains(new RegExp(escapedPat)).alias("has_literal"),
        $df.col("text").str.replace(new RegExp(escapedPat), "PRICE").alias("replaced")
    ]).toDicts() as any[];

    if (chainRes[0].has_literal !== true || chainRes[1].has_literal !== false) {
        throw new Error("End-to-end str.contains chaining failed");
    }
    if (chainRes[0].replaced !== "cost is PRICE" || chainRes[1].replaced !== "cost is 5000") {
        throw new Error("End-to-end str.replace chaining failed");
    }
}

/** 12. arr.eval() with valid, null-element, empty, and null arrays */
{
    const arrDf = $df.dataFrame([
        { items: ["a.b", null, "c*d"] },
        { items: [] },
        { items: null }
    ]);
    const arrRes = arrDf.select([
        $df.col("items").arr.eval($df.element().str.escapeRegex()).alias("escaped_items")
    ]).toDicts() as any[];

    if (arrRes[0].escaped_items[0] !== "a\\.b" || arrRes[0].escaped_items[1] !== null || arrRes[0].escaped_items[2] !== "c\\*d") {
        throw new Error("arr.eval failed");
    }
    if (arrRes[1].escaped_items.length !== 0 || arrRes[2].escaped_items !== null) {
        throw new Error("arr.eval empty/null failed");
    }
}

/** 13. Window .over("g") grouped evaluation */
{
    const winDf = $df.dataFrame([
        { g: "A", raw: "1.2" },
        { g: "B", raw: "3+4" },
        { g: "A", raw: null }
    ]);
    const winRes = winDf.select([
        $df.col("raw").str.escapeRegex().over("g").alias("escaped")
    ]).toDicts() as any[];

    if (winRes[0].escaped !== "1\\\\\\.2" || winRes[1].escaped !== "3\\\\\\+4" || winRes[2].escaped !== null) {
        throw new Error("Window .over('g') failed: " + JSON.stringify(winRes));
    }
}

/** 14. Missing column error handling */
{
    const df = $df.dataFrame([{ raw: "a b" }]);

    let missingThrew = false;
    try {
        df.select([$df.col("nonexistent").str.escapeRegex()]);
    } catch {
        missingThrew = true;
    }
    if (!missingThrew) throw new Error("Missing column should throw");
}

/** 15. Invalid mode silently falls back to nonAlphanumericAscii */
{
    const df = $df.dataFrame([{ raw: "a b" }]);
    const invalidModeRes = df.select([
        $df.col("raw").str.escapeRegex({ mode: "invalid" as any }).alias("escaped")
    ]).toDicts() as any[];

    if (invalidModeRes[0].escaped !== "a\\ b") {
        throw new Error("Invalid mode fallback failed: " + invalidModeRes[0].escaped);
    }
}
