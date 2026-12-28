import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/stringExpr/toDecimal.test.ts...");

/** 1. Basic decimal with precision and scale */
test("1. Basic decimal with precision and scale", () => {
    const df = $df.dataFrame({ s: ["123.4567", "-7.891"] });
    const res = df.select($df.col("s").str.toDecimal(10, 2).alias("d")).toDicts();
    assertEqual(res[0].d, 123.46, "rounded to 2 decimals");
    assertEqual(res[1].d, -7.89, "negative rounded to 2 decimals");
});

/** 2. Integers and leading plus */
test("2. Integers and leading plus", () => {
    const df = $df.dataFrame({ s: ["42", "+42", "-42", "0"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertDeepEqual(res.map((r: any) => r.d), [42, 42, -42, 0], "integers and leading + parsed");
});

/** 3. Decimals without precision/scale */
test("3. Decimals without precision/scale", () => {
    const df = $df.dataFrame({ s: ["3.14159", ".5", "5."] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertEqual(res[0].d, 3.14159, "pi string parsed");
    assertEqual(res[1].d, 0.5, ".5 parsed");
    assertEqual(res[2].d, 5, "5. parsed");
});

/** 4. Scientific notation */
test("4. Scientific notation", () => {
    const df = $df.dataFrame({ s: ["1e3", "1.5e-2", "-2.5E2"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertEqual(res[0].d, 1000, "1e3 -> 1000");
    assertEqual(res[1].d, 0.015, "1.5e-2 -> 0.015");
    assertEqual(res[2].d, -250, "-2.5E2 -> -250");
});

/** 5. Whitespace around number */
test("5. Whitespace around number", () => {
    const df = $df.dataFrame({ s: ["  12.34  ", "\t-5.5\n"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertEqual(res[0].d, 12.34, "trimmed spaces");
    assertEqual(res[1].d, -5.5, "trimmed tab and newline");
});

/** 6. Empty and invalid strings return null */
test("6. Empty and invalid strings return null", () => {
    const df = $df.dataFrame({ s: ["", "   ", "abc", "12abc", "$100", "1,000"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertDeepEqual(
        res.map((r: any) => r.d),
        [null, null, null, null, null, 1000],
        "empty, invalid, and currency strings return null; comma-separated 1,000 parses as 1000"
    );
});

/** 7. NaN, Infinity, and -0 */
test("7. NaN, Infinity, and -0", () => {
    const df = $df.dataFrame({ s: ["NaN", "Infinity", "-Infinity", "-0"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertEqual(res[0].d, null, "NaN string -> null");
    assertEqual(res[1].d, null, "Infinity string -> null");
    assertEqual(res[2].d, null, "-Infinity string -> null");
    assert(Object.is(res[3].d, -0), "-0 preserved as -0");
});

/** 8. Precision clamping */
test("8. Precision clamping", () => {
    const df = $df.dataFrame({ s: ["9999.99", "-9999.99"] });
    const res = df.select($df.col("s").str.toDecimal(4, 2).alias("d")).toDicts();
    assertEqual(res[0].d, 99.99, "clamped to max 99.99");
    assertEqual(res[1].d, -99.99, "clamped to min -99.99");
});

/** 9. Null and undefined handling */
test("9. Null and undefined handling", () => {
    const df = $df.dataFrame({ s: ["12.3", null, undefined] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertEqual(res[0].d, 12.3, "non-null parsed");
    assertEqual(res[1].d, null, "null preserved");
    assertEqual(res[2].d, null, "undefined becomes null");
});

/** 10. All-null column */
test("10. All-null column", () => {
    const df = $df.dataFrame({ s: [null, null] });
    const res = df.select($df.col("s").str.toDecimal(10, 2).alias("d")).toDicts();
    assertDeepEqual(res.map((r: any) => r.d), [null, null], "all-null stays null");
});

/** 11. Zero-row DataFrame */
test("11. Zero-row DataFrame", () => {
    const df = $df.dataFrame({ s: [] as string[] });
    const res = df.select($df.col("s").str.toDecimal(10, 2).alias("d"));
    assertEqual(res.height, 0, "0-row height is 0");
});

/** 12. Schema dtype reflects Decimal(precision, scale) */
test("12. Schema dtype reflects Decimal(precision, scale)", () => {
    const df = $df.dataFrame({ s: ["12.34"] });
    const res = df.select($df.col("s").str.toDecimal(10, 2).alias("d"));
    assertEqual(res.schema.d.name, "Decimal(10, 2)", "schema dtype should be Decimal(10, 2)");
});

/** 13. Literal expression $df.lit() */
test("13. Literal expression $df.lit()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select($df.lit("12.345").str.toDecimal(10, 2).alias("d")).toDicts();
    assertDeepEqual(res.map((r: any) => r.d), [12.35], "lit parsed and rounded to 1-row scalar");
});

/** 14. df.slice(1, 3) */
test("14. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ s: ["1.1", "2.2", "3.3", "4.4"] });
    const res = df.slice(1, 3).select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertDeepEqual(res.map((r: any) => r.d), [2.2, 3.3], "slice(1, 3) parsed");
});

/** 15. Empty slice and empty filter */
test("15. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ s: ["1.1", "2.2"] });
    const sRes = df.slice(0, 0).select($df.col("s").str.toDecimal().alias("d"));
    const fRes = df.filter($df.col("s").eq("NO_MATCH")).select($df.col("s").str.toDecimal().alias("d"));
    assertEqual(sRes.height, 0, "empty slice height 0");
    assertEqual(fRes.height, 0, "empty filter height 0");
});

/** 16. Default unaliased column name */
test("16. Default unaliased column name", () => {
    const df = $df.dataFrame({ s: ["9.5"] });
    const res = df.select($df.col("s").str.toDecimal());
    assertEqual(res.columns[0], "s", "default column name preserved as s");
    assertEqual(res.toDicts()[0].s, 9.5, "value parsed");
});

/** 17. Discriminating filter */
test("17. Discriminating filter", () => {
    const df = $df.dataFrame({ s: ["10.5", "2.0", "15.25", "bad"] });
    const res = df.filter($df.col("s").str.toDecimal().gt(10)).toDicts();
    assertEqual(res.length, 2, "filter matched 2 rows > 10");
    assertDeepEqual(res.map((r: any) => r.s), ["10.5", "15.25"], "matched 10.5 and 15.25");
});

/** 18. groupBy().agg() + .sort({ by: "g" }) */
test("18. groupBy().agg() + .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a"], s: ["1.5", "2.5", "3.5"] });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toDecimal().sum().alias("total"))
        .sort({ by: "g" })
        .toDicts();
    assertDeepEqual(res.map((r: any) => r.g), ["a", "b"], "sorted group keys");
    assertDeepEqual(res.map((r: any) => r.total), [6, 1.5], "grouped sum of decimals");
});

/** 19. Window .over("g") */
test("19. Window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], s: ["1.5", "2.5", "10.0"] });
    const res = df.select($df.col("s").str.toDecimal().sum().over("g").alias("w")).toDicts();
    assertDeepEqual(res.map((r: any) => r.w), [4, 4, 10], "window sum over g");
});

/** 20. .arr.eval() with inner nulls, empty array, and outer null */
test("20. .arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ arr: [["1.5", null, "2.5"], [], null] });
    const res = df.select($df.col("arr").arr.eval($df.element().str.toDecimal()).alias("out")).toDicts();
    assertDeepEqual(res[0].out, [1.5, null, 2.5], "inner strings parsed and inner null preserved");
    assertDeepEqual(res[1].out, [], "empty array preserved");
    assertEqual(res[2].out, null, "outer null preserved");
});

/** 21. Immutability */
test("21. Immutability", () => {
    const df = $df.dataFrame({ s: ["12.345"] });
    df.select($df.col("s").str.toDecimal(10, 2).alias("d"));
    assertEqual(df.toDicts()[0].s, "12.345", "original df unchanged");
});

/** 22. 10k rows */
test("22. 10k rows", () => {
    const rows = Array.from({ length: 10000 }, (_, i) => (i * 0.1).toFixed(3));
    const dfBig = $df.dataFrame({ s: rows });
    const res = dfBig.select($df.col("s").str.toDecimal(10, 1).alias("d")).toDicts();
    assertEqual(res.length, 10000, "10k rows processed");
    assertEqual(res[0].d, 0, "first row parsed");
    assertEqual(res[9999].d, 999.9, "last row parsed");
});

/** 23. scale = 0 rounds to integer, and scale === precision clamps to < 1 */
test("23. scale = 0 rounds to integer, and scale === precision clamps to < 1", () => {
    const df = $df.dataFrame({ s: ["12.6", "-12.6", "1.5", "-1.5"] });
    const scaleZero = df.select($df.col("s").str.toDecimal(5, 0).alias("d")).toDicts();
    assertDeepEqual(scaleZero.map((r: any) => r.d), [13, -13, 2, -1], "scale = 0 rounds to integers");

    const pureFrac = $df.dataFrame({ s: ["0.1234", "5.0", "-5.0"] });
    const fracRes = pureFrac.select($df.col("s").str.toDecimal(3, 3).alias("d")).toDicts();
    assertDeepEqual(fracRes.map((r: any) => r.d), [0.123, 0.999, -0.999], "precision === scale clamps to ±0.999");
});

/** 24. Rounding carry-over that crosses precision boundary clamps cleanly */
test("24. Rounding carry-over that crosses precision boundary clamps cleanly", () => {
    const df = $df.dataFrame({ s: ["99.996", "-99.996"] });
    const res = df.select($df.col("s").str.toDecimal(4, 2).alias("d")).toDicts();
    assertEqual(res[0].d, 99.99, "99.996 rounding to 100.00 clamps to 99.99");
    assertEqual(res[1].d, -99.99, "-99.996 rounding to -100.00 clamps to -99.99");
});

/** 25. Leading zeros and multi-group comma-separated numbers */
test("25. Leading zeros and multi-group comma-separated numbers", () => {
    const df = $df.dataFrame({ s: ["00042.50", "-00.125", "1,234,567.89"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertDeepEqual(res.map((r: any) => r.d), [42.5, -0.125, 1234567.89], "leading zeros and multi-commas parsed");
});

/** 26. Malformed numeric-like strings (double sign, double dot, bare sign return null; underscore stripped) */
test("26. Malformed numeric-like strings (double sign, double dot, bare sign return null; underscore stripped)", () => {
    const df = $df.dataFrame({ s: ["+", "-", ".", "--1", "++1", "1.2.3", "1_000", "1e"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertDeepEqual(
        res.map((r: any) => r.d),
        [null, null, null, null, null, null, 1000, null],
        "malformed numeric strings return null while 1_000 parses as 1000"
    );
});

/** 27. Very small numbers rounding to 0 under fixed scale */
test("27. Very small numbers rounding to 0 under fixed scale", () => {
    const df = $df.dataFrame({ s: ["1e-10", "-1e-10"] });
    const res = df.select($df.col("s").str.toDecimal(10, 2).alias("d")).toDicts();
    assertEqual(res[0].d, 0, "1e-10 rounds to 0 at scale 2");
    assert(res[1].d === 0, "-1e-10 rounds to 0 at scale 2");
});

/** 28. Default schema dtype when precision and scale are omitted, plus 0-row schema */
test("28. Default schema dtype when precision and scale are omitted, plus 0-row schema", () => {
    const df = $df.dataFrame({ s: ["12.34"] });
    const defaultRes = df.select($df.col("s").str.toDecimal().alias("d"));
    assert(defaultRes.schema.d.name.startsWith("Decimal"), "default schema dtype should be Decimal");

    const emptyRes = $df.dataFrame({ s: [] as string[] }).select($df.col("s").str.toDecimal(8, 3).alias("d"));
    assertEqual(emptyRes.schema.d.name, "Decimal(8, 3)", "0-row DataFrame preserves Decimal(8, 3) schema");
});

/** 29. Non-string columns (numeric and boolean) */
test("29. Non-string columns (numeric and boolean)", () => {
    const df = $df.dataFrame({ n: [12.345, null], b: [true, false] });
    const resN = df.select($df.col("n").str.toDecimal(10, 2).alias("d")).toDicts();
    const resB = df.select($df.col("b").str.toDecimal().alias("d")).toDicts();
    assertDeepEqual(resN.map((r: any) => r.d), [12.35, null], "numeric column coerced and rounded");
    assertDeepEqual(resB.map((r: any) => r.d), [null, null], "boolean column returns null");
});

/** 30. withColumns preservation and chaining with arithmetic .add() */
test("30. withColumns preservation and chaining with arithmetic .add()", () => {
    const df = $df.dataFrame({ id: [1, 2], s: ["10.25", null] });
    const res = df.withColumns($df.col("s").str.toDecimal(10, 2).add(0.75).alias("d")).toDicts();
    assertEqual(res[0].id, 1, "withColumns preserves id");
    assertEqual(res[0].s, "10.25", "withColumns preserves s");
    assertEqual(res[0].d, 11, "chained .add(0.75) on decimal");
    assertEqual(res[1].d, null, "null propagates through .add()");
});

/** 31. Idempotency across repeated evaluations of the same expression */
test("31. Idempotency across repeated evaluations of the same expression", () => {
    const df = $df.dataFrame({ s: ["12.345", "bad", null] });
    const expr = $df.col("s").str.toDecimal(10, 2).alias("d");
    const r1 = df.select(expr).toDicts();
    const r2 = df.select(expr).toDicts();
    assertDeepEqual(r1, r2, "repeated evaluation is idempotent");
});

/** 32. precision without scale */
test("32. precision without scale", () => {
    const df = $df.dataFrame({ s: ["123456.7", "-123456.7"] });
    const res = df.select($df.col("s").str.toDecimal(5).alias("d"));
    const dicts = res.toDicts();
    assertEqual(dicts[0].d, 99999, "precision=5 clamps positive without scale");
    assertEqual(dicts[1].d, -99999, "precision=5 clamps negative without scale");
});

/** 33. scale without precision */
test("33. scale without precision", () => {
    const df = $df.dataFrame({ s: ["12.3456", "-7.891"] });
    const res = df.select($df.col("s").str.toDecimal(undefined, 2).alias("d")).toDicts();
    assertEqual(res[0].d, 12.35, "scale=2 rounds without explicit precision");
    assertEqual(res[1].d, -7.89, "scale=2 rounds negative without explicit precision");
});

/** 34. Invalid bounds: precision < scale */
test("34. Invalid bounds: precision < scale", () => {
    const df = $df.dataFrame({ s: ["1.234"] });
    const res = df.select($df.col("s").str.toDecimal(2, 4).alias("d")).toDicts();
    assertEqual(res[0].d, 1.234, "precision < scale passes through un-clamped");
});

/** 35. Invalid bounds: precision <= 0 */
test("35. Invalid bounds: precision <= 0", () => {
    const df = $df.dataFrame({ s: ["12.34"] });
    const resZero = df.select($df.col("s").str.toDecimal(0, 0).alias("d")).toDicts();
    const resNeg = df.select($df.col("s").str.toDecimal(-1, 0).alias("d")).toDicts();
    assertEqual(resZero[0].d, 12, "precision=0 rounds without clamping");
    assertEqual(resNeg[0].d, 12, "precision=-1 rounds without clamping");
});

/** 36. Hex literal string "0xff" returns null */
test("36. Hex literal string \"0xff\" returns null", () => {
    const df = $df.dataFrame({ s: ["0xff"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertEqual(res[0].d, null, "0xff returns null");
});

/** 37. Binary literal string "0b101" returns null */
test("37. Binary literal string \"0b101\" returns null", () => {
    const df = $df.dataFrame({ s: ["0b101"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertEqual(res[0].d, null, "0b101 returns null");
});

/** 38. Octal literal string "0o10" returns null */
test("38. Octal literal string \"0o10\" returns null", () => {
    const df = $df.dataFrame({ s: ["0o10"] });
    const res = df.select($df.col("s").str.toDecimal().alias("d")).toDicts();
    assertEqual(res[0].d, null, "0o10 returns null");
});

/** 39. Rounding "1.005" at scale 2 */
test("39. Rounding \"1.005\" at scale 2", () => {
    const df = $df.dataFrame({ s: ["1.005"] });
    const res = df.select($df.col("s").str.toDecimal(10, 2).alias("d")).toDicts();
    assertEqual(res[0].d, 1.01, "1.005 rounds to 1.01 at scale 2");
});

/** 40. Rounding "2.5" at scale 0 */
test("40. Rounding \"2.5\" at scale 0", () => {
    const df = $df.dataFrame({ s: ["2.5"] });
    const res = df.select($df.col("s").str.toDecimal(10, 0).alias("d")).toDicts();
    assertEqual(res[0].d, 3, "2.5 rounds to 3 at scale 0");
});

/** 41. Invalid and null rows inside groupBy().agg() */
test("41. Invalid and null rows inside groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "a", "b", "b"],
        s: ["1.5", "bad", null, "bad", null]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("s").str.toDecimal().sum().alias("total"))
        .sort({ by: "g" })
        .toDicts();
    assertEqual(res[0].total, 1.5, "group a skips invalid and null rows");
    assertEqual(res[1].total, null, "group b all invalid/null sums to null");
});

/** 42. Invalid and null rows inside .over("g") */
test("42. Invalid and null rows inside .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        s: ["2.5", "bad", null, "bad"]
    });
    const res = df.select($df.col("s").str.toDecimal().sum().over("g").alias("w")).toDicts();
    assertDeepEqual(res.map((r: any) => r.w), [2.5, 2.5, null, null], "window skips invalid and null rows");
});

/** 43. Invalid and null rows inside .arr.eval() */
test("43. Invalid and null rows inside .arr.eval()", () => {
    const df = $df.dataFrame({
        arr: [["1.5", "bad", null, "2.5"]]
    });
    const res = df.select($df.col("arr").arr.eval($df.element().str.toDecimal()).alias("out")).toDicts();
    assertDeepEqual(res[0].out, [1.5, null, null, 2.5], "arr.eval turns invalid into null and preserves nulls");
});
