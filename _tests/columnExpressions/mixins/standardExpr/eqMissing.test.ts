import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/eqMissing.test.ts...");

/** 1. Numbers: equal and unequal integers and floats */
test("1. Numbers: equal and unequal integers and floats", () => {
    const df = $df.dataFrame({ a: [10, 20, 30.5, -5], b: [10, 99, 30.5, 5] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, false], "Number eqMissing mismatch");
});

/** 2. Zero sign semantics: -0 vs +0 and 0 */
test("2. Zero sign semantics: -0 vs +0 and 0", () => {
    const df = $df.dataFrame({ a: [-0, +0, 0, -0], b: [0, -0, 0, -0] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true, true], "-0 and +0 must be equal under eqMissing");
});

/** 3. IEEE 754 NaN vs NaN yields false */
test("3. IEEE 754 NaN vs NaN yields false", () => {
    const df = $df.dataFrame({ a: [NaN, NaN, 10], b: [NaN, 10, NaN] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, false], "NaN eqMissing NaN must be true");
});

/** 4. NaN vs null yields false (NaN is non-null) */
test("4. NaN vs null yields false (NaN is non-null)", () => {
    const df = $df.dataFrame({ a: [NaN, null], b: [null, NaN] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false], "NaN eqMissing null must be false");
});

/** 5. Positive and negative Infinity */
test("5. Positive and negative Infinity", () => {
    const df = $df.dataFrame({
        a: [Infinity, -Infinity, Infinity, Infinity, -Infinity],
        b: [Infinity, -Infinity, -Infinity, 1e308, -1e308]
    });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false, false, false], "Infinity eqMissing mismatch");
});

/** 6. null vs null yields true */
test("6. null vs null yields true", () => {
    const df = $df.dataFrame({ a: [null, 10, null], b: [null, null, 20] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, false], "null eqMissing null must be true");
});

/** 7. null vs undefined yields true */
test("7. null vs undefined yields true", () => {
    const df = $df.dataFrame({ a: [null, undefined], b: [undefined, null] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true], "null eqMissing undefined must be true");
});

/** 8. undefined vs undefined yields true */
test("8. undefined vs undefined yields true", () => {
    const df = $df.dataFrame({ a: [undefined, 1], b: [undefined, undefined] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false], "undefined eqMissing undefined must be true");
});

/** 9. Strings: empty string, identical, different */
test("9. Strings: empty string, identical, different", () => {
    const df = $df.dataFrame({ a: ["", "apple", "banana", ""], b: ["", "apple", "orange", " "] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false, false], "String eqMissing mismatch");
});

/** 10. Strings: Unicode, emojis, and NFC vs NFD */
test("10. Strings: Unicode, emojis, and NFC vs NFD", () => {
    const nfc = "\u00e9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({ a: ["café", "🚀", nfc, nfc], b: ["café", "🚀", nfc, nfd] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true, false], "NFC vs NFD must differ under eqMissing");
});

/** 11. Booleans */
test("11. Booleans", () => {
    const df = $df.dataFrame({ a: [true, true, false, false], b: [true, false, true, false] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, false, true], "Boolean eqMissing mismatch");
});

/** 12. BigInt */
test("12. BigInt", () => {
    const df = $df.dataFrame({ a: [0n, 100n, -5n, 9007199254740993n], b: [0n, 999n, -5n, 9007199254740992n] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, false], "BigInt eqMissing mismatch");
});

/** 13. Date: same timestamp, different object instance, different timestamp, null */
test("13. Date: same timestamp, different object instance, different timestamp, null", () => {
    const d1 = new Date("2026-01-01T00:00:00.000Z");
    const d1Copy = new Date("2026-01-01T00:00:00.000Z");
    const d2 = new Date("2026-06-01T00:00:00.000Z");
    const df = $df.dataFrame({ a: [d1, d1, null], b: [d1Copy, d2, null] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Date eqMissing mismatch");
});

/** 14. Date: invalid Date instances */
test("14. Date: invalid Date instances", () => {
    const inv1 = new Date("invalid");
    const inv2 = new Date("invalid");
    const valid = new Date("2026-01-01T00:00:00.000Z");
    const df = $df.dataFrame({ a: [inv1, inv1], b: [inv2, valid] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false], "Invalid Date eqMissing match");
});

/** 15. Mixed ObjectType column */
test("15. Mixed ObjectType column", () => {
    const obj = { k: 1 };
    const df = $df.dataFrame({
        a: [obj, 10, "10", true, null, "null"],
        b: [obj, "10", 10, "true", 10, null]
    });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true, true, false, false], "Mixed ObjectType eqMissing mismatch");
});

/** 16. Scalar literal broadcasting including scalar null */
test("16. Scalar literal broadcasting including scalar null", () => {
    const df = $df.dataFrame({ x: [1, 2, null, undefined, 2] });
    const r2 = df.select($df.col("x").eqMissing(2).alias("r")).toDict()["r"];
    assertDeepEqual(r2, [false, true, false, false, true], "Scalar 2 eqMissing mismatch");
    const rNull = df.select($df.col("x").eqMissing(null).alias("r")).toDict()["r"];
    assertDeepEqual(rNull, [false, false, true, true, false], "Scalar null eqMissing mismatch");
});

/** 17. $df.lit() operand */
test("17. $df.lit() operand", () => {
    const df = $df.dataFrame({ x: ["a", "b", null, "a"] });
    const res = df.select($df.col("x").eqMissing($df.lit(null)).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, true, false], "$df.lit(null) eqMissing mismatch");
});

/** 18. Self-comparison (col.eqMissing(col)) */
test("18. Self-comparison (col.eqMissing(col))", () => {
    const df = $df.dataFrame({ x: [1, NaN, null, undefined, 0] });
    const res = df.select($df.col("x").eqMissing($df.col("x")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true, true, true], "Self-comparison eqMissing match");
});

/** 19. Array literal operand with nulls */
test("19. Array literal operand with nulls", () => {
    const df = $df.dataFrame({ x: ["a", null, "c"] });
    const res = df.select($df.col("x").eqMissing(["a", null, "z"]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false], "Array literal eqMissing mismatch");
});

/** 20. TypedArray: Int32Array */
test("20. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ a: new Int32Array([1, -2, 3]) });
    const res = df.select($df.col("a").eqMissing(new Int32Array([1, 2, 3])).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Int32Array eqMissing mismatch");
});

/** 21. TypedArray: Float64Array with NaN and -0 */
test("21. TypedArray: Float64Array with NaN and -0", () => {
    const df = $df.dataFrame({ a: new Float64Array([1.5, NaN, -0]) });
    const res = df.select($df.col("a").eqMissing(new Float64Array([1.5, NaN, 0])).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true], "Float64Array eqMissing match");
});

/** 22. TypedArray: Float32Array */
test("22. TypedArray: Float32Array", () => {
    const df = $df.dataFrame({ a: new Float32Array([0.5, 2.5, 3.5]) });
    const res = df.select($df.col("a").eqMissing(new Float32Array([0.5, 9.0, 3.5])).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Float32Array eqMissing mismatch");
});

/** 23. TypedArray with non-zero byteOffset subarray */
test("23. TypedArray with non-zero byteOffset subarray", () => {
    const buf = new Int32Array([99, 10, 20, 30, 88]);
    const subA = buf.subarray(1, 4);
    const bufB = new Int32Array([77, 10, 0, 30, 66]);
    const subB = bufB.subarray(1, 4);
    assert(subA.byteOffset > 0, "subA must have non-zero byteOffset");
    const df = $df.dataFrame({ a: subA });
    const res = df.select($df.col("a").eqMissing(subB).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Subarray non-zero byteOffset eqMissing mismatch");
});

/** 24. 0-row DataFrame */
test("24. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r"));
    assertEqual(res.height, 0, "0-row DF height must be 0");
});

/** 25. All-null column */
test("25. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").eqMissing(null).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true], "All-null eqMissing(null) must return all true");
});

/** 26. Schema dtype is Boolean */
test("26. Schema dtype is Boolean", () => {
    const df = $df.dataFrame({ a: [1, null, 3] });
    const out = df.select($df.col("a").eqMissing(null).alias("is_null"));
    assertEqual(out.schema.is_null, DataTypeRegistry.Boolean, "eqMissing schema dtype must be Boolean");
});

/** 27. Default unaliased column name */
test("27. Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const out = df.select($df.col("a").eqMissing(1));
    assertDeepEqual(out.columns, ["a"], "Default unaliased name must be source column name");
});

/** 28. df.slice(1, 3) */
test("28. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [0, null, 2, 3, 4], b: [0, null, 9, 3, 4] });
    const res = df.slice(1, 3).select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false], "slice(1, 3) eqMissing mismatch");
});

/** 29. Empty slice and empty filter */
test("29. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    assertEqual(df.slice(0, 0).select($df.col("a").eqMissing(1).alias("r")).height, 0, "empty slice height must be 0");
    assertEqual(df.filter($df.col("a").eqMissing(null)).height, 0, "empty filter height must be 0");
});

/** 30. Discriminating filter() keeps null rows when matching null */
test("30. Discriminating filter() keeps null rows when matching null", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4], val: ["A", null, "B", null] });
    const ids = df.filter($df.col("val").eqMissing(null)).toDict()["id"];
    assertDeepEqual(ids, [2, 4], "filter with eqMissing(null) must select null rows");
});

/** 31. groupBy().agg() + sort({ by: "g" }) */
test("31. groupBy().agg() + sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a", "b"], v: [null, null, 2, 3] });
    const out = df.groupBy("g").agg($df.col("v").eqMissing(null).any().alias("has_null")).sort({ by: "g" });
    assertDeepEqual(out.toDict()["g"], ["a", "b"], "groupBy g mismatch");
    assertDeepEqual(out.toDict()["has_null"], [true, true], "groupBy eqMissing agg mismatch");
});

/** 32. Window .over("g") */
test("32. Window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b", "b"], v: [null, null, 5, null] });
    const res = df.select($df.col("v").eqMissing($df.col("v").first().over("g")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true, false], "over('g') eqMissing mismatch");
});

/** 33. .arr.eval() */
test("33. .arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1, null, 3], [null, null, 4]] });
    const res = df.select($df.col("a").arr.eval($df.element().eqMissing(null)).alias("r")).toDict()["r"];
    assertDeepEqual(res, [[false, true, false], [true, true, false]], "arr.eval eqMissing mismatch");
});

/** 34. Cross-DF reuse of expression */
test("34. Cross-DF reuse of expression", () => {
    const expr = $df.col("a").eqMissing(null).alias("r");
    const df1 = $df.dataFrame({ a: [1, null] });
    const df2 = $df.dataFrame({ a: [null, 3, null] });
    assertDeepEqual(df1.select(expr).toDict()["r"], [false, true], "cross-DF df1 eqMissing mismatch");
    assertDeepEqual(df2.select(expr).toDict()["r"], [true, false, true], "cross-DF df2 eqMissing mismatch");
});

/** 35. Missing column error */
test("35. Missing column error", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing").eqMissing(1));
    } catch {
        threw = true;
    }
    assert(threw, "eqMissing on missing column must throw");
});

/** 36. 10,000-row performance and correctness */
test("36. 10,000-row performance and correctness", () => {
    const n = 10_000;
    const a = new Array<number | null>(n);
    for (let i = 0; i < n; i++) a[i] = i % 2 === 0 ? null : i;
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").eqMissing(null).alias("r")).toDict()["r"];
    assertEqual(res.length, n, "10k row length mismatch");
    assertEqual(res[0], true, "10k row[0] mismatch");
    assertEqual(res[1], false, "10k row[1] mismatch");
    assertEqual(res[n - 1], false, "10k row[n-1] mismatch");
});

/** 37. Subnormal numbers (Number.MIN_VALUE vs 0, negative, and null) */
test("37. Subnormal numbers (Number.MIN_VALUE vs 0, negative, and null)", () => {
    const df = $df.dataFrame({
        a: [Number.MIN_VALUE, Number.MIN_VALUE, 0, -Number.MIN_VALUE, Number.MIN_VALUE, null],
        b: [Number.MIN_VALUE, 0, Number.MIN_VALUE, Number.MIN_VALUE, null, 0],
    });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, false, false, false, false], "Subnormal eqMissing mismatch");
});

/** 38. IEEE 754 precision limits (MAX_SAFE_INTEGER, 0.1+0.2, MAX_VALUE) */
test("38. IEEE 754 precision limits (MAX_SAFE_INTEGER, 0.1+0.2, MAX_VALUE)", () => {
    const df = $df.dataFrame({
        a: [Number.MAX_SAFE_INTEGER, 9007199254740992, 0.1 + 0.2, Number.MAX_VALUE],
        b: [Number.MAX_SAFE_INTEGER, 9007199254740993, 0.3, -Number.MAX_VALUE],
    });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false, false], "IEEE 754 precision eqMissing mismatch");
});

/** 39. Signed 32-bit int boundaries (no | 0 truncation, scalar null) */
test("39. Signed 32-bit int boundaries (no | 0 truncation, scalar null)", () => {
    const df = $df.dataFrame({ a: new Int32Array([2147483647, -2147483648, 0]) });
    assertDeepEqual(
        df.select($df.col("a").eqMissing([2147483647, -2147483648, 2147483648]).alias("r")).toDict()["r"],
        [true, true, false],
        "Int32 boundary array eqMissing mismatch"
    );
    assertDeepEqual(
        df.select($df.col("a").eqMissing(2147483648).alias("r")).toDict()["r"],
        [false, false, false],
        "Scalar 2147483648 must not truncate to -2147483648"
    );
    assertDeepEqual(
        df.select($df.col("a").eqMissing(null).alias("r")).toDict()["r"],
        [false, false, false],
        "Int32 eqMissing(null) must be all false"
    );
});

/** 40. Float32Array special values (NaN, -0, Infinity, scalar null/NaN) */
test("40. Float32Array special values (NaN, -0, Infinity, scalar null/NaN)", () => {
    const f = Math.fround(0.1);
    const df = $df.dataFrame({ a: new Float32Array([f, NaN, -0, Infinity]) });
    assertDeepEqual(
        df.select($df.col("a").eqMissing(new Float32Array([0.1, NaN, 0, Infinity])).alias("r")).toDict()["r"],
        [true, true, true, true],
        "Float32Array special value eqMissing mismatch"
    );
    assertDeepEqual(df.select($df.col("a").eqMissing(null).alias("r")).toDict()["r"], [false, false, false, false], "Float32 vs null");
    assertDeepEqual(df.select($df.col("a").eqMissing(NaN).alias("r")).toDict()["r"], [false, true, false, false], "Float32 vs NaN");
});

/** 41. Scalar and $df.lit() for -0, NaN, Infinity, -Infinity */
test("41. Scalar and $df.lit() for -0, NaN, Infinity, -Infinity", () => {
    const df = $df.dataFrame({ a: [0, -0, NaN, null, undefined, Infinity, -Infinity] });
    assertDeepEqual(df.select($df.col("a").eqMissing(-0).alias("r")).toDict()["r"], [true, true, false, false, false, false, false], "Scalar -0");
    assertDeepEqual(df.select($df.col("a").eqMissing(NaN).alias("r")).toDict()["r"], [false, false, true, false, false, false, false], "Scalar NaN");
    assertDeepEqual(df.select($df.col("a").eqMissing(Infinity).alias("r")).toDict()["r"], [false, false, false, false, false, true, false], "Scalar Infinity");
    assertDeepEqual(df.select($df.col("a").eqMissing(-Infinity).alias("r")).toDict()["r"], [false, false, false, false, false, false, true], "Scalar -Infinity");
    assertDeepEqual(df.select($df.col("a").eqMissing($df.lit(NaN)).alias("r")).toDict()["r"], [false, false, true, false, false, false, false], "lit(NaN)");
    assertDeepEqual(df.select($df.col("a").eqMissing($df.lit(-0)).alias("r")).toDict()["r"], [true, true, false, false, false, false, false], "lit(-0)");
});

/** 42. Scalar undefined & $df.lit(undefined) match only null/undefined with strict booleans */
test("42. Scalar undefined & $df.lit(undefined) match only null/undefined with strict booleans", () => {
    const df = $df.dataFrame({ a: [1, 0, "", false, NaN, null, undefined] });
    const rScalar = df.select($df.col("a").eqMissing(undefined as any).alias("r")).toDict()["r"];
    const rLit = df.select($df.col("a").eqMissing($df.lit(undefined as any)).alias("r")).toDict()["r"];
    const expected = [false, false, false, false, false, true, true];
    for (let i = 0; i < expected.length; i++) {
        assert(Object.is(rScalar[i], expected[i]), `Scalar undefined row ${i}`);
        assert(Object.is(rLit[i], expected[i]), `lit(undefined) row ${i}`);
    }
});

/** 43. $df.lit() on LHS */
test("43. $df.lit() on LHS", () => {
    const df = $df.dataFrame({ x: [1, 2, null, undefined, NaN] });
    assertDeepEqual(df.select($df.lit(2).eqMissing($df.col("x")).alias("r")).toDict()["r"], [false, true, false, false, false], "lit(2) on LHS");
    assertDeepEqual(df.select($df.lit(null).eqMissing($df.col("x")).alias("r")).toDict()["r"], [false, false, true, true, false], "lit(null) on LHS");
    assertDeepEqual(df.select($df.lit(undefined as any).eqMissing($df.col("x")).alias("r")).toDict()["r"], [false, false, true, true, false], "lit(undefined) on LHS");
    assertDeepEqual(df.select($df.lit(NaN).eqMissing($df.col("x")).alias("r")).toDict()["r"], [false, false, false, false, true], "lit(NaN) on LHS");
});

/** 44. Scalar broadcasts for string, boolean, BigInt, Date, and falsy non-nulls vs null */
test("44. Scalar broadcasts for string, boolean, BigInt, Date, and falsy non-nulls vs null", () => {
    assertDeepEqual(
        $df.dataFrame({ s: ["a", "", "null", null, undefined] }).select($df.col("s").eqMissing("").alias("r")).toDict()["r"],
        [false, true, false, false, false],
        "Scalar empty string"
    );
    assertDeepEqual(
        $df.dataFrame({ s: ["a", "", "null", null, undefined] }).select($df.col("s").eqMissing("null").alias("r")).toDict()["r"],
        [false, false, true, false, false],
        "Scalar string 'null' must not match actual null"
    );
    assertDeepEqual(
        $df.dataFrame({ b: [true, false, null, undefined] }).select($df.col("b").eqMissing(false).alias("r")).toDict()["r"],
        [false, true, false, false],
        "Scalar boolean false"
    );
    assertDeepEqual(
        $df.dataFrame({ n: [0n, 1n, null, undefined] }).select($df.col("n").eqMissing(0n).alias("r")).toDict()["r"],
        [true, false, false, false],
        "Scalar BigInt 0n"
    );
    assertDeepEqual(
        $df.dataFrame({ d: [new Date("1970-01-01T00:00:00.000Z"), new Date(1), null, undefined] })
            .select($df.col("d").eqMissing(new Date(0)).alias("r")).toDict()["r"],
        [true, false, false, false],
        "Scalar Date epoch 0"
    );
    assertDeepEqual(
        $df.dataFrame({ f: [false, 0, "", -0, NaN] }).select($df.col("f").eqMissing(null).alias("r")).toDict()["r"],
        [false, false, false, false, false],
        "Falsy non-null values must never match null"
    );
});

/** 45. Date 1ms difference, null, undefined, and Invalid Date vs null/undefined */
test("45. Date 1ms difference, null, undefined, and Invalid Date vs null/undefined", () => {
    const t0 = new Date("2026-01-01T00:00:00.000Z");
    const t1 = new Date("2026-01-01T00:00:00.001Z");
    const inv = new Date("invalid");
    const df = $df.dataFrame({
        a: [t0, t0, t0, null, inv, null, inv, undefined],
        b: [t1, null, undefined, t0, null, inv, undefined, null],
    });
    assertDeepEqual(
        df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"],
        [false, false, false, false, false, false, false, true],
        "Date 1ms, null, undefined, and Invalid Date vs null/undefined"
    );
    const dfScalar = $df.dataFrame({ d: [inv, new Date(0), null, undefined] });
    assertDeepEqual(
        dfScalar.select($df.col("d").eqMissing(new Date("invalid")).alias("r")).toDict()["r"],
        [true, false, false, false],
        "Scalar Invalid Date must be false against everything including null"
    );
});

/** 46. Cross-type TypedArray & TypedArray vs nullable JS array / scalar null / NaN */
test("46. Cross-type TypedArray & TypedArray vs nullable JS array / scalar null / NaN", () => {
    const df = $df.dataFrame({ a: new Int32Array([1, 2, 3]) });
    assertDeepEqual(df.select($df.col("a").eqMissing(new Float64Array([1.0, 2.5, 3.0])).alias("r")).toDict()["r"], [true, false, true], "Int32 vs Float64");
    assertDeepEqual(df.select($df.col("a").eqMissing([1, null, 9]).alias("r")).toDict()["r"], [true, false, false], "Int32 vs array with null");
    assertDeepEqual(df.select($df.col("a").eqMissing([1, undefined, 3]).alias("r")).toDict()["r"], [true, false, true], "Int32 vs array with undefined");
    assertDeepEqual(df.select($df.col("a").eqMissing(null).alias("r")).toDict()["r"], [false, false, false], "Int32 vs scalar null");
    assertDeepEqual(df.select($df.col("a").eqMissing(NaN).alias("r")).toDict()["r"], [false, false, false], "Int32 vs scalar NaN");
});

/** 47. Remaining TypedArrays and empty TypedArray */
test("47. Remaining TypedArrays and empty TypedArray", () => {
    assertDeepEqual($df.dataFrame({ a: new Uint8Array([0, 255]) }).select($df.col("a").eqMissing(new Uint8Array([0, 1])).alias("r")).toDict()["r"], [true, false], "Uint8Array");
    assertDeepEqual($df.dataFrame({ a: new Uint8ClampedArray([0, 255]) }).select($df.col("a").eqMissing([0, 255]).alias("r")).toDict()["r"], [true, true], "Uint8ClampedArray");
    assertDeepEqual($df.dataFrame({ a: new Int16Array([-32768, 32767]) }).select($df.col("a").eqMissing(new Int16Array([-32768, 0])).alias("r")).toDict()["r"], [true, false], "Int16Array");
    assertDeepEqual($df.dataFrame({ a: new Uint32Array([0, 4294967295]) }).select($df.col("a").eqMissing(new Uint32Array([0, 4294967294])).alias("r")).toDict()["r"], [true, false], "Uint32Array");
    assertDeepEqual(
        $df.dataFrame({ a: new BigInt64Array([0n, -1n, 9223372036854775807n]) })
            .select($df.col("a").eqMissing(new BigInt64Array([0n, 1n, 9223372036854775807n])).alias("r")).toDict()["r"],
        [true, false, true],
        "BigInt64Array"
    );
    assertEqual(
        $df.dataFrame({ a: new Int32Array([]) }).select($df.col("a").eqMissing(new Int32Array([])).alias("r")).height,
        0,
        "Empty TypedArray height"
    );
});

/** 48. Float64Array overlapping subarrays (8-byte element stride) */
test("48. Float64Array overlapping subarrays (8-byte element stride)", () => {
    const raw = new Float64Array([NaN, 1.5, -0, 2.5, 9.9]);
    const v1 = raw.subarray(1, 4); // [1.5, -0, 2.5], byteOffset = 8
    const v2 = raw.subarray(2, 5); // [-0, 2.5, 9.9], byteOffset = 16
    assertEqual(v1.byteOffset, 8, "v1 byteOffset must be 8");
    assertEqual(v2.byteOffset, 16, "v2 byteOffset must be 16");
    const df = $df.dataFrame({ a: v1 });
    assertDeepEqual(df.select($df.col("a").eqMissing(v2).alias("r")).toDict()["r"], [false, false, false], "Overlapping views unequal");
    assertDeepEqual(df.select($df.col("a").eqMissing(v1).alias("r")).toDict()["r"], [true, true, true], "Same view equal");
    assertDeepEqual(df.select($df.col("a").eqMissing(new Float64Array([1.5, 0, 2.5])).alias("r")).toDict()["r"], [true, true, true], "Subarray -0 === 0");
    assertDeepEqual(df.select($df.col("a").eqMissing([1.5, null, 2.5]).alias("r")).toDict()["r"], [true, false, true], "Subarray vs nullable JS array");
});

/** 49. Strings: case, whitespace, control chars, null bytes, zero-width, numeric strings, 'null'/'undefined' */
test("49. Strings: case, whitespace, control chars, null bytes, zero-width, numeric strings, 'null'/'undefined'", () => {
    const df = $df.dataFrame({
        a: ["abc", " a ", "a\tb", "a\r\nb", "a\0b", "a\u200Bb", "0",  "1.0", "-0", "null", "undefined", ""],
        b: ["ABC", "a",   "a b", "a\nb",   "a\0c", "ab",       "00", "1",   "0",  null,   undefined,   null],
    });
    assertDeepEqual(
        df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"],
        [false, false, false, false, false, false, false, false, false, false, false, false],
        "String edge cases must not fold/trim/coerce or match null"
    );
});

/** 50. Strings: ZWJ emoji, skin-tone modifiers, and 50k-char strings differing only at tail */
test("50. Strings: ZWJ emoji, skin-tone modifiers, and 50k-char strings differing only at tail", () => {
    const prefix = "x".repeat(50_000);
    const df = $df.dataFrame({
        a: ["👨‍👩‍👧", "👍🏻", prefix + "a", prefix + "a"],
        b: ["👨", "👍", prefix + "b", prefix + "a"],
    });
    assertDeepEqual(
        df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"],
        [false, false, false, true],
        "Multi-codepoint emoji and long string tail comparison"
    );
});

/** 51. Prototype property names as string values */
test("51. Prototype property names as string values", () => {
    const keys = ["__proto__", "constructor", "toString", "hasOwnProperty", "valueOf", "prototype"];
    const df = $df.dataFrame({ a: keys, b: [...keys] });
    assertDeepEqual(df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"], [true, true, true, true, true, true], "Self prototype keys");
    assertDeepEqual(df.select($df.col("a").eqMissing("__proto__").alias("r")).toDict()["r"], [true, false, false, false, false, false], "Scalar __proto__");
    assertDeepEqual(df.select($df.col("a").eqMissing("constructor").alias("r")).toDict()["r"], [false, true, false, false, false, false], "Scalar constructor");
    assertDeepEqual(df.select($df.col("a").eqMissing(null).alias("r")).toDict()["r"], [false, false, false, false, false, false], "Prototype keys vs null");
});

/** 52. Sparse JS arrays (holes treated as missing and match null/holes) */
test("52. Sparse JS arrays (holes treated as missing and match null/holes)", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparseA = [1, , 3, ,];
    // eslint-disable-next-line no-sparse-arrays
    const sparseB = [1, null, 3, ,];
    const sparseC = [1, 0, 3, undefined];
    const df = $df.dataFrame({ a: sparseA, b: sparseB, c: sparseC });
    assertDeepEqual(df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"], [true, true, true, true], "Sparse holes must match null and holes");
    assertDeepEqual(df.select($df.col("a").eqMissing($df.col("c")).alias("r")).toDict()["r"], [true, false, true, true], "Sparse hole must not match 0, must match undefined");
});

/** 53. Array literal RHS containing null, undefined, NaN, and -0 */
test("53. Array literal RHS containing null, undefined, NaN, and -0", () => {
    const df = $df.dataFrame({ x: [1, null, undefined, NaN, 0] });
    assertDeepEqual(
        df.select($df.col("x").eqMissing([1, undefined as any, null, NaN, -0]).alias("r")).toDict()["r"],
        [true, true, true, true, true],
        "Array literal special values"
    );
    assertDeepEqual(
        $df.dataFrame({ x: [1, null, 2] }).select($df.col("x").eqMissing([null, null, null]).alias("r")).toDict()["r"],
        [false, true, false],
        "Array literal all-null"
    );
});

/** 54. 0-row DataFrame with scalar, null, undefined, NaN, and lit-to-lit */
test("54. 0-row DataFrame with scalar, null, undefined, NaN, and lit-to-lit", () => {
    const empty = $df.dataFrame({ a: [] as number[] });
    for (const [label, expr] of [
        ["eqMissing(1)", $df.col("a").eqMissing(1)],
        ["eqMissing(null)", $df.col("a").eqMissing(null)],
        ["eqMissing(undefined)", $df.col("a").eqMissing(undefined as any)],
        ["eqMissing(NaN)", $df.col("a").eqMissing(NaN)],
        ["lit(null).eqMissing(lit(null))", $df.lit(null).eqMissing($df.lit(null))],
    ] as const) {
        const out = empty.select(expr.alias("r"));
        assertEqual(out.height, 0, `0-row ${label} height must be 0`);
        assertEqual(out.schema.r, DataTypeRegistry.Boolean, `0-row ${label} schema must be Boolean`);
    }
});

/** 55. Empty filter result piped into select(eqMissing(...)) */
test("55. Empty filter result piped into select(eqMissing(...))", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const out = df.filter($df.col("a").gt(999)).select($df.col("a").eqMissing(null).alias("r"));
    assertEqual(out.height, 0, "Empty filtered DF select(eqMissing) height must be 0");
    assertEqual(out.schema.r, DataTypeRegistry.Boolean, "Empty filtered DF select(eqMissing) schema must be Boolean");
});

/** 56. Symmetry: a.eqMissing(b) === b.eqMissing(a) across mixed values */
test("56. Symmetry: a.eqMissing(b) === b.eqMissing(a) across mixed values", () => {
    const df = $df.dataFrame({
        a: [1, 1, -0, NaN, NaN, Infinity, null, null, undefined, "null", "a"],
        b: [1, 2, 0, NaN, 1, -Infinity, null, 1, undefined, null, "b"],
    });
    const ab = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    const ba = df.select($df.col("b").eqMissing($df.col("a")).alias("r")).toDict()["r"];
    assertDeepEqual(ab, [true, false, true, true, false, false, true, false, true, false, false], "Expected eqMissing results");
    assertDeepEqual(ab, ba, "eqMissing() must be symmetric");
});

/** 57. Transitivity (-0/0/+0 and null/undefined/null) and reflexivity exceptions */
test("57. Transitivity (-0/0/+0 and null/undefined/null) and reflexivity exceptions", () => {
    const df1 = $df.dataFrame({ a: [-0, null], b: [0, undefined], c: [+0, null] });
    assertDeepEqual(df1.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"], [true, true], "a===b");
    assertDeepEqual(df1.select($df.col("b").eqMissing($df.col("c")).alias("r")).toDict()["r"], [true, true], "b===c");
    assertDeepEqual(df1.select($df.col("a").eqMissing($df.col("c")).alias("r")).toDict()["r"], [true, true], "a===c");

    const df2 = $df.dataFrame({ x: [NaN, null, undefined, Infinity, -Infinity, -0, ""] });
    assertDeepEqual(
        df2.select($df.col("x").eqMissing($df.col("x")).alias("r")).toDict()["r"],
        [true, true, true, true, true, true, true],
        "Reflexivity (only NaN is false)"
    );
    const dfDate = $df.dataFrame({ d: [new Date("invalid"), new Date(0), null] });
    assertDeepEqual(
        dfDate.select($df.col("d").eqMissing($df.col("d")).alias("r")).toDict()["r"],
        [true, true, true],
        "Date reflexivity (only Invalid Date is false)"
    );
});

/** 58. 2-valued negation in filter() & equivalence with isNull() */
test("58. 2-valued negation in filter() & equivalence with isNull()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4, 5], v: [0, null, NaN, "", "ok"] });
    // Unlike eq(null).not() (which yields null and drops every row), eqMissing(null).not() keeps all non-null rows
    assertDeepEqual(
        df.filter($df.col("v").eqMissing(null).not()).toDict()["id"],
        [1, 3, 4, 5],
        "filter with eqMissing(null).not() keeps all non-null rows including NaN, 0, and ''"
    );

    const df2 = $df.dataFrame({ x: [1, 0, "", NaN, null, false, Infinity, -0] });
    assertDeepEqual(
        df2.select($df.col("x").eqMissing(null).alias("r")).toDict()["r"],
        df2.select($df.col("x").isNull().alias("r")).toDict()["r"],
        "eqMissing(null) must match isNull()"
    );
});

/** 59. Computed LHS/RHS, chained .eqMissing(), and 2-valued .or() */
test("59. Computed LHS/RHS, chained .eqMissing(), and 2-valued .or()", () => {
    const df = $df.dataFrame({ a: [1, 2, null], b: [1, 3, null] });
    assertDeepEqual(df.select($df.col("a").add(1).eqMissing($df.col("b")).alias("r")).toDict()["r"], [false, true, true], "Computed both sides with null");
    assertDeepEqual(df.select($df.col("a").eqMissing($df.col("b")).eqMissing(true).alias("r")).toDict()["r"], [true, false, true], "Chained .eqMissing(true)");
    assertDeepEqual(df.select($df.col("a").eqMissing(1).or($df.col("b").eqMissing(3)).alias("r")).toDict()["r"], [true, true, false], "eqMissing inside or() yields false, never null");
});

/** 60. 1-row reduction broadcast (N-to-1 and 1-to-N), including null first() */
test("60. 1-row reduction broadcast (N-to-1 and 1-to-N), including null first()", () => {
    const dfNullFirst = $df.dataFrame({ a: [null, 1, null, 2] });
    assertDeepEqual(dfNullFirst.select($df.col("a").eqMissing($df.col("a").first()).alias("r")).toDict()["r"], [true, false, true, false], "col.eqMissing(first()) with null");
    assertDeepEqual(dfNullFirst.select($df.col("a").first().eqMissing($df.col("a")).alias("r")).toDict()["r"], [true], "first().eqMissing(col) with null");

    const dfValFirst = $df.dataFrame({ b: [2, 1, 2, null] });
    assertDeepEqual(dfValFirst.select($df.col("b").eqMissing($df.col("b").first()).alias("r")).toDict()["r"], [true, false, true, false], "col.eqMissing(first()) with non-null");
});

/** 61. Aliased RHS does not override default LHS column name */
test("61. Aliased RHS does not override default LHS column name", () => {
    const df = $df.dataFrame({ a: [1, 2], b: [1, 3] });
    const out = df.select($df.col("a").eqMissing($df.col("b").alias("b_alias")));
    assertDeepEqual(out.columns, ["a"], "Default column name must remain LHS 'a'");
});

/** 62. Multiple .eqMissing() expressions in one select (no shared buffer bleed) */
test("62. Multiple .eqMissing() expressions in one select (no shared buffer bleed)", () => {
    const df = $df.dataFrame({ a: [1, 2, null], b: [1, null, null] });
    const out = df.select([
        $df.col("a").eqMissing(1).alias("r1"),
        $df.col("a").eqMissing($df.col("b")).alias("r2"),
        $df.col("b").eqMissing(null).alias("r3"),
    ]).toDict();
    assertDeepEqual(out["r1"], [true, false, false], "r1");
    assertDeepEqual(out["r2"], [true, false, true], "r2");
    assertDeepEqual(out["r3"], [false, true, true], "r3");
});

/** 63. Discriminating groupBy(), interleaved & null-key over("g"), and 0-row groupBy */
test("63. Discriminating groupBy(), interleaved & null-key over(\"g\"), and 0-row groupBy", () => {
    const dfGrp = $df.dataFrame({ g: ["b", "a", "b", "a", "c", null], v: [1, null, 2, 2, 5, null] });
    const rows = dfGrp.groupBy("g").agg($df.col("v").eqMissing(null).any().alias("has_null")).toDicts() as any[];
    assertEqual(rows.find(r => r.g === "a").has_null, true, "group 'a' [null, 2]");
    assertEqual(rows.find(r => r.g === "b").has_null, false, "group 'b' [1, 2] has no nulls");
    assertEqual(rows.find(r => r.g === "c").has_null, false, "group 'c' [5] has no nulls");
    assertEqual(rows.find(r => r.g === null).has_null, true, "group null [null]");

    const dfOver = $df.dataFrame({ g: ["b", "a", "b", "a", null, null], v: [null, 2, null, 5, null, 1] });
    assertDeepEqual(
        dfOver.select($df.col("v").eqMissing($df.col("v").first().over("g")).alias("r")).toDict()["r"],
        [true, true, true, false, true, false],
        "Interleaved and null-key over('g')"
    );

    const emptyGrp = $df.dataFrame({ g: [] as string[], v: [] as number[] })
        .groupBy("g").agg($df.col("v").eqMissing(null).any().alias("has_null"));
    assertEqual(emptyGrp.height, 0, "0-row groupBy height must be 0");
});

/** 64. Multi-column .over(["g1", "g2"]) discriminating both keys and null key */
test("64. Multi-column .over([\"g1\", \"g2\"]) discriminating both keys and null key", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b", null, null],
        g2: [1,   2,   1,   1,   1,    1],
        v:  [null, 20, 99,  50,  null, 60],
    });
    // Ignoring g1 fails row 3 (50 vs null); ignoring g2 fails row 1 (20 vs null)
    assertDeepEqual(
        df.select($df.col("v").eqMissing($df.col("v").first().over(["g1", "g2"])).alias("r")).toDict()["r"],
        [true, true, false, true, true, false],
        "Multi-column over(['g1', 'g2']) with null key"
    );
});

/** 65. .arr.eval() with empty inner array, null outer row, inner null, undefined, and NaN */
test("65. .arr.eval() with empty inner array, null outer row, inner null, undefined, and NaN", () => {
    const df = $df.dataFrame({ a: [[1, null, undefined, NaN, 2], [], null] as any[] });
    const rNull = df.select($df.col("a").arr.eval($df.element().eqMissing(null)).alias("r")).toDict()["r"];
    assertDeepEqual(rNull[0], [false, true, true, false, false], "Inner eqMissing(null)");
    assertDeepEqual(rNull[1], [], "Empty inner array stays []");
    assertEqual(rNull[2], null, "Null outer row stays null");

    const rTwo = df.select($df.col("a").arr.eval($df.element().eqMissing(2)).alias("r")).toDict()["r"];
    assertDeepEqual(rTwo[0], [false, false, false, false, true], "Inner eqMissing(2)");
});

/** 66. withColumns() immutability, values, and overwrite column order */
test("66. withColumns() immutability, values, and overwrite column order", () => {
    const df = $df.dataFrame({ a: [1, null], b: [1, null] });
    const added = df.withColumns($df.col("a").eqMissing($df.col("b")).alias("c"));
    assertDeepEqual(df.columns, ["a", "b"], "Source DF columns unchanged");
    assertDeepEqual(df.toDict()["a"], [1, null], "Source DF values unchanged");
    assertDeepEqual(added.columns, ["a", "b", "c"], "Added column appended");
    assertDeepEqual(added.toDict()["c"], [true, true], "Added column values");

    const overwritten = df.withColumns($df.col("a").eqMissing($df.col("b")).alias("a"));
    assertDeepEqual(overwritten.columns, ["a", "b"], "Overwriting 'a' preserves column order");
    assertDeepEqual(overwritten.toDict()["a"], [true, true], "Overwritten 'a' values");
});

/** 67. Cross-DF reuse across empty -> number/null -> string/null -> all-null -> empty */
test("67. Cross-DF reuse across empty -> number/null -> string/null -> all-null -> empty", () => {
    const expr = $df.col("a").eqMissing($df.col("b")).alias("r");
    assertEqual($df.dataFrame({ a: [] as number[], b: [] as number[] }).select(expr).height, 0, "Empty #1");
    assertDeepEqual($df.dataFrame({ a: [1, NaN, null], b: [1, NaN, null] }).select(expr).toDict()["r"], [true, true, true], "Number/null DF");
    assertDeepEqual($df.dataFrame({ a: ["x", null], b: ["z", null] }).select(expr).toDict()["r"], [false, true], "String/null DF");
    assertDeepEqual($df.dataFrame({ a: [null, null], b: [null, undefined] }).select(expr).toDict()["r"], [true, true], "All-null DF");
    assertEqual($df.dataFrame({ a: [] as string[], b: [] as string[] }).select(expr).height, 0, "Empty #2");
});

/** 68. Schema dtype is Boolean across string, Date, BigInt, Boolean, all-null, and all-undefined */
test("68. Schema dtype is Boolean across string, Date, BigInt, Boolean, all-null, and all-undefined", () => {
    const s = $df.dataFrame({ a: ["x", null] }).select($df.col("a").eqMissing("x").alias("r")).schema.r;
    const d = $df.dataFrame({ a: [new Date(0), null] }).select($df.col("a").eqMissing(null).alias("r")).schema.r;
    const bi = $df.dataFrame({ a: [1n, null] }).select($df.col("a").eqMissing(null).alias("r")).schema.r;
    const bl = $df.dataFrame({ a: [true, false] }).select($df.col("a").eqMissing(true).alias("r")).schema.r;
    const nl = $df.dataFrame({ a: [null, null] }).select($df.col("a").eqMissing(null).alias("r")).schema.r;
    const ud = $df.dataFrame({ a: [undefined, undefined] }).select($df.col("a").eqMissing(null).alias("r")).schema.r;
    assertEqual(s, DataTypeRegistry.Boolean, "String eqMissing schema");
    assertEqual(d, DataTypeRegistry.Boolean, "Date eqMissing schema");
    assertEqual(bi, DataTypeRegistry.Boolean, "BigInt eqMissing schema");
    assertEqual(bl, DataTypeRegistry.Boolean, "Boolean eqMissing schema");
    assertEqual(nl, DataTypeRegistry.Boolean, "All-null eqMissing schema");
    assertEqual(ud, DataTypeRegistry.Boolean, "All-undefined eqMissing schema");
});

/** 69. Missing LHS and missing RHS errors cite 'missing' */
test("69. Missing LHS and missing RHS errors cite 'missing'", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    for (const [label, fn] of [
        ["LHS", () => df.select($df.col("missing").eqMissing(1))],
        ["RHS", () => df.select($df.col("a").eqMissing($df.col("missing")))],
    ] as const) {
        let threw = false;
        try {
            fn();
        } catch (e: any) {
            threw = String(e?.message ?? e).includes("missing");
        }
        assert(threw, `Missing ${label} column must throw referencing 'missing'`);
    }
});

/** 70. Source JS array and TypedArray are not mutated */
test("70. Source JS array and TypedArray are not mutated", () => {
    const srcA = [1, null, 3];
    const srcB = new Int32Array([1, 0, 3]);
    const df = $df.dataFrame({ a: srcA });
    const res = df.select($df.col("a").eqMissing(srcB).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Result matches");
    assertDeepEqual(srcA, [1, null, 3], "Source JS array untouched");
    assertDeepEqual(Array.from(srcB), [1, 0, 3], "Source TypedArray untouched");
});

/** 71. Single-row DataFrame edge cases */
test("71. Single-row DataFrame edge cases", () => {
    assertDeepEqual($df.dataFrame({ a: [1] }).select($df.col("a").eqMissing(1).alias("r")).toDict()["r"], [true], "Single true");
    assertDeepEqual($df.dataFrame({ a: [NaN] }).select($df.col("a").eqMissing(NaN).alias("r")).toDict()["r"], [true], "Single NaN vs NaN");
    assertDeepEqual($df.dataFrame({ a: [NaN] }).select($df.col("a").eqMissing(null).alias("r")).toDict()["r"], [false], "Single NaN vs null");
    assertDeepEqual($df.dataFrame({ a: [null] }).select($df.col("a").eqMissing(null).alias("r")).toDict()["r"], [true], "Single null vs null");
    assertDeepEqual($df.dataFrame({ a: [undefined] }).select($df.col("a").eqMissing(null).alias("r")).toDict()["r"], [true], "Single undefined vs null");
    assertDeepEqual($df.dataFrame({ a: [null] }).select($df.col("a").eqMissing(undefined as any).alias("r")).toDict()["r"], [true], "Single null vs undefined");
    assertDeepEqual($df.dataFrame({ a: [1] }).select($df.col("a").eqMissing(null).alias("r")).toDict()["r"], [false], "Single non-null vs null");
});

/** 72. Tricky column names (dots, spaces, constructor, toString) */
test("72. Tricky column names (dots, spaces, constructor, toString)", () => {
    const df = $df.dataFrame({ "a.b": [1, null], "my col": [1, null], "constructor": [null, 2], "toString": [null, 3] });
    assertDeepEqual(df.select($df.col("a.b").eqMissing($df.col("my col")).alias("r")).toDict()["r"], [true, true], "Dotted and spaced column names");
    assertDeepEqual(df.select($df.col("constructor").eqMissing($df.col("toString")).alias("r")).toDict()["r"], [true, false], "constructor and toString column names");
});

/** 73. Strict 2-valued invariant (Object.is check — never returns null or undefined) */
test("73. Strict 2-valued invariant (Object.is check — never returns null or undefined)", () => {
    const df = $df.dataFrame({
        a: [null, undefined, 1, NaN, null, 0],
        b: [null, undefined, null, null, 1, undefined],
    });
    const res = df.select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    const expected = [true, true, false, false, false, false];
    for (let i = 0; i < expected.length; i++) {
        assert(Object.is(res[i], expected[i]), `Row ${i} must be strictly ${expected[i]}, got ${String(res[i])}`);
    }
});

/** 74. Exhaustive 10,000-row verification across all null/NaN/-0/match states */
test("74. Exhaustive 10,000-row verification across all null/NaN/-0/match states", () => {
    const n = 10_000;
    const a = new Array<number | null | undefined>(n);
    const b = new Array<number | null | undefined>(n);
    for (let i = 0; i < n; i++) {
        const m = i % 7;
        a[i] = m === 0 ? i : m === 1 ? -0 : m === 2 || m === 3 ? NaN : m === 5 ? undefined : null;
        b[i] = m === 0 ? i : m === 1 ? 0 : m === 2 ? NaN : m === 6 ? i : null;
    }
    const res = $df.dataFrame({ a, b }).select($df.col("a").eqMissing($df.col("b")).alias("r")).toDict()["r"];
    assertEqual(res.length, n, "10k length");
    for (let i = 0; i < n; i++) {
        const m = i % 7;
        const expected = m === 0 || m === 1 || m === 2 || m === 4 || m === 5;
        assert(Object.is(res[i], expected), `10k row ${i} expected ${expected}, got ${String(res[i])}`);
    }
});

console.log("Passed columnExpressions/mixins/standardExpr/eqMissing.test.ts (74 tests)!");
