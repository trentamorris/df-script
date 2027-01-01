import { $df, Utf8, Int32, Boolean as BoolType, Object as ObjectType } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic concat with string literal", () => {
    const df = $df.dataFrame({ a: ["hello", "foo", "bar"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, ["hello!", "foo!", "bar!"]);
});

test("Basic concat with column expression", () => {
    const df = $df.dataFrame({ a: ["hello", "foo"], b: [" world", "bar"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["hello world", "foobar"]);
});

test("Concat with empty string literal", () => {
    const df = $df.dataFrame({ a: ["hello", "", "a"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("").alias("out")).toDict().out;
    assertDeepEqual(res, ["hello", "", "a"]);
});

test("Concat with empty string column", () => {
    const df = $df.dataFrame({ a: ["order-", ""], b: ["", ""] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["order-", ""]);
});

test("Concat with multi-character literal", () => {
    const df = $df.dataFrame({ a: ["a", "b"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat(" -> end").alias("out")).toDict().out;
    assertDeepEqual(res, ["a -> end", "b -> end"]);
});

test("Concat with whitespace, newline, and tab characters", () => {
    const df = $df.dataFrame({ a: ["line1", "col1"], b: ["\nline2", "\tcol2"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["line1\nline2", "col1\tcol2"]);
});

test("Concat with unicode and emoji characters", () => {
    const df = $df.dataFrame({ a: ["Hello 🌍 ", "café "] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("🎉🚀").alias("out")).toDict().out;
    assertDeepEqual(res, ["Hello 🌍 🎉🚀", "café 🎉🚀"]);
});

test("Concat with RTL (Arabic/Hebrew) strings", () => {
    const df = $df.dataFrame({ a: ["مرحبا ", "שלום "] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("عالم").alias("out")).toDict().out;
    assertDeepEqual(res, ["مرحبا عالم", "שלום عالم"]);
});

test("Concat with null-byte characters", () => {
    const df = $df.dataFrame({ a: ["a\0b"], b: ["\0c"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["a\0b\0c"]);
});

test("Null base with string literal returns null", () => {
    const df = $df.dataFrame({ a: [null, "ok"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, [null, "ok!"]);
});

test("Non-null base with null column returns null", () => {
    const df = $df.dataFrame({ a: ["hello", "ok"], b: [null, "!"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, [null, "ok!"]);
});

test("All-null column with string literal", () => {
    const df = $df.dataFrame({ a: [null, null] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, [null, null]);
});

test("All-undefined column with string literal", () => {
    const df = $df.dataFrame({ a: [undefined, undefined] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, [null, null]);
});

test("Mixed null, undefined, and empty string (empty string is NOT treated as null)", () => {
    const df = $df.dataFrame({ a: [null, undefined, "", "x"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, [null, null, "!", "x!"]);
});

test("Dynamic numeric column concatenation", () => {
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

test("Dynamic boolean column concatenation", () => {
    const df = $df.dataFrame({ s: ["flag=", "flag="], flag: [true, false] }, { s: Utf8, flag: BoolType });
    const res = df.select($df.col("s").str.concat($df.col("flag")).alias("out")).toDict().out;
    assertDeepEqual(res, ["flag=true", "flag=false"]);
});

test("Mixed object column coercion", () => {
    const df = $df.dataFrame({ s: ["v=", "v=", "v="], o: [42, true, "hi"] }, { s: Utf8, o: ObjectType });
    const res = df.select($df.col("s").str.concat($df.col("o")).alias("out")).toDict().out;
    assertDeepEqual(res, ["v=42", "v=true", "v=hi"]);
});

test("Single-row DataFrame", () => {
    const df = $df.dataFrame({ a: ["only"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("-row").alias("out")).toDict().out;
    assertDeepEqual(res, ["only-row"]);
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as string[] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, []);
});

test("Sliced DataFrame (df.slice(1, 3), end exclusive)", () => {
    const df = $df.dataFrame({ a: ["zero", "one", "two", "three"] }, { a: Utf8 });
    const res = df.slice(1, 3).select($df.col("a").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(res, ["one!", "two!"]);
});

test("Default output column name preserves source column name", () => {
    const df = $df.dataFrame({ a: ["x", "y"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!")).toDict();
    assert("a" in res, "Expected default column name 'a'");
    assertDeepEqual(res.a, ["x!", "y!"]);
});

test("Used inside withColumns", () => {
    const df = $df.dataFrame({ a: ["hi", "yo"] }, { a: Utf8 });
    const res = df.withColumns($df.col("a").str.concat("!").alias("exc")).toDict();
    assertDeepEqual(res.a, ["hi", "yo"]);
    assertDeepEqual(res.exc, ["hi!", "yo!"]);
});

test("Used inside filter predicate", () => {
    const df = $df.dataFrame({ a: ["foo", "bar"], b: ["1", "2"] }, { a: Utf8, b: Utf8 });
    const res = df.filter($df.col("a").str.concat($df.col("b")).eq("bar2")).toDict().a;
    assertDeepEqual(res, ["bar"]);
});

test("Used inside groupBy aggregation with sort", () => {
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

test("Used with window function .over()", () => {
    const df = $df.dataFrame(
        { g: ["a", "a", "b"], s: ["x", "y", "z"] },
        { g: Utf8, s: Utf8 }
    );
    const res = df.select($df.col("s").str.concat("-").over("g").alias("out")).toDict().out;
    assertDeepEqual(res, ["x-", "y-", "z-"]);
});

test("Chaining multiple concat calls", () => {
    const df = $df.dataFrame({ a: ["a", "b"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("-").str.concat("1").alias("out")).toDict().out;
    assertDeepEqual(res, ["a-1", "b-1"]);
});

test("Chaining with other string methods (toUpperCase)", () => {
    const df = $df.dataFrame({ a: ["hello", "world"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").str.toUpperCase().alias("out")).toDict().out;
    assertDeepEqual(res, ["HELLO!", "WORLD!"]);
});

test("Idempotency: repeated evaluation yields identical result", () => {
    const df = $df.dataFrame({ a: ["one", "two", null] }, { a: Utf8 });
    const expr = $df.col("a").str.concat("!");
    const r1 = df.select(expr.alias("out")).toDict().out;
    const r2 = df.select(expr.alias("out")).toDict().out;
    assertDeepEqual(r1, r2);
});

test("Stress test: 100,000 rows", () => {
    const N = 100_000;
    const a: string[] = new Array(N);
    for (let i = 0; i < N; i++) a[i] = "r" + i;
    const df = $df.dataFrame({ a }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("!").alias("out")).toDict().out as string[];
    assertEqual(res.length, N);
    assertEqual(res[0], "r0!");
    assertEqual(res[N - 1], `r${N - 1}!`);
});

test("Both left and right columns are null on the same row", () => {
    const df = $df.dataFrame({ a: [null, "a", null], b: [null, null, "b"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, [null, null, null], "Both null or either null returns null");
});

test("Concat with $df.lit('!') expression", () => {
    const df = $df.dataFrame({ a: ["hello", null] }, { a: Utf8 });
    const resLit = df.select($df.col("a").str.concat($df.lit("!")).alias("out")).toDict().out;
    assertDeepEqual(resLit, ["hello!", null], "Concat with $df.lit('!')");
});

test("Concat with $df.lit(null) expression", () => {
    const df = $df.dataFrame({ a: ["hello", null] }, { a: Utf8 });
    const resNullLit = df.select($df.col("a").str.concat($df.lit(null)).alias("out")).toDict().out;
    assertDeepEqual(resNullLit, [null, null], "Concat with $df.lit(null)");
});

test("Self-concatenation", () => {
    const df = $df.dataFrame({ a: ["ha", "", null] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("a")).alias("out")).toDict().out;
    assertDeepEqual(res, ["haha", "", null], "Self-concatenation");
});

test("Concat with a derived/computed expression as the argument", () => {
    const df = $df.dataFrame({ a: ["hello ", "hi "], b: ["world", "there"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b").str.toUpperCase()).alias("out")).toDict().out;
    assertDeepEqual(res, ["hello WORLD", "hi THERE"], "Computed expression argument");
});

test("Numeric base column concatenated with string literal", () => {
    const df = $df.dataFrame({ n: [1, 0, null] }, { n: Int32 });
    const resNum = df.select($df.col("n").str.concat("px").alias("out")).toDict().out;
    assertDeepEqual(resNum, ["1px", "0px", null], "Numeric base column");
});

test("Boolean base column concatenated with string literal", () => {
    const df = $df.dataFrame({ f: [true, false, null] }, { f: BoolType });
    const resBool = df.select($df.col("f").str.concat("!").alias("out")).toDict().out;
    assertDeepEqual(resBool, ["true!", "false!", null], "Boolean base column");
});

test("Special numeric values in ObjectType column", () => {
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

test("Object with custom toString() in ObjectType column", () => {
    const custom = { toString: () => "custom" };
    const df = $df.dataFrame({ s: ["x="], o: [custom] }, { s: Utf8, o: ObjectType });
    const res = df.select($df.col("s").str.concat($df.col("o")).alias("out")).toDict().out;
    assertDeepEqual(res, ["x=custom"], "Custom toString() object");
});

test("Regex replacement tokens, quotes, backslashes, and CRLF", () => {
    const df = $df.dataFrame({ a: ["cost: ", "path\\"] }, { a: Utf8 });
    const res = df.select($df.col("a").str.concat("$&$1$$'\"\r\n").alias("out")).toDict().out;
    assertDeepEqual(res, ["cost: $&$1$$'\"\r\n", "path\\$&$1$$'\"\r\n"], "Special tokens not interpreted");
});

test("Combining diacritics (NFD) and ZWJ emoji sequences", () => {
    const df = $df.dataFrame({ a: ["e", "👩\u200D"], b: ["\u0301", "🚀"] }, { a: Utf8, b: Utf8 });
    const res = df.select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["e\u0301", "👩\u200D🚀"], "Combining marks and ZWJ sequences");
});

test("Sliced DataFrame (df.slice(1, 3)) with two columns", () => {
    const df = $df.dataFrame(
        { a: ["a0", "a1", "a2", "a3"], b: ["b0", "b1", "b2", "b3"] },
        { a: Utf8, b: Utf8 }
    );
    const res = df.slice(1, 3).select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(res, ["a1b1", "a2b2"], "Two-column concat after slice(1, 3)");
});

test("Empty result after filter()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: ["a", "b", "c"], b: ["1", "2", "3"] }, { id: Int32, a: Utf8, b: Utf8 });
    const filtered = df.filter($df.col("id").gt(99)).select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(filtered, [], "Empty filter result");
});

test("Empty result after df.slice(2, 2)", () => {
    const df = $df.dataFrame({ a: ["a", "b", "c"], b: ["1", "2", "3"] }, { a: Utf8, b: Utf8 });
    const sliced = df.slice(2, 2).select($df.col("a").str.concat($df.col("b")).alias("out")).toDict().out;
    assertDeepEqual(sliced, [], "Empty slice(2, 2) result");
});

test("Very long individual strings (100k chars + 100k chars)", () => {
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

test("Stress test: 100,000 rows column-to-column concat", () => {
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
