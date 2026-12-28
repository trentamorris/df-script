import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/arctanh.test.ts...");

/** 1. Exact domain value arctanh(0) === 0 */
test("1. Exact domain value arctanh(0) === 0", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctanh(0) should be 0");
});

/** 2. Exact domain value arctanh(-0) === 0 */
test("2. Exact domain value arctanh(-0) === 0", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -0, "arctanh(-0) should be -0");
});

/** 3. Exact domain value arctanh(0.5) */
test("3. Exact domain value arctanh(0.5)", () => {
    const df = $df.dataFrame({ val: [0.5] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atanh(0.5), 1e-12, "arctanh(0.5) failed");
});

/** 4. Exact domain value arctanh(-0.5) */
test("4. Exact domain value arctanh(-0.5)", () => {
    const df = $df.dataFrame({ val: [-0.5] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "arctanh(-0.5) failed");
});

/** 5. Boundary arctanh(1) returns Infinity */
test("5. Boundary arctanh(1) returns Infinity", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, Infinity, "arctanh(1) should be Infinity");
});

/** 6. Boundary arctanh(-1) returns -Infinity */
test("6. Boundary arctanh(-1) returns -Infinity", () => {
    const df = $df.dataFrame({ val: [-1] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -Infinity, "arctanh(-1) should be -Infinity");
});

/** 7. Out-of-domain 1.0001 returns NaN */
test("7. Out-of-domain 1.0001 returns NaN", () => {
    const df = $df.dataFrame({ val: [1.0001] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(1.0001) should be NaN");
});

/** 8. Out-of-domain -1.0001 returns NaN */
test("8. Out-of-domain -1.0001 returns NaN", () => {
    const df = $df.dataFrame({ val: [-1.0001] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(-1.0001) should be NaN");
});

/** 9. Out-of-domain 2 returns NaN */
test("9. Out-of-domain 2 returns NaN", () => {
    const df = $df.dataFrame({ val: [2] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(2) should be NaN");
});

/** 10. Out-of-domain -2 returns NaN */
test("10. Out-of-domain -2 returns NaN", () => {
    const df = $df.dataFrame({ val: [-2] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(-2) should be NaN");
});

/** 11. Out-of-domain Infinity returns NaN */
test("11. Out-of-domain Infinity returns NaN", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(Infinity) should be NaN");
});

/** 12. Out-of-domain -Infinity returns NaN */
test("12. Out-of-domain -Infinity returns NaN", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(-Infinity) should be NaN");
});

/** 13. NaN retains NaN */
test("13. NaN retains NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(NaN) should be NaN");
});

/** 14. Positive subnormal Number.MIN_VALUE */
test("14. Positive subnormal Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Number.MIN_VALUE, 1e-12, "arctanh(Number.MIN_VALUE) failed");
});

/** 15. Negative subnormal -Number.MIN_VALUE */
test("15. Negative subnormal -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Number.MIN_VALUE, 1e-12, "arctanh(-Number.MIN_VALUE) failed");
});

/** 16. Number.MAX_VALUE returns NaN */
test("16. Number.MAX_VALUE returns NaN", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(Number.MAX_VALUE) should be NaN");
});

/** 17. -Number.MAX_VALUE returns null */
test("17. -Number.MAX_VALUE returns null", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(-Number.MAX_VALUE) should be null");
});

/** 18. Non-numeric coercion guard: empty string "" */
test("18. Non-numeric coercion guard: empty string \"\"", () => {
    const df = $df.dataFrame({ val: ["" as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, 'arctanh("") should be null');
});

/** 19. Non-numeric coercion guard: numeric string "1" */
test("19. Non-numeric coercion guard: numeric string \"1\"", () => {
    const df = $df.dataFrame({ val: ["1" as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, 'arctanh("1") should be null');
});

/** 20. Non-numeric coercion guard: boolean true */
test("20. Non-numeric coercion guard: boolean true", () => {
    const df = $df.dataFrame({ val: [true as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(true) should be null");
});

/** 21. Non-numeric coercion guard: boolean false */
test("21. Non-numeric coercion guard: boolean false", () => {
    const df = $df.dataFrame({ val: [false as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(false) should be null");
});

/** 22. Non-numeric coercion guard: empty array [] */
test("22. Non-numeric coercion guard: empty array []", () => {
    const df = $df.dataFrame({ val: [[] as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh([]) should be null");
});

/** 23. Non-numeric coercion guard: plain object {} */
test("23. Non-numeric coercion guard: plain object {}", () => {
    const df = $df.dataFrame({ val: [{} as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh({}) should be null");
});

/** 24. Non-numeric coercion guard: invalid Date */
test("24. Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame({ val: [new Date("invalid") as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(invalid Date) should be null");
});

/** 25. Null input returns null */
test("25. Null input returns null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(null) should be null");
});

/** 26. Undefined input returns null */
test("26. Undefined input returns null", () => {
    const df = $df.dataFrame({ val: [undefined as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(undefined) should be null");
});

/** 27. All-null column returns all nulls */
test("27. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null], "All-null column should stay all null");
});

/** 28. Empty 0-row DataFrame returns 0 rows */
test("28. Empty 0-row DataFrame returns 0 rows", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "Empty DataFrame should return 0 rows");
});

/** 29. Float64Array input and buffer immutability */
test("29. Float64Array input and buffer immutability", () => {
    const src = new Float64Array([-0.5, 0, 0.5, 1]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "Float64Array arctanh(-0.5) failed");
    assertEqual(res[1].a, 0, "Float64Array arctanh(0) failed");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-12, "Float64Array arctanh(0.5) failed");
    assertEqual(res[3].a, null, "Float64Array arctanh(1) should be null");
    assertEqual(src[0], -0.5, "Float64Array buffer should not be mutated");
    assertEqual(src[3], 1, "Float64Array buffer should not be mutated");
});

/** 30. Float32Array input and buffer immutability */
test("30. Float32Array input and buffer immutability", () => {
    const src = new Float32Array([-0.5, 0, 0.5, -1]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-6, "Float32Array arctanh(-0.5) failed");
    assertEqual(res[1].a, 0, "Float32Array arctanh(0) failed");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-6, "Float32Array arctanh(0.5) failed");
    assertEqual(res[3].a, null, "Float32Array arctanh(-1) should be null");
    assertEqual(src[0], -0.5, "Float32Array buffer should not be mutated");
});

/** 31. Int32Array input and buffer immutability */
test("31. Int32Array input and buffer immutability", () => {
    const src = new Int32Array([0, 1, -1, 2]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "Int32Array arctanh(0) failed");
    assertEqual(res[1].a, null, "Int32Array arctanh(1) should be null");
    assertEqual(res[2].a, null, "Int32Array arctanh(-1) should be null");
    assertEqual(res[3].a, null, "Int32Array arctanh(2) should be null");
    assertEqual(src[0], 0, "Int32Array buffer should not be mutated");
});

/** 32. TypedArray subarray with non-zero byteOffset */
test("32. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([99, -0.5, 0, 0.5, 88]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "Subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 3, "Subarray length should be 3");
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "Subarray arctanh(-0.5) failed");
    assertEqual(res[1].a, 0, "Subarray arctanh(0) failed");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-12, "Subarray arctanh(0.5) failed");
    assertEqual(backing[1], -0.5, "Backing buffer should not be mutated");
});

/** 33. Output schema dtype check */
test("33. Output schema dtype check", () => {
    const df = $df.dataFrame({ val: [-0.5, 0, 0.5] });
    const out = df.select([$df.col("val").arctanh().alias("a")]);
    assertEqual(String(out.schema.a?.name), "Float64", "arctanh output schema dtype should be Float64");
});

/** 34. Works with $df.lit() (scalar lit returns 1 row) */
test("34. Works with $df.lit() (scalar lit returns 1 row)", () => {
    const df = $df.dataFrame({ x: [1, 2, 3] });
    const res = df.select([$df.lit(0.5).arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(0.5).arctanh() in select returns 1 row");
    assertApproxEqual(res[0].a, Math.atanh(0.5), 1e-12, "lit(0.5).arctanh() row 0 failed");
});

/** 35. Sliced DataFrame df.slice(1, 3) */
test("35. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ val: [2, -0.5, 0, 0.5, -2] });
    const res = df.slice(1, 3).select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should have 2 rows");
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "slice row 0 arctanh(-0.5) failed");
    assertEqual(res[1].a, 0, "slice row 1 arctanh(0) failed");
});

/** 36. Empty slice and empty filter */
test("36. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ val: [-0.5, 0, 0.5] });
    const resSlice = df.slice(2, 2).select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(resSlice.length, 0, "Empty slice should return 0 rows");
    const resFilter = df.filter($df.col("val").gt(100)).select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(resFilter.length, 0, "Empty filter should return 0 rows");
});

/** 37. Discriminating groupBy().agg() sorted by group key */
test("37. Discriminating groupBy().agg() sorted by group key", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        val: [0.5, 0, 0.25, 0]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").arctanh().mean().alias("m"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 2, "Should have 2 groups");
    assertEqual(res[0].g, "a", "First group should be a");
    assertEqual(res[0].m, 0, "Group a mean arctanh should be 0");
    assertEqual(res[1].g, "b", "Second group should be b");
    assertApproxEqual(res[1].m, (Math.atanh(0.5) + Math.atanh(0.25)) / 2, 1e-12, "Group b mean arctanh failed");
});

/** 38. Window expression with .over("g") */
test("38. Window expression with .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [-0.5, 0, 0.5, 0.25]
    });
    const res = df.withColumns($df.col("val").arctanh().over("g").alias("a")).toDicts() as any[];
    assertEqual(res.length, 4, "over() should preserve row count");
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "over() row 0 failed");
    assertEqual(res[1].a, 0, "over() row 1 failed");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-12, "over() row 2 failed");
    assertApproxEqual(res[3].a, Math.atanh(0.25), 1e-12, "over() row 3 failed");
});

/** 39. Nested array evaluation with arr.eval() (inner nulls, empty array, outer null) */
test("39. Nested array evaluation with arr.eval() (inner nulls, empty array, outer null)", () => {
    const df = $df.dataFrame({ val: [[-0.5, 0, 1, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arctanh()).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a[0], Math.atanh(-0.5), 1e-12, "arr.eval arctanh(-0.5) failed");
    assertEqual(res[0].a[1], 0, "arr.eval arctanh(0) failed");
    assertEqual(res[0].a[2], null, "arr.eval arctanh(1) should be null");
    assertEqual(res[0].a[3], null, "arr.eval arctanh(null) should be null");
    assertDeepEqual(res[1].a, [], "Empty array should stay []");
    assertEqual(res[2].a, null, "Outer null array should stay null");
});

/** 40. Cross-DataFrame expression reuse */
test("40. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").arctanh().alias("a");
    const df1 = $df.dataFrame({ val: [0, 0.5] });
    const df2 = $df.dataFrame({ val: [-0.5, 1] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].a, 0, "Reuse on df1 failed");
    assertApproxEqual(r2[0].a, Math.atanh(-0.5), 1e-12, "Reuse on df2 failed");
    assertEqual(r2[1].a, null, "Reuse on df2 boundary failed");
});

/** 41. Missing column throws */
test("41. Missing column throws", () => {
    const df = $df.dataFrame({ val: [0, 0.5] });
    let errMsg = "";
    try {
        df.select([$df.col("missing").arctanh()]);
    } catch (e: any) {
        errMsg = String(e?.message ?? e);
    }
    assert(errMsg.length > 0 && errMsg.includes("missing"), "Expected missing column in arctanh() to throw with column name");
});

/** 42. Large 10k-row DataFrame */
test("42. Large 10k-row DataFrame", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = ((i / n) - 0.5) * 1.9;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, n, "10k-row result length mismatch");
    assertApproxEqual(res[0].a, Math.atanh(vals[0]), 1e-12, "10k-row index 0 failed");
    assertApproxEqual(res[n - 1].a, Math.atanh(vals[n - 1]), 1e-12, "10k-row last index failed");
});

/** 43. Round-trip identity tanh(arctanh(x)) === x */
test("43. Round-trip identity tanh(arctanh(x)) === x", () => {
    const df = $df.dataFrame({ val: [-0.5, 0, 0.5] });
    const res = df.select([$df.col("val").arctanh().tanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -0.5, 1e-12, "tanh(arctanh(-0.5)) failed");
    assertEqual(res[1].a, 0, "tanh(arctanh(0)) failed");
    assertApproxEqual(res[2].a, 0.5, 1e-12, "tanh(arctanh(0.5)) failed");
});

/** 44. Odd symmetry arctanh(-x) === -arctanh(x) */
test("44. Odd symmetry arctanh(-x) === -arctanh(x)", () => {
    const df = $df.dataFrame({ val: [0.5, -0.5] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[1].a, -res[0].a, 1e-12, "arctanh(-0.5) should equal -arctanh(0.5)");
});

/** 45. Sparse JS array input */
test("45. Sparse JS array input", () => {
    // eslint-disable-next-line no-sparse-arrays
    const df = $df.dataFrame({ val: [0, , 0.5] as any[] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 3, "Sparse array length should be 3");
    assertEqual(res[0].a, 0, "Sparse array index 0 failed");
    assertEqual(res[1].a, null, "Sparse array hole should be null");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-12, "Sparse array index 2 failed");
});

/** 46. BigInt input coerces to number before calling Math.atanh */
test("46. BigInt input coerces to number before calling Math.atanh", () => {
    const df = $df.dataFrame({ val: [0n, 1n] as any[] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctanh(0n) should be 0");
    assertEqual(res[1].a, null, "arctanh(1n) should be null (out of domain)");
});

/** 47. BigInt64Array input coerces to number before calling Math.atanh */
test("47. BigInt64Array input coerces to number before calling Math.atanh", () => {
    const df = $df.dataFrame({ val: new BigInt64Array([-1n, 0n, 1n]) as any });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(-1n) should be null (out of domain)");
    assertEqual(res[1].a, 0, "arctanh(0n) should be 0");
    assertEqual(res[2].a, null, "arctanh(1n) should be null (out of domain)");
});

/** 48. BigUint64Array input coerces to number before calling Math.atanh */
test("48. BigUint64Array input coerces to number before calling Math.atanh", () => {
    const df = $df.dataFrame({ val: new BigUint64Array([0n, 1n, 2n]) as any });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctanh(0n) should be 0");
    assertEqual(res[1].a, null, "arctanh(1n) should be null (out of domain)");
    assertEqual(res[2].a, null, "arctanh(2n) should be null (out of domain)");
});

/** 49. ObjectType coercion trap: single-element array [1] */
test("49. ObjectType coercion trap: single-element array [1]", () => {
    const df = $df.dataFrame({ val: [[1] as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh([1]) should be null");
});

/** 50. ObjectType coercion trap: object with valueOf() => 1 */
test("50. ObjectType coercion trap: object with valueOf() => 1", () => {
    const df = $df.dataFrame({ val: [{ valueOf: () => 1 } as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh({ valueOf: () => 1 }) should be null");
});

/** 51. Float32Array special values (NaN, Infinity, -Infinity, -0) */
test("51. Float32Array special values (NaN, Infinity, -Infinity, -0)", () => {
    const src = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "Float32Array arctanh(NaN) should be NaN");
    assertEqual(res[1].a, null, "Float32Array arctanh(Infinity) should be null");
    assertEqual(res[2].a, null, "Float32Array arctanh(-Infinity) should be null");
    assertEqual(res[3].a, -0, "Float32Array arctanh(-0) should be -0");
});

/** 52. Multiple arctanh() calls in one select */
test("52. Multiple arctanh() calls in one select", () => {
    const df = $df.dataFrame({ x: [0, 0.5], y: [-0.5, 0.25] });
    const res = df.select([
        $df.col("x").arctanh().alias("ax"),
        $df.col("y").arctanh().alias("ay"),
    ]).toDicts() as any[];
    assertEqual(res[0].ax, 0, "Multi-select ax[0] failed");
    assertApproxEqual(res[0].ay, Math.atanh(-0.5), 1e-12, "Multi-select ay[0] failed");
    assertApproxEqual(res[1].ax, Math.atanh(0.5), 1e-12, "Multi-select ax[1] failed");
    assertApproxEqual(res[1].ay, Math.atanh(0.25), 1e-12, "Multi-select ay[1] failed");
});

/** 53. 0-row groupBy().agg() */
test("53. 0-row groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").arctanh().mean().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "0-row groupBy().agg() should return 0 rows");
});
