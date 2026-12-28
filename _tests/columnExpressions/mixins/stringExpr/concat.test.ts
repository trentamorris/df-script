import { $df, Utf8, Int32, Boolean as BoolType, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/concat.test.ts...");

/** 1. Basic concat with string literal */
test("1. Basic concat with string literal", () => {
    const df = $df.dataFrame({ a: ["hello", "foo", "bar"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, ["hello!", "foo!", "bar!"]);
});

/** 2. Basic concat with column expression */
test("2. Basic concat with column expression", () => {
    const df = $df.dataFrame({ a: ["hello", "foo"], b: [" world", "bar"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["hello world", "foobar"]);
});

/** 3. Concat with empty string literal */
test("3. Concat with empty string literal", () => {
    const df = $df.dataFrame({ a: ["hello", "", "a"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("").alias("out")).toDict().out;
    assertDeepEqual(res, ["hello", "", "a"]);
});

/** 4. Concat with empty string column */
test("4. Concat with empty string column", () => {
    const df = $df.dataFrame({ a: ["order-", ""], b: ["", ""] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["order-", ""]);
});

/** 5. Concat with multi-character literal */
test("5. Concat with multi-character literal", () => {
    const df = $df.dataFrame({ a: ["a", "b"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat(" -> end").alias("out")).toDict().out;
    assertDeepEqual(res, ["a -> end", "b -> end"]);
});

/** 6. Concat with whitespace, newline, and tab characters */
test("6. Concat with whitespace, newline, and tab characters", () => {
    const df = $df.dataFrame({ a: ["line1", "col1"], b: ["\nline2", "\tcol2"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["line1\nline2", "col1\tcol2"]);
});

/** 7. Concat with unicode and emoji characters */
test("7. Concat with unicode and emoji characters", () => {
    const df = $df.dataFrame({ a: ["Hello 🌍 ", "café "] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("🎉🚀").alias("out")).toDict().out;
    assertDeepEqual(res, ["Hello 🌍 🎉🚀", "café 🎉🚀"]);
});

/** 8. Concat with RTL (Arabic/Hebrew) strings */
test("8. Concat with RTL (Arabic/Hebrew) strings", () => {
    const df = $df.dataFrame({ a: ["مرحبا ", "שלום "] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("عالم").alias("out")).toDict().out;
    assertDeepEqual(res, ["مرحبا عالم", "שלום عالم"]);
});

/** 9. Concat with null-byte characters */
test("9. Concat with null-byte characters", () => {
    const df = $df.dataFrame({ a: ["a\0b"], b: ["\0c"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["a\0b\0c"]);
});

/** 10. Null base with string literal returns null */
test("10. Null base with string literal returns null", () => {
    const df = $df.dataFrame({ a: [null, "ok"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, [null, "ok!"]);
});

/** 11. Non-null base with null column returns null */
test("11. Non-null base with null column returns null", () => {
    const df = $df.dataFrame({ a: ["hello", "ok"], b: [null, "!"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, [null, "ok!"]);
});

/** 12. All-null column with string literal */
test("12. All-null column with string literal", () => {
    const df = $df.dataFrame({ a: [null, null] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, [null, null]);
});

/** 13. All-undefined column with string literal */
test("13. All-undefined column with string literal", () => {
    const df = $df.dataFrame({ a: [undefined, undefined] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, [null, null]);
});

/** 14. Mixed null, undefined, and empty string (empty string is NOT treated as null) */
test("14. Mixed null, undefined, and empty string (empty string is NOT treated as null)", () => {
    const df = $df.dataFrame({ a: [null, undefined, "", "x"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, [null, null, "!", "x!"]);
});

/** 15. Dynamic numeric column concatenation */
test("15. Dynamic numeric column concatenation", () => {
    const df = $df.dataFrame(
        [
            { s: "order-", num: 101 },
            { s: "", num: 0 },
            { s: null, num: 55 },
            { s: "base", num: null }
        ],
        { s: Utf8, num: Int32 }
    );
    const res = df.select($df.col("s").str.concat($df.col("num")).alias("out")).toDict().out;
    assertDeepEqual(res, ["order-101", "0", null, null]);
});

/** 16. Dynamic boolean column concatenation */
test("16. Dynamic boolean column concatenation", () => {
    const df = $df.dataFrame({ s: ["flag=", "flag="], flag: [true, false] }, { s: Utf8, flag: BoolType });
    const res = df.select($df.col("s").str.concat($df.col("flag")).alias("out")).toDict().out;
    assertDeepEqual(res, ["flag=true", "flag=false"]);
});

/** 17. Mixed object column coercion */
test("17. Mixed object column coercion", () => {
    const df = $df.dataFrame({ s: ["v=", "v=", "v="], o: [42, true, "hi"] }, { s: Utf8, o: ObjectType });
    const res = df.select($df.col("s").str.concat($df.col("o")).alias("out")).toDict().out;
    assertDeepEqual(res, ["v=42", "v=true", "v=hi"]);
});

/** 18. Single-row DataFrame */
test("18. Single-row DataFrame", () => {
    const df = $df.dataFrame({ a: ["only"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("-row").alias("out")).toDict().out;
    assertDeepEqual(res, ["only-row"]);
});

/** 19. 0-row DataFrame */
test("19. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as string[] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, []);
});

/** 20. Sliced DataFrame (df.slice(1, 3), end exclusive) */
test("20. Sliced DataFrame (df.slice(1, 3), end exclusive)", () => {
    const df = $df.dataFrame({ a: ["zero", "one", "two", "three"] }, { a: Utf8 });
    const res = df.slice(1, 3).select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, ["one!", "two!"]);
});

/** 21. Default output column name preserves source column name */
test("21. Default output column name preserves source column name", () => {
    const df = $df.dataFrame({ a: ["x", "y"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!")).toDict();
    assert("a" in res, "Expected default column name 'a'");
    assertDeepEqual(res.a, ["x!", "y!"]);
});

/** 22. Used inside withColumns */
test("22. Used inside withColumns", () => {
    const df = $df.dataFrame({ a: ["hi", "yo"] }, { a: Utf8 });
    const res = df.withColumns($df.col("a").str.concat("!").alias("exc")).toDict();
    assertDeepEqual(res.a, ["hi", "yo"]);
    assertDeepEqual(res.exc, ["hi!", "yo!"]);
});

/** 23. Used inside filter predicate */
test("23. Used inside filter predicate", () => {
    const df = $df.dataFrame({ a: ["foo", "bar"], b: ["1", "2"] }, { a: Utf8, b: Utf8 });
    const res = df.filter($df.col("a").str.concat($df.col("b")).eq("bar2")).toDict().a;
    assertDeepEqual(res, ["bar"]);
});

/** 24. Used inside groupBy aggregation with sort */
test("24. Used inside groupBy aggregation with sort", () => {
    const df = $df.dataFrame(
        { g: ["b", "a", "b"], s: ["x", "y", "z"] },
        { g: Utf8, s: Utf8 }
    );
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.concat("!").first().alias("first_exc"))
        .sort({ by: "g" })
        .toDict();
    assertDeepEqual(res.g, ["a", "b"]);
    assertDeepEqual(res.first_exc, ["y!", "x!"]);
});

/** 25. Used with window function .over() */
test("25. Used with window function .over()", () => {
    const df = $df.dataFrame(
        { g: ["a", "a", "b"], s: ["x", "y", "z"] },
        { g: Utf8, s: Utf8 }
    );
    const res = df.select($df.col("s").str.concat("-").over("g").alias("out")).toDict().out;
    assertDeepEqual(res, ["x-", "y-", "z-"]);
});

/** 26. Chaining multiple concat calls */
test("26. Chaining multiple concat calls", () => {
    const df = $df.dataFrame({ a: ["a", "b"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("-").str.concat("1").alias("out")).toDict().out;
    assertDeepEqual(res, ["a-1", "b-1"]);
});

/** 27. Chaining with other string methods (toUpperCase) */
test("27. Chaining with other string methods (toUpperCase)", () => {
    const df = $df.dataFrame({ a: ["hello", "world"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").str.toUpperCase().alias("out")).toDict().out;
    assertDeepEqual(res, ["HELLO!", "WORLD!"]);
});

/** 28. Idempotency: repeated evaluation yields identical result */
test("28. Idempotency: repeated evaluation yields identical result", () => {
    const df = $df.dataFrame({ a: ["one", "two", null] }, { a: Utf8 });
    const expr = $df.col("a").str.concat("!");
    const r1 = df.select(expr.alias("out")).toDict().out;
    const r2 = df.select(expr.alias("out")).toDict().out;
    assertDeepEqual(r1, r2);
});

/** 29. Stress test: 100,000 rows */
test("29. Stress test: 100,000 rows", () => {
    const N = 100_000;
    const a: string[] = new Array(N);
    for (let i = 0; i < N; i++) a[i] = "r" + i;
    const df = $df.dataFrame({ a }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out as string[];
    assertEqual(res.length, N);
    assertEqual(res[0], "r0!");
    assertEqual(res[N - 1], `r${N - 1}!`);
});

/** 30. Both left and right columns are null on the same row */
test("30. Both left and right columns are null on the same row", () => {
    const df = $df.dataFrame({ a: [null, "a", null], b: [null, null, "b"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, [null, null, null], "Both null or either null returns null");
});

/** 31. Concat with $df.lit('!') expression */
test("31. Concat with $df.lit('!') expression", () => {
    const df = $df.dataFrame({ a: ["hello", null] }, { a: Utf8 });
    const resLit = df.select($df.col("a").str.concat($df.lit("!")).alias("out")).toDict().out;
    assertDeepEqual(resLit, ["hello!", null], "Concat with $df.lit('!')");
});

/** 32. Concat with $df.lit(null) expression */
test("32. Concat with $df.lit(null) expression", () => {
    const df = $df.dataFrame({ a: ["hello", null] }, { a: Utf8 });
    const resNullLit = df.select($df.col("a").str.concat($df.lit(null)).alias("out")).toDict().out;
    assertDeepEqual(resNullLit, [null, null], "Concat with $df.lit(null)");
});

/** 33. Self-concatenation */
test("33. Self-concatenation", () => {
    const df = $df.dataFrame({ a: ["ha", "", null] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("a")).alias("out")).toDict().out;
    assertDeepEqual(res, ["haha", "", null], "Self-concatenation");
});

/** 34. Concat with a derived/computed expression as the argument */
test("34. Concat with a derived/computed expression as the argument", () => {
    const df = $df.dataFrame({ a: ["hello ", "hi "], b: ["world", "there"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b").str.toUpperCase()).alias("out")).toDict().out;
    assertDeepEqual(res, ["hello WORLD", "hi THERE"], "Computed expression argument");
});

/** 35. Numeric base column concatenated with string literal */
test("35. Numeric base column concatenated with string literal", () => {
    const df = $df.dataFrame({ n: [1, 0, null] }, { n: Int32 });
    const resNum = df.select($df.col("n").str.concat("px").alias("out")).toDict().out;
    assertDeepEqual(resNum, ["1px", "0px", null], "Numeric base column");
});

/** 36. Boolean base column concatenated with string literal */
test("36. Boolean base column concatenated with string literal", () => {
    const df = $df.dataFrame({ f: [true, false, null] }, { f: BoolType });
    const resBool = df.select($df.col("f").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(resBool, ["true!", "false!", null], "Boolean base column");
});

/** 37. Special numeric values in ObjectType column */
test("37. Special numeric values in ObjectType column", () => {
    const df = $df.dataFrame(
        { s: ["v=", "v=", "v=", "v=", "v="], o: [NaN, Infinity, -Infinity, -0, 9007199254740993n] },
        { s: Utf8, o: ObjectType }
    );
    const res = df.select($df.col("s").str.concat($df.col("o")).alias("out")).toDict().out;
    assertDeepEqual(
        res,
        ["v=NaN", "v=Infinity", "v=-Infinity", "v=0", "v=9007199254740993"],
        "Special numeric values and BigInt"
    );
});

/** 38. Object with custom toString() in ObjectType column */
test("38. Object with custom toString() in ObjectType column", () => {
    const custom = { toString: () => "custom" };
    const df = $df.dataFrame({ s: ["x="], o: [custom] }, { s: Utf8, o: ObjectType });
    const res = df.select($df.col("s").str.concat($df.col("o")).alias("out")).toDict().out;
    assertDeepEqual(res, ["x=custom"], "Custom toString() object");
});

/** 39. Regex replacement tokens, quotes, backslashes, and CRLF */
test("39. Regex replacement tokens, quotes, backslashes, and CRLF", () => {
    const df = $df.dataFrame({ a: ["cost: ", "path\\"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("$&$1$$'\"\r\n").alias("out")).toDict().out;
    assertDeepEqual(res, ["cost: $&$1$$'\"\r\n", "path\\$&$1$$'\"\r\n"], "Special tokens not interpreted");
});

/** 40. Combining diacritics (NFD) and ZWJ emoji sequences */
test("40. Combining diacritics (NFD) and ZWJ emoji sequences", () => {
    const df = $df.dataFrame({ a: ["e", "👩\u200D"], b: ["\u0301", "🚀"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["e\u0301", "👩\u200D🚀"], "Combining marks and ZWJ sequences");
});

/** 41. Sliced DataFrame (df.slice(1, 3)) with two columns */
test("41. Sliced DataFrame (df.slice(1, 3)) with two columns", () => {
    const df = $df.dataFrame(
        { a: ["a0", "a1", "a2", "a3"], b: ["b0", "b1", "b2", "b3"] },
        { a: Utf8, b: Utf8 }
    );
    const res = df.slice(1, 3).select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["a1b1", "a2b2"], "Two-column concat after slice(1, 3)");
});

/** 42. Empty result after filter() */
test("42. Empty result after filter()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: ["a", "b", "c"], b: ["1", "2", "3"] }, { id: Int32, a: Utf8, b: Utf8 });
    const filtered = df.filter($df.col("id").gt(99)).select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(filtered, [], "Empty filter result");
});

/** 43. Empty result after df.slice(2, 2) */
test("43. Empty result after df.slice(2, 2)", () => {
    const df = $df.dataFrame({ a: ["a", "b", "c"], b: ["1", "2", "3"] }, { a: Utf8, b: Utf8 });
    const sliced = df.slice(2, 2).select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(sliced, [], "Empty slice(2, 2) result");
});

/** 44. Very long individual strings (100k chars + 100k chars) */
test("44. Very long individual strings (100k chars + 100k chars)", () => {
    const left = "a".repeat(100_000);
    const right = "b".repeat(100_000);
    const df = $df.dataFrame({ a: [left], b: [right] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out as string[];
    assertEqual(res[0].length, 200_000, "200k char concatenated length");
    assertEqual(res[0][0], "a", "First char");
    assertEqual(res[0][99_999], "a", "Last left char");
    assertEqual(res[0][100_000], "b", "First right char");
    assertEqual(res[0][199_999], "b", "Last right char");
});

/** 45. Stress test: 100,000 rows column-to-column concat */
test("45. Stress test: 100,000 rows column-to-column concat", () => {
    const N = 100_000;
    const a: string[] = new Array(N);
    const b: string[] = new Array(N);
    for (let i = 0; i < N; i++) {
        a[i] = "k" + i;
        b[i] = ":" + i;
    }
    const df = $df.dataFrame({ a, b }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out as string[];
    assertEqual(res.length, N, "100k col-to-col length");
    assertEqual(res[0], "k0:0", "First row");
    assertEqual(res[50_000], "k50000:50000", "Middle row");
    assertEqual(res[N - 1], `k${N - 1}:${N - 1}`, "Last row");
});
