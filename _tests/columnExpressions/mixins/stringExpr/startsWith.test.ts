import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/startsWith.test.ts...");

/** 1. Basic matching prefix returns true */
test("1. Basic matching prefix returns true", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!"] });
    const res = df.select($df.col("s").str.startsWith("DF").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true], "basic matching prefix should return true");
});

/** 2. Non-matching prefix returns false */
test("2. Non-matching prefix returns false", () => {
    const df = $df.dataFrame({ s: ["Hello world"] });
    const res = df.select($df.col("s").str.startsWith("DF").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false], "non-matching prefix should return false");
});

/** 3. Case sensitivity: exact case matches, different case does not */
test("3. Case sensitivity: exact case matches, different case does not", () => {
    const df = $df.dataFrame({ s: ["Apple", "apple", "APPLE"] });
    const res = df.select($df.col("s").str.startsWith("app").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false, true, false], "startsWith should be case-sensitive");
});

/** 4. Prefix equal to entire string returns true */
test("4. Prefix equal to entire string returns true", () => {
    const df = $df.dataFrame({ s: ["exact"] });
    const res = df.select($df.col("s").str.startsWith("exact").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true], "prefix equal to entire string should return true");
});

/** 5. Prefix longer than string returns false */
test("5. Prefix longer than string returns false", () => {
    const df = $df.dataFrame({ s: ["hi"] });
    const res = df.select($df.col("s").str.startsWith("hello").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false], "prefix longer than string should return false");
});

/** 6. Substring in middle or end returns false */
test("6. Substring in middle or end returns false", () => {
    const df = $df.dataFrame({ s: ["xabcx", "xxabc", "abcxx"] });
    const res = df.select($df.col("s").str.startsWith("abc").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false, false, true], "substring not at index 0 should return false");
});

/** 7. Empty prefix matches every non-null string including empty string */
test("7. Empty prefix matches every non-null string including empty string", () => {
    const df = $df.dataFrame({ s: ["abc", "", " ", null] });
    const res = df.select($df.col("s").str.startsWith("").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, true, true, null], "empty prefix should match non-null strings and preserve null");
});

/** 8. Empty string with non-empty prefix returns false */
test("8. Empty string with non-empty prefix returns false", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.startsWith("a").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false], "empty string should not start with non-empty prefix");
});

/** 9. Null input propagates null */
test("9. Null input propagates null", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.startsWith("a").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [null, null], "null values should propagate null");
});

/** 10. Leading whitespace is significant */
test("10. Leading whitespace is significant", () => {
    const df = $df.dataFrame({ s: [" abc", "abc", "\tabc", "\nabc"] });
    const res = df.select($df.col("s").str.startsWith("abc").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false, true, false, false], "leading whitespace should prevent matching non-whitespace prefix");
});

/** 11. Whitespace prefix matches correctly */
test("11. Whitespace prefix matches correctly", () => {
    const df = $df.dataFrame({ s: ["  hi", " hi", "\thi", "hi"] });
    const res = df.select($df.col("s").str.startsWith("  ").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false, false], "whitespace prefix should match exact leading spaces");
});

/** 12. Regex metacharacters in prefix are treated literally */
test("12. Regex metacharacters in prefix are treated literally", () => {
    const df = $df.dataFrame({ s: [".*[a-z]+", "abc", "^foo$"] });
    const res = df.select($df.col("s").str.startsWith(".*[a-z]+").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "regex metacharacters should be matched literally");
});

/** 13. Backslash and special characters in prefix */
test("13. Backslash and special characters in prefix", () => {
    const df = $df.dataFrame({ s: ["\\path\\to", "/path/to", "path"] });
    const res = df.select($df.col("s").str.startsWith("\\path").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "backslash prefix should match literally");
});

/** 14. Null byte inside string and prefix */
test("14. Null byte inside string and prefix", () => {
    const df = $df.dataFrame({ s: ["\0abc", "a\0bc", "abc"] });
    const res = df.select($df.col("s").str.startsWith("\0a").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "null byte prefix should match literally");
});

/** 15. Unicode and surrogate pair (emoji) prefix */
test("15. Unicode and surrogate pair (emoji) prefix", () => {
    const df = $df.dataFrame({ s: ["🚀launch", "🔥launch", "launch"] });
    const res = df.select($df.col("s").str.startsWith("🚀").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "emoji surrogate pair prefix should match");
});

/** 16. RTL (right-to-left) text prefix */
test("16. RTL (right-to-left) text prefix", () => {
    const df = $df.dataFrame({ s: ["مرحبا بالعالم", "سلام", "hello"] });
    const res = df.select($df.col("s").str.startsWith("مرحبا").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "RTL prefix should match correctly");
});

/** 17. NFC vs NFD Unicode normalization distinction */
test("17. NFC vs NFD Unicode normalization distinction", () => {
    const nfc = "\u00E9cole"; // é as single code point
    const nfd = "e\u0301cole"; // e + combining acute accent
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const res = df.select($df.col("s").str.startsWith("\u00E9").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false], "NFC prefix should not match NFD string");
});

/** 18. Schema dtype is Boolean */
test("18. Schema dtype is Boolean", () => {
    const df = $df.dataFrame({ s: ["apple", "banana"] });
    const res = df.select($df.col("s").str.startsWith("a").alias("sw"));
    assertEqual((res.schema as Record<string, any>).sw, DataTypeRegistry.Boolean, "result dtype should be Boolean");
});

/** 19. Default unaliased column name matches source column */
test("19. Default unaliased column name matches source column", () => {
    const df = $df.dataFrame({ s: ["apple", "banana"] });
    const res = df.select($df.col("s").str.startsWith("a"));
    assertDeepEqual(res.columns, ["s"], "unaliased startsWith should keep source column name");
    assertDeepEqual(res.toDicts().map((r: any) => r.s), [true, false], "unaliased startsWith values should match");
});

/** 20. Literal expression with $df.lit() */
test("20. Literal expression with $df.lit()", () => {
    const df = $df.dataFrame({ x: [1, 2, 3] });
    const res = df.select($df.lit("prefix_value").str.startsWith("prefix_").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true], "lit() startsWith in select() evaluates to a single row [true]");
});

/** 21. ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString */
test("21. ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString", () => {
    const obj = { toString: () => "custom_val" };
    const df = $df.dataFrame({ s: [NaN, -Infinity, -0, BigInt(123), obj] });
    const resNaN = df.select($df.col("s").str.startsWith("NaN").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(resNaN, [true, false, false, false, false], "NaN should coerce to 'NaN'");
    const resInf = df.select($df.col("s").str.startsWith("-Inf").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(resInf, [false, true, false, false, false], "-Infinity should coerce to '-Infinity'");
    const resNegZero = df.select($df.col("s").str.startsWith("0").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(resNegZero, [false, false, true, false, false], "-0 should coerce to '0'");
    const resBigInt = df.select($df.col("s").str.startsWith("12").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(resBigInt, [false, false, false, true, false], "BigInt should coerce to decimal string");
    const resCustom = df.select($df.col("s").str.startsWith("custom").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(resCustom, [false, false, false, false, true], "custom toString object should coerce via toString()");
});

/** 22. Used inside filter() drops non-matching rows */
test("22. Used inside filter() drops non-matching rows", () => {
    const df = $df.dataFrame({ s: ["foo1", "bar1", "foo2", null, "baz"] });
    const filtered = df.filter($df.col("s").str.startsWith("foo"));
    assertEqual(filtered.height, 2, "filter should keep only 2 matching rows");
    assertDeepEqual(filtered.toDicts().map((r: any) => r.s), ["foo1", "foo2"], "filter should return exact matching rows");
});

/** 23. Used inside groupBy() with discriminating group results */
test("23. Used inside groupBy() with discriminating group results", () => {
    const df = $df.dataFrame({
        g: ["b", "b", "a", "a"],
        s: ["pre_1", "pre_2", "other_1", "other_2"]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.startsWith("pre_").any().alias("has_pre"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g: "a", has_pre: false },
            { g: "b", has_pre: true }
        ],
        "groupBy should produce distinct results per group"
    );
});

/** 24. Used inside window .over() with discriminating group results */
test("24. Used inside window .over() with discriminating group results", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        s: ["ok_1", "no_1", "ok_2", "ok_3"]
    });
    const res = df
        .withColumns($df.col("s").str.startsWith("ok_").all().over("g").alias("all_ok"))
        .sort({ by: "g" })
        .select(["g", "all_ok"])
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g: "a", all_ok: false },
            { g: "a", all_ok: false },
            { g: "b", all_ok: true },
            { g: "b", all_ok: true }
        ],
        "over() should compute distinct window results per group"
    );
});

/** 25. Inside arr.eval() with inner nulls, empty array, and outer null */
test("25. Inside arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({
        arr: [["a1", "b1", null], [], null, ["a2", "c2"]]
    });
    const res = df
        .select($df.col("arr").arr.eval($df.element().str.startsWith("a")).alias("sw"))
        .toDicts()
        .map((r: any) => r.sw);
    assertDeepEqual(
        res,
        [[true, false, null], [], null, [true, false]],
        "arr.eval() should handle inner nulls, empty list, and outer null"
    );
});

/** 26. After df.slice(1, 3) */
test("26. After df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a0", "b1", "a2", "b3", "a4"] });
    const res = df.slice(1, 3).select($df.col("s").str.startsWith("a").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false, true], "startsWith after slice(1, 3) should match sliced rows");
});

/** 27. Empty DataFrame from slice(2, 2) */
test("27. Empty DataFrame from slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a0", "b1", "a2"] });
    const res = df.slice(2, 2).select($df.col("s").str.startsWith("a").alias("sw"));
    assertEqual(res.height, 0, "empty slice should have height 0");
    assertDeepEqual(res.toDicts(), [], "empty slice should yield empty array");
});

/** 28. Empty DataFrame from empty filter() */
test("28. Empty DataFrame from empty filter()", () => {
    const df = $df.dataFrame({ s: ["a0", "b1", "a2"] });
    const res = df.filter($df.col("s").str.startsWith("zzz")).select($df.col("s").str.startsWith("a").alias("sw"));
    assertEqual(res.height, 0, "empty filter should have height 0");
    assertDeepEqual(res.toDicts(), [], "empty filter should yield empty array");
});

/** 29. Idempotency: repeated calls yield identical results */
test("29. Idempotency: repeated calls yield identical results", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta", null] });
    const expr = $df.col("s").str.startsWith("al").alias("sw");
    const r1 = df.select(expr).toDicts();
    const r2 = df.select(expr).toDicts();
    assertDeepEqual(r1, r2, "repeated startsWith calls should be idempotent");
});

/** 30. Immutability: original DataFrame is unchanged */
test("30. Immutability: original DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta"] });
    df.select($df.col("s").str.startsWith("a").alias("sw"));
    assertDeepEqual(df.toDicts().map((r: any) => r.s), ["alpha", "beta"], "original DataFrame should remain unchanged");
});

/** 31. Duplicate inputs produce consistent results */
test("31. Duplicate inputs produce consistent results", () => {
    const df = $df.dataFrame({ s: ["dup", "dup", "other", "dup"] });
    const res = df.select($df.col("s").str.startsWith("du").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, true, false, true], "duplicate inputs should produce consistent results");
});

/** 32. Large string handling */
test("32. Large string handling", () => {
    const prefix = "START_";
    const bigMatch = prefix + "x".repeat(100_000);
    const bigNoMatch = "x".repeat(100_000) + prefix;
    const df = $df.dataFrame({ s: [bigMatch, bigNoMatch] });
    const res = df.select($df.col("s").str.startsWith(prefix).alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false], "startsWith should handle large strings accurately");
});

/** 33. Performance / scale with 10,000 rows */
test("33. Performance / scale with 10,000 rows", () => {
    const n = 10_000;
    const data: string[] = new Array(n);
    for (let i = 0; i < n; i++) {
        data[i] = i % 2 === 0 ? `pre_${i}` : `oth_${i}`;
    }
    const df = $df.dataFrame({ s: data });
    const res = df.select($df.col("s").str.startsWith("pre_").alias("sw")).toDicts().map((r: any) => r.sw);
    assertEqual(res.length, n, "10k rows result length should equal 10,000");
    assert(res[0] === true && res[1] === false && res[n - 2] === true && res[n - 1] === false, "10k rows boundary values should match");
});

console.log("All startsWith tests passed!");
