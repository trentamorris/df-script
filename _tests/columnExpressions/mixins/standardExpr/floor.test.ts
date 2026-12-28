import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/floor.test.ts...");

/** 1. Positive fraction */
test("1. Positive fraction", () => {
    const df = $df.dataFrame({ val: [4.88] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 4, "floor(4.88) should be 4");
});

/** 2. Negative fraction */
test("2. Negative fraction", () => {
    const df = $df.dataFrame({ val: [-5.5] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -6, "floor(-5.5) should be -6");
});

/** 3. Exact positive integer */
test("3. Exact positive integer", () => {
    const df = $df.dataFrame({ val: [7] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 7, "floor(7) should be 7");
});

/** 4. Exact negative integer */
test("4. Exact negative integer", () => {
    const df = $df.dataFrame({ val: [-7] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -7, "floor(-7) should be -7");
});

/** 5. Zero */
test("5. Zero", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Object.is(res[0].f, 0), `floor(0) should be +0, got ${res[0].f}`);
});

/** 6. Negative zero preserves -0 */
test("6. Negative zero preserves -0", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Object.is(res[0].f, -0), `floor(-0) should be -0, got ${res[0].f}`);
});

/** 7. -0.5 floors to -1 */
test("7. -0.5 floors to -1", () => {
    const df = $df.dataFrame({ val: [-0.5] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -1, "floor(-0.5) should be -1");
});

/** 8. Small positive fraction 0.0001 */
test("8. Small positive fraction 0.0001", () => {
    const df = $df.dataFrame({ val: [0.0001] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Object.is(res[0].f, 0), `floor(0.0001) should be 0, got ${res[0].f}`);
});

/** 9. Small negative fraction -0.0001 */
test("9. Small negative fraction -0.0001", () => {
    const df = $df.dataFrame({ val: [-0.0001] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -1, "floor(-0.0001) should be -1");
});

/** 10. Large positive 1e20 */
test("10. Large positive 1e20", () => {
    const df = $df.dataFrame({ val: [1e20] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 1e20, "floor(1e20) should be 1e20");
});

/** 11. Large negative -1e20 */
test("11. Large negative -1e20", () => {
    const df = $df.dataFrame({ val: [-1e20] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -1e20, "floor(-1e20) should be -1e20");
});

/** 12. Number.MAX_SAFE_INTEGER */
test("12. Number.MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ val: [Number.MAX_SAFE_INTEGER] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, Number.MAX_SAFE_INTEGER, "floor(MAX_SAFE_INTEGER) should equal MAX_SAFE_INTEGER");
});

/** 13. Number.MIN_SAFE_INTEGER */
test("13. Number.MIN_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ val: [Number.MIN_SAFE_INTEGER] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, Number.MIN_SAFE_INTEGER, "floor(MIN_SAFE_INTEGER) should equal MIN_SAFE_INTEGER");
});

/** 14. Number.MAX_VALUE */
test("14. Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, Number.MAX_VALUE, "floor(MAX_VALUE) should equal MAX_VALUE");
});

/** 15. -Number.MAX_VALUE */
test("15. -Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -Number.MAX_VALUE, "floor(-MAX_VALUE) should equal -MAX_VALUE");
});

/** 16. Subnormal +Number.MIN_VALUE */
test("16. Subnormal +Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Object.is(res[0].f, 0), `floor(Number.MIN_VALUE) should be +0, got ${res[0].f}`);
});

/** 17. Subnormal -Number.MIN_VALUE */
test("17. Subnormal -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -1, "floor(-Number.MIN_VALUE) should be -1");
});

/** 18. NaN */
test("18. NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Number.isNaN(res[0].f), `floor(NaN) should be NaN, got ${res[0].f}`);
});

/** 19. Positive Infinity */
test("19. Positive Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, Infinity, "floor(Infinity) should be Infinity");
});

/** 20. Negative Infinity */
test("20. Negative Infinity", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -Infinity, "floor(-Infinity) should be -Infinity");
});

/** 21. null input */
test("21. null input", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "floor(null) should be null");
});

/** 22. undefined input */
test("22. undefined input", () => {
    const df = $df.dataFrame({ val: [undefined] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "floor(undefined) should be null");
});

/** 23. All-null column */
test("23. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [null, null, null], "all-null column should remain all-null");
});

/** 24. 0-row DataFrame */
test("24. 0-row DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts();
    assertEqual(res.length, 0, "0-row DataFrame should return 0 rows");
});

/** 25. Non-numeric coercion guard: empty string */
test("25. Non-numeric coercion guard: empty string", () => {
    const df = $df.dataFrame({ val: [""] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, 'floor("") should be null');
});

/** 26. Non-numeric coercion guard: numeric string */
test("26. Non-numeric coercion guard: numeric string", () => {
    const df = $df.dataFrame({ val: ["1.5"] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, 'floor("1.5") should be null');
});

/** 27. Non-numeric coercion guard: true */
test("27. Non-numeric coercion guard: true", () => {
    const df = $df.dataFrame({ val: [true] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "floor(true) should be null");
});

/** 28. Non-numeric coercion guard: false */
test("28. Non-numeric coercion guard: false", () => {
    const df = $df.dataFrame({ val: [false] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "floor(false) should be null");
});

/** 29. Non-numeric coercion guard: empty array */
test("29. Non-numeric coercion guard: empty array", () => {
    const df = $df.dataFrame({ val: [[]] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "floor([]) should be null");
});

/** 30. Non-numeric coercion guard: plain object */
test("30. Non-numeric coercion guard: plain object", () => {
    const df = $df.dataFrame({ val: [{}] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "floor({}) should be null");
});

/** 31. Non-numeric coercion guard: object with valueOf */
test("31. Non-numeric coercion guard: object with valueOf", () => {
    const df = $df.dataFrame({ val: [{ valueOf: () => 1.5 }] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "floor({ valueOf: () => 1.5 }) should be null");
});

/** 32. Non-numeric coercion guard: invalid Date */
test("32. Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame({ val: [new Date("invalid")] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "floor(invalid Date) should be null");
});

/** 33. Valid Date input */
test("33. Valid Date input", () => {
    const d = new Date(1700000000123);
    const df = $df.dataFrame({ val: [d] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(res[0].f === null || res[0].f === Math.floor(d.getTime()), `floor(Date) unexpected: ${res[0].f}`);
});

/** 34. BigInt input */
test("34. BigInt input", () => {
    const df = $df.dataFrame({ val: [5n, -3n] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 5, "floor(5n) should be 5");
    assertEqual(res[1].f, -3, "floor(-3n) should be -3");
});

/** 35. BigInt64Array input */
test("35. BigInt64Array input", () => {
    const arr = new BigInt64Array([10n, -10n]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 10, "floor(10n) should be 10");
    assertEqual(res[1].f, -10, "floor(-10n) should be -10");
});

/** 36. BigUint64Array input */
test("36. BigUint64Array input", () => {
    const arr = new BigUint64Array([0n, 42n]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 0, "floor(0n) should be 0");
    assertEqual(res[1].f, 42, "floor(42n) should be 42");
});

/** 37. Sparse JS array */
test("37. Sparse JS array", () => {
    const sparse: (number | undefined)[] = [1.9, , -2.1];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 1, "sparse[0] should floor to 1");
    assertEqual(res[1].f, null, "sparse[1] hole should be null");
    assertEqual(res[2].f, -3, "sparse[2] should floor to -3");
});

/** 38. Float64Array input */
test("38. Float64Array input", () => {
    const f64 = new Float64Array([1.8, -3.2, 0.0]);
    const df = $df.dataFrame({ val: f64 });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [1, -4, 0], "Float64Array floor mismatch");
});

/** 39. Float32Array specials */
test("39. Float32Array specials", () => {
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0, 2.75, -2.75]);
    const df = $df.dataFrame({ val: f32 });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Number.isNaN(res[0].f), "Float32Array NaN should stay NaN");
    assertEqual(res[1].f, Infinity, "Float32Array Infinity should stay Infinity");
    assertEqual(res[2].f, -Infinity, "Float32Array -Infinity should stay -Infinity");
    assert(Object.is(res[3].f, -0), "Float32Array -0 should stay -0");
    assertEqual(res[4].f, 2, "Float32Array 2.75 should floor to 2");
    assertEqual(res[5].f, -3, "Float32Array -2.75 should floor to -3");
});

/** 40. Int32Array input */
test("40. Int32Array input", () => {
    const i32 = new Int32Array([4, -5, 0]);
    const df = $df.dataFrame({ val: i32 });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [4, -5, 0], "Int32Array floor mismatch");
});

/** 41. Int8Array input */
test("41. Int8Array input", () => {
    const i8 = new Int8Array([127, -128, 0]);
    const df = $df.dataFrame({ val: i8 });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [127, -128, 0], "Int8Array floor mismatch");
});

/** 42. Non-zero byteOffset subarray and buffer immutability */
test("42. Non-zero byteOffset subarray and buffer immutability", () => {
    const backing = new Float64Array([9.9, 1.8, -3.2, 8.8]);
    const sub = backing.subarray(1, 3);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [1, -4], "subarray floor mismatch");
    assertEqual(backing[0], 9.9, "backing[0] mutated");
    assertEqual(backing[1], 1.8, "backing[1] mutated");
    assertEqual(backing[2], -3.2, "backing[2] mutated");
    assertEqual(backing[3], 8.8, "backing[3] mutated");
});

/** 43. Schema dtype check */
test("43. Schema dtype check", () => {
    const df = $df.dataFrame({ val: [1.5, -2.5] });
    const out = df.select([$df.col("val").floor().alias("f")]);
    assert(String(out.schema.f.name).length > 0, "schema dtype name should be non-empty");
});

/** 44. Default unaliased column name */
test("44. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [3.9] });
    const res = df.select([$df.col("val").floor()]).toDicts() as any[];
    assertEqual(res[0].val, 3, "unaliased floor should keep source column name 'val'");
});

/** 45. $df.lit() input */
test("45. $df.lit() input", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.lit(3.9).floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [3], "lit(3.9).floor() should be 3");
});

/** 46. df.slice(1, 3) */
test("46. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ val: [0.9, 1.9, -2.1, 3.9, 4.9] });
    const res = df.slice(1, 3).select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [1, -3], "slice(1, 3) floor mismatch");
});

/** 47. Empty df.slice(2, 2) */
test("47. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ val: [0.9, 1.9, 2.9] });
    const res = df.slice(2, 2).select([$df.col("val").floor().alias("f")]).toDicts();
    assertEqual(res.length, 0, "empty slice should return 0 rows");
});

/** 48. Empty filter() */
test("48. Empty filter()", () => {
    const df = $df.dataFrame({ val: [1.5, 2.5] }).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts();
    assertEqual(res.length, 0, "empty filter should return 0 rows");
});

/** 49. Discriminating filter() */
test("49. Discriminating filter()", () => {
    const df = $df.dataFrame({ val: [-1.2, 0.5, 1.8, 2.2] });
    const res = df.filter($df.col("val").floor().gt(0)).toDicts() as any[];
    assertDeepEqual(res.map(r => r.val), [1.8, 2.2], "filter(floor > 0) mismatch");
});

/** 50. groupBy().agg() + sort */
test("50. groupBy().agg() + sort", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], val: [1.9, 2.9, 3.1, 0.5] });
    const res = df
        .groupBy("g")
        .agg([$df.col("val").floor().sum().alias("s")])
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res.map(r => ({ g: r.g, s: r.s })), [{ g: "a", s: 2 }, { g: "b", s: 4 }], "groupBy agg floor mismatch");
});

/** 51. Window function .over("g") */
test("51. Window function .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], val: [1.9, 2.1, -0.5] });
    const res = df.select([$df.col("val").floor().over("g").alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [1, 2, -1], "floor().over('g') mismatch");
});

/** 52. .arr.eval() with inner nulls, empty array, and outer null */
test("52. .arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ a: [[1.8, null, -3.2], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().floor()).alias("f")]).toDicts() as any[];
    assertDeepEqual(res[0].f, [1, null, -4], "arr.eval with inner null mismatch");
    assertDeepEqual(res[1].f, [], "arr.eval empty array mismatch");
    assertEqual(res[2].f, null, "arr.eval outer null mismatch");
});

/** 53. Chaining .floor().add(1) */
test("53. Chaining .floor().add(1)", () => {
    const df = $df.dataFrame({ val: [1.9, -1.1] });
    const res = df.select([$df.col("val").floor().add(1).alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [2, -1], "floor().add(1) mismatch");
});

/** 54. Idempotency floor().floor() */
test("54. Idempotency floor().floor()", () => {
    const df = $df.dataFrame({ val: [3.7, -3.7, 0, -0] });
    const res = df.select([$df.col("val").floor().floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "floor(floor(3.7)) should be 3");
    assertEqual(res[1].f, -4, "floor(floor(-3.7)) should be -4");
    assert(Object.is(res[2].f, 0), "floor(floor(0)) should be +0");
    assert(Object.is(res[3].f, -0), "floor(floor(-0)) should be -0");
});

/** 55. Cross-DataFrame expression reuse */
test("55. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").floor().alias("f");
    const df1 = $df.dataFrame({ val: [2.9] });
    const df2 = $df.dataFrame({ val: [-2.1] });
    assertEqual((df1.select([expr]).toDicts() as any[])[0].f, 2, "cross-DF reuse df1 mismatch");
    assertEqual((df2.select([expr]).toDicts() as any[])[0].f, -3, "cross-DF reuse df2 mismatch");
});

/** 56. Multiple floor() calls in one select */
test("56. Multiple floor() calls in one select", () => {
    const df = $df.dataFrame({ a: [1.9], b: [-2.1] });
    const res = df.select([$df.col("a").floor().alias("fa"), $df.col("b").floor().alias("fb")]).toDicts() as any[];
    assertEqual(res[0].fa, 1, "first floor call mismatch");
    assertEqual(res[0].fb, -3, "second floor call mismatch");
});

/** 57. Missing column throws */
test("57. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").floor()]);
    } catch {
        threw = true;
    }
    assert(threw, "floor missing column should throw");
});

/** 58. 10k rows */
test("58. 10k rows", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i - 5000 + 0.75;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length mismatch");
    assertEqual(res[0].f, -5000, "10k rows first value mismatch");
    assertEqual(res[n - 1].f, 4999, "10k rows last value mismatch");
});

/** 59. Mathematical invariant: floor(x) <= x and x - floor(x) < 1 */
test("59. Mathematical invariant: floor(x) <= x and x - floor(x) < 1", () => {
    const vals = [-10.9, -1.0001, -0.5, 0, 0.5, 1.0001, 10.9, 1e6 + 0.3];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        const x = vals[i];
        const f = res[i].f;
        assert(f <= x, `floor(${x}) = ${f} should be <= ${x}`);
        assert(x - f < 1, `${x} - floor(${x}) = ${x - f} should be < 1`);
    }
});

/** 60. Duality: floor(x) === -ceil(-x) */
test("60. Duality: floor(x) === -ceil(-x)", () => {
    const vals = [-5.7, -1, -0.01, 0, 0.01, 1, 5.7];
    const df = $df.dataFrame({ val: vals, neg: vals.map(v => -v) });
    const res = df.select([
        $df.col("val").floor().alias("f"),
        $df.col("neg").ceil().mul(-1).alias("negCeilNeg"),
    ]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertEqual(res[i].f, res[i].negCeilNeg, `floor(${vals[i]}) should equal -ceil(${-vals[i]})`);
    }
});

/** 61. Floating-point classic: 0.1 + 0.2 */
test("61. Floating-point classic: 0.1 + 0.2", () => {
    const df = $df.dataFrame({ val: [0.1 + 0.2] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Object.is(res[0].f, 0), `floor(0.1 + 0.2) should be +0, got ${res[0].f}`);
});

/** 62. Number.EPSILON */
test("62. Number.EPSILON", () => {
    const df = $df.dataFrame({ val: [Number.EPSILON] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Object.is(res[0].f, 0), `floor(Number.EPSILON) should be +0, got ${res[0].f}`);
});

/** 63. 1 - Number.EPSILON */
test("63. 1 - Number.EPSILON", () => {
    const df = $df.dataFrame({ val: [1 - Number.EPSILON] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Object.is(res[0].f, 0), `floor(1 - Number.EPSILON) should be +0, got ${res[0].f}`);
});

/** 64. -1 + Number.EPSILON */
test("64. -1 + Number.EPSILON", () => {
    const df = $df.dataFrame({ val: [-1 + Number.EPSILON] });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -1, `floor(-1 + Number.EPSILON) should be -1, got ${res[0].f}`);
});

/** 65. Float64Array specials */
test("65. Float64Array specials", () => {
    const f64 = new Float64Array([NaN, Infinity, -Infinity, -0, 2.75, -2.75]);
    const df = $df.dataFrame({ val: f64 });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assert(Number.isNaN(res[0].f), "Float64Array NaN should stay NaN");
    assertEqual(res[1].f, Infinity, "Float64Array Infinity should stay Infinity");
    assertEqual(res[2].f, -Infinity, "Float64Array -Infinity should stay -Infinity");
    assert(Object.is(res[3].f, -0), "Float64Array -0 should stay -0");
    assertEqual(res[4].f, 2, "Float64Array 2.75 should floor to 2");
    assertEqual(res[5].f, -3, "Float64Array -2.75 should floor to -3");
});

/** 66. Uint16Array input */
test("66. Uint16Array input", () => {
    const u16 = new Uint16Array([0, 42, 65535]);
    const df = $df.dataFrame({ val: u16 });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [0, 42, 65535], "Uint16Array floor mismatch");
});

/** 67. Uint8ClampedArray input */
test("67. Uint8ClampedArray input", () => {
    const u8c = new Uint8ClampedArray([0, 128, 255]);
    const df = $df.dataFrame({ val: u8c });
    const res = df.select([$df.col("val").floor().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [0, 128, 255], "Uint8ClampedArray floor mismatch");
});

/** 68. Empty groupBy().agg() */
test("68. Empty groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg([$df.col("val").floor().sum().alias("s")]).toDicts();
    assertEqual(res.length, 0, "empty groupBy().agg() should return 0 rows");
});
