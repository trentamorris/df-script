import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic snake_case conversion", () => {
    const df = $df.dataFrame({ raw: ["hello_world"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorld", "toCamelCase basic snake_case");
});

test("Empty string", () => {
    const df = $df.dataFrame({ raw: [""] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "", "toCamelCase empty string");
});

test("Single character", () => {
    const df = $df.dataFrame({ raw: ["A", "z"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["a", "z"], "toCamelCase single char");
});

test("Single word", () => {
    const df = $df.dataFrame({ raw: ["Hello", "WORLD"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["hello", "world"], "toCamelCase single word");
});

test("Spaces delimiter", () => {
    const df = $df.dataFrame({ raw: ["Hello World Foo"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorldFoo", "toCamelCase spaces");
});

test("Hyphens delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello-world-foo"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorldFoo", "toCamelCase hyphens");
});

test("Underscores delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello_world_foo"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorldFoo", "toCamelCase underscores");
});

test("Dots delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello.world.foo"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorldFoo", "toCamelCase dots");
});

test("Slashes delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello/world/foo"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorldFoo", "toCamelCase slashes");
});

test("Mixed delimiters", () => {
    const df = $df.dataFrame({ raw: ["hello_world-foo.bar/baz qux"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorldFooBarBazQux", "toCamelCase mixed delimiters");
});

test("Consecutive delimiters", () => {
    const df = $df.dataFrame({ raw: ["hello___world---foo   bar"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorldFooBar", "toCamelCase consecutive delimiters");
});

test("Leading and trailing delimiters", () => {
    const df = $df.dataFrame({ raw: ["__hello_world__"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorld", "toCamelCase leading/trailing delimiters");
});

test("Acronyms", () => {
    const df = $df.dataFrame({ raw: ["XMLParser", "HTTPServer"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["xmlParser", "httpServer"], "toCamelCase acronyms");
});

test("Digits", () => {
    const df = $df.dataFrame({ raw: ["foo2Bar", "v2_api"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["foo2Bar", "v2Api"], "toCamelCase digits");
});

test("Existing target case is idempotent", () => {
    const df = $df.dataFrame({ raw: ["alreadyCamelCase"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "alreadyCamelCase", "toCamelCase idempotent");
});

test("Null and undefined values", () => {
    const df = $df.dataFrame({ raw: ["hello_world", null, undefined] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["helloWorld", null, null], "toCamelCase null/undefined");
});

test("All-null column", () => {
    const df = $df.dataFrame({ raw: [null, null] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [null, null], "toCamelCase all-null");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ raw: [] as string[] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 0, "toCamelCase 0-row DF");
});

test("Unicode accented characters", () => {
    const df = $df.dataFrame({ raw: ["café_au_lait", "ÜBER_TEST"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["caféAuLait", "überTest"], "toCamelCase unicode");
});

test("Emoji characters", () => {
    const df = $df.dataFrame({ raw: ["🚀_launch_party"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(typeof res[0].c, "string", "toCamelCase emoji returns string");
    assertEqual(res[0].c, "launchParty", "toCamelCase emoji stripped as non-word");
});

test("RTL text", () => {
    const df = $df.dataFrame({ raw: ["مرحبا_بالعالم"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "مرحبابالعالم", "toCamelCase RTL");
});

test("Null-byte in string", () => {
    const df = $df.dataFrame({ raw: ["hello\0world"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, "helloWorld", "toCamelCase null-byte acts as separator");
});

test("ObjectType coercion", () => {
    const df = $df.dataFrame({ raw: [123, true, "foo_bar"] as any[] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["123", "true", "fooBar"], "toCamelCase ObjectType coercion");
});

test("Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ raw: ["hello_world"] });
    const out = df.select([$df.col("raw").str.toCamelCase().alias("c")]);
    assertEqual(out.schema.c.name, "Utf8", "toCamelCase schema dtype is Utf8");
});

test("$df.lit() literal expression", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.lit("hello_world").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["helloWorld"], "toCamelCase lit()");
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ raw: ["a_b", "c_d", "e_f", "g_h"] });
    const res = df.slice(1, 3).select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["cD", "eF"], "toCamelCase slice(1, 3)");
});

test("Empty slice / filter", () => {
    const df = $df.dataFrame({ raw: ["a_b", "c_d"] });
    const res = df.slice(0, 0).select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 0, "toCamelCase empty slice");
});

test("Default unaliased column name", () => {
    const df = $df.dataFrame({ raw: ["hello_world"] });
    const out = df.select([$df.col("raw").str.toCamelCase()]);
    assertEqual(out.columns[0], "raw", "toCamelCase default column name");
});

test("Discriminating filter()", () => {
    const df = $df.dataFrame({ raw: ["foo_bar", "baz_qux", "foo bar"] });
    const res = df.filter($df.col("raw").str.toCamelCase().eq("fooBar")).toDicts() as any[];
    assertEqual(res.length, 2, "toCamelCase filter length");
    assertDeepEqual(res.map(r => r.raw), ["foo_bar", "foo bar"], "toCamelCase filter rows");
});

test("groupBy().agg() with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b"],
        raw: ["one_two", "three_four", "five_six"]
    });
    const res = df.groupBy("g")
        .agg($df.col("raw").str.toCamelCase().first().alias("firstC"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), ["a", "b"], "toCamelCase groupBy keys");
    assertDeepEqual(res.map(r => r.firstC), ["threeFour", "oneTwo"], "toCamelCase groupBy agg");
});

test(".over(\"g\") window function", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b"],
        raw: ["first_item", "second_item", "only_item"]
    });
    const res = df.withColumns(
        $df.col("raw").str.toCamelCase().first().over("g").alias("w")
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.w), ["firstItem", "firstItem", "onlyItem"], "toCamelCase over()");
});

test(".arr.eval() with inner nulls, empty array, outer null", () => {
    const df = $df.dataFrame({
        arr: [["hello_world", null, "foo-bar"], [], null] as any[]
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().str.toCamelCase()).alias("out")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].out, ["helloWorld", null, "fooBar"], "toCamelCase arr.eval inner nulls");
    assertDeepEqual(res[1].out, [], "toCamelCase arr.eval empty array");
    assertEqual(res[2].out, null, "toCamelCase arr.eval outer null");
});

test("Immutability of original DataFrame", () => {
    const df = $df.dataFrame({ raw: ["hello_world"] });
    const _out = df.withColumns($df.col("raw").str.toCamelCase().alias("c"));
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].raw, "hello_world", "toCamelCase immutability value");
    assert(orig[0].c === undefined, "toCamelCase immutability no extra col");
});

test("Duplicate rows", () => {
    const df = $df.dataFrame({ raw: ["foo_bar", "foo_bar", "baz_qux"] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), ["fooBar", "fooBar", "bazQux"], "toCamelCase duplicates");
});

test("Large string", () => {
    const parts = Array.from({ length: 500 }, (_, i) => `word${i}`);
    const big = parts.join("_");
    const expected = parts.map((p, i) => (i === 0 ? p.toLowerCase() : p[0].toUpperCase() + p.slice(1).toLowerCase())).join("");
    const df = $df.dataFrame({ raw: [big] });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, expected, "toCamelCase large string");
});

test("10k rows", () => {
    const rows = Array.from({ length: 10000 }, (_, i) => `item_${i}_name`);
    const df = $df.dataFrame({ raw: rows });
    const res = df.select([$df.col("raw").str.toCamelCase().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 10000, "toCamelCase 10k length");
    assertEqual(res[0].c, "item0Name", "toCamelCase 10k first");
    assertEqual(res[9999].c, "item9999Name", "toCamelCase 10k last");
});
