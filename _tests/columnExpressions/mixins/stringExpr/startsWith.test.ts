import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic matching prefix returns true", () => {
    const df = $df.dataFrame({ s: ["DFScript is awesome!"] });
    const res = df.select($df.col("s").str.startsWith("DF").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true], "basic matching prefix should return true");
});

test("Non-matching prefix returns false", () => {
    const df = $df.dataFrame({ s: ["Hello world"] });
    const res = df.select($df.col("s").str.startsWith("DF").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false], "non-matching prefix should return false");
});

test("Case sensitivity: exact case matches, different case does not", () => {
    const df = $df.dataFrame({ s: ["Apple", "apple", "APPLE"] });
    const res = df.select($df.col("s").str.startsWith("app").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false, true, false], "startsWith should be case-sensitive");
});

test("Prefix equal to entire string returns true", () => {
    const df = $df.dataFrame({ s: ["exact"] });
    const res = df.select($df.col("s").str.startsWith("exact").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true], "prefix equal to entire string should return true");
});

test("Prefix longer than string returns false", () => {
    const df = $df.dataFrame({ s: ["hi"] });
    const res = df.select($df.col("s").str.startsWith("hello").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false], "prefix longer than string should return false");
});

test("Substring in middle or end returns false", () => {
    const df = $df.dataFrame({ s: ["xabcx", "xxabc", "abcxx"] });
    const res = df.select($df.col("s").str.startsWith("abc").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false, false, true], "substring not at index 0 should return false");
});

test("Empty prefix matches every non-null string including empty string", () => {
    const df = $df.dataFrame({ s: ["abc", "", " ", null] });
    const res = df.select($df.col("s").str.startsWith("").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, true, true, null], "empty prefix should match non-null strings and preserve null");
});

test("Empty string with non-empty prefix returns false", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.startsWith("a").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false], "empty string should not start with non-empty prefix");
});

test("Null input propagates null", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.startsWith("a").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [null, null], "null values should propagate null");
});

test("Leading whitespace is significant", () => {
    const df = $df.dataFrame({ s: [" abc", "abc", "\tabc", "\nabc"] });
    const res = df.select($df.col("s").str.startsWith("abc").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false, true, false, false], "leading whitespace should prevent matching non-whitespace prefix");
});

test("Whitespace prefix matches correctly", () => {
    const df = $df.dataFrame({ s: ["  hi", " hi", "\thi", "hi"] });
    const res = df.select($df.col("s").str.startsWith("  ").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false, false], "whitespace prefix should match exact leading spaces");
});

test("Regex metacharacters in prefix are treated literally", () => {
    const df = $df.dataFrame({ s: [".*[a-z]+", "abc", "^foo$"] });
    const res = df.select($df.col("s").str.startsWith(".*[a-z]+").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "regex metacharacters should be matched literally");
});

test("Backslash and special characters in prefix", () => {
    const df = $df.dataFrame({ s: ["\\path\\to", "/path/to", "path"] });
    const res = df.select($df.col("s").str.startsWith("\\path").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "backslash prefix should match literally");
});

test("Null byte inside string and prefix", () => {
    const df = $df.dataFrame({ s: ["\0abc", "a\0bc", "abc"] });
    const res = df.select($df.col("s").str.startsWith("\0a").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "null byte prefix should match literally");
});

test("Unicode and surrogate pair (emoji) prefix", () => {
    const df = $df.dataFrame({ s: ["🚀launch", "🔥launch", "launch"] });
    const res = df.select($df.col("s").str.startsWith("🚀").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "emoji surrogate pair prefix should match");
});

test("RTL (right-to-left) text prefix", () => {
    const df = $df.dataFrame({ s: ["مرحبا بالعالم", "سلام", "hello"] });
    const res = df.select($df.col("s").str.startsWith("مرحبا").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false, false], "RTL prefix should match correctly");
});

test("NFC vs NFD Unicode normalization distinction", () => {
    const nfc = "\u00E9cole"; // é as single code point
    const nfd = "e\u0301cole"; // e + combining acute accent
    const df = $df.dataFrame({ s: [nfc, nfd] });
    const res = df.select($df.col("s").str.startsWith("\u00E9").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false], "NFC prefix should not match NFD string");
});

test("Schema dtype is Boolean", () => {
    const df = $df.dataFrame({ s: ["apple", "banana"] });
    const res = df.select($df.col("s").str.startsWith("a").alias("sw"));
    assertEqual((res.schema as Record<string, any>).sw, DataTypeRegistry.Boolean, "result dtype should be Boolean");
});

test("Default unaliased column name matches source column", () => {
    const df = $df.dataFrame({ s: ["apple", "banana"] });
    const res = df.select($df.col("s").str.startsWith("a"));
    assertDeepEqual(res.columns, ["s"], "unaliased startsWith should keep source column name");
    assertDeepEqual(res.toDicts().map((r: any) => r.s), [true, false], "unaliased startsWith values should match");
});

test("Literal expression with $df.lit()", () => {
    const df = $df.dataFrame({ x: [1, 2, 3] });
    const res = df.select($df.lit("prefix_value").str.startsWith("prefix_").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true], "lit() startsWith in select() evaluates to a single row [true]");
});

test("ObjectType coercion: NaN, -Infinity, -0, BigInt, custom toString", () => {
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

test("Used inside filter() drops non-matching rows", () => {
    const df = $df.dataFrame({ s: ["foo1", "bar1", "foo2", null, "baz"] });
    const filtered = df.filter($df.col("s").str.startsWith("foo"));
    assertEqual(filtered.height, 2, "filter should keep only 2 matching rows");
    assertDeepEqual(filtered.toDicts().map((r: any) => r.s), ["foo1", "foo2"], "filter should return exact matching rows");
});

test("Used inside groupBy() with discriminating group results", () => {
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

test("Used inside window .over() with discriminating group results", () => {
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

test("Inside arr.eval() with inner nulls, empty array, and outer null", () => {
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

test("After df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a0", "b1", "a2", "b3", "a4"] });
    const res = df.slice(1, 3).select($df.col("s").str.startsWith("a").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [false, true], "startsWith after slice(1, 3) should match sliced rows");
});

test("Empty DataFrame from slice(2, 2)", () => {
    const df = $df.dataFrame({ s: ["a0", "b1", "a2"] });
    const res = df.slice(2, 2).select($df.col("s").str.startsWith("a").alias("sw"));
    assertEqual(res.height, 0, "empty slice should have height 0");
    assertDeepEqual(res.toDicts(), [], "empty slice should yield empty array");
});

test("Empty DataFrame from empty filter()", () => {
    const df = $df.dataFrame({ s: ["a0", "b1", "a2"] });
    const res = df.filter($df.col("s").str.startsWith("zzz")).select($df.col("s").str.startsWith("a").alias("sw"));
    assertEqual(res.height, 0, "empty filter should have height 0");
    assertDeepEqual(res.toDicts(), [], "empty filter should yield empty array");
});

test("Idempotency: repeated calls yield identical results", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta", null] });
    const expr = $df.col("s").str.startsWith("al").alias("sw");
    const r1 = df.select(expr).toDicts();
    const r2 = df.select(expr).toDicts();
    assertDeepEqual(r1, r2, "repeated startsWith calls should be idempotent");
});

test("Immutability: original DataFrame is unchanged", () => {
    const df = $df.dataFrame({ s: ["alpha", "beta"] });
    df.select($df.col("s").str.startsWith("a").alias("sw"));
    assertDeepEqual(df.toDicts().map((r: any) => r.s), ["alpha", "beta"], "original DataFrame should remain unchanged");
});

test("Duplicate inputs produce consistent results", () => {
    const df = $df.dataFrame({ s: ["dup", "dup", "other", "dup"] });
    const res = df.select($df.col("s").str.startsWith("du").alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, true, false, true], "duplicate inputs should produce consistent results");
});

test("Large string handling", () => {
    const prefix = "START_";
    const bigMatch = prefix + "x".repeat(100_000);
    const bigNoMatch = "x".repeat(100_000) + prefix;
    const df = $df.dataFrame({ s: [bigMatch, bigNoMatch] });
    const res = df.select($df.col("s").str.startsWith(prefix).alias("sw")).toDicts().map((r: any) => r.sw);
    assertDeepEqual(res, [true, false], "startsWith should handle large strings accurately");
});

test("Performance / scale with 10,000 rows", () => {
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

