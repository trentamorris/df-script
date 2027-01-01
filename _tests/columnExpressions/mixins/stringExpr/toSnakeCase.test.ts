import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic PascalCase conversion", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world", "toSnakeCase basic PascalCase");
});

test("Empty string", () => {
    const df = $df.dataFrame({ raw: [""] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "", "toSnakeCase empty string");
});

test("Single character", () => {
    const df = $df.dataFrame({ raw: ["A", "z"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["a", "z"], "toSnakeCase single char");
});

test("Single word", () => {
    const df = $df.dataFrame({ raw: ["Hello", "WORLD"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["hello", "world"], "toSnakeCase single word");
});

test("Spaces delimiter", () => {
    const df = $df.dataFrame({ raw: ["Hello World Foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase spaces");
});

test("Hyphens delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello-world-foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase hyphens");
});

test("Underscores delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello_world_foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase underscores");
});

test("Dots delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello.world.foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase dots");
});

test("Slashes delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello/world/foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase slashes");
});

test("Mixed delimiters", () => {
    const df = $df.dataFrame({ raw: ["hello_world-foo.bar/baz qux"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo_bar_baz_qux", "toSnakeCase mixed delimiters");
});

test("Consecutive delimiters", () => {
    const df = $df.dataFrame({ raw: ["hello___world---foo   bar"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo_bar", "toSnakeCase consecutive delimiters");
});

test("Leading and trailing delimiters", () => {
    const df = $df.dataFrame({ raw: ["--hello-world--"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world", "toSnakeCase leading/trailing delimiters");
});

test("Acronyms", () => {
    const df = $df.dataFrame({ raw: ["XMLParser", "HTTPServer"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["xml_parser", "http_server"], "toSnakeCase acronyms");
});

test("Digits", () => {
    const df = $df.dataFrame({ raw: ["foo2Bar", "v2_api"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["foo_2_bar", "v_2_api"], "toSnakeCase digits");
});

test("Existing target case is idempotent", () => {
    const df = $df.dataFrame({ raw: ["already_snake_case"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "already_snake_case", "toSnakeCase idempotent");
});

test("Null and undefined values", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld", null, undefined] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["hello_world", null, null], "toSnakeCase null/undefined");
});

test("All-null column", () => {
    const df = $df.dataFrame({ raw: [null, null] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [null, null], "toSnakeCase all-null");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ raw: [] as string[] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 0, "toSnakeCase 0-row DF");
});

test("Unicode accented characters", () => {
    const df = $df.dataFrame({ raw: ["caféAuLait", "ÜBER-TEST"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["café_au_lait", "über_test"], "toSnakeCase unicode");
});

test("Emoji characters", () => {
    const df = $df.dataFrame({ raw: ["🚀_launch_party"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "launch_party", "toSnakeCase emoji stripped as non-word");
});

test("RTL text", () => {
    const df = $df.dataFrame({ raw: ["مرحبا-بالعالم"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "مرحبا_بالعالم", "toSnakeCase RTL");
});

test("Null-byte in string", () => {
    const df = $df.dataFrame({ raw: ["hello\0world"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world", "toSnakeCase null-byte acts as separator");
});

test("ObjectType coercion", () => {
    const df = $df.dataFrame({ raw: [123, true, "fooBar"] as any[] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["123", "true", "foo_bar"], "toSnakeCase ObjectType coercion");
});

test("Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld"] });
    const out = df.select([$df.col("raw").str.toSnakeCase().alias("s")]);
    assertEqual(out.schema.s.name, "Utf8", "toSnakeCase schema dtype is Utf8");
});

test("$df.lit() literal expression", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.lit("HelloWorld").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["hello_world"], "toSnakeCase lit()");
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ raw: ["aB", "cD", "eF", "gH"] });
    const res = df.slice(1, 3).select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["c_d", "e_f"], "toSnakeCase slice(1, 3)");
});

test("Empty slice / filter", () => {
    const df = $df.dataFrame({ raw: ["aB", "cD"] });
    const res = df.slice(0, 0).select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 0, "toSnakeCase empty slice");
});

test("Default unaliased column name", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld"] });
    const out = df.select([$df.col("raw").str.toSnakeCase()]);
    assertEqual(out.columns[0], "raw", "toSnakeCase default column name");
});

test("Discriminating filter()", () => {
    const df = $df.dataFrame({ raw: ["fooBar", "bazQux", "foo bar"] });
    const res = df.filter($df.col("raw").str.toSnakeCase().eq("foo_bar")).toDicts() as any[];
    assertEqual(res.length, 2, "toSnakeCase filter length");
    assertDeepEqual(res.map(r => r.raw), ["fooBar", "foo bar"], "toSnakeCase filter rows");
});

test("groupBy().agg() with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b"],
        raw: ["oneTwo", "threeFour", "fiveSix"]
    });
    const res = df.groupBy("g")
        .agg($df.col("raw").str.toSnakeCase().first().alias("firstS"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), ["a", "b"], "toSnakeCase groupBy keys");
    assertDeepEqual(res.map(r => r.firstS), ["three_four", "one_two"], "toSnakeCase groupBy agg");
});

test(".over(\"g\") window function", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b"],
        raw: ["firstItem", "secondItem", "onlyItem"]
    });
    const res = df.withColumns(
        $df.col("raw").str.toSnakeCase().first().over("g").alias("w")
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.w), ["first_item", "first_item", "only_item"], "toSnakeCase over()");
});

test(".arr.eval() with inner nulls, empty array, outer null", () => {
    const df = $df.dataFrame({
        arr: [["HelloWorld", null, "foo-bar"], [], null] as any[]
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().str.toSnakeCase()).alias("out")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].out, ["hello_world", null, "foo_bar"], "toSnakeCase arr.eval inner nulls");
    assertDeepEqual(res[1].out, [], "toSnakeCase arr.eval empty array");
    assertEqual(res[2].out, null, "toSnakeCase arr.eval outer null");
});

test("Immutability of original DataFrame", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld"] });
    const _out = df.withColumns($df.col("raw").str.toSnakeCase().alias("s"));
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].raw, "HelloWorld", "toSnakeCase immutability value");
    assert(orig[0].s === undefined, "toSnakeCase immutability no extra col");
});

test("Duplicate rows", () => {
    const df = $df.dataFrame({ raw: ["fooBar", "fooBar", "bazQux"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["foo_bar", "foo_bar", "baz_qux"], "toSnakeCase duplicates");
});

test("Large string", () => {
    const parts = Array.from({ length: 500 }, (_, i) => `word${i}`);
    const big = parts.join("-");
    const expected = Array.from({ length: 500 }, (_, i) => `word_${i}`).join("_");
    const df = $df.dataFrame({ raw: [big] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, expected, "toSnakeCase large string");
});

test("10k rows", () => {
    const rows = Array.from({ length: 10000 }, (_, i) => `item-${i}-name`);
    const df = $df.dataFrame({ raw: rows });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 10000, "toSnakeCase 10k length");
    assertEqual(res[0].s, "item_0_name", "toSnakeCase 10k first");
    assertEqual(res[9999].s, "item_9999_name", "toSnakeCase 10k last");
});
