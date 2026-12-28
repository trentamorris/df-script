import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/trunc.test.ts...");

/** 1. Positive fraction */
test("1. Positive fraction", () => {
    const df = $df.dataFrame({ val: [4.88] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, 4, "positive fraction");
});

/** 2. Negative fraction */
test("2. Negative fraction", () => {
    const df = $df.dataFrame({ val: [-5.5] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, -5, "negative fraction");
});

/** 3. Exact positive and negative integers */
test("3. Exact positive and negative integers", () => {
    const df = $df.dataFrame({ val: [42, -42] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, 42, "exact positive integer");
    assertEqual(res[1].t, -42, "exact negative integer");
});

/** 4. Zero preserves +0 */
test("4. Zero preserves +0", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, 0), "0 should stay +0");
});

/** 5. Negative zero normalizes to +0 */
test("5. Negative zero normalizes to +0", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, -0), "-0 should preserve -0");
});

/** 6. -0.5 truncates to 0 (+0) */
test("6. -0.5 truncates to 0 (+0)", () => {
    const df = $df.dataFrame({ val: [-0.5] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, -0), "-0.5 should truncate to -0");
});

/** 7. 0.9999 truncates to +0 */
test("7. 0.9999 truncates to +0", () => {
    const df = $df.dataFrame({ val: [0.9999] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, 0), "0.9999 should truncate to +0");
});

/** 8. -0.9999 truncates to 0 (+0) */
test("8. -0.9999 truncates to 0 (+0)", () => {
    const df = $df.dataFrame({ val: [-0.9999] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, -0), "-0.9999 should truncate to -0");
});

/** 9. Large positive exponent 1e20 */
test("9. Large positive exponent 1e20", () => {
    const df = $df.dataFrame({ val: [1e20] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, 1e20, "1e20");
});

/** 10. Large negative exponent -1e20 */
test("10. Large negative exponent -1e20", () => {
    const df = $df.dataFrame({ val: [-1e20] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, -1e20, "-1e20");
});

/** 11. Number.MAX_SAFE_INTEGER */
test("11. Number.MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ val: [Number.MAX_SAFE_INTEGER] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, Number.MAX_SAFE_INTEGER, "MAX_SAFE_INTEGER");
});

/** 12. Number.MIN_SAFE_INTEGER */
test("12. Number.MIN_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ val: [Number.MIN_SAFE_INTEGER] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, Number.MIN_SAFE_INTEGER, "MIN_SAFE_INTEGER");
});

/** 13. Number.MAX_VALUE */
test("13. Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, Number.MAX_VALUE, "MAX_VALUE");
});

/** 14. -Number.MAX_VALUE */
test("14. -Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, -Number.MAX_VALUE, "-MAX_VALUE");
});

/** 15. Positive subnormal Number.MIN_VALUE */
test("15. Positive subnormal Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, 0), "Number.MIN_VALUE should truncate to +0");
});

/** 16. Negative subnormal -Number.MIN_VALUE */
test("16. Negative subnormal -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, -0), "-Number.MIN_VALUE should truncate to -0");
});

/** 17. NaN stays NaN */
test("17. NaN stays NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Number.isNaN(res[0].t), "NaN should remain NaN");
});

/** 18. Positive Infinity stays Infinity */
test("18. Positive Infinity stays Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, Infinity, "Infinity");
});

/** 19. Negative Infinity stays -Infinity */
test("19. Negative Infinity stays -Infinity", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, -Infinity, "-Infinity");
});

/** 20. null stays null */
test("20. null stays null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "null");
});

/** 21. undefined becomes null */
test("21. undefined becomes null", () => {
    const df = $df.dataFrame({ val: [undefined] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "undefined");
});

/** 22. All-null column */
test("22. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [null, null, null], "all-null column");
});

/** 23. 0-row DataFrame */
test("23. 0-row DataFrame", () => {
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts();
    assertEqual(res.length, 0, "0-row DataFrame");
});

/** 24. Non-numeric guard: empty string */
test("24. Non-numeric guard: empty string", () => {
    const df = $df.dataFrame({ val: [""] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "empty string");
});

/** 25. Non-numeric guard: numeric string "1.5" */
test("25. Non-numeric guard: numeric string \"1.5\"", () => {
    const df = $df.dataFrame({ val: ["1.5"] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "numeric string");
});

/** 26. Non-numeric guard: boolean true */
test("26. Non-numeric guard: boolean true", () => {
    const df = $df.dataFrame({ val: [true] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "boolean true");
});

/** 27. Non-numeric guard: boolean false */
test("27. Non-numeric guard: boolean false", () => {
    const df = $df.dataFrame({ val: [false] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "boolean false");
});

/** 28. Non-numeric guard: empty array [] */
test("28. Non-numeric guard: empty array []", () => {
    const df = $df.dataFrame({ val: [[]] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "empty array");
});

/** 29. Non-numeric guard: plain object {} */
test("29. Non-numeric guard: plain object {}", () => {
    const df = $df.dataFrame({ val: [{}] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "plain object");
});

/** 30. Non-numeric guard: object with valueOf returning 1.5 */
test("30. Non-numeric guard: object with valueOf returning 1.5", () => {
    const df = $df.dataFrame({ val: [{ valueOf: () => 1.5 }] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "valueOf object");
});

/** 31. Non-numeric guard: invalid Date */
test("31. Non-numeric guard: invalid Date", () => {
    const df = $df.dataFrame({ val: [new Date("invalid")] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, null, "invalid Date");
});

/** 32. Valid Date input */
test("32. Valid Date input", () => {
    const d = new Date(1234.56);
    const df = $df.dataFrame({ val: [d] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, 1234, "valid Date truncates epoch ms");
});

/** 33. BigInt input */
test("33. BigInt input", () => {
    const df = $df.dataFrame({ val: [BigInt(5), BigInt(-7)] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(res[0].t === 5 && res[1].t === -7, "BigInt trunc should return numbers");
});

/** 34. BigInt64Array input */
test("34. BigInt64Array input", () => {
    const arr = new BigInt64Array([BigInt(-3), BigInt(9)]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(res[0].t === -3 && res[1].t === 9, "BigInt64Array trunc should return numbers");
});

/** 35. BigUint64Array input */
test("35. BigUint64Array input", () => {
    const arr = new BigUint64Array([BigInt(0), BigInt(12)]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(res[0].t === 0 && res[1].t === 12, "BigUint64Array trunc should return numbers");
});

/** 36. Sparse JS array */
test("36. Sparse JS array", () => {
    const sparse = new Array(3);
    sparse[0] = 2.9;
    sparse[2] = -4.1;
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, 2, "sparse[0]");
    assertEqual(res[1].t, null, "sparse[1] hole");
    assertEqual(res[2].t, -4, "sparse[2]");
});

/** 37. Float64Array input */
test("37. Float64Array input", () => {
    const f64 = new Float64Array([1.8, -3.7, 0.2]);
    const df = $df.dataFrame({ val: f64 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [1, -3, 0], "Float64Array");
});

/** 38. Float32Array specials */
test("38. Float32Array specials", () => {
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0.5, 2.75]);
    const df = $df.dataFrame({ val: f32 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Number.isNaN(res[0].t), "Float32Array NaN");
    assertEqual(res[1].t, Infinity, "Float32Array Infinity");
    assertEqual(res[2].t, -Infinity, "Float32Array -Infinity");
    assert(Object.is(res[3].t, -0), "Float32Array -0.5 -> -0");
    assertEqual(res[4].t, 2, "Float32Array 2.75");
});

/** 39. Int32Array input */
test("39. Int32Array input", () => {
    const i32 = new Int32Array([4, -5, 0]);
    const df = $df.dataFrame({ val: i32 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [4, -5, 0], "Int32Array");
});

/** 40. Int8Array input */
test("40. Int8Array input", () => {
    const i8 = new Int8Array([-128, 127, 0]);
    const df = $df.dataFrame({ val: i8 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [-128, 127, 0], "Int8Array");
});

/** 41. Non-zero byteOffset subarray and buffer immutability */
test("41. Non-zero byteOffset subarray and buffer immutability", () => {
    const buf = new Float64Array([99.9, 1.9, -2.8, 88.8]);
    const sub = buf.subarray(1, 3);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [1, -2], "subarray trunc");
    assertEqual(buf[0], 99.9, "buf[0] unchanged");
    assertEqual(buf[1], 1.9, "buf[1] unchanged");
    assertEqual(buf[2], -2.8, "buf[2] unchanged");
    assertEqual(buf[3], 88.8, "buf[3] unchanged");
});

/** 42. Schema dtype check */
test("42. Schema dtype check", () => {
    const df = $df.dataFrame({ val: [1.5, -2.5] });
    const out = df.select([$df.col("val").trunc().alias("t")]);
    assertEqual(String(out.schema.t.name), "Int32", "schema dtype should be Int32");
});

/** 43. Default unaliased column name */
test("43. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [1.9] });
    const out = df.select([$df.col("val").trunc()]);
    assertEqual(out.columns[0], "val", "default unaliased name");
    assertEqual((out.toDicts() as any[])[0].val, 1, "default unaliased value");
});

/** 44. $df.lit() with trunc() */
test("44. $df.lit() with trunc()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.lit(-3.9).trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [-3], "$df.lit().trunc()");
});

/** 45. df.slice(1, 3) */
test("45. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ val: [0.5, 1.9, -2.8, 3.7, 4.6] });
    const res = df.slice(1, 3).select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [1, -2], "slice(1, 3)");
});

/** 46. Empty df.slice(2, 2) */
test("46. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ val: [0.5, 1.9, -2.8] });
    const res = df.slice(2, 2).select([$df.col("val").trunc().alias("t")]).toDicts();
    assertEqual(res.length, 0, "empty slice(2, 2)");
});

/** 47. Empty filter() */
test("47. Empty filter()", () => {
    const df = $df.dataFrame({ val: [1.5, 2.5] }).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts();
    assertEqual(res.length, 0, "empty filter()");
});

/** 48. Discriminating filter() */
test("48. Discriminating filter()", () => {
    const df = $df.dataFrame({ val: [-2.9, -0.5, 0.2, 1.9, 3.1] });
    const res = df.filter($df.col("val").trunc().gt(0)).select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [1, 3], "discriminating filter");
});

/** 49. groupBy().agg() + sort({ by: "g" }) */
test("49. groupBy().agg() + sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], val: [1.9, 2.8, -3.7, 4.6] });
    const res = df
        .groupBy("g")
        .agg([$df.col("val").trunc().sum().alias("s")])
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res[0].g, "a", "group a");
    assertEqual(res[0].s, 6, "group a sum");
    assertEqual(res[1].g, "b", "group b");
    assertEqual(res[1].s, -2, "group b sum");
});

/** 50. Window function .over("g") */
test("50. Window function .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], val: [1.9, 2.8, -3.7] });
    const res = df.select([$df.col("val").trunc().sum().over("g").alias("w")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [3, 3, -3], "over(g)");
});

/** 51. arr.eval() with inner nulls, empty array, and outer null */
test("51. arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ a: [[1.8, null, -3.7], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().trunc()).alias("t")]).toDicts() as any[];
    assertDeepEqual(res[0].t, [1, null, -3], "arr.eval inner nulls");
    assertDeepEqual(res[1].t, [], "arr.eval empty array");
    assertEqual(res[2].t, null, "arr.eval outer null");
});

/** 52. Chaining .trunc().add(1) */
test("52. Chaining .trunc().add(1)", () => {
    const df = $df.dataFrame({ val: [2.9, -3.9] });
    const res = df.select([$df.col("val").trunc().add(1).alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [3, -2], "trunc().add(1)");
});

/** 53. Idempotency .trunc().trunc() */
test("53. Idempotency .trunc().trunc()", () => {
    const df = $df.dataFrame({ val: [1.9, -2.9, 0, -0.5, null] });
    const once = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    const twice = df.select([$df.col("val").trunc().trunc().alias("t")]).toDicts() as any[];
    assertEqual(once[0].t, twice[0].t, "idempotent [0]");
    assertEqual(once[1].t, twice[1].t, "idempotent [1]");
    assert(Object.is(once[2].t, twice[2].t), "idempotent [2] +0");
    assert(Object.is(once[3].t, twice[3].t), "idempotent [3] -0");
    assertEqual(once[4].t, twice[4].t, "idempotent [4] null");
});

/** 54. Cross-DF expression reuse */
test("54. Cross-DF expression reuse", () => {
    const expr = $df.col("val").trunc().alias("t");
    const df1 = $df.dataFrame({ val: [1.7] });
    const df2 = $df.dataFrame({ val: [-8.9] });
    assertEqual((df1.select([expr]).toDicts() as any[])[0].t, 1, "cross-DF df1");
    assertEqual((df2.select([expr]).toDicts() as any[])[0].t, -8, "cross-DF df2");
});

/** 55. Multiple calls in one select */
test("55. Multiple calls in one select", () => {
    const df = $df.dataFrame({ a: [1.9, -2.1], b: [3.4, -4.9] });
    const res = df.select([$df.col("a").trunc().alias("ta"), $df.col("b").trunc().alias("tb")]).toDicts() as any[];
    assertEqual(res[0].ta, 1, "multi [0].ta");
    assertEqual(res[0].tb, 3, "multi [0].tb");
    assertEqual(res[1].ta, -2, "multi [1].ta");
    assertEqual(res[1].tb, -4, "multi [1].tb");
});

/** 56. Missing column throws */
test("56. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").trunc()]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 57. 10k rows */
test("57. 10k rows", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i % 2 === 0 ? i + 0.75 : -(i + 0.75);
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].t, 0, "10k rows [0]");
    assertEqual(res[1].t, -1, "10k rows [1]");
    assertEqual(res[9999].t, -9999, "10k rows [9999]");
});

/** 58. Magnitude invariant |trunc(x)| <= |x| */
test("58. Magnitude invariant |trunc(x)| <= |x|", () => {
    const vals = [-12.9, -1.5, -0.75, 0, 0.75, 1.5, 12.9];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assert(Math.abs(res[i].t) <= Math.abs(vals[i]), `|trunc(${vals[i]})| <= |${vals[i]}|`);
    }
});

/** 59. Odd symmetry trunc(-x) === -trunc(x) */
test("59. Odd symmetry trunc(-x) === -trunc(x)", () => {
    const vals = [0.25, 1.7, 5.99, 100.5];
    const pos = $df.dataFrame({ val: vals }).select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    const neg = $df.dataFrame({ val: vals.map((v) => -v) }).select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assert(neg[i].t === -pos[i].t, `trunc(-${vals[i]}) === -trunc(${vals[i]})`);
    }
});

/** 60. trunc(x) === floor(x) for x >= 0 */
test("60. trunc(x) === floor(x) for x >= 0", () => {
    const vals = [0, 0.1, 0.99, 3.0, 3.7, 42.999];
    const df = $df.dataFrame({ val: vals });
    const t = df.select([$df.col("val").trunc().alias("v")]).toDicts() as any[];
    const f = df.select([$df.col("val").floor().alias("v")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertEqual(t[i].v, f[i].v, `trunc(${vals[i]}) === floor(${vals[i]})`);
    }
});

/** 61. trunc(x) === ceil(x) for x <= 0 */
test("61. trunc(x) === ceil(x) for x <= 0", () => {
    const vals = [-0.1, -0.99, -3.0, -3.7, -42.999];
    const df = $df.dataFrame({ val: vals });
    const t = df.select([$df.col("val").trunc().alias("v")]).toDicts() as any[];
    const c = df.select([$df.col("val").ceil().alias("v")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertEqual(t[i].v, c[i].v, `trunc(${vals[i]}) === ceil(${vals[i]})`);
    }
});

/** 62. Floating-point sum 0.1 + 0.2 */
test("62. Floating-point sum 0.1 + 0.2", () => {
    const df = $df.dataFrame({ val: [0.1 + 0.2] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, 0), "0.1 + 0.2 should truncate to +0");
});

/** 63. Number.EPSILON */
test("63. Number.EPSILON", () => {
    const df = $df.dataFrame({ val: [Number.EPSILON] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, 0), "Number.EPSILON should truncate to +0");
});

/** 64. 1 - Number.EPSILON */
test("64. 1 - Number.EPSILON", () => {
    const df = $df.dataFrame({ val: [1 - Number.EPSILON] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, 0), "1 - Number.EPSILON should truncate to +0");
});

/** 65. -1 + Number.EPSILON */
test("65. -1 + Number.EPSILON", () => {
    const df = $df.dataFrame({ val: [-1 + Number.EPSILON] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, -0), "-1 + Number.EPSILON should truncate to -0");
});

/** 66. Float64Array specials */
test("66. Float64Array specials", () => {
    const f64 = new Float64Array([NaN, Infinity, -Infinity, -0, 0]);
    const df = $df.dataFrame({ val: f64 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Number.isNaN(res[0].t), "Float64Array NaN");
    assertEqual(res[1].t, Infinity, "Float64Array Infinity");
    assertEqual(res[2].t, -Infinity, "Float64Array -Infinity");
    assert(Object.is(res[3].t, -0), "Float64Array -0");
    assert(Object.is(res[4].t, 0), "Float64Array +0");
});

/** 67. Uint16Array input */
test("67. Uint16Array input", () => {
    const u16 = new Uint16Array([0, 1, 65535]);
    const df = $df.dataFrame({ val: u16 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [0, 1, 65535], "Uint16Array");
});

/** 68. Uint8ClampedArray input */
test("68. Uint8ClampedArray input", () => {
    const u8c = new Uint8ClampedArray([0, 128, 255]);
    const df = $df.dataFrame({ val: u8c });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [0, 128, 255], "Uint8ClampedArray");
});

/** 69. Empty groupBy().agg() */
test("69. Empty groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg([$df.col("val").trunc().sum().alias("s")]).toDicts();
    assertEqual(res.length, 0, "empty groupBy().agg()");
});

/** 70. +0.5 truncates to +0 */
test("70. +0.5 truncates to +0", () => {
    const df = $df.dataFrame({ val: [0.5] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assert(Object.is(res[0].t, 0), "+0.5 should truncate to +0");
});

/** 71. Int16Array input */
test("71. Int16Array input", () => {
    const i16 = new Int16Array([-32768, 0, 32767]);
    const df = $df.dataFrame({ val: i16 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [-32768, 0, 32767], "Int16Array");
});

/** 72. Uint8Array input */
test("72. Uint8Array input", () => {
    const u8 = new Uint8Array([0, 42, 255]);
    const df = $df.dataFrame({ val: u8 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [0, 42, 255], "Uint8Array");
});

/** 73. Uint32Array input */
test("73. Uint32Array input", () => {
    const u32 = new Uint32Array([0, 1000, 4294967295]);
    const df = $df.dataFrame({ val: u32 });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.t), [0, 1000, 4294967295], "Uint32Array");
});

/** 74. withColumns() preserves other columns */
test("74. withColumns() preserves other columns", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], val: [1.9, -2.8, null] });
    const res = df.withColumns({ t: $df.col("val").trunc() }).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.id), [1, 2, 3], "withColumns id preserved");
    assertDeepEqual(res.map((r) => r.t), [1, -2, null], "withColumns trunc result");
});

/** 75. Mixed valid, null, undefined, NaN, and Infinity DataFrame */
test("75. Mixed valid, null, undefined, NaN, and Infinity DataFrame", () => {
    const df = $df.dataFrame({ val: [3.9, null, undefined, -4.1, NaN, Infinity, -Infinity] });
    const res = df.select([$df.col("val").trunc().alias("t")]).toDicts() as any[];
    assertEqual(res[0].t, 3, "mixed [0]");
    assertEqual(res[1].t, null, "mixed [1] null");
    assertEqual(res[2].t, null, "mixed [2] undefined");
    assertEqual(res[3].t, -4, "mixed [3]");
    assert(Number.isNaN(res[4].t), "mixed [4] NaN");
    assertEqual(res[5].t, Infinity, "mixed [5] Infinity");
    assertEqual(res[6].t, -Infinity, "mixed [6] -Infinity");
});
