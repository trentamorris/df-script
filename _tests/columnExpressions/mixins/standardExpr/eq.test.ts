import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/eq.test.ts...");

/** 1. Numbers: equal and unequal integers and floats */
test("1. Numbers: equal and unequal integers and floats", () => {
    const df = $df.dataFrame({ a: [10, 20, 30.5, -5], b: [10, 99, 30.5, 5] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, false], "Number eq mismatch");
});

/** 2. Zero sign semantics: -0 vs +0 and 0 */
test("2. Zero sign semantics: -0 vs +0 and 0", () => {
    const df = $df.dataFrame({ a: [-0, +0, 0, -0], b: [0, -0, 0, -0] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true, true], "-0 and +0 must be equal under ===");
});

/** 3. IEEE 754 NaN vs NaN yields false */
test("3. IEEE 754 NaN vs NaN yields false", () => {
    const df = $df.dataFrame({ a: [NaN, NaN, 10], b: [NaN, 10, NaN] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, false], "NaN === NaN must be false");
});

/** 4. NaN vs null yields null under Kleene logic */
test("4. NaN vs null yields null under Kleene logic", () => {
    const df = $df.dataFrame({ a: [NaN, null], b: [null, NaN] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [null, null], "NaN === null must be null");
});

/** 5. Positive and negative Infinity */
test("5. Positive and negative Infinity", () => {
    const df = $df.dataFrame({
        a: [Infinity, -Infinity, Infinity, Infinity, -Infinity],
        b: [Infinity, -Infinity, -Infinity, 1e308, -1e308]
    });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false, false, false], "Infinity eq mismatch");
});

/** 6. null vs null yields null under Kleene logic */
test("6. null vs null yields null under Kleene logic", () => {
    const df = $df.dataFrame({ a: [null, 10, null], b: [null, null, 20] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [null, null, null], "Kleene null eq must return null");
});

/** 7. null vs undefined yields null */
test("7. null vs undefined yields null", () => {
    const df = $df.dataFrame({ a: [null, undefined], b: [undefined, null] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [null, null], "null vs undefined must return null");
});

/** 8. undefined vs undefined yields null */
test("8. undefined vs undefined yields null", () => {
    const df = $df.dataFrame({ a: [undefined, 1], b: [undefined, undefined] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [null, null], "undefined vs undefined must return null");
});

/** 9. Strings: empty string, identical, different */
test("9. Strings: empty string, identical, different", () => {
    const df = $df.dataFrame({ a: ["", "apple", "banana", ""], b: ["", "apple", "orange", " "] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false, false], "String eq mismatch");
});

/** 10. Strings: Unicode, emojis, and NFC vs NFD (strict code-unit equality) */
test("10. Strings: Unicode, emojis, and NFC vs NFD (strict code-unit equality)", () => {
    const nfc = "\u00e9"; // "é"
    const nfd = "e\u0301"; // "e" + combining acute accent
    const df = $df.dataFrame({ a: ["café", "🚀", nfc, nfc], b: ["café", "🚀", nfc, nfd] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true, false], "NFC vs NFD must differ under strict ===");
});

/** 11. Booleans */
test("11. Booleans", () => {
    const df = $df.dataFrame({ a: [true, true, false, false], b: [true, false, true, false] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, false, true], "Boolean eq mismatch");
});

/** 12. BigInt */
test("12. BigInt", () => {
    const df = $df.dataFrame({ a: [0n, 100n, -5n, 9007199254740993n], b: [0n, 999n, -5n, 9007199254740992n] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, false], "BigInt eq mismatch");
});

/** 13. Date: same timestamp, different object instance, different timestamp */
test("13. Date: same timestamp, different object instance, different timestamp", () => {
    const d1 = new Date("2026-01-01T00:00:00.000Z");
    const d1Copy = new Date("2026-01-01T00:00:00.000Z");
    const d2 = new Date("2026-06-01T00:00:00.000Z");
    const df = $df.dataFrame({ a: [d1, d1], b: [d1Copy, d2] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false], "Date timestamp equality mismatch");
});

/** 14. Date: invalid Date instances */
test("14. Date: invalid Date instances", () => {
    const inv1 = new Date("invalid");
    const inv2 = new Date("invalid");
    const valid = new Date("2026-01-01T00:00:00.000Z");
    const df = $df.dataFrame({ a: [inv1, inv1], b: [inv2, valid] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false], "Invalid Date comparison mismatch");
});

/** 15. Mixed ObjectType column with strict equality */
test("15. Mixed ObjectType column with strict equality", () => {
    const obj = { k: 1 };
    const df = $df.dataFrame({
        a: [obj, 10, "10", true, null],
        b: [obj, "10", 10, "true", 10]
    });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, true, true, null], "Mixed ObjectType eq mismatch");
});

/** 16. Scalar literal broadcasting including scalar null */
test("16. Scalar literal broadcasting including scalar null", () => {
    const df = $df.dataFrame({ x: [1, 2, 3, 2, null] });
    const r2 = df.select($df.col("x").eq(2).alias("r")).toDict()["r"];
    assertDeepEqual(r2, [false, true, false, true, null], "Scalar 2 eq mismatch");
    const rNull = df.select($df.col("x").eq(null).alias("r")).toDict()["r"];
    assertDeepEqual(rNull, [null, null, null, null, null], "Scalar null eq must yield all nulls");
});

/** 17. $df.lit() operand */
test("17. $df.lit() operand", () => {
    const df = $df.dataFrame({ x: ["a", "b", null, "a"] });
    const res = df.select($df.col("x").eq($df.lit("a")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, null, true], "$df.lit() eq mismatch");
});

/** 18. Self-comparison (col.eq(col)) */
test("18. Self-comparison (col.eq(col))", () => {
    const df = $df.dataFrame({ x: [1, NaN, null, 0, -0] });
    const res = df.select($df.col("x").eq($df.col("x")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, null, true, true], "Self-comparison eq mismatch");
});

/** 19. Array literal operand */
test("19. Array literal operand", () => {
    const df = $df.dataFrame({ x: ["a", "b", "c"] });
    const res = df.select($df.col("x").eq(["a", "z", "c"]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Array literal eq mismatch");
});

/** 20. TypedArray: Int32Array */
test("20. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ a: new Int32Array([1, -2, 3]) });
    const res = df.select($df.col("a").eq(new Int32Array([1, 2, 3])).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Int32Array eq mismatch");
});

/** 21. TypedArray: Float64Array with NaN and -0 */
test("21. TypedArray: Float64Array with NaN and -0", () => {
    const df = $df.dataFrame({ a: new Float64Array([1.5, NaN, -0]) });
    const res = df.select($df.col("a").eq(new Float64Array([1.5, NaN, 0])).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Float64Array eq mismatch");
});

/** 22. TypedArray: Float32Array */
test("22. TypedArray: Float32Array", () => {
    const df = $df.dataFrame({ a: new Float32Array([0.5, 2.5, 3.5]) });
    const res = df.select($df.col("a").eq(new Float32Array([0.5, 9.0, 3.5])).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Float32Array eq mismatch");
});

/** 23. TypedArray with non-zero byteOffset subarray */
test("23. TypedArray with non-zero byteOffset subarray", () => {
    const buf = new Int32Array([99, 10, 20, 30, 88]);
    const subA = buf.subarray(1, 4);
    const bufB = new Int32Array([77, 10, 0, 30, 66]);
    const subB = bufB.subarray(1, 4);
    assert(subA.byteOffset > 0, "subA must have non-zero byteOffset");
    const df = $df.dataFrame({ a: subA });
    const res = df.select($df.col("a").eq(subB).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Subarray non-zero byteOffset eq mismatch");
});

/** 24. 0-row DataFrame */
test("24. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r"));
    assertEqual(res.height, 0, "0-row DF height must be 0");
});

/** 25. All-null column */
test("25. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").eq(null).alias("r")).toDict()["r"];
    assertDeepEqual(res, [null, null, null], "All-null eq(null) must return all nulls");
});

/** 26. Schema dtype is Boolean */
test("26. Schema dtype is Boolean", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const out = df.select($df.col("a").eq(2).alias("is_two"));
    assertEqual(out.schema.is_two, DataTypeRegistry.Boolean, "eq schema dtype must be Boolean");
});

/** 27. Default unaliased column name */
test("27. Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const out = df.select($df.col("a").eq(1));
    assertDeepEqual(out.columns, ["a"], "Default unaliased name must be source column name");
});

/** 28. df.slice(1, 3) */
test("28. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [0, 1, 2, 3, 4], b: [0, 1, 9, 3, 4] });
    const res = df.slice(1, 3).select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false], "slice(1, 3) eq mismatch");
});

/** 29. Empty slice and empty filter */
test("29. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    assertEqual(df.slice(0, 0).select($df.col("a").eq(1).alias("r")).height, 0, "empty slice height must be 0");
    assertEqual(df.filter($df.col("a").eq(999)).height, 0, "empty filter height must be 0");
});

/** 30. Discriminating filter() drops false and null */
test("30. Discriminating filter() drops false and null", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4], status: ["active", "pending", null, "active"] });
    const ids = df.filter($df.col("status").eq("active")).toDict()["id"];
    assertDeepEqual(ids, [1, 4], "filter with eq must keep only strictly true rows");
});

/** 31. groupBy().agg() + sort({ by: "g" }) */
test("31. groupBy().agg() + sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "a", "b"], v: [1, 2, 2, 3] });
    const out = df.groupBy("g").agg($df.col("v").eq(2).any().alias("has_two")).sort({ by: "g" });
    assertDeepEqual(out.toDict()["g"], ["a", "b"], "groupBy g mismatch");
    assertDeepEqual(out.toDict()["has_two"], [true, false], "groupBy eq agg mismatch");
});

/** 32. Window .over("g") */
test("32. Window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b", "b"], v: [1, 2, 5, 5] });
    const res = df.select($df.col("v").eq($df.col("v").first().over("g")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, true], "over('g') eq mismatch");
});

/** 33. .arr.eval() */
test("33. .arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [2, 2, 4]] });
    const res = df.select($df.col("a").arr.eval($df.element().eq(2)).alias("r")).toDict()["r"];
    assertDeepEqual(res, [[false, true, false], [true, true, false]], "arr.eval eq mismatch");
});

/** 34. Cross-DF reuse of expression */
test("34. Cross-DF reuse of expression", () => {
    const expr = $df.col("a").eq(2).alias("r");
    const df1 = $df.dataFrame({ a: [1, 2] });
    const df2 = $df.dataFrame({ a: [2, 3, 2] });
    assertDeepEqual(df1.select(expr).toDict()["r"], [false, true], "cross-DF df1 eq mismatch");
    assertDeepEqual(df2.select(expr).toDict()["r"], [true, false, true], "cross-DF df2 eq mismatch");
});

/** 35. Missing column error */
test("35. Missing column error", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing").eq(1));
    } catch {
        threw = true;
    }
    assert(threw, "eq on missing column must throw");
});

/** 36. 10,000-row performance and correctness */
test("36. 10,000-row performance and correctness", () => {
    const n = 10_000;
    const a = new Array<number>(n);
    for (let i = 0; i < n; i++) a[i] = i % 2;
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").eq(1).alias("r")).toDict()["r"];
    assertEqual(res.length, n, "10k row length mismatch");
    assertEqual(res[0], false, "10k row[0] mismatch");
    assertEqual(res[1], true, "10k row[1] mismatch");
    assertEqual(res[n - 1], true, "10k row[n-1] mismatch");
});

/** 37. Subnormal numbers (Number.MIN_VALUE vs 0 and negative) */
test("37. Subnormal numbers (Number.MIN_VALUE vs 0 and negative)", () => {
    const df = $df.dataFrame({
        a: [Number.MIN_VALUE, Number.MIN_VALUE, 0, -Number.MIN_VALUE],
        b: [Number.MIN_VALUE, 0, Number.MIN_VALUE, Number.MIN_VALUE],
    });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, false, false], "Subnormal equality mismatch");
});

/** 38. IEEE 754 precision limits (MAX_SAFE_INTEGER, 0.1+0.2, MAX_VALUE) */
test("38. IEEE 754 precision limits (MAX_SAFE_INTEGER, 0.1+0.2, MAX_VALUE)", () => {
    const df = $df.dataFrame({
        a: [Number.MAX_SAFE_INTEGER, 9007199254740992, 0.1 + 0.2, Number.MAX_VALUE],
        b: [Number.MAX_SAFE_INTEGER, 9007199254740993, 0.3, -Number.MAX_VALUE],
    });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false, false], "IEEE 754 precision semantics mismatch");
});

/** 39. Signed 32-bit int boundaries (no | 0 truncation of scalar RHS) */
test("39. Signed 32-bit int boundaries (no | 0 truncation of scalar RHS)", () => {
    const df = $df.dataFrame({ a: new Int32Array([2147483647, -2147483648, 0]) });
    assertDeepEqual(
        df.select($df.col("a").eq([2147483647, -2147483648, 2147483648]).alias("r")).toDict()["r"],
        [true, true, false],
        "Int32 boundary array eq mismatch"
    );
    assertDeepEqual(
        df.select($df.col("a").eq(2147483648).alias("r")).toDict()["r"],
        [false, false, false],
        "Scalar 2147483648 must not truncate to -2147483648"
    );
});

/** 40. Float32Array precision & special values (NaN, -0, Infinity) */
test("40. Float32Array precision & special values (NaN, -0, Infinity)", () => {
    const f = Math.fround(0.1);
    const df = $df.dataFrame({ a: new Float32Array([f, NaN, -0, Infinity]) });
    const res = df.select($df.col("a").eq(new Float32Array([0.1, NaN, 0, Infinity])).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, true], "Float32Array special value eq mismatch");
});

/** 41. Scalar and $df.lit() for -0, NaN, and Infinity */
test("41. Scalar and $df.lit() for -0, NaN, and Infinity", () => {
    const df = $df.dataFrame({ a: [0, -0, NaN, null, Infinity, -Infinity] });
    assertDeepEqual(df.select($df.col("a").eq(-0).alias("r")).toDict()["r"], [true, true, false, null, false, false], "Scalar -0");
    assertDeepEqual(df.select($df.col("a").eq(NaN).alias("r")).toDict()["r"], [false, false, false, null, false, false], "Scalar NaN");
    assertDeepEqual(df.select($df.col("a").eq(Infinity).alias("r")).toDict()["r"], [false, false, false, null, true, false], "Scalar Infinity");
    assertDeepEqual(df.select($df.col("a").eq($df.lit(NaN)).alias("r")).toDict()["r"], [false, false, false, null, false, false], "lit(NaN)");
    assertDeepEqual(df.select($df.col("a").eq($df.lit(-0)).alias("r")).toDict()["r"], [true, true, false, null, false, false], "lit(-0)");
});

/** 42. Scalar undefined & $df.lit(undefined) yield strict null */
test("42. Scalar undefined & $df.lit(undefined) yield strict null", () => {
    const df = $df.dataFrame({ a: [1, 0, "", null, NaN] });
    const rScalar = df.select($df.col("a").eq(undefined as any).alias("r")).toDict()["r"];
    const rLit = df.select($df.col("a").eq($df.lit(undefined as any)).alias("r")).toDict()["r"];
    for (let i = 0; i < df.height; i++) {
        assert(Object.is(rScalar[i], null), `Scalar undefined row ${i} must be strict null`);
        assert(Object.is(rLit[i], null), `lit(undefined) row ${i} must be strict null`);
    }
});

/** 43. $df.lit() on LHS */
test("43. $df.lit() on LHS", () => {
    const df = $df.dataFrame({ x: [1, 2, null, NaN] });
    assertDeepEqual(df.select($df.lit(2).eq($df.col("x")).alias("r")).toDict()["r"], [false, true, null, false], "lit(2) on LHS");
    assertDeepEqual(df.select($df.lit(null).eq($df.col("x")).alias("r")).toDict()["r"], [null, null, null, null], "lit(null) on LHS");
    assertDeepEqual(df.select($df.lit(NaN).eq($df.col("x")).alias("r")).toDict()["r"], [false, false, null, false], "lit(NaN) on LHS");
});

/** 44. Scalar broadcasts for string, boolean, BigInt, and Date */
test("44. Scalar broadcasts for string, boolean, BigInt, and Date", () => {
    assertDeepEqual(
        $df.dataFrame({ s: ["a", "", null] }).select($df.col("s").eq("").alias("r")).toDict()["r"],
        [false, true, null],
        "Scalar empty string"
    );
    assertDeepEqual(
        $df.dataFrame({ b: [true, false, null] }).select($df.col("b").eq(false).alias("r")).toDict()["r"],
        [false, true, null],
        "Scalar boolean false"
    );
    assertDeepEqual(
        $df.dataFrame({ n: [0n, 1n, null] }).select($df.col("n").eq(0n).alias("r")).toDict()["r"],
        [true, false, null],
        "Scalar BigInt 0n"
    );
    assertDeepEqual(
        $df.dataFrame({ d: [new Date("1970-01-01T00:00:00.000Z"), new Date(1), null] })
            .select($df.col("d").eq(new Date(0)).alias("r")).toDict()["r"],
        [true, false, null],
        "Scalar Date epoch 0"
    );
});

/** 45. Date 1ms difference, null, and undefined */
test("45. Date 1ms difference, null, and undefined", () => {
    const t0 = new Date("2026-01-01T00:00:00.000Z");
    const t1 = new Date("2026-01-01T00:00:00.001Z");
    const df = $df.dataFrame({ a: [t0, t0, t0, null], b: [t1, null, undefined, t0] });
    assertDeepEqual(df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"], [false, null, null, null], "Date 1ms/null/undefined");
});

/** 46. Scalar Invalid Date vs Invalid Date, valid Date, and null */
test("46. Scalar Invalid Date vs Invalid Date, valid Date, and null", () => {
    const df = $df.dataFrame({ d: [new Date("invalid"), new Date(0), null] });
    assertDeepEqual(
        df.select($df.col("d").eq(new Date("invalid")).alias("r")).toDict()["r"],
        [false, false, null],
        "Scalar invalid Date"
    );
});

/** 47. Cross-type TypedArray (Int32Array vs Float64Array, JS array, scalar null/NaN) */
test("47. Cross-type TypedArray (Int32Array vs Float64Array, JS array, scalar null/NaN)", () => {
    const df = $df.dataFrame({ a: new Int32Array([1, 2, 3]) });
    assertDeepEqual(df.select($df.col("a").eq(new Float64Array([1.0, 2.5, 3.0])).alias("r")).toDict()["r"], [true, false, true], "Int32 vs Float64");
    assertDeepEqual(df.select($df.col("a").eq([1, 2, 9]).alias("r")).toDict()["r"], [true, true, false], "Int32 vs JS array");
    assertDeepEqual(df.select($df.col("a").eq(null).alias("r")).toDict()["r"], [null, null, null], "Int32 vs null");
    assertDeepEqual(df.select($df.col("a").eq(NaN).alias("r")).toDict()["r"], [false, false, false], "Int32 vs NaN");
});

/** 48. Remaining TypedArrays and empty TypedArray */
test("48. Remaining TypedArrays and empty TypedArray", () => {
    assertDeepEqual($df.dataFrame({ a: new Uint8Array([0, 255]) }).select($df.col("a").eq(new Uint8Array([0, 1])).alias("r")).toDict()["r"], [true, false], "Uint8Array");
    assertDeepEqual($df.dataFrame({ a: new Uint8ClampedArray([0, 255]) }).select($df.col("a").eq([0, 255]).alias("r")).toDict()["r"], [true, true], "Uint8ClampedArray");
    assertDeepEqual($df.dataFrame({ a: new Int16Array([-32768, 32767]) }).select($df.col("a").eq(new Int16Array([-32768, 0])).alias("r")).toDict()["r"], [true, false], "Int16Array");
    assertDeepEqual($df.dataFrame({ a: new Uint32Array([0, 4294967295]) }).select($df.col("a").eq(new Uint32Array([0, 4294967294])).alias("r")).toDict()["r"], [true, false], "Uint32Array");
    assertDeepEqual(
        $df.dataFrame({ a: new BigInt64Array([0n, -1n, 9223372036854775807n]) })
            .select($df.col("a").eq(new BigInt64Array([0n, 1n, 9223372036854775807n])).alias("r")).toDict()["r"],
        [true, false, true],
        "BigInt64Array"
    );
    assertEqual(
        $df.dataFrame({ a: new Int32Array([]) }).select($df.col("a").eq(new Int32Array([])).alias("r")).height,
        0,
        "Empty TypedArray height"
    );
});

/** 49. Float64Array overlapping subarrays (8-byte element stride) */
test("49. Float64Array overlapping subarrays (8-byte element stride)", () => {
    const raw = new Float64Array([NaN, 1.5, -0, 2.5, 9.9]);
    const v1 = raw.subarray(1, 4); // [1.5, -0, 2.5], byteOffset = 8
    const v2 = raw.subarray(2, 5); // [-0, 2.5, 9.9], byteOffset = 16
    assertEqual(v1.byteOffset, 8, "v1 byteOffset must be 8");
    assertEqual(v2.byteOffset, 16, "v2 byteOffset must be 16");
    const df = $df.dataFrame({ a: v1 });
    assertDeepEqual(df.select($df.col("a").eq(v2).alias("r")).toDict()["r"], [false, false, false], "Overlapping views unequal");
    assertDeepEqual(df.select($df.col("a").eq(v1).alias("r")).toDict()["r"], [true, true, true], "Same view equal");
    assertDeepEqual(df.select($df.col("a").eq(new Float64Array([1.5, 0, 2.5])).alias("r")).toDict()["r"], [true, true, true], "Subarray -0 === 0");
});

/** 50. Strings: case sensitivity, whitespace, control chars, null bytes, zero-width, numeric strings */
test("50. Strings: case sensitivity, whitespace, control chars, null bytes, zero-width, numeric strings", () => {
    const df = $df.dataFrame({
        a: ["abc", " a ", "a\tb", "a\r\nb", "a\0b", "a\u200Bb", "0",  "1.0", "-0", ""],
        b: ["ABC", "a",   "a b", "a\nb",   "a\0c", "ab",       "00", "1",   "0",  null],
    });
    assertDeepEqual(
        df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"],
        [false, false, false, false, false, false, false, false, false, null],
        "String edge cases must not fold/trim/coerce"
    );
});

/** 51. Strings: ZWJ emoji, skin-tone modifiers, and 50k-char strings differing only at tail */
test("51. Strings: ZWJ emoji, skin-tone modifiers, and 50k-char strings differing only at tail", () => {
    const prefix = "x".repeat(50_000);
    const df = $df.dataFrame({
        a: ["👨‍👩‍👧", "👍🏻", prefix + "a", prefix + "a"],
        b: ["👨", "👍", prefix + "b", prefix + "a"],
    });
    assertDeepEqual(
        df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"],
        [false, false, false, true],
        "Multi-codepoint emoji and long string tail comparison"
    );
});

/** 52. Prototype property names as string values */
test("52. Prototype property names as string values", () => {
    const keys = ["__proto__", "constructor", "toString", "hasOwnProperty", "valueOf", "prototype"];
    const df = $df.dataFrame({ a: keys, b: [...keys] });
    assertDeepEqual(df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"], [true, true, true, true, true, true], "Self prototype keys");
    assertDeepEqual(df.select($df.col("a").eq("__proto__").alias("r")).toDict()["r"], [true, false, false, false, false, false], "Scalar __proto__");
    assertDeepEqual(df.select($df.col("a").eq("constructor").alias("r")).toDict()["r"], [false, true, false, false, false, false], "Scalar constructor");
});

/** 53. Sparse JS arrays (holes treated as null, not skipped or undefined === undefined) */
test("53. Sparse JS arrays (holes treated as null, not skipped or undefined === undefined)", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparseA = [1, , 3, ,];
    // eslint-disable-next-line no-sparse-arrays
    const sparseB = [1, null, 3, ,];
    const df = $df.dataFrame({ a: sparseA, b: sparseB });
    assertDeepEqual(df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"], [true, null, true, null], "Sparse array holes must yield null");
});

/** 54. Array literal RHS containing null, undefined, NaN, and -0 */
test("54. Array literal RHS containing null, undefined, NaN, and -0", () => {
    const df = $df.dataFrame({ x: [1, null, NaN, 0] });
    const res = df.select($df.col("x").eq([1, undefined as any, NaN, -0]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, null, false, true], "Array literal special values");
});

/** 55. 0-row DataFrame with scalar, null, NaN, and lit-to-lit */
test("55. 0-row DataFrame with scalar, null, NaN, and lit-to-lit", () => {
    const empty = $df.dataFrame({ a: [] as number[] });
    for (const [label, expr] of [
        ["eq(1)", $df.col("a").eq(1)],
        ["eq(null)", $df.col("a").eq(null)],
        ["eq(NaN)", $df.col("a").eq(NaN)],
        ["lit.eq(lit)", $df.lit(1).eq($df.lit(1))],
    ] as const) {
        const out = empty.select(expr.alias("r"));
        assertEqual(out.height, 0, `0-row ${label} height must be 0`);
        assertEqual(out.schema.r, DataTypeRegistry.Boolean, `0-row ${label} schema must be Boolean`);
    }
});

/** 56. Empty filter result piped into select(eq(...)) */
test("56. Empty filter result piped into select(eq(...))", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const out = df.filter($df.col("a").gt(999)).select($df.col("a").eq(1).alias("r"));
    assertEqual(out.height, 0, "Empty filtered DF select(eq) height must be 0");
    assertEqual(out.schema.r, DataTypeRegistry.Boolean, "Empty filtered DF select(eq) schema must be Boolean");
});

/** 57. Symmetry: a.eq(b) === b.eq(a) across mixed values */
test("57. Symmetry: a.eq(b) === b.eq(a) across mixed values", () => {
    const df = $df.dataFrame({
        a: [1, 1, -0, NaN, NaN, Infinity, null, null, undefined, "a"],
        b: [1, 2, 0, NaN, 1, -Infinity, null, 1, undefined, "b"],
    });
    const ab = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    const ba = df.select($df.col("b").eq($df.col("a")).alias("r")).toDict()["r"];
    assertDeepEqual(ab, [true, false, true, true, false, false, null, null, null, false], "Expected Kleene results");
    assertDeepEqual(ab, ba, "eq() must be symmetric");
});

/** 58. Transitivity (-0, 0, +0) and reflexivity exceptions */
test("58. Transitivity (-0, 0, +0) and reflexivity exceptions", () => {
    const df1 = $df.dataFrame({ a: [-0, 1], b: [0, 1], c: [+0, 1] });
    assertDeepEqual(df1.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"], [true, true], "a===b");
    assertDeepEqual(df1.select($df.col("b").eq($df.col("c")).alias("r")).toDict()["r"], [true, true], "b===c");
    assertDeepEqual(df1.select($df.col("a").eq($df.col("c")).alias("r")).toDict()["r"], [true, true], "a===c");

    const df2 = $df.dataFrame({ x: [NaN, null, undefined, Infinity, -Infinity, -0, ""] });
    assertDeepEqual(
        df2.select($df.col("x").eq($df.col("x")).alias("r")).toDict()["r"],
        [true, null, null, true, true, true, true],
        "Reflexivity exceptions"
    );
});

/** 59. Computed LHS/RHS, chained .eq(), and Kleene .or() */
test("59. Computed LHS/RHS, chained .eq(), and Kleene .or()", () => {
    const df = $df.dataFrame({ a: [1, 2, null], b: [1, 3, 2] });
    assertDeepEqual(df.select($df.col("a").add(1).eq($df.col("b")).alias("r")).toDict()["r"], [false, true, null], "Computed both sides");
    assertDeepEqual(df.select($df.col("a").eq($df.col("b")).eq(true).alias("r")).toDict()["r"], [true, false, null], "Chained .eq(true)");
    assertDeepEqual(df.select($df.col("a").eq(1).or($df.col("b").eq(3)).alias("r")).toDict()["r"], [true, true, null], "eq() inside Kleene or()");
});

/** 60. 1-row reduction broadcast (N-to-1 and 1-to-N) */
test("60. 1-row reduction broadcast (N-to-1 and 1-to-N)", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 2] });
    assertDeepEqual(df.select($df.col("a").eq($df.col("a").first()).alias("r")).toDict()["r"], [true, false, false, false], "col.eq(first())");
    assertDeepEqual(df.select($df.col("a").first().eq($df.col("a")).alias("r")).toDict()["r"], [true], "first().eq(col)");
});

/** 61. Aliased RHS does not override default LHS column name */
test("61. Aliased RHS does not override default LHS column name", () => {
    const df = $df.dataFrame({ a: [1, 2], b: [1, 3] });
    const out = df.select($df.col("a").eq($df.col("b").alias("b_alias")));
    assertDeepEqual(out.columns, ["a"], "Default column name must remain LHS 'a'");
});

/** 62. Multiple .eq() expressions in one select (no shared buffer bleed) */
test("62. Multiple .eq() expressions in one select (no shared buffer bleed)", () => {
    const df = $df.dataFrame({ a: [1, 2, null], b: [1, 3, 2] });
    const out = df.select([
        $df.col("a").eq(1).alias("r1"),
        $df.col("a").eq($df.col("b")).alias("r2"),
        $df.col("b").eq(3).alias("r3"),
    ]).toDict();
    assertDeepEqual(out["r1"], [true, false, null], "r1");
    assertDeepEqual(out["r2"], [true, false, null], "r2");
    assertDeepEqual(out["r3"], [false, true, false], "r3");
});

/** 63. Interleaved groups & null key in over("g") and groupBy("g") */
test("63. Interleaved groups & null key in over(\"g\") and groupBy(\"g\")", () => {
    const dfOver = $df.dataFrame({ g: ["b", "a", "b", "a", null, null], v: [1, 2, 3, 2, 5, 6] });
    assertDeepEqual(
        dfOver.select($df.col("v").eq($df.col("v").first().over("g")).alias("r")).toDict()["r"],
        [true, true, false, true, true, false],
        "Interleaved and null-key over('g')"
    );

    const dfGrp = $df.dataFrame({ g: ["b", "a", "b", "a", null], v: [1, null, 2, 2, null] });
    const rows = dfGrp.groupBy("g").agg($df.col("v").eq(2).any().alias("has_two")).toDicts() as any[];
    assertEqual(rows.find(r => r.g === "a").has_two, true, "group 'a' [null, 2]");
    assertEqual(rows.find(r => r.g === "b").has_two, true, "group 'b' [1, 2]");
    assertEqual(rows.find(r => r.g === null).has_two, false, "group null [null]");

    const emptyGrp = $df.dataFrame({ g: [] as string[], v: [] as number[] })
        .groupBy("g").agg($df.col("v").eq(1).any().alias("has_one"));
    assertEqual(emptyGrp.height, 0, "0-row groupBy height must be 0");
});

/** 64. Multi-column .over(["g1", "g2"]) discriminating both keys */
test("64. Multi-column .over([\"g1\", \"g2\"]) discriminating both keys", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 2, 1, 1],
        v: [10, 20, 99, 50],
    });
    // Ignoring g1 fails row 3; ignoring g2 fails row 1
    assertDeepEqual(
        df.select($df.col("v").eq($df.col("v").first().over(["g1", "g2"])).alias("r")).toDict()["r"],
        [true, true, false, true],
        "Multi-column over(['g1', 'g2'])"
    );
});

/** 65. .arr.eval() with empty inner array, null outer row, inner null, and inner NaN */
test("65. .arr.eval() with empty inner array, null outer row, inner null, and inner NaN", () => {
    const df = $df.dataFrame({ a: [[1, null, NaN, 2], [], null] as any[] });
    const res = df.select($df.col("a").arr.eval($df.element().eq(2)).alias("r")).toDict()["r"];
    assertDeepEqual(res[0], [false, null, false, true], "Inner elements with null and NaN");
    assertDeepEqual(res[1], [], "Empty inner array stays []");
    assertEqual(res[2], null, "Null outer row stays null");
});

/** 66. withColumns() immutability, values, and overwrite column order */
test("66. withColumns() immutability, values, and overwrite column order", () => {
    const df = $df.dataFrame({ a: [1, 2], b: [1, 3] });
    const added = df.withColumns($df.col("a").eq($df.col("b")).alias("c"));
    assertDeepEqual(df.columns, ["a", "b"], "Source DF columns unchanged");
    assertDeepEqual(df.toDict()["a"], [1, 2], "Source DF values unchanged");
    assertDeepEqual(added.columns, ["a", "b", "c"], "Added column appended");
    assertDeepEqual(added.toDict()["c"], [true, false], "Added column values");

    const overwritten = df.withColumns($df.col("a").eq($df.col("b")).alias("a"));
    assertDeepEqual(overwritten.columns, ["a", "b"], "Overwriting 'a' preserves column order");
    assertDeepEqual(overwritten.toDict()["a"], [true, false], "Overwritten 'a' values");
});

/** 67. Cross-DF reuse across empty -> number -> string -> empty */
test("67. Cross-DF reuse across empty -> number -> string -> empty", () => {
    const expr = $df.col("a").eq($df.col("b")).alias("r");
    assertEqual($df.dataFrame({ a: [] as number[], b: [] as number[] }).select(expr).height, 0, "Empty #1");
    assertDeepEqual($df.dataFrame({ a: [1, NaN], b: [1, NaN] }).select(expr).toDict()["r"], [true, false], "Number DF");
    assertDeepEqual($df.dataFrame({ a: ["x", "y"], b: ["x", "z"] }).select(expr).toDict()["r"], [true, false], "String DF");
    assertEqual($df.dataFrame({ a: [] as string[], b: [] as string[] }).select(expr).height, 0, "Empty #2");
});

/** 68. Schema dtype is Boolean across string, Date, BigInt, and all-null columns */
test("68. Schema dtype is Boolean across string, Date, BigInt, and all-null columns", () => {
    const s = $df.dataFrame({ a: ["x", "y"] }).select($df.col("a").eq("x").alias("r")).schema.r;
    const d = $df.dataFrame({ a: [new Date(0)] }).select($df.col("a").eq(new Date(0)).alias("r")).schema.r;
    const bi = $df.dataFrame({ a: [1n, 2n] }).select($df.col("a").eq(1n).alias("r")).schema.r;
    const nl = $df.dataFrame({ a: [null, null] }).select($df.col("a").eq(null).alias("r")).schema.r;
    assertEqual(s, DataTypeRegistry.Boolean, "String eq schema");
    assertEqual(d, DataTypeRegistry.Boolean, "Date eq schema");
    assertEqual(bi, DataTypeRegistry.Boolean, "BigInt eq schema");
    assertEqual(nl, DataTypeRegistry.Boolean, "All-null eq schema");
});

/** 69. Missing LHS and missing RHS errors cite 'missing' */
test("69. Missing LHS and missing RHS errors cite 'missing'", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    for (const [label, fn] of [
        ["LHS", () => df.select($df.col("missing").eq(1))],
        ["RHS", () => df.select($df.col("a").eq($df.col("missing")))],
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
    const srcA = [1, 2, 3];
    const srcB = new Int32Array([1, 0, 3]);
    const df = $df.dataFrame({ a: srcA });
    const res = df.select($df.col("a").eq(srcB).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Result matches");
    assertDeepEqual(srcA, [1, 2, 3], "Source JS array untouched");
    assertDeepEqual(Array.from(srcB), [1, 0, 3], "Source TypedArray untouched");
});

/** 71. Single-row DataFrame edge cases */
test("71. Single-row DataFrame edge cases", () => {
    assertDeepEqual($df.dataFrame({ a: [1] }).select($df.col("a").eq(1).alias("r")).toDict()["r"], [true], "Single true");
    assertDeepEqual($df.dataFrame({ a: [NaN] }).select($df.col("a").eq(NaN).alias("r")).toDict()["r"], [false], "Single NaN");
    assertDeepEqual($df.dataFrame({ a: [null] }).select($df.col("a").eq(null).alias("r")).toDict()["r"], [null], "Single null");
    assertDeepEqual($df.dataFrame({ a: [undefined] }).select($df.col("a").eq(undefined as any).alias("r")).toDict()["r"], [null], "Single undefined");
});

/** 72. Tricky column names (dots, spaces, __proto__) inside .eq() */
test("72. Tricky column names (dots, spaces, __proto__) inside .eq()", () => {
    const df = $df.dataFrame({ "a.b": [1, 2], "my col": [1, 3] });
    assertDeepEqual(
        df.select($df.col("a.b").eq($df.col("my col")).alias("r")).toDict()["r"],
        [true, false],
        "Dotted and spaced column names"
    );
});

/** 73. Strict Object.is(null) check (never leaks undefined) */
test("73. Strict Object.is(null) check (never leaks undefined)", () => {
    const df = $df.dataFrame({ a: [null, undefined, 1], b: [null, undefined, null] });
    const res = df.select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i], null), `Row ${i} must be strict null, got ${String(res[i])}`);
    }
});

/** 74. Exhaustive 10,000-row verification with null, NaN, -0, and matching values */
test("74. Exhaustive 10,000-row verification with null, NaN, -0, and matching values", () => {
    const n = 10_000;
    const a = new Array<number | null>(n);
    const b = new Array<number | null>(n);
    for (let i = 0; i < n; i++) {
        const m = i % 4;
        a[i] = m === 0 ? i : m === 1 ? -0 : m === 2 ? NaN : null;
        b[i] = m === 0 ? i : m === 1 ? 0 : m === 2 ? NaN : 1;
    }
    const res = $df.dataFrame({ a, b }).select($df.col("a").eq($df.col("b")).alias("r")).toDict()["r"];
    assertEqual(res.length, n, "10k length");
    for (let i = 0; i < n; i++) {
        const m = i % 4;
        const expected = m === 0 || m === 1 ? true : m === 2 ? false : null;
        assert(Object.is(res[i], expected), `10k row ${i} expected ${String(expected)}, got ${String(res[i])}`);
    }
});

console.log("Passed columnExpressions/mixins/standardExpr/eq.test.ts (74 tests)!");
