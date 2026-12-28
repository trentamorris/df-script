import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/arcsin.test.ts...");

/** 1. Exact domain value -1 returns -pi/2 */
test("1. Exact domain value -1 returns -pi/2", () => {
    const df = $df.dataFrame({ val: [-1] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "arcsin(-1) should be -pi/2");
});

/** 2. Exact domain value 0 returns 0 */
test("2. Exact domain value 0 returns 0", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arcsin(0) should be 0");
});

/** 3. Exact domain value -0 returns 0 (-0 is normalized to +0) */
test("3. Exact domain value -0 returns 0 (-0 is normalized to +0)", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -0, "arcsin(-0) should be -0");
});

/** 4. Exact domain value 1 returns pi/2 */
test("4. Exact domain value 1 returns pi/2", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 2, 1e-12, "arcsin(1) should be pi/2");
});

/** 5. Exact domain value 0.5 returns pi/6 */
test("5. Exact domain value 0.5 returns pi/6", () => {
    const df = $df.dataFrame({ val: [0.5] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 6, 1e-12, "arcsin(0.5) should be pi/6");
});

/** 6. Exact domain value -0.5 returns -pi/6 */
test("6. Exact domain value -0.5 returns -pi/6", () => {
    const df = $df.dataFrame({ val: [-0.5] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 6, 1e-12, "arcsin(-0.5) should be -pi/6");
});

/** 7. Exact domain value sqrt(2)/2 returns pi/4 */
test("7. Exact domain value sqrt(2)/2 returns pi/4", () => {
    const df = $df.dataFrame({ val: [Math.SQRT1_2] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 4, 1e-12, "arcsin(sqrt(2)/2) should be pi/4");
});

/** 8. Exact domain value -sqrt(2)/2 returns -pi/4 */
test("8. Exact domain value -sqrt(2)/2 returns -pi/4", () => {
    const df = $df.dataFrame({ val: [-Math.SQRT1_2] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "arcsin(-sqrt(2)/2) should be -pi/4");
});

/** 9. Exact domain value sqrt(3)/2 returns pi/3 */
test("9. Exact domain value sqrt(3)/2 returns pi/3", () => {
    const df = $df.dataFrame({ val: [Math.sqrt(3) / 2] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 3, 1e-12, "arcsin(sqrt(3)/2) should be pi/3");
});

/** 10. Exact domain value -sqrt(3)/2 returns -pi/3 */
test("10. Exact domain value -sqrt(3)/2 returns -pi/3", () => {
    const df = $df.dataFrame({ val: [-Math.sqrt(3) / 2] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 3, 1e-12, "arcsin(-sqrt(3)/2) should be -pi/3");
});

/** 11. Out-of-domain -1.0001 returns NaN */
test("11. Out-of-domain -1.0001 returns NaN", () => {
    const df = $df.dataFrame({ val: [-1.0001] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arcsin(-1.0001) should be NaN");
});

/** 12. Out-of-domain 1.0001 returns NaN */
test("12. Out-of-domain 1.0001 returns NaN", () => {
    const df = $df.dataFrame({ val: [1.0001] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arcsin(1.0001) should be NaN");
});

/** 13. Out-of-domain Infinity returns NaN */
test("13. Out-of-domain Infinity returns NaN", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arcsin(Infinity) should be NaN");
});

/** 14. Out-of-domain -Infinity returns NaN */
test("14. Out-of-domain -Infinity returns NaN", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arcsin(-Infinity) should be NaN");
});

/** 15. NaN propagates as NaN */
test("15. NaN propagates as NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arcsin(NaN) should be NaN");
});

/** 16. Positive subnormal Number.MIN_VALUE returns Number.MIN_VALUE */
test("16. Positive subnormal Number.MIN_VALUE returns Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, Number.MIN_VALUE, "arcsin(Number.MIN_VALUE) should be Number.MIN_VALUE");
});

/** 17. Negative subnormal -Number.MIN_VALUE returns -Number.MIN_VALUE */
test("17. Negative subnormal -Number.MIN_VALUE returns -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -Number.MIN_VALUE, "arcsin(-Number.MIN_VALUE) should be -Number.MIN_VALUE");
});

/** 18. Number.MAX_VALUE returns null */
test("18. Number.MAX_VALUE returns null", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin(Number.MAX_VALUE) should be null");
});

/** 19. -Number.MAX_VALUE returns null */
test("19. -Number.MAX_VALUE returns null", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin(-Number.MAX_VALUE) should be null");
});

/** 20. Non-numeric guard: empty string returns null */
test("20. Non-numeric guard: empty string returns null", () => {
    const df = $df.dataFrame({ val: ["" as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin('') should be null");
});

/** 21. Non-numeric guard: numeric string '0.5' returns null */
test("21. Non-numeric guard: numeric string '0.5' returns null", () => {
    const df = $df.dataFrame({ val: ["0.5" as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin('0.5') should be null");
});

/** 22. Non-numeric guard: boolean true returns null */
test("22. Non-numeric guard: boolean true returns null", () => {
    const df = $df.dataFrame({ val: [true as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin(true) should be null");
});

/** 23. Non-numeric guard: boolean false returns null */
test("23. Non-numeric guard: boolean false returns null", () => {
    const df = $df.dataFrame({ val: [false as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin(false) should be null");
});

/** 24. Non-numeric guard: empty array returns null */
test("24. Non-numeric guard: empty array returns null", () => {
    const df = $df.dataFrame({ val: [[] as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin([]) should be null");
});

/** 25. Non-numeric guard: plain object returns null */
test("25. Non-numeric guard: plain object returns null", () => {
    const df = $df.dataFrame({ val: [{} as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin({}) should be null");
});

/** 26. Non-numeric guard: invalid Date returns null */
test("26. Non-numeric guard: invalid Date returns null", () => {
    const df = $df.dataFrame({ val: [new Date("invalid") as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin(Invalid Date) should be null");
});

/** 27. null input returns null */
test("27. null input returns null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin(null) should be null");
});

/** 28. undefined input returns null */
test("28. undefined input returns null", () => {
    const df = $df.dataFrame({ val: [undefined as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin(undefined) should be null");
});

/** 29. All-null column returns all nulls */
test("29. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null], "all-null column should return all nulls");
});

/** 30. 0-row DataFrame returns 0 rows */
test("30. 0-row DataFrame returns 0 rows", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "0-row DataFrame should return 0 rows");
});

/** 31. Float64Array input and buffer immutability */
test("31. Float64Array input and buffer immutability", () => {
    const f64 = new Float64Array([-1, 0, 1, 2]);
    const df = $df.dataFrame({ f64 });
    const res = df.select([$df.col("f64").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "Float64Array arcsin(-1)");
    assertEqual(res[1].a, 0, "Float64Array arcsin(0)");
    assertApproxEqual(res[2].a, Math.PI / 2, 1e-12, "Float64Array arcsin(1)");
    assertEqual(res[3].a, null, "Float64Array arcsin(2)");
    assertEqual(f64[0], -1, "Float64Array must not be mutated");
});

/** 32. Float32Array input */
test("32. Float32Array input", () => {
    const f32 = new Float32Array([-1, 0.5, 1]);
    const df = $df.dataFrame({ f32 });
    const res = df.select([$df.col("f32").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-6, "Float32Array arcsin(-1)");
    assertApproxEqual(res[1].a, Math.PI / 6, 1e-6, "Float32Array arcsin(0.5)");
    assertApproxEqual(res[2].a, Math.PI / 2, 1e-6, "Float32Array arcsin(1)");
});

/** 33. Int32Array input */
test("33. Int32Array input", () => {
    const i32 = new Int32Array([-1, 0, 1, -2]);
    const df = $df.dataFrame({ i32 });
    const res = df.select([$df.col("i32").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "Int32Array arcsin(-1)");
    assertEqual(res[1].a, 0, "Int32Array arcsin(0)");
    assertApproxEqual(res[2].a, Math.PI / 2, 1e-12, "Int32Array arcsin(1)");
    assertEqual(res[3].a, null, "Int32Array arcsin(-2)");
});

/** 34. Non-zero byteOffset Float64Array subarray */
test("34. Non-zero byteOffset Float64Array subarray", () => {
    const backing = new Float64Array([99, -1, 0.5, 1, 99]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ sub });
    const res = df.select([$df.col("sub").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "subarray arcsin(-1)");
    assertApproxEqual(res[1].a, Math.PI / 6, 1e-12, "subarray arcsin(0.5)");
    assertApproxEqual(res[2].a, Math.PI / 2, 1e-12, "subarray arcsin(1)");
    assertEqual(backing[0], 99, "backing buffer sentinel must remain intact");
});

/** 35. Output schema dtype check */
test("35. Output schema dtype check", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    const out = df.select([$df.col("val").arcsin().alias("a")]);
    assertEqual(String(out.schema.a.name), "Float64", "arcsin output dtype should be Float64");
});

/** 36. $df.lit() evaluation (returns 1-row scalar result in select) */
test("36. $df.lit() evaluation (returns 1-row scalar result in select)", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.select([$df.lit(0.5).arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(0.5).arcsin() returns 1 row in select");
    assertApproxEqual(res[0].a, Math.PI / 6, 1e-12, "lit(0.5).arcsin() row 0");
});

/** 37. df.slice(1, 3) evaluation */
test("37. df.slice(1, 3) evaluation", () => {
    const df = $df.dataFrame({ val: [-1, 0, 0.5, 1] });
    const res = df.slice(1, 3).select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should have 2 rows");
    assertEqual(res[0].a, 0, "slice row 0 arcsin(0)");
    assertApproxEqual(res[1].a, Math.PI / 6, 1e-12, "slice row 1 arcsin(0.5)");
});

/** 38. Empty slice/filter result */
test("38. Empty slice/filter result", () => {
    const df = $df.dataFrame({ val: [0, 0.5, 1] });
    const res = df.filter($df.col("val").gt(10)).select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty filter should return 0 rows");
});

/** 39. Discriminating groupBy().agg() sorted by group */
test("39. Discriminating groupBy().agg() sorted by group", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], val: [1, 0, 1, -1] });
    const res = df.groupBy("g").agg($df.col("val").arcsin().mean().alias("m")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res[0].g, "a", "first group should be a");
    assertApproxEqual(res[0].m, -Math.PI / 4, 1e-12, "group a mean arcsin");
    assertEqual(res[1].g, "b", "second group should be b");
    assertApproxEqual(res[1].m, Math.PI / 2, 1e-12, "group b mean arcsin");
});

/** 40. Window .over("g") evaluation */
test("40. Window .over(\"g\") evaluation", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], val: [0, 1, -1] });
    const res = df.select([$df.col("val").arcsin().mean().over("g").alias("w")]).toDicts() as any[];
    assertApproxEqual(res[0].w, Math.PI / 4, 1e-12, "group a window row 0");
    assertApproxEqual(res[1].w, Math.PI / 4, 1e-12, "group a window row 1");
    assertApproxEqual(res[2].w, -Math.PI / 2, 1e-12, "group b window row 2");
});

/** 41. Nested arr.eval() with inner nulls, empty array, and outer null */
test("41. Nested arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ val: [[-1, 0, 2, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arcsin()).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a[0], -Math.PI / 2, 1e-12, "arr.eval arcsin(-1)");
    assertEqual(res[0].a[1], 0, "arr.eval arcsin(0)");
    assertEqual(res[0].a[2], null, "arr.eval arcsin(2) out-of-domain");
    assertEqual(res[0].a[3], null, "arr.eval arcsin(null)");
    assertDeepEqual(res[1].a, [], "empty array stays []");
    assertEqual(res[2].a, null, "null array stays null");
});

/** 42. Cross-DF expression reuse */
test("42. Cross-DF expression reuse", () => {
    const expr = $df.col("val").arcsin().alias("a");
    const df1 = $df.dataFrame({ val: [1] });
    const df2 = $df.dataFrame({ val: [-1] });
    assertApproxEqual((df1.select([expr]).toDicts() as any[])[0].a, Math.PI / 2, 1e-12, "reuse on df1");
    assertApproxEqual((df2.select([expr]).toDicts() as any[])[0].a, -Math.PI / 2, 1e-12, "reuse on df2");
});

/** 43. Missing column throws */
test("43. Missing column throws", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    let threw = false;
    let message = "";
    try {
        df.select([$df.col("missing").arcsin()]);
    } catch (e: any) {
        threw = true;
        message = String(e?.message ?? e);
    }
    assert(threw, "Expected missing column in arcsin() to throw");
    assert(message.length > 0 && message.toLowerCase().includes("missing"), `Expected missing column message, got: ${message}`);
});

/** 44. Large 10k-row evaluation */
test("44. Large 10k-row evaluation", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = (i / (n - 1)) * 2 - 1;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows preserved");
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "row 0 arcsin(-1)");
    assertApproxEqual(res[n - 1].a, Math.PI / 2, 1e-12, "last row arcsin(1)");
});

/** 45. Round-trip identity: sin(arcsin(x)) === x */
test("45. Round-trip identity: sin(arcsin(x)) === x", () => {
    const xs = [-1, -0.5, 0, 0.5, 1];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([$df.col("val").arcsin().sin().alias("rt")]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].rt, xs[i], 1e-12, `sin(arcsin(${xs[i]})) should equal ${xs[i]}`);
    }
});

/** 46. Reflection identity: arcsin(-x) === -arcsin(x) */
test("46. Reflection identity: arcsin(-x) === -arcsin(x)", () => {
    const xs = [0, 0.25, 0.5, Math.SQRT1_2, 1];
    const df = $df.dataFrame({ pos: xs, neg: xs.map((x) => -x) });
    const res = df.select([
        $df.col("pos").arcsin().alias("p"),
        $df.col("neg").arcsin().alias("n"),
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].n, -res[i].p, 1e-12, `arcsin(-${xs[i]}) should equal -arcsin(${xs[i]})`);
    }
});

/** 47. Complementary identity: arcsin(x) + arccos(x) === pi / 2 */
test("47. Complementary identity: arcsin(x) + arccos(x) === pi / 2", () => {
    const xs = [-1, -0.5, 0, 0.5, 1];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([
        $df.col("val").arcsin().alias("s"),
        $df.col("val").arccos().alias("c"),
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].s + res[i].c, Math.PI / 2, 1e-12, `arcsin(${xs[i]}) + arccos(${xs[i]}) should equal pi/2`);
    }
});

/** 48. Sparse JS array [0, , 0.5] */
test("48. Sparse JS array [0, , 0.5]", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [0, , 0.5] as any[];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "sparse[0] arcsin(0)");
    assertEqual(res[1].a, null, "sparse[1] hole should be null");
    assertApproxEqual(res[2].a, Math.PI / 6, 1e-12, "sparse[2] arcsin(0.5)");
});

/** 49. BigInt array input */
test("49. BigInt array input", () => {
    const df = $df.dataFrame({ val: [-1n, 0n, 1n, 2n] as any });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "arcsin(-1n)");
    assertEqual(res[1].a, 0, "arcsin(0n)");
    assertApproxEqual(res[2].a, Math.PI / 2, 1e-12, "arcsin(1n)");
    assertEqual(res[3].a, null, "arcsin(2n)");
});

/** 50. BigInt64Array input */
test("50. BigInt64Array input", () => {
    const b64 = new BigInt64Array([-1n, 0n, 1n, -2n]);
    const df = $df.dataFrame({ val: b64 as any });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "arcsin(-1n)");
    assertEqual(res[1].a, 0, "arcsin(0n)");
    assertApproxEqual(res[2].a, Math.PI / 2, 1e-12, "arcsin(1n)");
    assertEqual(res[3].a, null, "arcsin(-2n)");
});

/** 51. BigUint64Array input */
test("51. BigUint64Array input", () => {
    const bu64 = new BigUint64Array([0n, 1n, 2n]);
    const df = $df.dataFrame({ val: bu64 as any });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arcsin(0n)");
    assertApproxEqual(res[1].a, Math.PI / 2, 1e-12, "arcsin(1n)");
    assertEqual(res[2].a, null, "arcsin(2n)");
});

/** 52. ObjectType coercion trap: single-element numeric array [0.5] returns null */
test("52. ObjectType coercion trap: single-element numeric array [0.5] returns null", () => {
    const df = $df.dataFrame({ val: [[0.5] as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin([0.5]) should be null");
});

/** 53. ObjectType coercion trap: object with valueOf returning 0.5 returns null */
test("53. ObjectType coercion trap: object with valueOf returning 0.5 returns null", () => {
    const df = $df.dataFrame({ val: [{ valueOf: () => 0.5 } as any] });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arcsin({ valueOf: () => 0.5 }) should be null");
});

/** 54. Float32Array special values (NaN, +Infinity, -Infinity, -0) */
test("54. Float32Array special values (NaN, +Infinity, -Infinity, -0)", () => {
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ val: f32 });
    const res = df.select([$df.col("val").arcsin().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "Float32Array arcsin(NaN) should be NaN");
    assertEqual(res[1].a, null, "Float32Array arcsin(+Infinity) should be null");
    assertEqual(res[2].a, null, "Float32Array arcsin(-Infinity) should be null");
    assert(Object.is(res[3].a, -0), "Float32Array arcsin(-0) should be -0");
});

/** 55. Multiple arcsin() calls in one select */
test("55. Multiple arcsin() calls in one select", () => {
    const df = $df.dataFrame({ a: [1, 0], b: [-1, 0.5] });
    const res = df.select([
        $df.col("a").arcsin().alias("ra"),
        $df.col("b").arcsin().alias("rb"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].ra, Math.PI / 2, 1e-12, "ra[0]");
    assertEqual(res[1].ra, 0, "ra[1]");
    assertApproxEqual(res[0].rb, -Math.PI / 2, 1e-12, "rb[0]");
    assertApproxEqual(res[1].rb, Math.PI / 6, 1e-12, "rb[1]");
});

/** 56. 0-row groupBy().agg() */
test("56. 0-row groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").arcsin().mean().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "0-row groupBy().agg() should return 0 rows");
});
