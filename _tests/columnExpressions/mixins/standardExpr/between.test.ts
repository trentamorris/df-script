import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/between.test.ts...");

/** 1. Default options behave as closed: "both" */
test("1. Default options behave as closed: \"both\"", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 20, 25] });
    const res = df.select($df.col("val").between(10, 20).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true, true, true, false], "default closed='both'");
});

/** 2. Explicit closed: "both" includes lower and upper bounds */
test("2. Explicit closed: \"both\" includes lower and upper bounds", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 20, 25] });
    const res = df.select($df.col("val").between(10, 20, { closed: "both" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true, true, true, false], "explicit closed='both'");
});

/** 3. closed: "left" includes lower bound and excludes upper bound */
test("3. closed: \"left\" includes lower bound and excludes upper bound", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 20, 25] });
    const res = df.select($df.col("val").between(10, 20, { closed: "left" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true, true, false, false], "closed='left'");
});

/** 4. closed: "right" excludes lower bound and includes upper bound */
test("4. closed: \"right\" excludes lower bound and includes upper bound", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 20, 25] });
    const res = df.select($df.col("val").between(10, 20, { closed: "right" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, false, true, true, false], "closed='right'");
});

/** 5. closed: "none" excludes both lower and upper bounds */
test("5. closed: \"none\" excludes both lower and upper bounds", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 20, 25] });
    const res = df.select($df.col("val").between(10, 20, { closed: "none" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, false, true, false, false], "closed='none'");
});

/** 6. Inverted bounds (lower > upper) yield false for closed: "both" */
test("6. Inverted bounds (lower > upper) yield false for closed: \"both\"", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 20, 25] });
    const res = df.select($df.col("val").between(20, 10, { closed: "both" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, false, false, false, false], "inverted closed='both'");
});

/** 7. Inverted bounds (lower > upper) yield false for closed: "left", "right", "none" */
test("7. Inverted bounds (lower > upper) yield false for closed: \"left\", \"right\", \"none\"", () => {
    const df = $df.dataFrame({ val: [10, 15, 20] });
    assertDeepEqual(df.select($df.col("val").between(20, 10, { closed: "left" }).alias("c")).toArray("c"), [false, false, false], "inverted left");
    assertDeepEqual(df.select($df.col("val").between(20, 10, { closed: "right" }).alias("c")).toArray("c"), [false, false, false], "inverted right");
    assertDeepEqual(df.select($df.col("val").between(20, 10, { closed: "none" }).alias("c")).toArray("c"), [false, false, false], "inverted none");
});

/** 8. Equal bounds (lower === upper) with closed: "both" matches exact value only */
test("8. Equal bounds (lower === upper) with closed: \"both\" matches exact value only", () => {
    const df = $df.dataFrame({ val: [9, 10, 11] });
    const res = df.select($df.col("val").between(10, 10, { closed: "both" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true, false], "equal bounds both");
});

/** 9. Equal bounds (lower === upper) with closed: "left" yields all false */
test("9. Equal bounds (lower === upper) with closed: \"left\" yields all false", () => {
    const df = $df.dataFrame({ val: [9, 10, 11] });
    const res = df.select($df.col("val").between(10, 10, { closed: "left" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, false, false], "equal bounds left");
});

/** 10. Equal bounds (lower === upper) with closed: "right" yields all false */
test("10. Equal bounds (lower === upper) with closed: \"right\" yields all false", () => {
    const df = $df.dataFrame({ val: [9, 10, 11] });
    const res = df.select($df.col("val").between(10, 10, { closed: "right" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, false, false], "equal bounds right");
});

/** 11. Equal bounds (lower === upper) with closed: "none" yields all false */
test("11. Equal bounds (lower === upper) with closed: \"none\" yields all false", () => {
    const df = $df.dataFrame({ val: [9, 10, 11] });
    const res = df.select($df.col("val").between(10, 10, { closed: "none" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, false, false], "equal bounds none");
});

/** 12. Negative numbers range */
test("12. Negative numbers range", () => {
    const df = $df.dataFrame({ val: [-30, -20, -15, -10, 0] });
    const res = df.select($df.col("val").between(-20, -10, { closed: "both" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true, true, true, false], "negative numbers");
});

/** 13. Signed zero: -0 vs +0 equality under between */
test("13. Signed zero: -0 vs +0 equality under between", () => {
    const df = $df.dataFrame({ val: [-0, 0, -1, 1] });
    const resBoth = df.select($df.col("val").between(0, 0, { closed: "both" }).alias("c")).toArray("c");
    assertDeepEqual(resBoth, [true, true, false, false], "-0 vs 0 closed='both'");
    const resNegZero = df.select($df.col("val").between(-0, -0, { closed: "both" }).alias("c")).toArray("c");
    assertDeepEqual(resNegZero, [true, true, false, false], "0 vs -0 closed='both'");
});

/** 14. NaN in value yields false */
test("14. NaN in value yields false", () => {
    const df = $df.dataFrame({ val: [NaN, 5, 10] });
    const res = df.select($df.col("val").between(0, 10).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true, true], "NaN in value");
});

/** 15. NaN in lower bound yields false */
test("15. NaN in lower bound yields false", () => {
    const df = $df.dataFrame({ val: [5, 10], lower: [NaN, 0], upper: [10, 10] });
    const res = df.select($df.col("val").between($df.col("lower"), $df.col("upper")).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true], "NaN in lower bound");
});

/** 16. NaN in upper bound yields false */
test("16. NaN in upper bound yields false", () => {
    const df = $df.dataFrame({ val: [5, 10], lower: [0, 0], upper: [NaN, 10] });
    const res = df.select($df.col("val").between($df.col("lower"), $df.col("upper")).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true], "NaN in upper bound");
});

/** 17. Infinity and -Infinity boundaries */
test("17. Infinity and -Infinity boundaries", () => {
    const df = $df.dataFrame({ val: [-Infinity, -1e10, 0, 1e10, Infinity] });
    assertDeepEqual(
        df.select($df.col("val").between(-Infinity, Infinity, { closed: "both" }).alias("c")).toArray("c"),
        [true, true, true, true, true],
        "[-Inf, Inf]"
    );
    assertDeepEqual(
        df.select($df.col("val").between(-Infinity, Infinity, { closed: "none" }).alias("c")).toArray("c"),
        [false, true, true, true, false],
        "(-Inf, Inf)"
    );
    assertDeepEqual(
        df.select($df.col("val").between(0, Infinity, { closed: "left" }).alias("c")).toArray("c"),
        [false, false, true, true, false],
        "[0, Inf)"
    );
});

/** 18. Null in value yields strict null */
test("18. Null in value yields strict null", () => {
    const df = $df.dataFrame({ val: [null, 15, null] });
    const res = df.select($df.col("val").between(10, 20).alias("c")).toArray("c");
    assert(Object.is(res[0], null), "row 0 should be strict null");
    assertEqual(res[1], true, "row 1 should be true");
    assert(Object.is(res[2], null), "row 2 should be strict null");
});

/** 19. Undefined in value is treated as null */
test("19. Undefined in value is treated as null", () => {
    const df = $df.dataFrame({ val: [undefined, 15, 5] });
    const res = df.select($df.col("val").between(10, 20).alias("c")).toArray("c");
    assert(Object.is(res[0], null), "undefined value should yield strict null");
    assertEqual(res[1], true, "interior value should be true");
    assertEqual(res[2], false, "below-range value should be false");
});

/** 20. Null and undefined in lower and upper bounds */
test("20. Null and undefined in lower and upper bounds", () => {
    const df = $df.dataFrame({
        val: [15, 15, 15, 15],
        lower: [null, 10, undefined, 10],
        upper: [20, null, 20, undefined]
    });
    const res = df.select($df.col("val").between($df.col("lower"), $df.col("upper")).alias("c")).toArray("c");
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i], null), `row ${i} with null/undefined bound should be strict null`);
    }
});

/** 21. Kleene three-valued logic: false AND null === false; true AND null === null */
test("21. Kleene three-valued logic: false AND null === false; true AND null === null", () => {
    const df = $df.dataFrame({
        val: [5, 15, 25, 15],
        lower: [10, null, 10, 10],
        upper: [null, 20, null, null]
    });
    const res = df.select($df.col("val").between($df.col("lower"), $df.col("upper")).alias("c")).toArray("c");
    // row 0: (5 >= 10) [false] AND (5 <= null) [null] => false
    assertEqual(res[0], false, "false AND null should be false");
    // row 1: (15 >= null) [null] AND (15 <= 20) [true] => null
    assert(Object.is(res[1], null), "null AND true should be strict null");
    // row 2: (25 >= 10) [true] AND (25 <= null) [null] => null
    assert(Object.is(res[2], null), "true AND null should be strict null");
    // row 3: (15 >= 10) [true] AND (15 <= null) [null] => null
    assert(Object.is(res[3], null), "true AND null (row 3) should be strict null");
});

/** 22. Scalar vs $df.lit() bounds produce identical results */
test("22. Scalar vs $df.lit() bounds produce identical results", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 20, 25] });
    const resScalar = df.select($df.col("val").between(10, 20).alias("c")).toArray("c");
    const resLit = df.select($df.col("val").between($df.lit(10), $df.lit(20)).alias("c")).toArray("c");
    assertDeepEqual(resLit, resScalar, "$df.lit() bounds match scalar bounds");
});

/** 23. Dynamic column bounds */
test("23. Dynamic column bounds", () => {
    const df = $df.dataFrame({
        val: [5, 10, 15, 20, 25],
        lower: [0, 10, 12, 21, 20],
        upper: [10, 10, 18, 25, 24]
    });
    const res = df.select($df.col("val").between($df.col("lower"), $df.col("upper")).alias("c")).toArray("c");
    assertDeepEqual(res, [true, true, true, false, false], "dynamic column bounds");
});

/** 24. Array literal bounds (element-wise comparison against array) */
test("24. Array literal bounds (element-wise comparison against array)", () => {
    const df = $df.dataFrame({ val: [5, 15, 25] });
    const res = df.select($df.col("val").between([0, 20, 20], [10, 30, 30]).alias("c")).toArray("c");
    assertDeepEqual(res, [true, false, true], "array literal bounds");
});

/** 25. Strings: lexicographical ordering */
test("25. Strings: lexicographical ordering", () => {
    const df = $df.dataFrame({ val: ["apple", "banana", "cherry", "date", "elderberry"] });
    const res = df.select($df.col("val").between("banana", "date", { closed: "both" }).alias("c")).toArray("c");
    assertDeepEqual(res, [false, true, true, true, false], "string lexicographical");
});

/** 26. Strings: empty string boundary */
test("26. Strings: empty string boundary", () => {
    const df = $df.dataFrame({ val: ["", "a", "b"] });
    assertDeepEqual(df.select($df.col("val").between("", "a", { closed: "both" }).alias("c")).toArray("c"), [true, true, false], "empty string lower both");
    assertDeepEqual(df.select($df.col("val").between("", "a", { closed: "none" }).alias("c")).toArray("c"), [false, false, false], "empty string lower none");
});

/** 27. Strings: case sensitivity (ASCII code-unit order) */
test("27. Strings: case sensitivity (ASCII code-unit order)", () => {
    const df = $df.dataFrame({ val: ["A", "Z", "a", "z"] });
    // 'A'=65, 'Z'=90, 'a'=97, 'z'=122
    assertDeepEqual(df.select($df.col("val").between("A", "Z").alias("c")).toArray("c"), [true, true, false, false], "case sensitive A..Z");
});

/** 28. Strings: Unicode code-unit ordering */
test("28. Strings: Unicode code-unit ordering", () => {
    const df = $df.dataFrame({ val: ["alpha", "é", "α", "β"] });
    assertDeepEqual(df.select($df.col("val").between("α", "β", { closed: "both" }).alias("c")).toArray("c"), [false, false, true, true], "Unicode strings");
});

/** 29. Dates: 1ms boundary precision */
test("29. Dates: 1ms boundary precision", () => {
    const base = Date.UTC(2026, 5, 1, 12, 0, 0, 500);
    const dBefore = new Date(base - 1);
    const dLower = new Date(base);
    const dUpper = new Date(base + 1);
    const dAfter = new Date(base + 2);
    const df = $df.dataFrame({ val: [dBefore, dLower, dUpper, dAfter] });
    assertDeepEqual(df.select($df.col("val").between(dLower, dUpper, { closed: "both" }).alias("c")).toArray("c"), [false, true, true, false], "Date 1ms both");
    assertDeepEqual(df.select($df.col("val").between(dLower, dUpper, { closed: "left" }).alias("c")).toArray("c"), [false, true, false, false], "Date 1ms left");
    assertDeepEqual(df.select($df.col("val").between(dLower, dUpper, { closed: "right" }).alias("c")).toArray("c"), [false, false, true, false], "Date 1ms right");
    assertDeepEqual(df.select($df.col("val").between(dLower, dUpper, { closed: "none" }).alias("c")).toArray("c"), [false, false, false, false], "Date 1ms none");
});

/** 30. Dates: invalid Date yields false */
test("30. Dates: invalid Date yields false", () => {
    const d1 = new Date("2026-01-01T00:00:00Z");
    const d2 = new Date("2026-12-31T00:00:00Z");
    const dInvalid = new Date("invalid");
    const df = $df.dataFrame({ val: [dInvalid, new Date("2026-06-01T00:00:00Z")] });
    assertDeepEqual(df.select($df.col("val").between(d1, d2).alias("c")).toArray("c"), [false, true], "invalid Date");
});

/** 31. BigInt values and boundaries across all closed modes */
test("31. BigInt values and boundaries across all closed modes", () => {
    const df = $df.dataFrame({ val: [5n, 10n, 20n, 30n, 35n] });
    assertDeepEqual(df.select($df.col("val").between(10n, 30n, { closed: "both" }).alias("c")).toArray("c"), [false, true, true, true, false], "BigInt both");
    assertDeepEqual(df.select($df.col("val").between(10n, 30n, { closed: "left" }).alias("c")).toArray("c"), [false, true, true, false, false], "BigInt left");
    assertDeepEqual(df.select($df.col("val").between(10n, 30n, { closed: "right" }).alias("c")).toArray("c"), [false, false, true, true, false], "BigInt right");
    assertDeepEqual(df.select($df.col("val").between(10n, 30n, { closed: "none" }).alias("c")).toArray("c"), [false, false, true, false, false], "BigInt none");
});

/** 32. TypedArray: Int32Array */
test("32. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ val: new Int32Array([1, 5, 10, 15, 20]) });
    assertDeepEqual(df.select($df.col("val").between(5, 15).alias("c")).toArray("c"), [false, true, true, true, false], "Int32Array");
});

/** 33. TypedArray: Float64Array */
test("33. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ val: new Float64Array([0.5, 1.0, 1.5, 2.0, 2.5]) });
    assertDeepEqual(df.select($df.col("val").between(1.0, 2.0, { closed: "left" }).alias("c")).toArray("c"), [false, true, true, false, false], "Float64Array");
});

/** 34. TypedArray: Float32Array */
test("34. TypedArray: Float32Array", () => {
    const df = $df.dataFrame({ val: new Float32Array([-1, 0, 1, 2]) });
    assertDeepEqual(df.select($df.col("val").between(0, 1).alias("c")).toArray("c"), [false, true, true, false], "Float32Array");
});

/** 35. TypedArray: subarray with non-zero byteOffset */
test("35. TypedArray: subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([100, 5, 10, 15, 200]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    assertDeepEqual(df.select($df.col("val").between(6, 15).alias("c")).toArray("c"), [false, true, true], "subarray non-zero byteOffset");
});

/** 36. 0-row DataFrame */
test("36. 0-row DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").between(0, 10).alias("c")).toArray("c");
    assertEqual(res.length, 0, "0-row DF length");
});

/** 37. 1-row DataFrame */
test("37. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [5] });
    assertDeepEqual(df.select($df.col("val").between(0, 10).alias("c")).toArray("c"), [true], "1-row DF inside");
    assertDeepEqual(df.select($df.col("val").between(6, 10).alias("c")).toArray("c"), [false], "1-row DF outside");
});

/** 38. After slice() */
test("38. After slice()", () => {
    const df = $df.dataFrame({ val: [1, 5, 10, 15, 20] }).slice(1, 4);
    assertDeepEqual(df.select($df.col("val").between(5, 15, { closed: "none" }).alias("c")).toArray("c"), [false, true, false], "slice()");
});

/** 39. Empty filter() result followed by between */
test("39. Empty filter() result followed by between", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] }).filter($df.col("val").gt(100));
    const res = df.select($df.col("val").between(0, 10).alias("c")).toArray("c");
    assertEqual(res.length, 0, "empty filter() followed by between");
});

/** 40. filter() with between */
test("40. filter() with between", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4, 5], score: [45, 75, 88, 92, 100] });
    const res = df.filter($df.col("score").between(75, 95, { closed: "left" })).toArray("id");
    assertDeepEqual(res, [2, 3, 4], "filter() with between");
});

/** 41. groupBy().agg() with between */
test("41. groupBy().agg() with between", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b", "b"], val: [5, 15, 10, 25] });
    const res = df.groupBy("g").agg([
        $df.col("val").between(10, 20).sum().alias("in_range_count")
    ]).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy row count");
    const aRow = res.find(r => r.g === "a");
    const bRow = res.find(r => r.g === "b");
    assertEqual(aRow.in_range_count, 1, "group a count");
    assertEqual(bRow.in_range_count, 1, "group b count");
});

/** 42. Window .over("g") with interleaved and null keys */
test("42. Window .over(\"g\") with interleaved and null keys", () => {
    const df = $df.dataFrame({
        g: ["a", null, "b", "a", null, "b"],
        val: [1, 10, 5, 3, 20, 15]
    });
    const res = df.select(
        $df.col("val").between($df.col("val").min().over("g"), $df.col("val").max().over("g")).alias("c")
    ).toArray("c");
    assertDeepEqual(res, [true, true, true, true, true, true], "interleaved & null-key .over('g')");
});

/** 43. Nested .arr.eval() with between */
test("43. Nested .arr.eval() with between", () => {
    const df = $df.dataFrame({ arr: [[1, 5, 10], [0, 20, 3]] });
    const res = df.select(
        $df.col("arr").arr.eval($df.element().between(3, 10)).alias("c")
    ).toArray("c");
    assertDeepEqual(res, [[false, true, true], [false, false, true]], ".arr.eval() with between");
});

/** 44. Schema dtype is Boolean */
test("44. Schema dtype is Boolean", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const out = df.select($df.col("val").between(1, 2).alias("flag"));
    assertEqual(out.schema.flag, $df.Boolean, "schema dtype should be Boolean");
});

/** 45. Default unaliased column name is preserved as a string */
test("45. Default unaliased column name is preserved as a string", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const out = df.select($df.col("val").between(1, 2));
    assertEqual(out.columns.length, 1, "single output column");
    assert(typeof out.columns[0] === "string" && out.columns[0].length > 0, "default column name is non-empty string");
});

/** 46. Missing column error: LHS missing */
test("46. Missing column error: LHS missing", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select($df.col("nonexistent").between(1, 2).alias("c"));
    } catch {
        threw = true;
    }
    assert(threw, "missing LHS column should throw");
});

/** 47. Missing column error: lower bound missing */
test("47. Missing column error: lower bound missing", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select($df.col("val").between($df.col("missing_low"), 2).alias("c"));
    } catch {
        threw = true;
    }
    assert(threw, "missing lower bound column should throw");
});

/** 48. Missing column error: upper bound missing */
test("48. Missing column error: upper bound missing", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select($df.col("val").between(1, $df.col("missing_high")).alias("c"));
    } catch {
        threw = true;
    }
    assert(threw, "missing upper bound column should throw");
});

/** 49. Cross-DataFrame expression reuse */
test("49. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").between(10, 20).alias("in_range");
    const df1 = $df.dataFrame({ val: [5, 10, 25] });
    const df2 = $df.dataFrame({ val: [15, 20, 30] });
    assertDeepEqual(df1.select(expr).toArray("in_range"), [false, true, false], "reuse df1");
    assertDeepEqual(df2.select(expr).toArray("in_range"), [true, true, false], "reuse df2");
});

/** 50. Source DataFrame immutability */
test("50. Source DataFrame immutability", () => {
    const df = $df.dataFrame({ val: [5, 10, 15] });
    const before = df.toArray("val");
    df.withColumns($df.col("val").between(10, 20).alias("flag"));
    const after = df.toArray("val");
    assertDeepEqual(df.columns, ["val"], "source columns unchanged");
    assertDeepEqual(after, before, "source values unchanged");
});

/** 51. 10,000-row exhaustive check */
test("51. 10,000-row exhaustive check", () => {
    const n = 10_000;
    const vals = new Int32Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").between(2500, 7500, { closed: "left" }).alias("c")).toArray("c");
    assertEqual(res.length, n, "10k row length");
    for (let i = 0; i < n; i++) {
        const expected = i >= 2500 && i < 7500;
        if (res[i] !== expected) {
            throw new Error(`10k row mismatch at index ${i}: expected ${expected}, got ${res[i]}`);
        }
    }
});
