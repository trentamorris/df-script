import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/toKebabCase.test.ts...");

/** 1. Basic snake_case conversion */
test("1. Basic snake_case conversion", () => {
    const df = $df.dataFrame({ raw: ["hello_world"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world", "toKebabCase basic snake_case");
});

/** 2. Empty string */
test("2. Empty string", () => {
    const df = $df.dataFrame({ raw: [""] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "", "toKebabCase empty string");
});

/** 3. Single character */
test("3. Single character", () => {
    const df = $df.dataFrame({ raw: ["A", "z"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["a", "z"], "toKebabCase single char");
});

/** 4. Single word */
test("4. Single word", () => {
    const df = $df.dataFrame({ raw: ["Hello", "WORLD"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["hello", "world"], "toKebabCase single word");
});

/** 5. Spaces delimiter */
test("5. Spaces delimiter", () => {
    const df = $df.dataFrame({ raw: ["Hello World Foo"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world-foo", "toKebabCase spaces");
});

/** 6. Hyphens delimiter */
test("6. Hyphens delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello-world-foo"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world-foo", "toKebabCase hyphens");
});

/** 7. Underscores delimiter */
test("7. Underscores delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello_world_foo"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world-foo", "toKebabCase underscores");
});

/** 8. Dots delimiter */
test("8. Dots delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello.world.foo"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world-foo", "toKebabCase dots");
});

/** 9. Slashes delimiter */
test("9. Slashes delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello/world/foo"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world-foo", "toKebabCase slashes");
});

/** 10. Mixed delimiters */
test("10. Mixed delimiters", () => {
    const df = $df.dataFrame({ raw: ["hello_world-foo.bar/baz qux"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world-foo-bar-baz-qux", "toKebabCase mixed delimiters");
});

/** 11. Consecutive delimiters */
test("11. Consecutive delimiters", () => {
    const df = $df.dataFrame({ raw: ["hello___world---foo   bar"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world-foo-bar", "toKebabCase consecutive delimiters");
});

/** 12. Leading and trailing delimiters */
test("12. Leading and trailing delimiters", () => {
    const df = $df.dataFrame({ raw: ["__hello_world__"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world", "toKebabCase leading/trailing delimiters");
});

/** 13. Acronyms */
test("13. Acronyms", () => {
    const df = $df.dataFrame({ raw: ["XMLParser", "HTTPServer"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["xml-parser", "http-server"], "toKebabCase acronyms");
});

/** 14. Digits */
test("14. Digits", () => {
    const df = $df.dataFrame({ raw: ["foo2Bar", "v2_api"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["foo-2-bar", "v-2-api"], "toKebabCase digits");
});

/** 15. Existing target case is idempotent */
test("15. Existing target case is idempotent", () => {
    const df = $df.dataFrame({ raw: ["already-kebab-case"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "already-kebab-case", "toKebabCase idempotent");
});

/** 16. Null and undefined values */
test("16. Null and undefined values", () => {
    const df = $df.dataFrame({ raw: ["hello_world", null, undefined] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["hello-world", null, null], "toKebabCase null/undefined");
});

/** 17. All-null column */
test("17. All-null column", () => {
    const df = $df.dataFrame({ raw: [null, null] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), [null, null], "toKebabCase all-null");
});

/** 18. 0-row DataFrame */
test("18. 0-row DataFrame", () => {
    const df = $df.dataFrame({ raw: [] as string[] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res.length, 0, "toKebabCase 0-row DF");
});

/** 19. Unicode accented characters */
test("19. Unicode accented characters", () => {
    const df = $df.dataFrame({ raw: ["café_au_lait", "ÜBER_TEST"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["café-au-lait", "über-test"], "toKebabCase unicode");
});

/** 20. Emoji characters */
test("20. Emoji characters", () => {
    const df = $df.dataFrame({ raw: ["🚀_launch_party"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "launch-party", "toKebabCase emoji stripped as non-word");
});

/** 21. RTL text */
test("21. RTL text", () => {
    const df = $df.dataFrame({ raw: ["مرحبا_بالعالم"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "مرحبا-بالعالم", "toKebabCase RTL");
});

/** 22. Null-byte in string */
test("22. Null-byte in string", () => {
    const df = $df.dataFrame({ raw: ["hello\0world"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, "hello-world", "toKebabCase null-byte acts as separator");
});

/** 23. ObjectType coercion */
test("23. ObjectType coercion", () => {
    const df = $df.dataFrame({ raw: [123, true, "foo_bar"] as any[] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["123", "true", "foo-bar"], "toKebabCase ObjectType coercion");
});

/** 24. Schema dtype is Utf8 */
test("24. Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ raw: ["hello_world"] });
    const out = df.select([$df.col("raw").str.toKebabCase().alias("k")]);
    assertEqual(out.schema.k.name, "Utf8", "toKebabCase schema dtype is Utf8");
});

/** 25. $df.lit() literal expression */
test("25. $df.lit() literal expression", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.lit("hello_world").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["hello-world"], "toKebabCase lit()");
});

/** 26. df.slice(1, 3) */
test("26. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ raw: ["a_b", "c_d", "e_f", "g_h"] });
    const res = df.slice(1, 3).select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["c-d", "e-f"], "toKebabCase slice(1, 3)");
});

/** 27. Empty slice / filter */
test("27. Empty slice / filter", () => {
    const df = $df.dataFrame({ raw: ["a_b", "c_d"] });
    const res = df.slice(0, 0).select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res.length, 0, "toKebabCase empty slice");
});

/** 28. Default unaliased column name */
test("28. Default unaliased column name", () => {
    const df = $df.dataFrame({ raw: ["hello_world"] });
    const out = df.select([$df.col("raw").str.toKebabCase()]);
    assertEqual(out.columns[0], "raw", "toKebabCase default column name");
});

/** 29. Discriminating filter() */
test("29. Discriminating filter()", () => {
    const df = $df.dataFrame({ raw: ["foo_bar", "baz_qux", "foo bar"] });
    const res = df.filter($df.col("raw").str.toKebabCase().eq("foo-bar")).toDicts() as any[];
    assertEqual(res.length, 2, "toKebabCase filter length");
    assertDeepEqual(res.map(r => r.raw), ["foo_bar", "foo bar"], "toKebabCase filter rows");
});

/** 30. groupBy().agg() with .sort({ by: "g" }) */
test("30. groupBy().agg() with .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b"],
        raw: ["one_two", "three_four", "five_six"]
    });
    const res = df.groupBy("g")
        .agg($df.col("raw").str.toKebabCase().first().alias("firstK"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), ["a", "b"], "toKebabCase groupBy keys");
    assertDeepEqual(res.map(r => r.firstK), ["three-four", "one-two"], "toKebabCase groupBy agg");
});

/** 31. .over("g") window function */
test("31. .over(\"g\") window function", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b"],
        raw: ["first_item", "second_item", "only_item"]
    });
    const res = df.withColumns(
        $df.col("raw").str.toKebabCase().first().over("g").alias("w")
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.w), ["first-item", "first-item", "only-item"], "toKebabCase over()");
});

/** 32. .arr.eval() with inner nulls, empty array, outer null */
test("32. .arr.eval() with inner nulls, empty array, outer null", () => {
    const df = $df.dataFrame({
        arr: [["hello_world", null, "fooBar"], [], null] as any[]
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().str.toKebabCase()).alias("out")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].out, ["hello-world", null, "foo-bar"], "toKebabCase arr.eval inner nulls");
    assertDeepEqual(res[1].out, [], "toKebabCase arr.eval empty array");
    assertEqual(res[2].out, null, "toKebabCase arr.eval outer null");
});

/** 33. Immutability of original DataFrame */
test("33. Immutability of original DataFrame", () => {
    const df = $df.dataFrame({ raw: ["hello_world"] });
    const _out = df.withColumns($df.col("raw").str.toKebabCase().alias("k"));
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].raw, "hello_world", "toKebabCase immutability value");
    assert(orig[0].k === undefined, "toKebabCase immutability no extra col");
});

/** 34. Duplicate rows */
test("34. Duplicate rows", () => {
    const df = $df.dataFrame({ raw: ["foo_bar", "foo_bar", "baz_qux"] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.k), ["foo-bar", "foo-bar", "baz-qux"], "toKebabCase duplicates");
});

/** 35. Large string */
test("35. Large string", () => {
    const parts = Array.from({ length: 500 }, (_, i) => `word${i}`);
    const big = parts.join("_");
    const expected = Array.from({ length: 500 }, (_, i) => `word-${i}`).join("-");
    const df = $df.dataFrame({ raw: [big] });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, expected, "toKebabCase large string");
});

/** 36. 10k rows */
test("36. 10k rows", () => {
    const rows = Array.from({ length: 10000 }, (_, i) => `item_${i}_name`);
    const df = $df.dataFrame({ raw: rows });
    const res = df.select([$df.col("raw").str.toKebabCase().alias("k")]).toDicts() as any[];
    assertEqual(res.length, 10000, "toKebabCase 10k length");
    assertEqual(res[0].k, "item-0-name", "toKebabCase 10k first");
    assertEqual(res[9999].k, "item-9999-name", "toKebabCase 10k last");
});
