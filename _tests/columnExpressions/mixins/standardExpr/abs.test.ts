import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/abs.test.ts...");

/** 1. Positive integer */
test("1. Positive integer", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 42, "abs(42) should be 42");
});

/** 2. Negative integer */
test("2. Negative integer", () => {
    const df = $df.dataFrame({ a: [-42] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 42, "abs(-42) should be 42");
});

/** 3. Positive decimal */
test("3. Positive decimal", () => {
    const df = $df.dataFrame({ a: [4.88] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, 4.88, 1e-12, "abs(4.88) should be 4.88");
});

/** 4. Negative decimal */
test("4. Negative decimal", () => {
    const df = $df.dataFrame({ a: [-5.5] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, 5.5, 1e-12, "abs(-5.5) should be 5.5");
});

/** 5. Small negative decimal */
test("5. Small negative decimal", () => {
    const df = $df.dataFrame({ a: [-0.0001, -1e-10] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, 0.0001, 1e-12, "abs(-0.0001) should be 0.0001");
    assertApproxEqual(res[1].r, 1e-10, 1e-20, "abs(-1e-10) should be 1e-10");
});

/** 6. Zero and negative zero normalization (-0 -> +0) */
test("6. Zero and negative zero normalization (-0 -> +0)", () => {
    const df = $df.dataFrame({ a: [-0, 0] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assert(Object.is(res[0].r, 0), "abs(-0) must normalize to +0, not -0");
    assert(Object.is(res[1].r, 0), "abs(+0) must remain +0");
});

/** 7. Subnormal negative float (-Number.MIN_VALUE) */
test("7. Subnormal negative float (-Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ a: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, Number.MIN_VALUE, "abs(-Number.MIN_VALUE) should not underflow");
});

/** 8. Number.MAX_VALUE */
test("8. Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ a: [Number.MAX_VALUE] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, Number.MAX_VALUE, "abs(Number.MAX_VALUE) should remain Number.MAX_VALUE");
});

/** 9. -Number.MAX_VALUE */
test("9. -Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ a: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, Number.MAX_VALUE, "abs(-Number.MAX_VALUE) should be Number.MAX_VALUE");
});

/** 10. NaN propagation */
test("10. NaN propagation", () => {
    const df = $df.dataFrame({ a: [NaN] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assert(Number.isNaN(res[0].r), "abs(NaN) should be NaN");
});

/** 11. Infinity */
test("11. Infinity", () => {
    const df = $df.dataFrame({ a: [Infinity] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, Infinity, "abs(Infinity) should be Infinity");
});

/** 12. -Infinity */
test("12. -Infinity", () => {
    const df = $df.dataFrame({ a: [-Infinity] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, Infinity, "abs(-Infinity) should be Infinity");
});

/** 13. Large safe integers (MIN_SAFE_INTEGER, MAX_SAFE_INTEGER) */
test("13. Large safe integers (MIN_SAFE_INTEGER, MAX_SAFE_INTEGER)", () => {
    const df = $df.dataFrame({ a: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, Number.MAX_SAFE_INTEGER, "abs(MIN_SAFE_INTEGER) should be MAX_SAFE_INTEGER");
    assertEqual(res[1].r, Number.MAX_SAFE_INTEGER, "abs(MAX_SAFE_INTEGER) should be MAX_SAFE_INTEGER");
});

/** 14. BigInt precision */
test("14. BigInt precision", () => {
    const bigNeg = -9007199254740993n; // -(MAX_SAFE_INTEGER + 2)
    const df = $df.dataFrame({ b: [bigNeg, 0n, null] });
    const res = df.select([$df.col("b").abs().alias("rb")]).toDicts() as any[];
    assertEqual(res[0].rb, 9007199254740993n, "BigInt abs should preserve precision");
    assertEqual(res[1].rb, 0n, "abs(0n) should be 0n");
    assertEqual(res[2].rb, null, "BigInt null propagation failed");
});

/** 15. BigInt64Array min-value overflow */
test("15. BigInt64Array min-value overflow", () => {
    const minI64 = -9223372036854775808n; // -2^63
    const df = $df.dataFrame({ i64: new BigInt64Array([minI64, -1n, 0n]) });
    const res = df.select([$df.col("i64").abs().alias("ri64")]).toDicts() as any[];
    assertEqual(res[0].ri64, 9223372036854775808n, "BigInt64Array min value should not wrap");
    assertEqual(res[1].ri64, 1n, "abs(-1n) should be 1n");
    assertEqual(res[2].ri64, 0n, "abs(0n) should be 0n");
});

/** 16. Null & undefined propagation (must not coerce null -> 0) */
test("16. Null & undefined propagation (must not coerce null -> 0)", () => {
    const df = $df.dataFrame([{ a: null }, { a: undefined }, { a: -5 }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, "abs(null) must be null, not 0");
    assertEqual(res[1].r, null, "abs(undefined) must be null");
    assertEqual(res[2].r, 5, "abs(-5) should be 5");
});

/** 17. Non-numeric coercion guard: empty string */
test("17. Non-numeric coercion guard: empty string", () => {
    const df = $df.dataFrame([{ a: "" as any }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, 'abs("") should be null');
});

/** 18. Non-numeric coercion guard: numeric string "42" */
test("18. Non-numeric coercion guard: numeric string \"42\"", () => {
    const df = $df.dataFrame([{ a: "42" as any }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, 'abs("42") should be null');
});

/** 19. Non-numeric coercion guard: negative numeric string "-42" */
test("19. Non-numeric coercion guard: negative numeric string \"-42\"", () => {
    const df = $df.dataFrame([{ a: "-42" as any }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, 'abs("-42") should be null');
});

/** 20. Non-numeric coercion guard: alphabetic string "abc" */
test("20. Non-numeric coercion guard: alphabetic string \"abc\"", () => {
    const df = $df.dataFrame([{ a: "abc" as any }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, 'abs("abc") should be null');
});

/** 21. Non-numeric coercion guard: booleans true and false */
test("21. Non-numeric coercion guard: booleans true and false", () => {
    const df = $df.dataFrame([{ a: true as any }, { a: false as any }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, "abs(true) should be null");
    assertEqual(res[1].r, null, "abs(false) should be null");
});

/** 22. Valid and invalid Date handling */
test("22. Valid and invalid Date handling", () => {
    const preEpoch = new Date(-5000);
    const invalidDate = new Date("invalid");
    const df = $df.dataFrame({ d: [preEpoch, invalidDate, null] });
    const res = df.select([$df.col("d").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 5000, "abs(Date(-5000)) should be 5000");
    assertEqual(res[1].r, null, "abs(Invalid Date) should be null");
    assertEqual(res[2].r, null, "abs(null) should be null");
});

/** 23. All-null column */
test("23. All-null column", () => {
    const df = $df.dataFrame([{ a: null }, { a: null }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 2, "all-null column should preserve row count");
    assertEqual(res[0].r, null, "row 0 should be null");
    assertEqual(res[1].r, null, "row 1 should be null");
});

/** 24. Empty 0-row DataFrame */
test("24. Empty 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 0, "Empty DataFrame should return 0 rows");
});

/** 25. All-zero column */
test("25. All-zero column", () => {
    const df = $df.dataFrame({ a: [0, -0, 0] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assert(Object.is(res[0].r, 0), "row 0 should be +0");
    assert(Object.is(res[1].r, 0), "row 1 should be +0");
    assert(Object.is(res[2].r, 0), "row 2 should be +0");
});

/** 26. Int8Array minimum-value overflow upcasting */
test("26. Int8Array minimum-value overflow upcasting", () => {
    const df = $df.dataFrame({ i8: new Int8Array([-128, -127, 0]) });
    const res = df.select([$df.col("i8").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 128, "Int8Array(-128) should upcast to 128");
    assertEqual(res[1].r, 127, "Int8Array(-127) should be 127");
    assertEqual(res[2].r, 0, "Int8Array(0) should be 0");
});

/** 27. Int16Array minimum-value overflow upcasting */
test("27. Int16Array minimum-value overflow upcasting", () => {
    const df = $df.dataFrame({ i16: new Int16Array([-32768, -1, 0]) });
    const res = df.select([$df.col("i16").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 32768, "Int16Array(-32768) should upcast to 32768");
    assertEqual(res[1].r, 1, "Int16Array(-1) should be 1");
    assertEqual(res[2].r, 0, "Int16Array(0) should be 0");
});

/** 28. Int32Array minimum-value overflow upcasting */
test("28. Int32Array minimum-value overflow upcasting", () => {
    const df = $df.dataFrame({ i32: new Int32Array([-2147483648, -1, 0]) });
    const res = df.select([$df.col("i32").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 2147483648, "Int32Array(-2147483648) should upcast to 2147483648");
    assertEqual(res[1].r, 1, "Int32Array(-1) should be 1");
    assertEqual(res[2].r, 0, "Int32Array(0) should be 0");
});

/** 29. Float32Array input */
test("29. Float32Array input", () => {
    const df = $df.dataFrame({ f32: new Float32Array([-1.5, 0, 2.25]) });
    const res = df.select([$df.col("f32").abs().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, 1.5, 1e-6, "Float32Array(-1.5) should be 1.5");
    assertEqual(res[1].r, 0, "Float32Array(0) should be 0");
    assertApproxEqual(res[2].r, 2.25, 1e-6, "Float32Array(2.25) should be 2.25");
});

/** 30. Float64Array input and source buffer immutability */
test("30. Float64Array input and source buffer immutability", () => {
    const backing = new Float64Array([-1.5, -2.5, 3.5]);
    const df = $df.dataFrame({ a: backing });
    const res = df.withColumns([$df.col("a").abs().alias("abs1")]).toDicts() as any[];
    assertEqual(backing[0], -1.5, "Input Float64Array buffer must not be mutated in-place");
    assertEqual(res[0].abs1, 1.5, "abs(-1.5) should be 1.5");
    assertEqual(res[1].abs1, 2.5, "abs(-2.5) should be 2.5");
});

/** 31. Unsigned TypedArrays (Uint8Array, imUint32Array) */
test("31. Unsigned TypedArrays (Uint8Array, imUint32Array)", () => {
    const df = $df.dataFrame({
        u8: new Uint8Array([0, 255]),
        u32: new Uint32Array([0, 4294967295]),
    });
    const res = df.select([
        $df.col("u8").abs().alias("r8"),
        $df.col("u32").abs().alias("r32"),
    ]).toDicts() as any[];
    assertEqual(res[0].r8, 0, "Uint8Array(0) should be 0");
    assertEqual(res[1].r8, 255, "Uint8Array(255) should be 255");
    assertEqual(res[0].r32, 0, "Uint32Array(0) should be 0");
    assertEqual(res[1].r32, 4294967295, "Uint32Array(4294967295) should be 4294967295");
});

/** 32. TypedArray subarray with non-zero byteOffset */
test("32. TypedArray subarray with non-zero byteOffset", () => {
    const buf = new Float64Array([99, -10.5, -20.5, 88]);
    const sub = buf.subarray(1, 3);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 2, "subarray should have 2 rows");
    assertEqual(res[0].r, 10.5, "subarray[0] abs should be 10.5");
    assertEqual(res[1].r, 20.5, "subarray[1] abs should be 20.5");
    assertEqual(buf[1], -10.5, "original buffer must remain unmutated");
});

/** 33. Schema dtype preservation */
test("33. Schema dtype preservation", () => {
    const df = $df.dataFrame({ a: [-1, 2, -3] });
    const out = df.select([$df.col("a").abs().alias("r")]);
    const dtype = out.schema.r;
    assert(dtype !== undefined, "output schema should contain column 'r'");
});

/** 34. Default unaliased column name */
test("34. Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [-3, 4] });
    const res = df.select([$df.col("a").abs()]).toDicts() as any[];
    assertEqual(res[0].a, 3, "unaliased abs() should preserve source column name 'a'");
    assertEqual(res[1].a, 4, "unaliased abs() row 1 should be 4");
});

/** 35. Literal expression $df.lit(-42).abs() */
test("35. Literal expression $df.lit(-42).abs()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.lit(-42).abs().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(-42).abs() in select() collapses to 1 row");
    assertEqual(res[0].r, 42, "lit(-42).abs() row 0 should be 42");
});

/** 36. df.slice(1, 3) */
test("36. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [-1, -2, -3, -4] });
    const res = df.slice(1, 3).select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should have 2 rows");
    assertEqual(res[0].r, 2, "slice row 0 abs should be 2");
    assertEqual(res[1].r, 3, "slice row 1 abs should be 3");
});

/** 37. Empty df.slice(2, 2) */
test("37. Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ a: [-1, -2, -3] });
    const res = df.slice(2, 2).select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty slice(2, 2) should return 0 rows");
});

/** 38. Empty filter() result */
test("38. Empty filter() result", () => {
    const df = $df.dataFrame({ a: [-1, -2, -3] });
    const res = df.filter($df.col("a").gt(100)).select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty filter() should return 0 rows");
});

/** 39. Discriminating filter() using abs() */
test("39. Discriminating filter() using abs()", () => {
    const df = $df.dataFrame([
        { g: "x", a: -10 },
        { g: "x", a: 2 },
        { g: "y", a: -3 },
    ]);
    const filtered = df.filter($df.col("a").abs().gt(5)).toDicts() as any[];
    assertEqual(filtered.length, 1, "filter(abs(a) > 5) should match 1 row");
    assertEqual(filtered[0].a, -10, "matched row should be -10");
});

/** 40. groupBy().agg() with sort({ by: "g" }) */
test("40. groupBy().agg() with sort({ by: \"g\" })", () => {
    const df = $df.dataFrame([
        { g: "x", a: -10 },
        { g: "x", a: 2 },
        { g: "y", a: -3 },
    ]);
    const grouped = df.groupBy("g").agg([
        $df.col("a").abs().sum().alias("sum_abs"),
    ]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(grouped[0].sum_abs, 12, "group x sum_abs should be 12");
    assertEqual(grouped[1].sum_abs, 3, "group y sum_abs should be 3");
});

/** 41. Window function over() */
test("41. Window function over()", () => {
    const df = $df.dataFrame([
        { g: "x", a: -4 },
        { g: "x", a: -1 },
        { g: "y", a: -7 },
    ]);
    const res = df.select([
        $df.col("a").abs().sum().over("g").alias("w"),
    ]).toDicts() as any[];
    assertEqual(res[0].w, 5, "window row 0 should be 5");
    assertEqual(res[1].w, 5, "window row 1 should be 5");
    assertEqual(res[2].w, 7, "window row 2 should be 7");
});

/** 42. Nested array evaluation with inner nulls, empty list, and outer null */
test("42. Nested array evaluation with inner nulls, empty list, and outer null", () => {
    const df = $df.dataFrame({ a: [[-1, null, -0, 3], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().abs()).alias("r")]).toDicts() as any[];
    assertEqual(res[0].r[0], 1, "arr.eval abs(-1) should be 1");
    assertEqual(res[0].r[1], null, "arr.eval abs(null) should be null");
    assert(Object.is(res[0].r[2], 0), "arr.eval abs(-0) should be +0");
    assertEqual(res[0].r[3], 3, "arr.eval abs(3) should be 3");
    assertDeepEqual(res[1].r, [], "empty array should remain []");
    assertEqual(res[2].r, null, "null array cell should remain null");
});

/** 43. Chaining .abs().add(1) */
test("43. Chaining .abs().add(1)", () => {
    const df = $df.dataFrame({ a: [-5, 0, 3] });
    const res = df.select([$df.col("a").abs().add(1).alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 6, "abs(-5)+1 should be 6");
    assertEqual(res[1].r, 1, "abs(0)+1 should be 1");
    assertEqual(res[2].r, 4, "abs(3)+1 should be 4");
});

/** 44. Chained composed expression |x - mean(x)| */
test("44. Chained composed expression |x - mean(x)|", () => {
    const df = $df.dataFrame([{ a: 2 }, { a: 4 }, { a: 6 }]);
    const res = df.select([
        $df.col("a").sub($df.col("a").mean()).abs().alias("mad"),
    ]).toDicts() as any[];
    assertEqual(res[0].mad, 2, "|2 - 4| should be 2");
    assertEqual(res[1].mad, 0, "|4 - 4| should be 0");
    assertEqual(res[2].mad, 2, "|6 - 4| should be 2");
});

/** 45. withColumns() immutability (original column untouched) */
test("45. withColumns() immutability (original column untouched)", () => {
    const df = $df.dataFrame({ a: [-1, -2, 3] });
    const res = df.withColumns([$df.col("a").abs().alias("abs_a")]).toDicts() as any[];
    assertEqual(res[0].a, -1, "original column row 0 must stay -1");
    assertEqual(res[0].abs_a, 1, "new column row 0 should be 1");
});

/** 46. Idempotency (abs(abs(x)) === abs(x)) */
test("46. Idempotency (abs(abs(x)) === abs(x))", () => {
    const df = $df.dataFrame({ a: [-7, 0, 7] });
    const res = df.select([
        $df.col("a").abs().alias("abs1"),
        $df.col("a").abs().abs().alias("abs2"),
    ]).toDicts() as any[];
    assertEqual(res[0].abs1, res[0].abs2, "abs should be idempotent for -7");
    assertEqual(res[1].abs1, res[1].abs2, "abs should be idempotent for 0");
    assertEqual(res[2].abs1, res[2].abs2, "abs should be idempotent for 7");
});

/** 47. Duplicate values */
test("47. Duplicate values", () => {
    const df = $df.dataFrame({ a: [-3, -3, 3, 3] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map(row => row.r), [3, 3, 3, 3], "duplicate values should all map to 3");
});

/** 48. Conditional expression (when/then/otherwise) */
test("48. Conditional expression (when/then/otherwise)", () => {
    const df = $df.dataFrame([{ a: -5 }, { a: 3 }, { a: null }]);
    const res = df.select([
        $df.when($df.col("a").lt(0)).then($df.col("a").abs()).otherwise($df.col("a")).alias("r"),
    ]).toDicts() as any[];
    assertEqual(res[0].r, 5, "when negative should return abs(-5) = 5");
    assertEqual(res[1].r, 3, "when positive should return 3");
    assertEqual(res[2].r, null, "when null should return null");
});

/** 49. Large dataset (10,000 rows) */
test("49. Large dataset (10,000 rows)", () => {
    const n = 10000;
    const data = new Array<number>(n);
    for (let i = 0; i < n; i++) data[i] = i % 2 === 0 ? -i : i;
    const df = $df.dataFrame({ a: data });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows output length should match");
    assertEqual(res[0].r, 0, "row 0 should be 0");
    assertEqual(res[5000].r, 5000, "row 5000 should be 5000");
    assertEqual(res[9999].r, 9999, "row 9999 should be 9999");
});

/** 50. Missing column throws */
test("50. Missing column throws", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").abs()]);
    } catch {
        threw = true;
    }
    assert(threw, "Expected missing column in abs() to throw");
});

/** 51. JS Math.abs() coercion traps: [], [ -5 ], {}, and custom valueOf() must return null */
test("51. JS Math.abs() coercion traps: [], [ -5 ], {}, and custom valueOf() must return null", () => {
    const df = $df.dataFrame({
        a: [[], [-5], {}, { valueOf: () => -5 }] as any[]
    });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, "abs([]) must be null, not 0");
    assertEqual(res[1].r, null, "abs([-5]) must be null, not 5");
    assertEqual(res[2].r, null, "abs({}) must be null");
    assertEqual(res[3].r, null, "abs({ valueOf }) must be null");
});

/** 52. Remaining TypedArrays: Uint16Array, Uint8ClampedArray, and BigUint64Array */
test("52. Remaining TypedArrays: Uint16Array, Uint8ClampedArray, and BigUint64Array", () => {
    const maxU64 = 18446744073709551615n; // 2^64 - 1
    const df = $df.dataFrame({
        u16: new Uint16Array([0, 65535]),
        u8c: new Uint8ClampedArray([0, 255]),
        u64: new BigUint64Array([0n, maxU64]),
    });
    const res = df.select([
        $df.col("u16").abs().alias("r16"),
        $df.col("u8c").abs().alias("r8c"),
        $df.col("u64").abs().alias("r64"),
    ]).toDicts() as any[];
    assertEqual(res[1].r16, 65535, "Uint16Array(65535)");
    assertEqual(res[1].r8c, 255, "Uint8ClampedArray(255)");
    assertEqual(res[0].r64, 0n, "BigUint64Array(0n)");
    assertEqual(res[1].r64, maxU64, "BigUint64Array(2^64 - 1)");
});

/** 53. Float32Array and Float64Array special values (-0, NaN, -Infinity) */
test("53. Float32Array and Float64Array special values (-0, NaN, -Infinity)", () => {
    const df = $df.dataFrame({
        f32: new Float32Array([-0, NaN, -Infinity]),
        f64: new Float64Array([-0, NaN, -Infinity]),
    });
    const res = df.select([
        $df.col("f32").abs().alias("r32"),
        $df.col("f64").abs().alias("r64"),
    ]).toDicts() as any[];
    assert(Object.is(res[0].r32, 0), "Float32Array(-0) -> +0");
    assert(Number.isNaN(res[1].r32), "Float32Array(NaN) -> NaN");
    assertEqual(res[2].r32, Infinity, "Float32Array(-Infinity) -> Infinity");
    assert(Object.is(res[0].r64, 0), "Float64Array(-0) -> +0");
    assert(Number.isNaN(res[1].r64), "Float64Array(NaN) -> NaN");
    assertEqual(res[2].r64, Infinity, "Float64Array(-Infinity) -> Infinity");
});

/** 54. Epoch and post-epoch Date values */
test("54. Epoch and post-epoch Date values", () => {
    const df = $df.dataFrame({ d: [new Date(0), new Date(5000)] });
    const res = df.select([$df.col("d").abs().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 0, "abs(Date(0)) should be 0");
    assertEqual(res[1].r, 5000, "abs(Date(5000)) should be 5000");
});

/** 55. Mixed-type ObjectType column (number, BigInt, string, null) throws under strict inference */
test("55. Mixed-type ObjectType column (number, BigInt, string, null) throws under strict inference", () => {
    const df = $df.dataFrame({ m: [-10, -20n, "-30", null, -0] as any[] }, { m: $df.Object });
    let threw = false;
    try {
        df.select([$df.col("m").abs().alias("r")]);
    } catch (e) {
        threw = e instanceof TypeError;
    }
    assertEqual(threw, true, "mixed number/BigInt abs() should throw TypeError under strict inference");
});

/** 56. Repeated evaluation of the same expression instance is idempotent */
test("56. Repeated evaluation of the same expression instance is idempotent", () => {
    const df = $df.dataFrame({ a: [-5, 0, null, -1.5] });
    const expr = $df.col("a").abs().alias("r");
    const r1 = df.select([expr]).toDicts();
    const r2 = df.select([expr]).toDicts();
    assertDeepEqual(r1, r2, "reusing the same abs() expression should be idempotent");
});
