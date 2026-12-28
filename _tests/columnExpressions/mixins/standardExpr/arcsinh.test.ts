import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/arcsinh.test.ts...");

/** 1. Exact domain value arcsinh(0) === 0 */
test("1. Exact domain value arcsinh(0) === 0", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arcsinh(0) should be 0");
});

/** 2. Exact domain value arcsinh(-0) === 0 */
test("2. Exact domain value arcsinh(-0) === 0", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -0, "arcsinh(-0) should be -0");
});

/** 3. Exact domain value arcsinh(1) */
test("3. Exact domain value arcsinh(1)", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(1), 1e-12, "arcsinh(1) failed");
});

/** 4. Exact domain value arcsinh(-1) */
test("4. Exact domain value arcsinh(-1)", () => {
    const df = $df.dataFrame({ val: [-1] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(-1), 1e-12, "arcsinh(-1) failed");
});

/** 5. Inverse identity arcsinh(sinh(1)) === 1 */
test("5. Inverse identity arcsinh(sinh(1)) === 1", () => {
    const df = $df.dataFrame({ val: [Math.sinh(1)] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, 1, 1e-12, "arcsinh(sinh(1)) should be 1");
});

/** 6. Positive Infinity returns Infinity */
test("6. Positive Infinity returns Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, Infinity, "arcsinh(Infinity) should be Infinity");
});

/** 7. Negative Infinity returns -Infinity */
test("7. Negative Infinity returns -Infinity", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -Infinity, "arcsinh(-Infinity) should be -Infinity");
});

/** 8. NaN retains NaN */
test("8. NaN retains NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arcsinh(NaN) should be NaN");
});

/** 9. Positive subnormal Number.MIN_VALUE */
test("9. Positive subnormal Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(Number.MIN_VALUE), 1e-12, "arcsinh(Number.MIN_VALUE) failed");
});

/** 10. Negative subnormal -Number.MIN_VALUE */
test("10. Negative subnormal -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(-Number.MIN_VALUE), 1e-12, "arcsinh(-Number.MIN_VALUE) failed");
});

/** 11. Number.MAX_VALUE returns finite Math.asinh(Number.MAX_VALUE) */
test("11. Number.MAX_VALUE returns finite Math.asinh(Number.MAX_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(Number.MAX_VALUE), 1e-12, "arcsinh(Number.MAX_VALUE) failed");
});

/** 12. -Number.MAX_VALUE returns finite Math.asinh(-Number.MAX_VALUE) */
test("12. -Number.MAX_VALUE returns finite Math.asinh(-Number.MAX_VALUE)", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(-Number.MAX_VALUE), 1e-12, "arcsinh(-Number.MAX_VALUE) failed");
});

/** 13. Non-numeric coercion guard: empty string "" */
test("13. Non-numeric coercion guard: empty string \"\"", () => {
    const df = $df.dataFrame({ val: ["" as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, 'arcsinh("") should be null');
});

/** 14. Non-numeric coercion guard: numeric string "1" */
test("14. Non-numeric coercion guard: numeric string \"1\"", () => {
    const df = $df.dataFrame({ val: ["1" as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, 'arcsinh("1") should be null');
});

/** 15. Non-numeric coercion guard: boolean true */
test("15. Non-numeric coercion guard: boolean true", () => {
    const df = $df.dataFrame({ val: [true as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh(true) should be null");
});

/** 16. Non-numeric coercion guard: boolean false */
test("16. Non-numeric coercion guard: boolean false", () => {
    const df = $df.dataFrame({ val: [false as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh(false) should be null");
});

/** 17. Non-numeric coercion guard: empty array [] */
test("17. Non-numeric coercion guard: empty array []", () => {
    const df = $df.dataFrame({ val: [[] as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh([]) should be null");
});

/** 18. Non-numeric coercion guard: plain object {} */
test("18. Non-numeric coercion guard: plain object {}", () => {
    const df = $df.dataFrame({ val: [{} as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh({}) should be null");
});

/** 19. Non-numeric coercion guard: invalid Date */
test("19. Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame({ val: [new Date("invalid") as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh(invalid Date) should be null");
});

/** 20. Null input returns null */
test("20. Null input returns null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh(null) should be null");
});

/** 21. Undefined input returns null */
test("21. Undefined input returns null", () => {
    const df = $df.dataFrame({ val: [undefined as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh(undefined) should be null");
});

/** 22. All-null column returns all nulls */
test("22. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null], "All-null column should stay all null");
});

/** 23. Empty 0-row DataFrame returns 0 rows */
test("23. Empty 0-row DataFrame returns 0 rows", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "Empty DataFrame should return 0 rows");
});

/** 24. Float64Array input and buffer immutability */
test("24. Float64Array input and buffer immutability", () => {
    const src = new Float64Array([-1, 0, 1]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(-1), 1e-12, "Float64Array arcsinh(-1) failed");
    assertEqual(res[1].a, 0, "Float64Array arcsinh(0) failed");
    assertApproxEqual(res[2].a, Math.asinh(1), 1e-12, "Float64Array arcsinh(1) failed");
    assertEqual(src[0], -1, "Float64Array buffer should not be mutated");
    assertEqual(src[2], 1, "Float64Array buffer should not be mutated");
});

/** 25. Float32Array input and buffer immutability */
test("25. Float32Array input and buffer immutability", () => {
    const src = new Float32Array([-1, 0, 1]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(-1), 1e-6, "Float32Array arcsinh(-1) failed");
    assertEqual(res[1].a, 0, "Float32Array arcsinh(0) failed");
    assertApproxEqual(res[2].a, Math.asinh(1), 1e-6, "Float32Array arcsinh(1) failed");
    assertEqual(src[0], -1, "Float32Array buffer should not be mutated");
});

/** 26. Int32Array input and buffer immutability */
test("26. Int32Array input and buffer immutability", () => {
    const src = new Int32Array([-2, 0, 2]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(-2), 1e-12, "Int32Array arcsinh(-2) failed");
    assertEqual(res[1].a, 0, "Int32Array arcsinh(0) failed");
    assertApproxEqual(res[2].a, Math.asinh(2), 1e-12, "Int32Array arcsinh(2) failed");
    assertEqual(src[0], -2, "Int32Array buffer should not be mutated");
});

/** 27. TypedArray subarray with non-zero byteOffset */
test("27. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([99, -1, 0, 1, 88]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "Subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 3, "Subarray length should be 3");
    assertApproxEqual(res[0].a, Math.asinh(-1), 1e-12, "Subarray arcsinh(-1) failed");
    assertEqual(res[1].a, 0, "Subarray arcsinh(0) failed");
    assertApproxEqual(res[2].a, Math.asinh(1), 1e-12, "Subarray arcsinh(1) failed");
    assertEqual(backing[1], -1, "Backing buffer should not be mutated");
});

/** 28. Output schema dtype check */
test("28. Output schema dtype check", () => {
    const df = $df.dataFrame({ val: [-1, 0, 1] });
    const out = df.select([$df.col("val").arcsinh().alias("a")]);
    assertEqual(String(out.schema.a?.name), "Float64", "arcsinh output schema dtype should be Float64");
});

/** 29. Works with $df.lit() (scalar lit returns 1 row) */
test("29. Works with $df.lit() (scalar lit returns 1 row)", () => {
    const df = $df.dataFrame({ x: [1, 2, 3] });
    const res = df.select([$df.lit(1).arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(1).arcsinh() in select returns 1 row");
    assertApproxEqual(res[0].a, Math.asinh(1), 1e-12, "lit(1).arcsinh() row 0 failed");
});

/** 30. Sliced DataFrame df.slice(1, 3) */
test("30. Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ val: [-5, -1, 0, 1, 5] });
    const res = df.slice(1, 3).select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should have 2 rows");
    assertApproxEqual(res[0].a, Math.asinh(-1), 1e-12, "slice row 0 arcsinh(-1) failed");
    assertEqual(res[1].a, 0, "slice row 1 arcsinh(0) failed");
});

/** 31. Empty slice and empty filter */
test("31. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ val: [-1, 0, 1] });
    const resSlice = df.slice(2, 2).select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(resSlice.length, 0, "Empty slice should return 0 rows");
    const resFilter = df.filter($df.col("val").gt(100)).select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(resFilter.length, 0, "Empty filter should return 0 rows");
});

/** 32. Discriminating groupBy().agg() sorted by group key */
test("32. Discriminating groupBy().agg() sorted by group key", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        val: [1, 0, 2, 0]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").arcsinh().mean().alias("m"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 2, "Should have 2 groups");
    assertEqual(res[0].g, "a", "First group should be a");
    assertEqual(res[0].m, 0, "Group a mean arcsinh should be 0");
    assertEqual(res[1].g, "b", "Second group should be b");
    assertApproxEqual(res[1].m, (Math.asinh(1) + Math.asinh(2)) / 2, 1e-12, "Group b mean arcsinh failed");
});

/** 33. Window expression with .over("g") */
test("33. Window expression with .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [-1, 0, 1, 2]
    });
    const res = df.withColumns($df.col("val").arcsinh().over("g").alias("a")).toDicts() as any[];
    assertEqual(res.length, 4, "over() should preserve row count");
    assertApproxEqual(res[0].a, Math.asinh(-1), 1e-12, "over() row 0 arcsinh(-1)");
    assertEqual(res[1].a, 0, "over() row 1 failed");
    assertApproxEqual(res[2].a, Math.asinh(1), 1e-12, "over() row 2 arcsinh(1)");
    assertApproxEqual(res[3].a, Math.asinh(2), 1e-12, "over() row 3 arcsinh(2)");
});

/** 34. Nested array evaluation with arr.eval() (inner nulls, empty array, outer null) */
test("34. Nested array evaluation with arr.eval() (inner nulls, empty array, outer null)", () => {
    const df = $df.dataFrame({ val: [[-1, 0, 1, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arcsinh()).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a[0], Math.asinh(-1), 1e-12, "arr.eval arcsinh(-1) failed");
    assertEqual(res[0].a[1], 0, "arr.eval arcsinh(0) failed");
    assertApproxEqual(res[0].a[2], Math.asinh(1), 1e-12, "arr.eval arcsinh(1) failed");
    assertEqual(res[0].a[3], null, "arr.eval arcsinh(null) should be null");
    assertDeepEqual(res[1].a, [], "Empty array should stay []");
    assertEqual(res[2].a, null, "Outer null array should stay null");
});

/** 35. Cross-DataFrame expression reuse */
test("35. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").arcsinh().alias("a");
    const df1 = $df.dataFrame({ val: [0, 1] });
    const df2 = $df.dataFrame({ val: [-1, 2] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].a, 0, "Reuse on df1 failed");
    assertApproxEqual(r2[0].a, Math.asinh(-1), 1e-12, "Reuse on df2 failed");
    assertApproxEqual(r2[1].a, Math.asinh(2), 1e-12, "Reuse on df2 index 1 failed");
});

/** 36. Missing column throws */
test("36. Missing column throws", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    let errMsg = "";
    try {
        df.select([$df.col("missing").arcsinh()]);
    } catch (e: any) {
        errMsg = String(e?.message ?? e);
    }
    assert(errMsg.length > 0 && errMsg.includes("missing"), "Expected missing column in arcsinh() to throw with column name");
});

/** 37. Large 10k-row DataFrame */
test("37. Large 10k-row DataFrame", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = (i - n / 2) * 0.01;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, n, "10k-row result length mismatch");
    assertApproxEqual(res[0].a, Math.asinh(vals[0]), 1e-12, "10k-row index 0 failed");
    assertApproxEqual(res[n - 1].a, Math.asinh(vals[n - 1]), 1e-12, "10k-row last index failed");
});

/** 38. Round-trip identity sinh(arcsinh(x)) === x */
test("38. Round-trip identity sinh(arcsinh(x)) === x", () => {
    const df = $df.dataFrame({ val: [-2, 0, 2] });
    const res = df.select([$df.col("val").arcsinh().sinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -2, 1e-12, "sinh(arcsinh(-2)) failed");
    assertEqual(res[1].a, 0, "sinh(arcsinh(0)) failed");
    assertApproxEqual(res[2].a, 2, 1e-12, "sinh(arcsinh(2)) failed");
});

/** 39. Odd symmetry arcsinh(-x) === -arcsinh(x) */
test("39. Odd symmetry arcsinh(-x) === -arcsinh(x)", () => {
    const df = $df.dataFrame({ val: [2, -2] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[1].a, -res[0].a, 1e-12, "arcsinh(-2) should equal -arcsinh(2)");
});

/** 40. Sparse JS array input */
test("40. Sparse JS array input", () => {
    // eslint-disable-next-line no-sparse-arrays
    const df = $df.dataFrame({ val: [0, , 1] as any[] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 3, "Sparse array length should be 3");
    assertEqual(res[0].a, 0, "Sparse array index 0 failed");
    assertEqual(res[1].a, null, "Sparse array hole should be null");
    assertApproxEqual(res[2].a, Math.asinh(1), 1e-12, "Sparse array index 2 failed");
});

/** 41. BigInt input */
test("41. BigInt input", () => {
    const df = $df.dataFrame({ val: [0n, 1n] as any[] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arcsinh(0n) should be 0");
    assertApproxEqual(res[1].a, Math.asinh(1), 1e-12, "arcsinh(1n)");
});

/** 42. BigInt64Array input */
test("42. BigInt64Array input", () => {
    const df = $df.dataFrame({ val: new BigInt64Array([-1n, 0n, 1n]) as any });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.asinh(-1), 1e-12, "arcsinh(-1n)");
    assertEqual(res[1].a, 0, "arcsinh(0n) should be 0");
    assertApproxEqual(res[2].a, Math.asinh(1), 1e-12, "arcsinh(1n)");
});

/** 43. BigUint64Array input */
test("43. BigUint64Array input", () => {
    const df = $df.dataFrame({ val: new BigUint64Array([0n, 1n, 2n]) as any });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arcsinh(0n) should be 0");
    assertApproxEqual(res[1].a, Math.asinh(1), 1e-12, "arcsinh(1n)");
    assertApproxEqual(res[2].a, Math.asinh(2), 1e-12, "arcsinh(2n)");
});

/** 44. ObjectType coercion trap: single-element array [1] */
test("44. ObjectType coercion trap: single-element array [1]", () => {
    const df = $df.dataFrame({ val: [[1] as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh([1]) should be null");
});

/** 45. ObjectType coercion trap: object with valueOf() => 1 */
test("45. ObjectType coercion trap: object with valueOf() => 1", () => {
    const df = $df.dataFrame({ val: [{ valueOf: () => 1 } as any] });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsinh({ valueOf: () => 1 }) should be null");
});

/** 46. Float32Array special values (NaN, Infinity, -Infinity, -0) */
test("46. Float32Array special values (NaN, Infinity, -Infinity, -0)", () => {
    const src = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arcsinh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "Float32Array arcsinh(NaN) should be NaN");
    assertEqual(res[1].a, Infinity, "Float32Array arcsinh(Infinity) should be Infinity");
    assertEqual(res[2].a, -Infinity, "Float32Array arcsinh(-Infinity) should be -Infinity");
    assertEqual(res[3].a, -0, "Float32Array arcsinh(-0) should be -0");
});

/** 47. Multiple arcsinh() calls in one select */
test("47. Multiple arcsinh() calls in one select", () => {
    const df = $df.dataFrame({ x: [0, 1], y: [-1, 2] });
    const res = df.select([
        $df.col("x").arcsinh().alias("ax"),
        $df.col("y").arcsinh().alias("ay"),
    ]).toDicts() as any[];
    assertEqual(res[0].ax, 0, "Multi-select ax[0] failed");
    assertApproxEqual(res[0].ay, Math.asinh(-1), 1e-12, "Multi-select ay[0] failed");
    assertApproxEqual(res[1].ax, Math.asinh(1), 1e-12, "Multi-select ax[1] failed");
    assertApproxEqual(res[1].ay, Math.asinh(2), 1e-12, "Multi-select ay[1] failed");
});

/** 48. 0-row groupBy().agg() */
test("48. 0-row groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").arcsinh().mean().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "0-row groupBy().agg() should return 0 rows");
});
