import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/toSnakeCase.test.ts...");

/** 1. Basic PascalCase conversion */
test("1. Basic PascalCase conversion", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world", "toSnakeCase basic PascalCase");
});

/** 2. Empty string */
test("2. Empty string", () => {
    const df = $df.dataFrame({ raw: [""] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "", "toSnakeCase empty string");
});

/** 3. Single character */
test("3. Single character", () => {
    const df = $df.dataFrame({ raw: ["A", "z"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["a", "z"], "toSnakeCase single char");
});

/** 4. Single word */
test("4. Single word", () => {
    const df = $df.dataFrame({ raw: ["Hello", "WORLD"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["hello", "world"], "toSnakeCase single word");
});

/** 5. Spaces delimiter */
test("5. Spaces delimiter", () => {
    const df = $df.dataFrame({ raw: ["Hello World Foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase spaces");
});

/** 6. Hyphens delimiter */
test("6. Hyphens delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello-world-foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase hyphens");
});

/** 7. Underscores delimiter */
test("7. Underscores delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello_world_foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase underscores");
});

/** 8. Dots delimiter */
test("8. Dots delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello.world.foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase dots");
});

/** 9. Slashes delimiter */
test("9. Slashes delimiter", () => {
    const df = $df.dataFrame({ raw: ["hello/world/foo"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo", "toSnakeCase slashes");
});

/** 10. Mixed delimiters */
test("10. Mixed delimiters", () => {
    const df = $df.dataFrame({ raw: ["hello_world-foo.bar/baz qux"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo_bar_baz_qux", "toSnakeCase mixed delimiters");
});

/** 11. Consecutive delimiters */
test("11. Consecutive delimiters", () => {
    const df = $df.dataFrame({ raw: ["hello___world---foo   bar"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world_foo_bar", "toSnakeCase consecutive delimiters");
});

/** 12. Leading and trailing delimiters */
test("12. Leading and trailing delimiters", () => {
    const df = $df.dataFrame({ raw: ["--hello-world--"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world", "toSnakeCase leading/trailing delimiters");
});

/** 13. Acronyms */
test("13. Acronyms", () => {
    const df = $df.dataFrame({ raw: ["XMLParser", "HTTPServer"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["xml_parser", "http_server"], "toSnakeCase acronyms");
});

/** 14. Digits */
test("14. Digits", () => {
    const df = $df.dataFrame({ raw: ["foo2Bar", "v2_api"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["foo_2_bar", "v_2_api"], "toSnakeCase digits");
});

/** 15. Existing target case is idempotent */
test("15. Existing target case is idempotent", () => {
    const df = $df.dataFrame({ raw: ["already_snake_case"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "already_snake_case", "toSnakeCase idempotent");
});

/** 16. Null and undefined values */
test("16. Null and undefined values", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld", null, undefined] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["hello_world", null, null], "toSnakeCase null/undefined");
});

/** 17. All-null column */
test("17. All-null column", () => {
    const df = $df.dataFrame({ raw: [null, null] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [null, null], "toSnakeCase all-null");
});

/** 18. 0-row DataFrame */
test("18. 0-row DataFrame", () => {
    const df = $df.dataFrame({ raw: [] as string[] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 0, "toSnakeCase 0-row DF");
});

/** 19. Unicode accented characters */
test("19. Unicode accented characters", () => {
    const df = $df.dataFrame({ raw: ["caféAuLait", "ÜBER-TEST"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["café_au_lait", "über_test"], "toSnakeCase unicode");
});

/** 20. Emoji characters */
test("20. Emoji characters", () => {
    const df = $df.dataFrame({ raw: ["🚀_launch_party"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "launch_party", "toSnakeCase emoji stripped as non-word");
});

/** 21. RTL text */
test("21. RTL text", () => {
    const df = $df.dataFrame({ raw: ["مرحبا-بالعالم"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "مرحبا_بالعالم", "toSnakeCase RTL");
});

/** 22. Null-byte in string */
test("22. Null-byte in string", () => {
    const df = $df.dataFrame({ raw: ["hello\0world"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, "hello_world", "toSnakeCase null-byte acts as separator");
});

/** 23. ObjectType coercion */
test("23. ObjectType coercion", () => {
    const df = $df.dataFrame({ raw: [123, true, "fooBar"] as any[] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["123", "true", "foo_bar"], "toSnakeCase ObjectType coercion");
});

/** 24. Schema dtype is Utf8 */
test("24. Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld"] });
    const out = df.select([$df.col("raw").str.toSnakeCase().alias("s")]);
    assertEqual(out.schema.s.name, "Utf8", "toSnakeCase schema dtype is Utf8");
});

/** 25. $df.lit() literal expression */
test("25. $df.lit() literal expression", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.lit("HelloWorld").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["hello_world"], "toSnakeCase lit()");
});

/** 26. df.slice(1, 3) */
test("26. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ raw: ["aB", "cD", "eF", "gH"] });
    const res = df.slice(1, 3).select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["c_d", "e_f"], "toSnakeCase slice(1, 3)");
});

/** 27. Empty slice / filter */
test("27. Empty slice / filter", () => {
    const df = $df.dataFrame({ raw: ["aB", "cD"] });
    const res = df.slice(0, 0).select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 0, "toSnakeCase empty slice");
});

/** 28. Default unaliased column name */
test("28. Default unaliased column name", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld"] });
    const out = df.select([$df.col("raw").str.toSnakeCase()]);
    assertEqual(out.columns[0], "raw", "toSnakeCase default column name");
});

/** 29. Discriminating filter() */
test("29. Discriminating filter()", () => {
    const df = $df.dataFrame({ raw: ["fooBar", "bazQux", "foo bar"] });
    const res = df.filter($df.col("raw").str.toSnakeCase().eq("foo_bar")).toDicts() as any[];
    assertEqual(res.length, 2, "toSnakeCase filter length");
    assertDeepEqual(res.map(r => r.raw), ["fooBar", "foo bar"], "toSnakeCase filter rows");
});

/** 30. groupBy().agg() with .sort({ by: "g" }) */
test("30. groupBy().agg() with .sort({ by: \"g\" })", () => {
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

/** 31. .over("g") window function */
test("31. .over(\"g\") window function", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b"],
        raw: ["firstItem", "secondItem", "onlyItem"]
    });
    const res = df.withColumns(
        $df.col("raw").str.toSnakeCase().first().over("g").alias("w")
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.w), ["first_item", "first_item", "only_item"], "toSnakeCase over()");
});

/** 32. .arr.eval() with inner nulls, empty array, outer null */
test("32. .arr.eval() with inner nulls, empty array, outer null", () => {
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

/** 33. Immutability of original DataFrame */
test("33. Immutability of original DataFrame", () => {
    const df = $df.dataFrame({ raw: ["HelloWorld"] });
    const _out = df.withColumns($df.col("raw").str.toSnakeCase().alias("s"));
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].raw, "HelloWorld", "toSnakeCase immutability value");
    assert(orig[0].s === undefined, "toSnakeCase immutability no extra col");
});

/** 34. Duplicate rows */
test("34. Duplicate rows", () => {
    const df = $df.dataFrame({ raw: ["fooBar", "fooBar", "bazQux"] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), ["foo_bar", "foo_bar", "baz_qux"], "toSnakeCase duplicates");
});

/** 35. Large string */
test("35. Large string", () => {
    const parts = Array.from({ length: 500 }, (_, i) => `word${i}`);
    const big = parts.join("-");
    const expected = Array.from({ length: 500 }, (_, i) => `word_${i}`).join("_");
    const df = $df.dataFrame({ raw: [big] });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, expected, "toSnakeCase large string");
});

/** 36. 10k rows */
test("36. 10k rows", () => {
    const rows = Array.from({ length: 10000 }, (_, i) => `item-${i}-name`);
    const df = $df.dataFrame({ raw: rows });
    const res = df.select([$df.col("raw").str.toSnakeCase().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 10000, "toSnakeCase 10k length");
    assertEqual(res[0].s, "item_0_name", "toSnakeCase 10k first");
    assertEqual(res[9999].s, "item_9999_name", "toSnakeCase 10k last");
});
