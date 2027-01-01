import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";


test("Basic lowercase to uppercase", () => {
    const df = $df.dataFrame({ s: ["hello", "world"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "HELLO", "hello -> HELLO");
    assertEqual(res[1].u, "WORLD", "world -> WORLD");
});

test("Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "", "empty string unchanged");
});

test("Already uppercase", () => {
    const df = $df.dataFrame({ s: ["ALREADY UPPER"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "ALREADY UPPER", "already uppercase unchanged");
});

test("Mixed case", () => {
    const df = $df.dataFrame({ s: ["HeLLo WoRLd"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "HELLO WORLD", "mixed case uppercased");
});

test("Digits and punctuation", () => {
    const df = $df.dataFrame({ s: ["abc-123!@#_xyz"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "ABC-123!@#_XYZ", "digits and punctuation preserved");
});

test("Unicode accented characters", () => {
    const df = $df.dataFrame({ s: ["café", "über", "naïve"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "CAFÉ", "café -> CAFÉ");
    assertEqual(res[1].u, "ÜBER", "über -> ÜBER");
    assertEqual(res[2].u, "NAÏVE", "naïve -> NAÏVE");
});

test("German eszett (ß -> SS) and Greek sigma (σ/ς -> Σ)", () => {
    const df = $df.dataFrame({ s: ["ß", "straße", "σ", "ς"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "SS", "ß -> SS");
    assertEqual(res[1].u, "STRASSE", "straße -> STRASSE");
    assertEqual(res[2].u, "Σ", "σ -> Σ");
    assertEqual(res[3].u, "Σ", "ς -> Σ");
});

test("Emoji, surrogates, RTL, and null byte", () => {
    const df = $df.dataFrame({ s: ["😀abc", "مرحباx", "a\0b"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "😀ABC", "emoji preserved");
    assertEqual(res[1].u, "مرحباX", "RTL preserved");
    assertEqual(res[2].u, "A\0B", "null byte preserved");
});

test("Null and undefined handling", () => {
    const df = $df.dataFrame({ s: ["hi", null, undefined] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "HI", "non-null uppercased");
    assertEqual(res[1].u, null, "null preserved");
    assertEqual(res[2].u, null, "undefined becomes null");
});

test("All-null column", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertDeepEqual(res.map((r: any) => r.u), [null, null], "all-null stays null");
});

test("Zero-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u"));
    assertEqual(res.height, 0, "0-row height is 0");
});

test("ObjectType coercion", () => {
    const df = $df.dataFrame({ s: [123, true, { toString: () => "obj" }] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "123", "number coerced");
    assertEqual(res[1].u, "TRUE", "boolean coerced");
    assertEqual(res[2].u, "OBJ", "object toString coerced and uppercased");
});

test("Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u"));
    assertEqual(res.schema.u, $df.Utf8, "schema dtype should be Utf8");
});

test("Literal expression $df.lit()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select($df.lit("hello").str.toUpperCase().alias("u")).toDicts();
    assertDeepEqual(res.map((r: any) => r.u), ["HELLO"], "lit uppercased to 1-row scalar");
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c", "d"] });
    const res = df.slice(1, 3).select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertDeepEqual(res.map((r: any) => r.u), ["B", "C"], "slice(1, 3) uppercased");
});

test("Empty slice and empty filter", () => {
    const df = $df.dataFrame({ s: ["a", "b"] });
    const sRes = df.slice(0, 0).select($df.col("s").str.toUpperCase().alias("u"));
    const fRes = df.filter($df.col("s").eq("NO_MATCH")).select($df.col("s").str.toUpperCase().alias("u"));
    assertEqual(sRes.height, 0, "empty slice height 0");
    assertEqual(fRes.height, 0, "empty filter height 0");
});

test("Default unaliased column name", () => {
    const df = $df.dataFrame({ s: ["hi"] });
    const res = df.select($df.col("s").str.toUpperCase());
    assertEqual(res.columns[0], "s", "default column name preserved as s");
    assertEqual(res.toDicts()[0].s, "HI", "value uppercased");
});

test("Discriminating filter", () => {
    const df = $df.dataFrame({ s: ["Foo", "bar", "FOO", "baz"] });
    const res = df.filter($df.col("s").str.toUpperCase().eq("FOO")).toDicts();
    assertEqual(res.length, 2, "filter matched 2 rows");
    assertDeepEqual(res.map((r: any) => r.s), ["Foo", "FOO"], "matched Foo and FOO");
});

test("groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["hi", "world", "ok"] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toUpperCase().first().alias("first_u"))
        .sort({ by: "g" })
        .toDicts();
    assertDeepEqual(res.map((r: any) => r.g), ["a", "b"], "sorted group keys");
    assertDeepEqual(res.map((r: any) => r.first_u), ["WORLD", "HI"], "grouped first uppercased");
});

test("Window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["x", "y", "z"] });
    const res = df.select($df.col("s").str.toUpperCase().first().over("g").alias("w")).toDicts();
    assertDeepEqual(res.map((r: any) => r.w), ["X", "X", "Z"], "window over g");
});

test(".arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ arr: [["hi", null, "bye"], [], null] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.toUpperCase()).alias("out")).toDicts();
    assertDeepEqual(res[0].out, ["HI", null, "BYE"], "inner strings uppercased and inner null preserved");
    assertDeepEqual(res[1].out, [], "empty array preserved");
    assertEqual(res[2].out, null, "outer null preserved");
});

test("Immutability", () => {
    const df = $df.dataFrame({ s: ["abc"] });
    df.select($df.col("s").str.toUpperCase().alias("u"));
    assertEqual(df.toDicts()[0].s, "abc", "original df unchanged");
});

test("Idempotency", () => {
    const df = $df.dataFrame({ s: ["HeLLo"] });
    const once = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts()[0].u;
    const twice = df.select($df.col("s").str.toUpperCase().str.toUpperCase().alias("u")).toDicts()[0].u;
    assertEqual(once, twice, "toUpperCase is idempotent");
});

test("Large string and 10k rows", () => {
    const large = "a".repeat(10000);
    const dfLarge = $df.dataFrame({ s: [large] });
    assertEqual(dfLarge.select($df.col("s").str.toUpperCase().alias("u")).toDicts()[0].u, "A".repeat(10000), "large string uppercased");

    const rows = Array.from({ length: 10000 }, (_, i) => `row_${i}`);
    const dfBig = $df.dataFrame({ s: rows });
    const res = dfBig.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res.length, 10000, "10k rows processed");
    assertEqual(res[0].u, "ROW_0", "first row uppercased");
    assertEqual(res[9999].u, "ROW_9999", "last row uppercased");
});

test("Whitespace-only strings", () => {
    const df = $df.dataFrame({ s: ["   ", "\t\n"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertEqual(res[0].u, "   ", "spaces preserved");
    assertEqual(res[1].u, "\t\n", "tab and newline preserved");
});

test("Duplicate rows", () => {
    const df = $df.dataFrame({ s: ["abc", "abc", "xyz", "abc"] });
    const res = df.select($df.col("s").str.toUpperCase().alias("u")).toDicts();
    assertDeepEqual(res.map((r: any) => r.u), ["ABC", "ABC", "XYZ", "ABC"], "duplicate rows uppercased independently");
});

test("withColumns() immutability check", () => {
    const df = $df.dataFrame({ s: ["hello", "world"] });
    const res = df.withColumns($df.col("s").str.toUpperCase().alias("u"));
    assertDeepEqual(res.toDicts().map((r: any) => r.u), ["HELLO", "WORLD"], "new column uppercased");
    assertDeepEqual(df.toDicts().map((r: any) => r.s), ["hello", "world"], "original df values unchanged");
    assertEqual(df.columns.includes("u"), false, "original df does not gain new column");
});
