import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";


test("Basic lowercase phrase to Title Case", () => {
    const df = $df.dataFrame({ s: ["hello world", "foo bar baz"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Hello World", "hello world -> Hello World");
    assertEqual(res[1].t, "Foo Bar Baz", "foo bar baz -> Foo Bar Baz");
});

test("Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "", "empty string unchanged");
});

test("Already Title Case", () => {
    const df = $df.dataFrame({ s: ["Hello World"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Hello World", "already title case unchanged");
});

test("Mixed case, snake_case, and kebab-case inputs", () => {
    const df = $df.dataFrame({ s: ["hELLO wORLD", "foo_bar", "baz-qux"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "H Ello W Orld", "mixed case splits on camel transitions");
    assertEqual(res[1].t, "Foo Bar", "snake_case -> Title Case");
    assertEqual(res[2].t, "Baz Qux", "kebab-case -> Title Case");
});

test("Digits and punctuation", () => {
    const df = $df.dataFrame({ s: ["item_123! test"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Item 123 Test", "digits preserved as word token");
});

test("Unicode accented characters", () => {
    const df = $df.dataFrame({ s: ["café au lait"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Café Au Lait", "accented characters handled");
});

test("German eszett and Greek sigma", () => {
    const df = $df.dataFrame({ s: ["ß", "σ"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "SS", "ß -> SS");
    assertEqual(res[1].t, "Σ", "σ -> Σ");
});

test("Emoji, surrogates, and RTL", () => {
    const df = $df.dataFrame({ s: ["😀 hello", "world 😀"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Hello", "non-word emoji stripped by toWords");
    assertEqual(res[1].t, "World", "trailing emoji stripped by toWords");
});

test("Null and undefined handling", () => {
    const df = $df.dataFrame({ s: ["hello world", null, undefined] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Hello World", "non-null title cased");
    assertEqual(res[1].t, null, "null preserved");
    assertEqual(res[2].t, null, "undefined becomes null");
});

test("All-null column", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertDeepEqual(res.map((r: any) => r.t), [null, null], "all-null stays null");
});

test("Zero-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t"));
    assertEqual(res.height, 0, "0-row height is 0");
});

test("ObjectType coercion", () => {
    const df = $df.dataFrame({ s: [123, true, { toString: () => "my obj" }] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "123", "number coerced");
    assertEqual(res[1].t, "True", "boolean coerced");
    assertEqual(res[2].t, "My Obj", "object toString coerced and title cased");
});

test("Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["hello"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t"));
    assertEqual(res.schema.t, $df.Utf8, "schema dtype should be Utf8");
});

test("Literal expression $df.lit()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select($df.lit("hello world").str.toTitleCase().alias("t")).toDicts();
    assertDeepEqual(res.map((r: any) => r.t), ["Hello World"], "lit title cased to 1-row scalar");
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["a b", "c d", "e f", "g h"] });
    const res = df.slice(1, 3).select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertDeepEqual(res.map((r: any) => r.t), ["C D", "E F"], "slice(1, 3) title cased");
});

test("Empty slice and empty filter", () => {
    const df = $df.dataFrame({ s: ["a b", "c d"] });
    const sRes = df.slice(0, 0).select($df.col("s").str.toTitleCase().alias("t"));
    const fRes = df.filter($df.col("s").eq("NO_MATCH")).select($df.col("s").str.toTitleCase().alias("t"));
    assertEqual(sRes.height, 0, "empty slice height 0");
    assertEqual(fRes.height, 0, "empty filter height 0");
});

test("Default unaliased column name", () => {
    const df = $df.dataFrame({ s: ["hi there"] });
    const res = df.select($df.col("s").str.toTitleCase());
    assertEqual(res.columns[0], "s", "default column name preserved as s");
    assertEqual(res.toDicts()[0].s, "Hi There", "value title cased");
});

test("Discriminating filter", () => {
    const df = $df.dataFrame({ s: ["foo bar", "baz", "FOO_BAR"] });
    const res = df.filter($df.col("s").str.toTitleCase().eq("Foo Bar")).toDicts();
    assertEqual(res.length, 2, "filter matched 2 rows");
    assertDeepEqual(res.map((r: any) => r.s), ["foo bar", "FOO_BAR"], "matched both variants");
});

test("groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["hi ok", "hello world", "x"] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toTitleCase().first().alias("first_t"))
        .sort({ by: "g" })
        .toDicts();
    assertDeepEqual(res.map((r: any) => r.g), ["a", "b"], "sorted group keys");
    assertDeepEqual(res.map((r: any) => r.first_t), ["Hello World", "Hi Ok"], "grouped first title cased");
});

test("Window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["x y", "p q", "z w"] });
    const res = df.select($df.col("s").str.toTitleCase().first().over("g").alias("w")).toDicts();
    assertDeepEqual(res.map((r: any) => r.w), ["X Y", "X Y", "Z W"], "window over g");
});

test(".arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ arr: [["hi ok", null, "bye now"], [], null] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.toTitleCase()).alias("out")).toDicts();
    assertDeepEqual(res[0].out, ["Hi Ok", null, "Bye Now"], "inner strings title cased and inner null preserved");
    assertDeepEqual(res[1].out, [], "empty array preserved");
    assertEqual(res[2].out, null, "outer null preserved");
});

test("Immutability", () => {
    const df = $df.dataFrame({ s: ["hello world"] });
    df.select($df.col("s").str.toTitleCase().alias("t"));
    assertEqual(df.toDicts()[0].s, "hello world", "original df unchanged");
});

test("Idempotency", () => {
    const df = $df.dataFrame({ s: ["hello_world"] });
    const once = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts()[0].t;
    const twice = df.select($df.col("s").str.toTitleCase().str.toTitleCase().alias("t")).toDicts()[0].t;
    assertEqual(once, twice, "toTitleCase is idempotent");
});

test("Large string and 10k rows", () => {
    const large = "word ".repeat(1000).trim();
    const dfLarge = $df.dataFrame({ s: [large] });
    assertEqual(
        dfLarge.select($df.col("s").str.toTitleCase().alias("t")).toDicts()[0].t,
        "Word ".repeat(1000).trim(),
        "large string title cased"
    );

    const rows = Array.from({ length: 10000 }, (_, i) => `row ${i}`);
    const dfBig = $df.dataFrame({ s: rows });
    const res = dfBig.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res.length, 10000, "10k rows processed");
    assertEqual(res[0].t, "Row 0", "first row title cased");
    assertEqual(res[9999].t, "Row 9999", "last row title cased");
});

test("Acronyms", () => {
    const df = $df.dataFrame({ s: ["XMLParser", "HTTPServer"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Xml Parser", "XMLParser -> Xml Parser");
    assertEqual(res[1].t, "Http Server", "HTTPServer -> Http Server");
});

test("Leading and trailing delimiters", () => {
    const df = $df.dataFrame({ s: ["__hello_world__"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Hello World", "leading and trailing delimiters stripped");
});

test("Consecutive delimiters", () => {
    const df = $df.dataFrame({ s: ["hello___world---foo"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Hello World Foo", "consecutive delimiters collapsed");
});

test("RTL text", () => {
    const df = $df.dataFrame({ s: ["مرحبا بالعالم"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "مرحبا بالعالم", "RTL text preserved");
});

test("Null-byte in string", () => {
    const df = $df.dataFrame({ s: ["hello\x00world"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Hello World", "null byte acts as word boundary");
});

test("Single character", () => {
    const df = $df.dataFrame({ s: ["a", "Z"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "A", "single lowercase char uppercased");
    assertEqual(res[1].t, "Z", "single uppercase char preserved");
});

test("Single word", () => {
    const df = $df.dataFrame({ s: ["hello", "WORLD"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "Hello", "single lowercase word title cased");
    assertEqual(res[1].t, "World", "single uppercase word title cased");
});

test("Whitespace-only strings", () => {
    const df = $df.dataFrame({ s: ["   ", "\t\n"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertEqual(res[0].t, "", "spaces yield empty string");
    assertEqual(res[1].t, "", "tab and newline yield empty string");
});

test("Duplicate rows", () => {
    const df = $df.dataFrame({ s: ["hello world", "hello world", "foo bar", "hello world"] });
    const res = df.select($df.col("s").str.toTitleCase().alias("t")).toDicts();
    assertDeepEqual(
        res.map((r: any) => r.t),
        ["Hello World", "Hello World", "Foo Bar", "Hello World"],
        "duplicate rows title cased independently"
    );
});

test("withColumns() immutability check", () => {
    const df = $df.dataFrame({ s: ["hello world", "foo bar"] });
    const res = df.withColumns($df.col("s").str.toTitleCase().alias("t"));
    assertDeepEqual(res.toDicts().map((r: any) => r.t), ["Hello World", "Foo Bar"], "new column title cased");
    assertDeepEqual(df.toDicts().map((r: any) => r.s), ["hello world", "foo bar"], "original df values unchanged");
    assertEqual(df.columns.includes("t"), false, "original df does not gain new column");
});
