import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/arccosh.test.ts...");

/** 1. Exact domain boundary arccosh(1) === 0 */
test("1. Exact domain boundary arccosh(1) === 0", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arccosh(1) should be 0");
});

/** 2. Exact domain value arccosh(2) */
test("2. Exact domain value arccosh(2)", () => {
    const df = $df.dataFrame({ val: [2] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.acosh(2), 1e-12, "arccosh(2) failed");
});

/** 3. Exact domain value arccosh(10) */
test("3. Exact domain value arccosh(10)", () => {
    const df = $df.dataFrame({ val: [10] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.acosh(10), 1e-12, "arccosh(10) failed");
});

/** 4. Inverse identity arccosh(cosh(1)) === 1 */
test("4. Inverse identity arccosh(cosh(1)) === 1", () => {
    const df = $df.dataFrame({ val: [Math.cosh(1)] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, 1, 1e-12, "arccosh(cosh(1)) should be 1");
});

/** 5. Out-of-domain 0.9999 returns NaN */
test("5. Out-of-domain 0.9999 returns NaN", () => {
    const df = $df.dataFrame({ val: [0.9999] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(0.9999) should be NaN");
});

/** 6. Out-of-domain 0 returns NaN */
test("6. Out-of-domain 0 returns NaN", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(0) should be NaN");
});

/** 7. Out-of-domain -0 returns NaN */
test("7. Out-of-domain -0 returns NaN", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(-0) should be NaN");
});

/** 8. Out-of-domain -1 returns NaN */
test("8. Out-of-domain -1 returns NaN", () => {
    const df = $df.dataFrame({ val: [-1] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(-1) should be NaN");
});

/** 9. Out-of-domain -Infinity returns NaN */
test("9. Out-of-domain -Infinity returns NaN", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(-Infinity) should be NaN");
});

/** 10. Positive Infinity returns Infinity */
test("10. Positive Infinity returns Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, Infinity, "arccosh(Infinity) should be Infinity");
});

/** 11. NaN retains NaN */
test("11. NaN retains NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(NaN) should be NaN");
});

/** 12. Positive subnormal Number.MIN_VALUE returns NaN */
test("12. Positive subnormal Number.MIN_VALUE returns NaN", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(Number.MIN_VALUE) should be NaN");
});

/** 13. Negative subnormal -Number.MIN_VALUE returns NaN */
test("13. Negative subnormal -Number.MIN_VALUE returns NaN", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(-Number.MIN_VALUE) should be NaN");
});

/** 14. Number.MAX_VALUE returns finite Math.acosh(Number.MAX_VALUE) */
test("14. Number.MAX_VALUE returns finite Math.acosh(Number.MAX_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.acosh(Number.MAX_VALUE), 1e-12, "arccosh(Number.MAX_VALUE) failed");
});

/** 15. -Number.MAX_VALUE returns NaN */
test("15. -Number.MAX_VALUE returns NaN", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arccosh(-Number.MAX_VALUE) should be NaN");
});

/** 16. Non-numeric coercion guard: empty string "" */
test("16. Non-numeric coercion guard: empty string \"\"", () => {
    const df = $df.dataFrame({ val: ["" as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, 'arccosh("") should be null');
});

/** 17. Non-numeric coercion guard: numeric string "1" */
test("17. Non-numeric coercion guard: numeric string \"1\"", () => {
    const df = $df.dataFrame({ val: ["1" as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, 'arccosh("1") should be null');
});

/** 18. Non-numeric coercion guard: boolean true */
test("18. Non-numeric coercion guard: boolean true", () => {
    const df = $df.dataFrame({ val: [true as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh(true) should be null");
});

/** 19. Non-numeric coercion guard: boolean false */
test("19. Non-numeric coercion guard: boolean false", () => {
    const df = $df.dataFrame({ val: [false as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh(false) should be null");
});

/** 20. Non-numeric coercion guard: empty array [] */
test("20. Non-numeric coercion guard: empty array []", () => {
    const df = $df.dataFrame({ val: [[] as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh([]) should be null");
});

/** 21. Non-numeric coercion guard: plain object {} */
test("21. Non-numeric coercion guard: plain object {}", () => {
    const df = $df.dataFrame({ val: [{} as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh({}) should be null");
});

/** 22. Non-numeric coercion guard: invalid Date */
test("22. Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame({ val: [new Date("invalid") as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh(invalid Date) should be null");
});

/** 23. Null input returns null */
test("23. Null input returns null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh(null) should be null");
});

/** 24. Undefined input returns null */
test("24. Undefined input returns null", () => {
    const df = $df.dataFrame({ val: [undefined as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh(undefined) should be null");
});

/** 25. All-null column returns all nulls */
test("25. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null], "All-null column should stay all null");
});

/** 26. Empty 0-row DataFrame returns 0 rows */
test("26. Empty 0-row DataFrame returns 0 rows", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "Empty DataFrame should return 0 rows");
});

/** 27. Float64Array input and buffer immutability */
test("27. Float64Array input and buffer immutability", () => {
    const src = new Float64Array([1, 2, 0.5]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "Float64Array arccosh(1) failed");
    assertApproxEqual(res[1].a, Math.acosh(2), 1e-12, "Float64Array arccosh(2) failed");
    assertEqual(res[2].a, null, "Float64Array arccosh(0.5) should be null");
    assertEqual(src[0], 1, "Float64Array buffer should not be mutated");
    assertEqual(src[1], 2, "Float64Array buffer should not be mutated");
    assertEqual(src[2], 0.5, "Float64Array buffer should not be mutated");
});

/** 28. Float32Array input and buffer immutability */
test("28. Float32Array input and buffer immutability", () => {
    const src = new Float32Array([1, 2, -1]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "Float32Array arccosh(1) failed");
    assertApproxEqual(res[1].a, Math.acosh(2), 1e-6, "Float32Array arccosh(2) failed");
    assertEqual(res[2].a, null, "Float32Array arccosh(-1) should be null");
    assertEqual(src[0], 1, "Float32Array buffer should not be mutated");
    assertEqual(src[2], -1, "Float32Array buffer should not be mutated");
});

/** 29. Int32Array input and buffer immutability */
test("29. Int32Array input and buffer immutability", () => {
    const src = new Int32Array([1, 10, 0, -2]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "Int32Array arccosh(1) failed");
    assertApproxEqual(res[1].a, Math.acosh(10), 1e-12, "Int32Array arccosh(10) failed");
    assertEqual(res[2].a, null, "Int32Array arccosh(0) should be null");
    assertEqual(res[3].a, null, "Int32Array arccosh(-2) should be null");
    assertEqual(src[0], 1, "Int32Array buffer should not be mutated");
    assertEqual(src[3], -2, "Int32Array buffer should not be mutated");
});

/** 30. TypedArray subarray with non-zero byteOffset */
test("30. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([99, 1, 2, -5, 88]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "Subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 3, "Subarray length should be 3");
    assertEqual(res[0].a, 0, "Subarray arccosh(1) failed");
    assertApproxEqual(res[1].a, Math.acosh(2), 1e-12, "Subarray arccosh(2) failed");
    assertEqual(res[2].a, null, "Subarray arccosh(-5) should be null");
    assertEqual(backing[1], 1, "Backing buffer should not be mutated");
});

/** 31. Output schema dtype check */
test("31. Output schema dtype check", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const out = df.select([$df.col("val").arccosh().alias("a")]);
    assertEqual(String(out.schema.a?.name), "Float64", "arccosh output schema dtype should be Float64");
});

/** 32. Works with $df.lit() (scalar lit collapses to 1 row; returns Float64 Math.acosh(2)) */
test("32. Works with $df.lit() (scalar lit collapses to 1 row; returns Float64 Math.acosh(2))", () => {
    const df = $df.dataFrame({ x: [1, 2, 3] });
    const res = df.select([$df.lit(2).arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(2).arccosh() in select collapses to 1 row");
    assertApproxEqual(res[0].a, Math.acosh(2), 1e-12, "lit(2).arccosh() returns Math.acosh(2)");
});

/** 33. Sliced DataFrame df.slice(1, 3) */
test("33. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ val: [0, 1, 2, 10, -1] });
    const res = df.slice(1, 3).select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should have 2 rows");
    assertEqual(res[0].a, 0, "slice row 0 arccosh(1) failed");
    assertApproxEqual(res[1].a, Math.acosh(2), 1e-12, "slice row 1 arccosh(2) failed");
});

/** 34. Empty slice and empty filter */
test("34. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const resSlice = df.slice(2, 2).select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(resSlice.length, 0, "Empty slice should return 0 rows");
    const resFilter = df.filter($df.col("val").gt(100)).select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(resFilter.length, 0, "Empty filter should return 0 rows");
});

/** 35. Discriminating groupBy().agg() sorted by group key */
test("35. Discriminating groupBy().agg() sorted by group key", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        val: [2, 1, 10, 1]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").arccosh().mean().alias("m"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 2, "Should have 2 groups");
    assertEqual(res[0].g, "a", "First group should be a");
    assertEqual(res[0].m, 0, "Group a mean arccosh should be 0");
    assertEqual(res[1].g, "b", "Second group should be b");
    assertApproxEqual(res[1].m, (Math.acosh(2) + Math.acosh(10)) / 2, 1e-12, "Group b mean arccosh failed");
});

/** 36. Window expression with .over("g") */
test("36. Window expression with .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [1, 2, 10, 1]
    });
    const res = df.withColumns($df.col("val").arccosh().over("g").alias("a")).toDicts() as any[];
    assertEqual(res.length, 4, "over() should preserve row count");
    assertEqual(res[0].a, 0, "over() row 0 arccosh(1)=0");
    assertApproxEqual(res[1].a, Math.acosh(2), 1e-12, "over() row 1 arccosh(2)");
    assertApproxEqual(res[2].a, Math.acosh(10), 1e-12, "over() row 2 arccosh(10)");
    assertEqual(res[3].a, 0, "over() row 3 arccosh(1)=0");
});

/** 37. Nested array evaluation with arr.eval() (inner nulls, empty array, outer null) */
test("37. Nested array evaluation with arr.eval() (inner nulls, empty array, outer null)", () => {
    const df = $df.dataFrame({ val: [[1, 2, 0, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arccosh()).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a[0], 0, "arr.eval arccosh(1) failed");
    assertApproxEqual(res[0].a[1], Math.acosh(2), 1e-12, "arr.eval arccosh(2) failed");
    assertEqual(res[0].a[2], null, "arr.eval arccosh(0) should be null");
    assertEqual(res[0].a[3], null, "arr.eval arccosh(null) should be null");
    assertDeepEqual(res[1].a, [], "Empty array should stay []");
    assertEqual(res[2].a, null, "Outer null array should stay null");
});

/** 38. Cross-DataFrame expression reuse */
test("38. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").arccosh().alias("a");
    const df1 = $df.dataFrame({ val: [1, 2] });
    const df2 = $df.dataFrame({ val: [10, 0] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].a, 0, "Reuse on df1 failed");
    assertApproxEqual(r2[0].a, Math.acosh(10), 1e-12, "Reuse on df2 failed");
    assertEqual(r2[1].a, null, "Reuse on df2 out-of-domain failed");
});

/** 39. Missing column throws */
test("39. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let errMsg = "";
    try {
        df.select([$df.col("missing").arccosh()]);
    } catch (e: any) {
        errMsg = String(e?.message ?? e);
    }
    assert(errMsg.length > 0 && errMsg.includes("missing"), "Expected missing column in arccosh() to throw with column name");
});

/** 40. Large 10k-row DataFrame */
test("40. Large 10k-row DataFrame", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = 1 + i * 0.01;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, n, "10k-row result length mismatch");
    assertEqual(res[0].a, 0, "10k-row index 0 failed");
    assertApproxEqual(res[n - 1].a, Math.acosh(vals[n - 1]), 1e-12, "10k-row last index failed");
});

/** 41. Round-trip identity cosh(arccosh(x)) === x */
test("41. Round-trip identity cosh(arccosh(x)) === x", () => {
    const df = $df.dataFrame({ val: [1, 2, 5] });
    const res = df.select([$df.col("val").arccosh().cosh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, 1, 1e-12, "cosh(arccosh(1)) failed");
    assertApproxEqual(res[1].a, 2, 1e-12, "cosh(arccosh(2)) failed");
    assertApproxEqual(res[2].a, 5, 1e-12, "cosh(arccosh(5)) failed");
});

/** 42. Sparse JS array input */
test("42. Sparse JS array input", () => {
    // eslint-disable-next-line no-sparse-arrays
    const df = $df.dataFrame({ val: [1, , 2] as any[] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 3, "Sparse array length should be 3");
    assertEqual(res[0].a, 0, "Sparse array index 0 failed");
    assertEqual(res[1].a, null, "Sparse array hole should be null");
    assertApproxEqual(res[2].a, Math.acosh(2), 1e-12, "Sparse array index 2 failed");
});

/** 43. BigInt input */
test("43. BigInt input", () => {
    const df = $df.dataFrame({ val: [1n, 2n] as any[] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arccosh(1n) should be 0");
    assertApproxEqual(res[1].a, Math.acosh(2), 1e-12, "arccosh(2n) should be Math.acosh(2)");
});

/** 44. BigInt64Array input */
test("44. BigInt64Array input", () => {
    const df = $df.dataFrame({ val: new BigInt64Array([1n, 2n, -1n]) as any });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arccosh(1n) should be 0");
    assertApproxEqual(res[1].a, Math.acosh(2), 1e-12, "arccosh(2n) should be Math.acosh(2)");
    assertEqual(res[2].a, null, "arccosh(-1n) should be null");
});

/** 45. BigUint64Array input */
test("45. BigUint64Array input", () => {
    const df = $df.dataFrame({ val: new BigUint64Array([0n, 1n, 2n]) as any });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh(0n) should be null");
    assertEqual(res[1].a, 0, "arccosh(1n) should be 0");
    assertApproxEqual(res[2].a, Math.acosh(2), 1e-12, "arccosh(2n) should be Math.acosh(2)");
});

/** 46. ObjectType coercion trap: single-element array [1] */
test("46. ObjectType coercion trap: single-element array [1]", () => {
    const df = $df.dataFrame({ val: [[1] as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh([1]) should be null");
});

/** 47. ObjectType coercion trap: object with valueOf() => 1 */
test("47. ObjectType coercion trap: object with valueOf() => 1", () => {
    const df = $df.dataFrame({ val: [{ valueOf: () => 1 } as any] });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arccosh({ valueOf: () => 1 }) should be null");
});

/** 48. Float32Array special values (NaN, Infinity, -Infinity, -0) */
test("48. Float32Array special values (NaN, Infinity, -Infinity, -0)", () => {
    const src = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arccosh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "Float32Array arccosh(NaN) should be NaN");
    assertEqual(res[1].a, Infinity, "Float32Array arccosh(Infinity) should be Infinity");
    assertEqual(res[2].a, null, "Float32Array arccosh(-Infinity) should be null");
    assertEqual(res[3].a, null, "Float32Array arccosh(-0) should be null");
});

/** 49. Multiple arccosh() calls in one select */
test("49. Multiple arccosh() calls in one select", () => {
    const df = $df.dataFrame({ x: [1, 2], y: [2, 10] });
    const res = df.select([
        $df.col("x").arccosh().alias("ax"),
        $df.col("y").arccosh().alias("ay"),
    ]).toDicts() as any[];
    assertEqual(res[0].ax, 0, "Multi-select ax[0] failed");
    assertApproxEqual(res[0].ay, Math.acosh(2), 1e-12, "Multi-select ay[0] failed");
    assertApproxEqual(res[1].ax, Math.acosh(2), 1e-12, "Multi-select ax[1] failed");
    assertApproxEqual(res[1].ay, Math.acosh(10), 1e-12, "Multi-select ay[1] failed");
});

/** 50. 0-row groupBy().agg() */
test("50. 0-row groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").arccosh().mean().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "0-row groupBy().agg() should return 0 rows");
});
