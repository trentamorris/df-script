import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/ceil.test.ts...");

/** 1. Positive fraction */
test("1. Positive fraction", () => {
    const df = $df.dataFrame({ v: [4.88] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 5, "ceil(4.88) should be 5");
});

/** 2. Negative fraction */
test("2. Negative fraction", () => {
    const df = $df.dataFrame({ v: [-5.5] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -5, "ceil(-5.5) should be -5");
});

/** 3. Exact positive integer */
test("3. Exact positive integer", () => {
    const df = $df.dataFrame({ v: [7] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 7, "ceil(7) should be 7");
});

/** 4. Exact negative integer */
test("4. Exact negative integer", () => {
    const df = $df.dataFrame({ v: [-7] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -7, "ceil(-7) should be -7");
});

/** 5. Positive zero preserves +0 */
test("5. Positive zero preserves +0", () => {
    const df = $df.dataFrame({ v: [0] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, 0), `ceil(0) should be +0, got ${res[0].c}`);
});

/** 6. Negative zero preserves -0 */
test("6. Negative zero preserves -0", () => {
    const df = $df.dataFrame({ v: [-0] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-0) should be -0, got ${res[0].c}`);
});

/** 7. Negative fraction between -1 and 0 returns -0 */
test("7. Negative fraction between -1 and 0 returns -0", () => {
    const df = $df.dataFrame({ v: [-0.5] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-0.5) should be -0, got ${res[0].c}`);
});

/** 8. Small positive fraction 0.0001 */
test("8. Small positive fraction 0.0001", () => {
    const df = $df.dataFrame({ v: [0.0001] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(0.0001) should be 1");
});

/** 9. Small negative fraction -0.0001 returns -0 */
test("9. Small negative fraction -0.0001 returns -0", () => {
    const df = $df.dataFrame({ v: [-0.0001] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-0.0001) should be -0, got ${res[0].c}`);
});

/** 10. Large positive float 1e20 */
test("10. Large positive float 1e20", () => {
    const df = $df.dataFrame({ v: [1e20] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1e20, "ceil(1e20) should be 1e20");
});

/** 11. Large negative float -1e20 */
test("11. Large negative float -1e20", () => {
    const df = $df.dataFrame({ v: [-1e20] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -1e20, "ceil(-1e20) should be -1e20");
});

/** 12. Number.MAX_SAFE_INTEGER */
test("12. Number.MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ v: [Number.MAX_SAFE_INTEGER] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Number.MAX_SAFE_INTEGER, "ceil(MAX_SAFE_INTEGER) should be unchanged");
});

/** 13. Number.MIN_SAFE_INTEGER */
test("13. Number.MIN_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ v: [Number.MIN_SAFE_INTEGER] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Number.MIN_SAFE_INTEGER, "ceil(MIN_SAFE_INTEGER) should be unchanged");
});

/** 14. Number.MAX_VALUE */
test("14. Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ v: [Number.MAX_VALUE] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Number.MAX_VALUE, "ceil(MAX_VALUE) should be unchanged");
});

/** 15. -Number.MAX_VALUE */
test("15. -Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ v: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -Number.MAX_VALUE, "ceil(-MAX_VALUE) should be unchanged");
});

/** 16. Positive subnormal Number.MIN_VALUE */
test("16. Positive subnormal Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ v: [Number.MIN_VALUE] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(Number.MIN_VALUE) should be 1");
});

/** 17. Negative subnormal -Number.MIN_VALUE returns -0 */
test("17. Negative subnormal -Number.MIN_VALUE returns -0", () => {
    const df = $df.dataFrame({ v: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-Number.MIN_VALUE) should be -0, got ${res[0].c}`);
});

/** 18. NaN propagates as NaN */
test("18. NaN propagates as NaN", () => {
    const df = $df.dataFrame({ v: [NaN] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Number.isNaN(res[0].c), `ceil(NaN) should be NaN, got ${res[0].c}`);
});

/** 19. +Infinity propagates as +Infinity */
test("19. +Infinity propagates as +Infinity", () => {
    const df = $df.dataFrame({ v: [Infinity] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Infinity, "ceil(Infinity) should be Infinity");
});

/** 20. -Infinity propagates as -Infinity */
test("20. -Infinity propagates as -Infinity", () => {
    const df = $df.dataFrame({ v: [-Infinity] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -Infinity, "ceil(-Infinity) should be -Infinity");
});

/** 21. null returns null */
test("21. null returns null", () => {
    const df = $df.dataFrame({ v: [null] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(null) should be null");
});

/** 22. undefined returns null */
test("22. undefined returns null", () => {
    const df = $df.dataFrame({ v: [undefined] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(undefined) should be null");
});

/** 23. All-null column */
test("23. All-null column", () => {
    const df = $df.dataFrame({ v: [null, null, null] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [null, null, null], "all-null column should stay all null");
});

/** 24. Zero-row DataFrame */
test("24. Zero-row DataFrame", () => {
    const df = $df.dataFrame({ v: [] as number[] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts();
    assertEqual(res.length, 0, "0-row DF should remain empty");
});

/** 25. Non-numeric coercion guard: empty string */
test("25. Non-numeric coercion guard: empty string", () => {
    const df = $df.dataFrame({ v: [""] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, 'ceil("") should be null');
});

/** 26. Non-numeric coercion guard: numeric string */
test("26. Non-numeric coercion guard: numeric string", () => {
    const df = $df.dataFrame({ v: ["1.5"] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, 'ceil("1.5") should be null');
});

/** 27. Non-numeric coercion guard: boolean true */
test("27. Non-numeric coercion guard: boolean true", () => {
    const df = $df.dataFrame({ v: [true] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(true) should be null");
});

/** 28. Non-numeric coercion guard: boolean false */
test("28. Non-numeric coercion guard: boolean false", () => {
    const df = $df.dataFrame({ v: [false] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(false) should be null");
});

/** 29. Non-numeric coercion guard: array */
test("29. Non-numeric coercion guard: array", () => {
    const df = $df.dataFrame({ v: [[]] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil([]) should be null");
});

/** 30. Non-numeric coercion guard: plain object */
test("30. Non-numeric coercion guard: plain object", () => {
    const df = $df.dataFrame({ v: [{}] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil({}) should be null");
});

/** 31. Non-numeric coercion guard: object with valueOf */
test("31. Non-numeric coercion guard: object with valueOf", () => {
    const df = $df.dataFrame({ v: [{ valueOf: () => 1.5 }] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil({ valueOf: () => 1.5 }) should be null");
});

/** 32. Non-numeric coercion guard: invalid Date */
test("32. Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame({ v: [new Date("invalid")] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(invalid Date) should be null");
});

/** 33. Valid Date input */
test("33. Valid Date input", () => {
    const d = new Date(1000.2);
    const df = $df.dataFrame({ v: [d] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(res[0].c === null || res[0].c === Math.ceil(d.getTime()), `unexpected Date ceil result: ${res[0].c}`);
});

/** 34. BigInt input coerces to number before calling Math.ceil */
test("34. BigInt input coerces to number before calling Math.ceil", () => {
    const df = $df.dataFrame({ v: [5n, -5n] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 5, "ceil(5n) should be 5");
    assertEqual(res[1].c, -5, "ceil(-5n) should be -5");
});

/** 35. BigInt64Array input coerces to number before calling Math.ceil */
test("35. BigInt64Array input coerces to number before calling Math.ceil", () => {
    const arr = new BigInt64Array([3n, -3n]);
    const df = $df.dataFrame({ v: arr });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 3, "ceil(3n) should be 3");
    assertEqual(res[1].c, -3, "ceil(-3n) should be -3");
});

/** 36. BigUint64Array input coerces to number before calling Math.ceil */
test("36. BigUint64Array input coerces to number before calling Math.ceil", () => {
    const arr = new BigUint64Array([0n, 4n]);
    const df = $df.dataFrame({ v: arr });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 0, "ceil(0n) should be 0");
    assertEqual(res[1].c, 4, "ceil(4n) should be 4");
});

/** 37. Sparse JS array */
test("37. Sparse JS array", () => {
    const sparse = new Array(3);
    sparse[0] = 1.2;
    sparse[2] = -2.8;
    const df = $df.dataFrame({ v: sparse });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 2, "sparse[0] should be 2");
    assertEqual(res[1].c, null, "sparse hole should be null");
    assertEqual(res[2].c, -2, "sparse[2] should be -2");
});

/** 38. Float64Array input */
test("38. Float64Array input", () => {
    const f64 = new Float64Array([1.2, -3.7, 0]);
    const df = $df.dataFrame({ v: f64 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2, -3, 0], "Float64Array ceil mismatch");
});

/** 39. Float32Array with specials */
test("39. Float32Array with specials", () => {
    const f32 = new Float32Array([1.5, -0.5, NaN, Infinity, -Infinity]);
    const df = $df.dataFrame({ v: f32 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 2, "f32 1.5 -> 2");
    assert(Object.is(res[1].c, -0), "f32 -0.5 -> -0");
    assert(Number.isNaN(res[2].c), "f32 NaN -> NaN");
    assertEqual(res[3].c, Infinity, "f32 Infinity -> Infinity");
    assertEqual(res[4].c, -Infinity, "f32 -Infinity -> -Infinity");
});

/** 40. Int32Array input */
test("40. Int32Array input", () => {
    const i32 = new Int32Array([4, -5, 0]);
    const df = $df.dataFrame({ v: i32 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [4, -5, 0], "Int32Array ceil mismatch");
});

/** 41. Int8Array input */
test("41. Int8Array input", () => {
    const i8 = new Int8Array([-128, 0, 127]);
    const df = $df.dataFrame({ v: i8 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [-128, 0, 127], "Int8Array ceil mismatch");
});

/** 42. Non-zero byteOffset subarray and buffer immutability */
test("42. Non-zero byteOffset subarray and buffer immutability", () => {
    const raw = new Float64Array([99.1, 1.2, -3.7, 88.9]);
    const sub = raw.subarray(1, 3);
    const df = $df.dataFrame({ v: sub });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2, -3], "subarray ceil mismatch");
    assertDeepEqual([raw[0], raw[1], raw[2], raw[3]], [99.1, 1.2, -3.7, 88.9], "source buffer must not mutate");
});

/** 43. Schema dtype check */
test("43. Schema dtype check", () => {
    const df = $df.dataFrame({ v: [1.2, 3.4] });
    const out = df.select([$df.col("v").ceil().alias("c")]);
    assert(String(out.schema.c.name).length > 0, "schema dtype name should be present");
});

/** 44. Default unaliased column name */
test("44. Default unaliased column name", () => {
    const df = $df.dataFrame({ v: [1.2] });
    const out = df.select([$df.col("v").ceil()]);
    assertEqual(out.columns.length, 1, "should have 1 column");
    assertEqual(out.columns[0], "v", "unaliased ceil should keep column name 'v'");
});

/** 45. $df.lit() usage */
test("45. $df.lit() usage", () => {
    const df = $df.dataFrame({ v: [1, 2] });
    const res = df.select([$df.lit(2.3).ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [3], "lit(2.3).ceil() should be [3]");
});

/** 46. df.slice(1, 3) */
test("46. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ v: [0.1, 1.1, 2.1, 3.1] }).slice(1, 3);
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2, 3], "slice(1, 3) ceil mismatch");
});

/** 47. Empty df.slice(2, 2) */
test("47. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ v: [0.1, 1.1, 2.1] }).slice(2, 2);
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts();
    assertEqual(res.length, 0, "empty slice(2, 2) should yield 0 rows");
});

/** 48. Empty filter() */
test("48. Empty filter()", () => {
    const df = $df.dataFrame({ v: [1.5, 2.5] }).filter($df.col("v").eq(999));
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts();
    assertEqual(res.length, 0, "empty filter should yield 0 rows");
});

/** 49. Discriminating filter() */
test("49. Discriminating filter()", () => {
    const df = $df.dataFrame({ v: [-1.2, 0.1, 1.2] }).filter($df.col("v").ceil().gt(0));
    const res = df.toDicts() as any[];
    assertDeepEqual(res.map((r) => r.v), [0.1, 1.2], "discriminating filter mismatch");
});

/** 50. groupBy().agg() + sort({ by: "g" }) */
test("50. groupBy().agg() + sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], v: [1.1, 2.1, 1.2, 2.2] });
    const res = df
        .groupBy("g")
        .agg($df.col("v").ceil().sum().alias("s"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res, [{ g: "a", s: 6 }, { g: "b", s: 4 }], "groupBy agg ceil mismatch");
});

/** 51. Window function .over("g") */
test("51. Window function .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], v: [1.1, 2.1, 3.1] });
    const res = df.select([$df.col("v").ceil().sum().over("g").alias("w")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [5, 5, 4], "over('g') ceil mismatch");
});

/** 52. arr.eval() with inner nulls, empty array, and outer null */
test("52. arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ a: [[1.2, null, -3.7], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().ceil()).alias("c")]).toDicts() as any[];
    assertDeepEqual(res[0].c, [2, null, -3], "arr.eval inner elements mismatch");
    assertDeepEqual(res[1].c, [], "arr.eval empty array mismatch");
    assertEqual(res[2].c, null, "arr.eval outer null mismatch");
});

/** 53. Chaining .ceil().add(1) */
test("53. Chaining .ceil().add(1)", () => {
    const df = $df.dataFrame({ v: [1.2, -3.7] });
    const res = df.select([$df.col("v").ceil().add(1).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [3, -2], "ceil().add(1) mismatch");
});

/** 54. Idempotency ceil().ceil() */
test("54. Idempotency ceil().ceil()", () => {
    const df = $df.dataFrame({ v: [1.2, -3.7, 0, -0.5] });
    const res = df.select([
        $df.col("v").ceil().alias("once"),
        $df.col("v").ceil().ceil().alias("twice"),
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].once, res[i].twice), `idempotency failed at row ${i}`);
    }
});

/** 55. Cross-DF expression reuse */
test("55. Cross-DF expression reuse", () => {
    const expr = $df.col("v").ceil().alias("c");
    const df1 = $df.dataFrame({ v: [1.1] });
    const df2 = $df.dataFrame({ v: [-2.9] });
    assertEqual((df1.select([expr]).toDicts() as any[])[0].c, 2, "cross-DF df1 mismatch");
    assertEqual((df2.select([expr]).toDicts() as any[])[0].c, -2, "cross-DF df2 mismatch");
});

/** 56. Multiple calls in one select */
test("56. Multiple calls in one select", () => {
    const df = $df.dataFrame({ a: [1.1], b: [-2.9] });
    const res = df.select([
        $df.col("a").ceil().alias("ca"),
        $df.col("b").ceil().alias("cb"),
    ]).toDicts() as any[];
    assertDeepEqual(res[0], { ca: 2, cb: -2 }, "multiple ceil calls in one select mismatch");
});

/** 57. Missing column throws */
test("57. Missing column throws", () => {
    const df = $df.dataFrame({ v: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").ceil()]);
    } catch {
        threw = true;
    }
    assert(threw, "ceil on missing column should throw");
});

/** 58. Performance / scale with 10,000 rows */
test("58. Performance / scale with 10,000 rows", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i - 5000 + 0.25;
    const df = $df.dataFrame({ v: vals });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length mismatch");
    assertEqual(res[0].c, -4999, "10k first row mismatch");
    assertEqual(res[n - 1].c, 5000, "10k last row mismatch");
});

/** 59. Invariant: ceil(x) >= x */
test("59. Invariant: ceil(x) >= x", () => {
    const vals = [-10.9, -1, -0.5, -Number.MIN_VALUE, 0, Number.MIN_VALUE, 0.1, 1, 10.1, 1e12 + 0.5];
    const df = $df.dataFrame({ v: vals });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assert(res[i].c >= vals[i], `ceil(${vals[i]}) = ${res[i].c} should be >= ${vals[i]}`);
    }
});

/** 60. Invariant: floor(x) <= ceil(x) */
test("60. Invariant: floor(x) <= ceil(x)", () => {
    const vals = [-3.7, -2, -0.1, 0, 0.1, 2, 3.7];
    const df = $df.dataFrame({ v: vals });
    const res = df.select([
        $df.col("v").floor().alias("f"),
        $df.col("v").ceil().alias("c"),
    ]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assert(res[i].f <= res[i].c, `floor(${vals[i]}) = ${res[i].f} should be <= ceil = ${res[i].c}`);
    }
});

/** 61. Duality: ceil(x) === -floor(-x) */
test("61. Duality: ceil(x) === -floor(-x)", () => {
    const vals = [-5.5, -1, -0.25, 0, 0.25, 1, 5.5];
    const df = $df.dataFrame({ v: vals });
    const res = df.select([
        $df.col("v").ceil().alias("c"),
        $df.col("v").mul(-1).floor().mul(-1).alias("negFloorNeg"),
    ]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertEqual(res[i].c, res[i].negFloorNeg, `duality failed for ${vals[i]}`);
    }
});

/** 62. Floating-point addition 0.1 + 0.2 */
test("62. Floating-point addition 0.1 + 0.2", () => {
    const df = $df.dataFrame({ v: [0.1 + 0.2] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(0.1 + 0.2) should be 1");
});

/** 63. Number.EPSILON */
test("63. Number.EPSILON", () => {
    const df = $df.dataFrame({ v: [Number.EPSILON] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(Number.EPSILON) should be 1");
});

/** 64. 1 - Number.EPSILON */
test("64. 1 - Number.EPSILON", () => {
    const df = $df.dataFrame({ v: [1 - Number.EPSILON] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(1 - Number.EPSILON) should be 1");
});

/** 65. -1 + Number.EPSILON */
test("65. -1 + Number.EPSILON", () => {
    const df = $df.dataFrame({ v: [-1 + Number.EPSILON] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-1 + Number.EPSILON) should be -0, got ${res[0].c}`);
});

/** 66. Float64Array with specials */
test("66. Float64Array with specials", () => {
    const f64 = new Float64Array([1.5, -0.5, -0, NaN, Infinity, -Infinity]);
    const df = $df.dataFrame({ v: f64 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 2, "f64 1.5 -> 2");
    assert(Object.is(res[1].c, -0), `f64 -0.5 -> -0, got ${res[1].c}`);
    assert(Object.is(res[2].c, -0), `f64 -0 -> -0, got ${res[2].c}`);
    assert(Number.isNaN(res[3].c), "f64 NaN -> NaN");
    assertEqual(res[4].c, Infinity, "f64 Infinity -> Infinity");
    assertEqual(res[5].c, -Infinity, "f64 -Infinity -> -Infinity");
});

/** 67. Uint16Array input */
test("67. Uint16Array input", () => {
    const u16 = new Uint16Array([0, 42, 65535]);
    const df = $df.dataFrame({ v: u16 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [0, 42, 65535], "Uint16Array ceil mismatch");
});

/** 68. Uint8ClampedArray input */
test("68. Uint8ClampedArray input", () => {
    const u8c = new Uint8ClampedArray([0, 128, 255]);
    const df = $df.dataFrame({ v: u8c });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [0, 128, 255], "Uint8ClampedArray ceil mismatch");
});

/** 69. Empty groupBy().agg() */
test("69. Empty groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], v: [] as number[] });
    const res = df.groupBy("g").agg($df.col("v").ceil().sum().alias("s")).toDicts();
    assertEqual(res.length, 0, "empty groupBy agg should yield 0 rows");
});
