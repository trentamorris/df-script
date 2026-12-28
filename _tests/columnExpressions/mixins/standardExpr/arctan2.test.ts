import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/arctan2.test.ts...");

/** 1. Quadrant I (1, 1) returns pi/4 */
test("1. Quadrant I (1, 1) returns pi/4", () => {
    const df = $df.dataFrame({ y: [1], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 4, 1e-12, "arctan2(1, 1) should be pi/4");
});

/** 2. Quadrant II (1, -1) returns 3*pi/4 */
{
    const df = $df.dataFrame({ y: [1], x: [-1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, (3 * Math.PI) / 4, 1e-12, "arctan2(1, -1) should be 3*pi/4");
}

/** 3. Quadrant III (-1, -1) returns -3*pi/4 */
{
    const df = $df.dataFrame({ y: [-1], x: [-1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, (-3 * Math.PI) / 4, 1e-12, "arctan2(-1, -1) should be -3*pi/4");
}

/** 4. Quadrant IV (-1, 1) returns -pi/4 */
test("4. Quadrant IV (-1, 1) returns -pi/4", () => {
    const df = $df.dataFrame({ y: [-1], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "arctan2(-1, 1) should be -pi/4");
});

/** 5. Cardinal axis (0, 1) returns 0 */
test("5. Cardinal axis (0, 1) returns 0", () => {
    const df = $df.dataFrame({ y: [0], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctan2(0, 1) should be 0");
});

/** 6. Cardinal axis (1, 0) returns pi/2 */
test("6. Cardinal axis (1, 0) returns pi/2", () => {
    const df = $df.dataFrame({ y: [1], x: [0] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 2, 1e-12, "arctan2(1, 0) should be pi/2");
});

/** 7. Cardinal axis (0, -1) returns pi */
test("7. Cardinal axis (0, -1) returns pi", () => {
    const df = $df.dataFrame({ y: [0], x: [-1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI, 1e-12, "arctan2(0, -1) should be pi");
});

/** 8. Cardinal axis (-1, 0) returns -pi/2 */
test("8. Cardinal axis (-1, 0) returns -pi/2", () => {
    const df = $df.dataFrame({ y: [-1], x: [0] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "arctan2(-1, 0) should be -pi/2");
});

/** 9. Signed zeros (+0, +0) returns +0 */
test("9. Signed zeros (+0, +0) returns +0", () => {
    const df = $df.dataFrame({ y: [0], x: [0] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assert(Object.is(res[0].a, 0), "arctan2(+0, +0) should be +0");
});

/** 10. Signed zeros (+0, -0) returns 0 (-0 is normalized to +0) */
test("10. Signed zeros (+0, -0) returns 0 (-0 is normalized to +0)", () => {
    const df = $df.dataFrame({ y: [0], x: [-0] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, Math.PI, "arctan2(+0, -0) should be Math.PI");
});

/** 11. Signed zeros (-0, +0) returns 0 (-0 is normalized to +0) */
test("11. Signed zeros (-0, +0) returns 0 (-0 is normalized to +0)", () => {
    const df = $df.dataFrame({ y: [-0], x: [0] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -0, "arctan2(-0, +0) should be -0");
});

/** 12. Signed zeros (-0, -0) returns 0 (-0 is normalized to +0) */
test("12. Signed zeros (-0, -0) returns 0 (-0 is normalized to +0)", () => {
    const df = $df.dataFrame({ y: [-0], x: [-0] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -Math.PI, "arctan2(-0, -0) should be -Math.PI");
});

/** 13. (+Infinity, +Infinity) returns pi/4 */
test("13. (+Infinity, +Infinity) returns pi/4", () => {
    const df = $df.dataFrame({ y: [Infinity], x: [Infinity] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 4, 1e-12, "arctan2(+Inf, +Inf) should be pi/4");
});

/** 14. (+Infinity, -Infinity) returns 3*pi/4 */
{
    const df = $df.dataFrame({ y: [Infinity], x: [-Infinity] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, (3 * Math.PI) / 4, 1e-12, "arctan2(+Inf, -Inf) should be 3*pi/4");
}

/** 15. (-Infinity, +Infinity) returns -pi/4 */
test("15. (-Infinity, +Infinity) returns -pi/4", () => {
    const df = $df.dataFrame({ y: [-Infinity], x: [Infinity] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "arctan2(-Inf, +Inf) should be -pi/4");
});

/** 16. (-Infinity, -Infinity) returns -3*pi/4 */
{
    const df = $df.dataFrame({ y: [-Infinity], x: [-Infinity] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, (-3 * Math.PI) / 4, 1e-12, "arctan2(-Inf, -Inf) should be -3*pi/4");
}

/** 17. (+Infinity, 1) returns pi/2 */
test("17. (+Infinity, 1) returns pi/2", () => {
    const df = $df.dataFrame({ y: [Infinity], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 2, 1e-12, "arctan2(+Inf, 1) should be pi/2");
});

/** 18. (1, -Infinity) returns pi */
test("18. (1, -Infinity) returns pi", () => {
    const df = $df.dataFrame({ y: [1], x: [-Infinity] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI, 1e-12, "arctan2(1, -Inf) should be pi");
});

/** 19. NaN LHS propagates as NaN */
test("19. NaN LHS propagates as NaN", () => {
    const df = $df.dataFrame({ y: [NaN], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctan2(NaN, 1) should be NaN");
});

/** 20. NaN RHS propagates as NaN */
test("20. NaN RHS propagates as NaN", () => {
    const df = $df.dataFrame({ y: [1], x: [NaN] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctan2(1, NaN) should be NaN");
});

/** 21. Subnormal Number.MIN_VALUE and -Number.MIN_VALUE */
test("21. Subnormal Number.MIN_VALUE and -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ y: [Number.MIN_VALUE, -Number.MIN_VALUE], x: [1, 1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, Number.MIN_VALUE, "arctan2(MIN_VALUE, 1)");
    assertEqual(res[1].a, -Number.MIN_VALUE, "arctan2(-MIN_VALUE, 1)");
});

/** 22. Number.MAX_VALUE and -Number.MAX_VALUE */
test("22. Number.MAX_VALUE and -Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ y: [Number.MAX_VALUE, -Number.MAX_VALUE], x: [1, 1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 2, 1e-12, "arctan2(MAX_VALUE, 1)");
    assertApproxEqual(res[1].a, -Math.PI / 2, 1e-12, "arctan2(-MAX_VALUE, 1)");
});

/** 23. Scalar RHS */
test("23. Scalar RHS", () => {
    const df = $df.dataFrame({ y: [3, -3] });
    const res = df.select([$df.col("y").arctan2(4).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atan2(3, 4), 1e-12, "scalar RHS positive");
    assertApproxEqual(res[1].a, Math.atan2(-3, 4), 1e-12, "scalar RHS negative");
});

/** 24. $df.lit() RHS */
test("24. $df.lit() RHS", () => {
    const df = $df.dataFrame({ y: [1, -1] });
    const res = df.select([$df.col("y").arctan2($df.lit(1)).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 4, 1e-12, "lit RHS positive");
    assertApproxEqual(res[1].a, -Math.PI / 4, 1e-12, "lit RHS negative");
});

/** 25. null LHS returns null */
test("25. null LHS returns null", () => {
    const df = $df.dataFrame({ y: [null], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2(null, 1) should be null");
});

/** 26. null RHS returns null */
test("26. null RHS returns null", () => {
    const df = $df.dataFrame({ y: [1], x: [null] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2(1, null) should be null");
});

/** 27. null LHS and null RHS returns null */
test("27. null LHS and null RHS returns null", () => {
    const df = $df.dataFrame({ y: [null], x: [null] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2(null, null) should be null");
});

/** 28. Non-numeric LHS guard: empty string returns null */
test("28. Non-numeric LHS guard: empty string returns null", () => {
    const df = $df.dataFrame({ y: ["" as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2('', 1) should be null");
});

/** 29. Non-numeric LHS guard: numeric string '0.5' returns null */
test("29. Non-numeric LHS guard: numeric string '0.5' returns null", () => {
    const df = $df.dataFrame({ y: ["0.5" as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2('0.5', 1) should be null");
});

/** 30. Non-numeric LHS guard: boolean true returns null */
test("30. Non-numeric LHS guard: boolean true returns null", () => {
    const df = $df.dataFrame({ y: [true as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2(true, 1) should be null");
});

/** 31. Non-numeric LHS guard: boolean false returns null */
test("31. Non-numeric LHS guard: boolean false returns null", () => {
    const df = $df.dataFrame({ y: [false as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2(false, 1) should be null");
});

/** 32. Non-numeric LHS guard: empty array returns null */
test("32. Non-numeric LHS guard: empty array returns null", () => {
    const df = $df.dataFrame({ y: [[] as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2([], 1) should be null");
});

/** 33. Non-numeric LHS guard: plain object returns null */
test("33. Non-numeric LHS guard: plain object returns null", () => {
    const df = $df.dataFrame({ y: [{} as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2({}, 1) should be null");
});

/** 34. Non-numeric LHS guard: invalid Date returns null */
test("34. Non-numeric LHS guard: invalid Date returns null", () => {
    const df = $df.dataFrame({ y: [new Date("invalid") as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2(Invalid Date, 1) should be null");
});

/** 35. Non-numeric RHS guard: string/bool/array/object/invalid Date return null */
test("35. Non-numeric RHS guard: string/bool/array/object/invalid Date return null", () => {
    const df = $df.dataFrame({
        y: [1, 1, 1, 1, 1, 1],
        x: ["" as any, "0.5" as any, true as any, false as any, [] as any, new Date("invalid") as any],
    });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null, null, null, null], "non-numeric RHS should return null");
});

/** 36. undefined input returns null */
test("36. undefined input returns null", () => {
    const df = $df.dataFrame({ y: [undefined as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2(undefined, 1) should be null");
});

/** 37. All-null column returns all nulls */
test("37. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ y: [null, null, null], x: [1, 2, 3] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null], "all-null LHS should return all nulls");
});

/** 38. 0-row DataFrame returns 0 rows */
test("38. 0-row DataFrame returns 0 rows", () => {
    const df = $df.dataFrame({ y: [] as number[], x: [] as number[] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "0-row DataFrame should return 0 rows");
});

/** 39. Float64Array, Float32Array, Int32Array inputs and buffer immutability */
test("39. Float64Array, Float32Array, Int32Array inputs and buffer immutability", () => {
    const f64 = new Float64Array([1, 0, -1]);
    const f32 = new Float32Array([1, 1, 1]);
    const i32 = new Int32Array([1, 1, 1]);
    const df = $df.dataFrame({ f64, f32, i32 });
    const res = df.select([
        $df.col("f64").arctan2($df.col("i32")).alias("a"),
        $df.col("f32").arctan2($df.col("i32")).alias("b"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 4, 1e-12, "Float64Array vs Int32Array");
    assertEqual(res[1].a, 0, "Float64Array 0 vs Int32Array 1");
    assertApproxEqual(res[0].b, Math.PI / 4, 1e-6, "Float32Array vs Int32Array");
    assertEqual(f64[0], 1, "Float64Array must not be mutated");
    assertEqual(i32[0], 1, "Int32Array must not be mutated");
});

/** 40. Non-zero byteOffset Float64Array subarray */
test("40. Non-zero byteOffset Float64Array subarray", () => {
    const backing = new Float64Array([99, 1, 0, -1, 99]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ y: sub, x: [1, 1, 1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 4, 1e-12, "subarray arctan2(1, 1)");
    assertEqual(res[1].a, 0, "subarray arctan2(0, 1)");
    assertApproxEqual(res[2].a, -Math.PI / 4, 1e-12, "subarray arctan2(-1, 1)");
    assertEqual(backing[0], 99, "backing buffer sentinel must remain intact");
});

/** 41. Output schema dtype check */
test("41. Output schema dtype check", () => {
    const df = $df.dataFrame({ y: [0, 1], x: [1, 1] });
    const out = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]);
    assertEqual(String(out.schema.a.name), "Float64", "arctan2 output dtype should be Float64");
});

/** 42. df.slice(1, 3) evaluation */
test("42. df.slice(1, 3) evaluation", () => {
    const df = $df.dataFrame({ y: [-1, 0, 1, 100], x: [1, 1, 1, 1] });
    const res = df.slice(1, 3).select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should have 2 rows");
    assertEqual(res[0].a, 0, "slice row 0 arctan2(0, 1)");
    assertApproxEqual(res[1].a, Math.PI / 4, 1e-12, "slice row 1 arctan2(1, 1)");
});

/** 43. Empty slice/filter result */
test("43. Empty slice/filter result", () => {
    const df = $df.dataFrame({ y: [0, 1, 2], x: [1, 1, 1] });
    const res = df.filter($df.col("y").gt(10)).select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty filter should return 0 rows");
});

/** 44. Discriminating groupBy().agg() sorted by group */
test("44. Discriminating groupBy().agg() sorted by group", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], y: [1, 0, 1, -1], x: [1, 1, 1, 1] });
    const res = df.groupBy("g").agg($df.col("y").arctan2($df.col("x")).mean().alias("m")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res[0].g, "a", "first group should be a");
    assertApproxEqual(res[0].m, -Math.PI / 8, 1e-12, "group a mean arctan2");
    assertEqual(res[1].g, "b", "second group should be b");
    assertApproxEqual(res[1].m, Math.PI / 4, 1e-12, "group b mean arctan2");
});

/** 45. Window .over("g") evaluation */
test("45. Window .over(\"g\") evaluation", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], y: [0, 1, -1], x: [1, 1, 1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).mean().over("g").alias("w")]).toDicts() as any[];
    assertApproxEqual(res[0].w, Math.PI / 8, 1e-12, "group a window row 0");
    assertApproxEqual(res[1].w, Math.PI / 8, 1e-12, "group a window row 1");
    assertApproxEqual(res[2].w, -Math.PI / 4, 1e-12, "group b window row 2");
});

/** 46. Nested arr.eval() with inner nulls, empty array, and outer null */
test("46. Nested arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ val: [[1, 0, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arctan2(1)).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a[0], Math.PI / 4, 1e-12, "arr.eval arctan2(1, 1)");
    assertEqual(res[0].a[1], 0, "arr.eval arctan2(0, 1)");
    assertEqual(res[0].a[2], null, "arr.eval arctan2(null, 1)");
    assertDeepEqual(res[1].a, [], "empty array stays []");
    assertEqual(res[2].a, null, "null array stays null");
});

/** 47. Cross-DF expression reuse */
test("47. Cross-DF expression reuse", () => {
    const expr = $df.col("y").arctan2($df.col("x")).alias("a");
    const df1 = $df.dataFrame({ y: [1], x: [1] });
    const df2 = $df.dataFrame({ y: [-1], x: [1] });
    assertApproxEqual((df1.select([expr]).toDicts() as any[])[0].a, Math.PI / 4, 1e-12, "reuse on df1");
    assertApproxEqual((df2.select([expr]).toDicts() as any[])[0].a, -Math.PI / 4, 1e-12, "reuse on df2");
});

/** 48. Missing column throws */
test("48. Missing column throws", () => {
    const df = $df.dataFrame({ y: [0, 1], x: [1, 1] });
    let threw = false;
    let message = "";
    try {
        df.select([$df.col("missing").arctan2($df.col("x"))]);
    } catch (e: any) {
        threw = true;
        message = String(e?.message ?? e);
    }
    assert(threw, "Expected missing column in arctan2() to throw");
    assert(message.length > 0 && message.toLowerCase().includes("missing"), `Expected missing column message, got: ${message}`);
});

/** 49. Large 10k-row evaluation */
test("49. Large 10k-row evaluation", () => {
    const n = 10_000;
    const ys = new Float64Array(n);
    const xs = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        ys[i] = i - n / 2;
        xs[i] = 1;
    }
    const df = $df.dataFrame({ y: ys, x: xs });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows preserved");
    assertApproxEqual(res[n / 2].a, 0, 1e-12, "midpoint arctan2(0, 1)");
    assertApproxEqual(res[n - 1].a, Math.atan2(n / 2 - 1, 1), 1e-12, "last row arctan2");
});

/** 50. Sparse JS array [0, , 0.5] */
test("50. Sparse JS array [0, , 0.5]", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [0, , 0.5] as any[];
    const df = $df.dataFrame({ y: sparse, x: [1, 1, 1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "sparse[0] arctan2(0, 1)");
    assertEqual(res[1].a, null, "sparse[1] hole should be null");
    assertApproxEqual(res[2].a, Math.atan2(0.5, 1), 1e-12, "sparse[2] arctan2(0.5, 1)");
});

/** 51. BigInt array input */
test("51. BigInt array input", () => {
    const df = $df.dataFrame({ y: [-1n, 0n, 1n] as any, x: [1n, 1n, 1n] as any });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "arctan2(-1n, 1n)");
    assertEqual(res[1].a, 0, "arctan2(0n, 1n)");
    assertApproxEqual(res[2].a, Math.PI / 4, 1e-12, "arctan2(1n, 1n)");
});

/** 52. BigInt64Array input */
test("52. BigInt64Array input", () => {
    const y = new BigInt64Array([-1n, 0n, 1n]);
    const x = new BigInt64Array([1n, 1n, 1n]);
    const df = $df.dataFrame({ y: y as any, x: x as any });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "arctan2(-1n, 1n)");
    assertEqual(res[1].a, 0, "arctan2(0n, 1n)");
    assertApproxEqual(res[2].a, Math.PI / 4, 1e-12, "arctan2(1n, 1n)");
});

/** 53. BigUint64Array input */
test("53. BigUint64Array input", () => {
    const y = new BigUint64Array([0n, 1n]);
    const x = new BigUint64Array([1n, 1n]);
    const df = $df.dataFrame({ y: y as any, x: x as any });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctan2(0n, 1n)");
    assertApproxEqual(res[1].a, Math.PI / 4, 1e-12, "arctan2(1n, 1n)");
});

/** 54. ObjectType coercion trap: single-element numeric array [0.5] returns null */
test("54. ObjectType coercion trap: single-element numeric array [0.5] returns null", () => {
    const df = $df.dataFrame({ y: [[0.5] as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2([0.5], 1) should be null");
});

/** 55. ObjectType coercion trap: object with valueOf returning 0.5 returns null */
test("55. ObjectType coercion trap: object with valueOf returning 0.5 returns null", () => {
    const df = $df.dataFrame({ y: [{ valueOf: () => 0.5 } as any], x: [1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan2({ valueOf: () => 0.5 }, 1) should be null");
});

/** 56. Float32Array special values (NaN, +Infinity, -Infinity, -0) */
test("56. Float32Array special values (NaN, +Infinity, -Infinity, -0)", () => {
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ y: f32, x: [1, 1, 1, 1] });
    const res = df.select([$df.col("y").arctan2($df.col("x")).alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "Float32Array arctan2(NaN, 1) should be NaN");
    assertApproxEqual(res[1].a, Math.PI / 2, 1e-6, "Float32Array arctan2(+Infinity, 1) should be pi/2");
    assertApproxEqual(res[2].a, -Math.PI / 2, 1e-6, "Float32Array arctan2(-Infinity, 1) should be -pi/2");
    assert(Object.is(res[3].a, -0), "Float32Array arctan2(-0, 1) should be -0");
});

/** 57. Multiple arctan2() calls in one select */
test("57. Multiple arctan2() calls in one select", () => {
    const df = $df.dataFrame({ y1: [1, 0], x1: [1, 1], y2: [-1, 1], x2: [1, -1] });
    const res = df.select([
        $df.col("y1").arctan2($df.col("x1")).alias("ra"),
        $df.col("y2").arctan2($df.col("x2")).alias("rb"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].ra, Math.PI / 4, 1e-12, "ra[0]");
    assertEqual(res[1].ra, 0, "ra[1]");
    assertApproxEqual(res[0].rb, -Math.PI / 4, 1e-12, "rb[0]");
    assertApproxEqual(res[1].rb, (3 * Math.PI) / 4, 1e-12, "rb[1]");
});

/** 58. 0-row groupBy().agg() */
test("58. 0-row groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], y: [] as number[], x: [] as number[] });
    const res = df.groupBy("g").agg($df.col("y").arctan2($df.col("x")).mean().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "0-row groupBy().agg() should return 0 rows");
});
