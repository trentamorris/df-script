import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/toLowerCase.test.ts...");

/** 1. Basic uppercase to lowercase */
test("1. Basic uppercase to lowercase", () => {
    const df = $df.dataFrame({ s: ["HELLO", "WORLD"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "hello", "HELLO -> hello");
    assertEqual(res[1].l, "world", "WORLD -> world");
});

/** 2. Empty string */
test("2. Empty string", () => {
    const df = $df.dataFrame({ s: [""] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "", "empty string unchanged");
});

/** 3. Already lowercase */
test("3. Already lowercase", () => {
    const df = $df.dataFrame({ s: ["already lower"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "already lower", "already lowercase unchanged");
});

/** 4. Mixed case */
test("4. Mixed case", () => {
    const df = $df.dataFrame({ s: ["HeLLo WoRLd"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "hello world", "mixed case lowered");
});

/** 5. Digits and punctuation */
test("5. Digits and punctuation", () => {
    const df = $df.dataFrame({ s: ["ABC-123!@#_XYZ"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "abc-123!@#_xyz", "digits and punctuation preserved");
});

/** 6. Unicode accented characters */
test("6. Unicode accented characters", () => {
    const df = $df.dataFrame({ s: ["CAFÉ", "ÜBER", "NAÏVE"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "café", "CAFÉ -> café");
    assertEqual(res[1].l, "über", "ÜBER -> über");
    assertEqual(res[2].l, "naïve", "NAÏVE -> naïve");
});

/** 7. German eszett and Greek sigma */
test("7. German eszett and Greek sigma", () => {
    const df = $df.dataFrame({ s: ["ẞ", "ΣΟΦΌΣ", "Σ"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "ß", "ẞ -> ß");
    assertEqual(res[1].l, "σοφός", "ΣΟΦΌΣ -> σοφός (final sigma)");
    assertEqual(res[2].l, "σ", "Σ -> σ");
});

/** 8. Emoji, surrogates, RTL, and null byte */
test("8. Emoji, surrogates, RTL, and null byte", () => {
    const df = $df.dataFrame({ s: ["😀ABC", "مرحباX", "A\0B"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "😀abc", "emoji preserved");
    assertEqual(res[1].l, "مرحباx", "RTL preserved");
    assertEqual(res[2].l, "a\0b", "null byte preserved");
});

/** 9. Null and undefined handling */
test("9. Null and undefined handling", () => {
    const df = $df.dataFrame({ s: ["HI", null, undefined] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "hi", "non-null lowered");
    assertEqual(res[1].l, null, "null preserved");
    assertEqual(res[2].l, null, "undefined becomes null");
});

/** 10. All-null column */
test("10. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertDeepEqual(res.map((r: any) => r.l), [null, null], "all-null stays null");
});

/** 11. Zero-row DataFrame */
test("11. Zero-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l"));
    assertEqual(res.height, 0, "0-row height is 0");
});

/** 12. ObjectType coercion */
test("12. ObjectType coercion", () => {
    const df = $df.dataFrame({ s: [123, true, { toString: () => "OBJ" }] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "123", "number coerced");
    assertEqual(res[1].l, "true", "boolean coerced");
    assertEqual(res[2].l, "obj", "object toString coerced and lowered");
});

/** 13. Schema dtype is Utf8 */
test("13. Schema dtype is Utf8", () => {
    const df = $df.dataFrame({ s: ["ABC"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l"));
    assertEqual(res.schema.l, $df.Utf8, "schema dtype should be Utf8");
});

/** 14. Literal expression $df.lit() */
test("14. Literal expression $df.lit()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select($df.lit("HELLO").str.toLowerCase().alias("l")).toDicts();
    assertDeepEqual(res.map((r: any) => r.l), ["hello"], "lit lowered to 1-row scalar");
});

/** 15. df.slice(1, 3) */
test("15. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["A", "B", "C", "D"] });
    const res = df.slice(1, 3).select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertDeepEqual(res.map((r: any) => r.l), ["b", "c"], "slice(1, 3) lowered");
});

/** 16. Empty slice and empty filter */
test("16. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ s: ["A", "B"] });
    const sRes = df.slice(0, 0).select($df.col("s").str.toLowerCase().alias("l"));
    const fRes = df.filter($df.col("s").eq("NO_MATCH")).select($df.col("s").str.toLowerCase().alias("l"));
    assertEqual(sRes.height, 0, "empty slice height 0");
    assertEqual(fRes.height, 0, "empty filter height 0");
});

/** 17. Default unaliased column name */
test("17. Default unaliased column name", () => {
    const df = $df.dataFrame({ s: ["HI"] });
    const res = df.select($df.col("s").str.toLowerCase());
    assertEqual(res.columns[0], "s", "default column name preserved as s");
    assertEqual(res.toDicts()[0].s, "hi", "value lowered");
});

/** 18. Discriminating filter */
test("18. Discriminating filter", () => {
    const df = $df.dataFrame({ s: ["Foo", "BAR", "foo", "BAZ"] });
    const res = df.filter($df.col("s").str.toLowerCase().eq("foo")).toDicts();
    assertEqual(res.length, 2, "filter matched 2 rows");
    assertDeepEqual(res.map((r: any) => r.s), ["Foo", "foo"], "matched Foo and foo");
});

/** 19. groupBy().agg() + .sort({ by: "g" }) */
test("19. groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["HI", "WORLD", "OK"] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toLowerCase().first().alias("first_l"))
        .sort({ by: "g" })
        .toDicts();
    assertDeepEqual(res.map((r: any) => r.g), ["a", "b"], "sorted group keys");
    assertDeepEqual(res.map((r: any) => r.first_l), ["world", "hi"], "grouped first lowered");
});

/** 20. Window .over("g") */
test("20. Window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["X", "Y", "Z"] });
    const res = df.select($df.col("s").str.toLowerCase().first().over("g").alias("w")).toDicts();
    assertDeepEqual(res.map((r: any) => r.w), ["x", "x", "z"], "window over g");
});

/** 21. .arr.eval() with inner nulls, empty array, and outer null */
test("21. .arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ arr: [["HI", null, "BYE"], [], null] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.toLowerCase()).alias("out")).toDicts();
    assertDeepEqual(res[0].out, ["hi", null, "bye"], "inner strings lowered and inner null preserved");
    assertDeepEqual(res[1].out, [], "empty array preserved");
    assertEqual(res[2].out, null, "outer null preserved");
});

/** 22. Immutability */
test("22. Immutability", () => {
    const df = $df.dataFrame({ s: ["ABC"] });
    df.select($df.col("s").str.toLowerCase().alias("l"));
    assertEqual(df.toDicts()[0].s, "ABC", "original df unchanged");
});

/** 23. Idempotency */
test("23. Idempotency", () => {
    const df = $df.dataFrame({ s: ["HeLLo"] });
    const once = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts()[0].l;
    const twice = df.select($df.col("s").str.toLowerCase().str.toLowerCase().alias("l")).toDicts()[0].l;
    assertEqual(once, twice, "toLowerCase is idempotent");
});

/** 24. Large string and 10k rows */
test("24. Large string and 10k rows", () => {
    const large = "A".repeat(10000);
    const dfLarge = $df.dataFrame({ s: [large] });
    assertEqual(dfLarge.select($df.col("s").str.toLowerCase().alias("l")).toDicts()[0].l, "a".repeat(10000), "large string lowered");

    const rows = Array.from({ length: 10000 }, (_, i) => `ROW_${i}`);
    const dfBig = $df.dataFrame({ s: rows });
    const res = dfBig.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res.length, 10000, "10k rows processed");
    assertEqual(res[0].l, "row_0", "first row lowered");
    assertEqual(res[9999].l, "row_9999", "last row lowered");
});

/** 25. Whitespace-only strings */
test("25. Whitespace-only strings", () => {
    const df = $df.dataFrame({ s: ["   ", "\t\n"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertEqual(res[0].l, "   ", "spaces preserved");
    assertEqual(res[1].l, "\t\n", "tab and newline preserved");
});

/** 26. Duplicate rows */
test("26. Duplicate rows", () => {
    const df = $df.dataFrame({ s: ["ABC", "ABC", "XYZ", "ABC"] });
    const res = df.select($df.col("s").str.toLowerCase().alias("l")).toDicts();
    assertDeepEqual(res.map((r: any) => r.l), ["abc", "abc", "xyz", "abc"], "duplicate rows lowered independently");
});

/** 27. withColumns() immutability check */
test("27. withColumns() immutability check", () => {
    const df = $df.dataFrame({ s: ["HELLO", "WORLD"] });
    const res = df.withColumns($df.col("s").str.toLowerCase().alias("l"));
    assertDeepEqual(res.toDicts().map((r: any) => r.l), ["hello", "world"], "new column lowered");
    assertDeepEqual(df.toDicts().map((r: any) => r.s), ["HELLO", "WORLD"], "original df values unchanged");
    assertEqual(df.columns.includes("l"), false, "original df does not gain new column");
});
