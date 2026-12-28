import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/arctan.test.ts...");

/** 1. Exact domain value -1 returns -pi/4 */
test("1. Exact domain value -1 returns -pi/4", () => {
    const df = $df.dataFrame({ val: [-1] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "arctan(-1) should be -pi/4");
});

/** 2. Exact domain value 0 returns 0 */
test("2. Exact domain value 0 returns 0", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctan(0) should be 0");
});

/** 3. Exact domain value -0 returns 0 (-0 is normalized to +0) */
test("3. Exact domain value -0 returns 0 (-0 is normalized to +0)", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -0, "arctan(-0) should be -0");
});

/** 4. Exact domain value 1 returns pi/4 */
test("4. Exact domain value 1 returns pi/4", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 4, 1e-12, "arctan(1) should be pi/4");
});

/** 5. Value 0.5 matches Math.atan(0.5) */
test("5. Value 0.5 matches Math.atan(0.5)", () => {
    const df = $df.dataFrame({ val: [0.5] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atan(0.5), 1e-12, "arctan(0.5)");
});

/** 6. Value -0.5 matches Math.atan(-0.5) */
test("6. Value -0.5 matches Math.atan(-0.5)", () => {
    const df = $df.dataFrame({ val: [-0.5] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atan(-0.5), 1e-12, "arctan(-0.5)");
});

/** 7. Value sqrt(3) returns pi/3 */
test("7. Value sqrt(3) returns pi/3", () => {
    const df = $df.dataFrame({ val: [Math.sqrt(3)] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 3, 1e-12, "arctan(sqrt(3)) should be pi/3");
});

/** 8. Value -sqrt(3) returns -pi/3 */
test("8. Value -sqrt(3) returns -pi/3", () => {
    const df = $df.dataFrame({ val: [-Math.sqrt(3)] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 3, 1e-12, "arctan(-sqrt(3)) should be -pi/3");
});

/** 9. Infinity returns pi/2 */
test("9. Infinity returns pi/2", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 2, 1e-12, "arctan(Infinity) should be pi/2");
});

/** 10. -Infinity returns -pi/2 */
test("10. -Infinity returns -pi/2", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "arctan(-Infinity) should be -pi/2");
});

/** 11. NaN propagates as NaN */
test("11. NaN propagates as NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctan(NaN) should be NaN");
});

/** 12. Positive subnormal Number.MIN_VALUE returns Number.MIN_VALUE */
test("12. Positive subnormal Number.MIN_VALUE returns Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, Number.MIN_VALUE, "arctan(Number.MIN_VALUE) should be Number.MIN_VALUE");
});

/** 13. Negative subnormal -Number.MIN_VALUE returns -Number.MIN_VALUE */
test("13. Negative subnormal -Number.MIN_VALUE returns -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -Number.MIN_VALUE, "arctan(-Number.MIN_VALUE) should be -Number.MIN_VALUE");
});

/** 14. Number.MAX_VALUE returns pi/2 */
test("14. Number.MAX_VALUE returns pi/2", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.PI / 2, 1e-12, "arctan(Number.MAX_VALUE) should be pi/2");
});

/** 15. -Number.MAX_VALUE returns -pi/2 */
test("15. -Number.MAX_VALUE returns -pi/2", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 2, 1e-12, "arctan(-Number.MAX_VALUE) should be -pi/2");
});

/** 16. Non-numeric guard: empty string returns null */
test("16. Non-numeric guard: empty string returns null", () => {
    const df = $df.dataFrame({ val: ["" as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan('') should be null");
});

/** 17. Non-numeric guard: numeric string '0.5' returns null */
test("17. Non-numeric guard: numeric string '0.5' returns null", () => {
    const df = $df.dataFrame({ val: ["0.5" as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan('0.5') should be null");
});

/** 18. Non-numeric guard: boolean true returns null */
test("18. Non-numeric guard: boolean true returns null", () => {
    const df = $df.dataFrame({ val: [true as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan(true) should be null");
});

/** 19. Non-numeric guard: boolean false returns null */
test("19. Non-numeric guard: boolean false returns null", () => {
    const df = $df.dataFrame({ val: [false as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan(false) should be null");
});

/** 20. Non-numeric guard: empty array returns null */
test("20. Non-numeric guard: empty array returns null", () => {
    const df = $df.dataFrame({ val: [[] as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan([]) should be null");
});

/** 21. Non-numeric guard: plain object returns null */
test("21. Non-numeric guard: plain object returns null", () => {
    const df = $df.dataFrame({ val: [{} as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan({}) should be null");
});

/** 22. Non-numeric guard: invalid Date returns null */
test("22. Non-numeric guard: invalid Date returns null", () => {
    const df = $df.dataFrame({ val: [new Date("invalid") as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan(Invalid Date) should be null");
});

/** 23. null input returns null */
test("23. null input returns null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan(null) should be null");
});

/** 24. undefined input returns null */
test("24. undefined input returns null", () => {
    const df = $df.dataFrame({ val: [undefined as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan(undefined) should be null");
});

/** 25. All-null column returns all nulls */
test("25. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null], "all-null column should return all nulls");
});

/** 26. 0-row DataFrame returns 0 rows */
test("26. 0-row DataFrame returns 0 rows", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "0-row DataFrame should return 0 rows");
});

/** 27. Float64Array input and buffer immutability */
test("27. Float64Array input and buffer immutability", () => {
    const f64 = new Float64Array([-1, 0, 1]);
    const df = $df.dataFrame({ f64 });
    const res = df.select([$df.col("f64").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "Float64Array arctan(-1)");
    assertEqual(res[1].a, 0, "Float64Array arctan(0)");
    assertApproxEqual(res[2].a, Math.PI / 4, 1e-12, "Float64Array arctan(1)");
    assertEqual(f64[0], -1, "Float64Array must not be mutated");
});

/** 28. Float32Array input */
test("28. Float32Array input", () => {
    const f32 = new Float32Array([-1, 0, 1]);
    const df = $df.dataFrame({ f32 });
    const res = df.select([$df.col("f32").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-6, "Float32Array arctan(-1)");
    assertEqual(res[1].a, 0, "Float32Array arctan(0)");
    assertApproxEqual(res[2].a, Math.PI / 4, 1e-6, "Float32Array arctan(1)");
});

/** 29. Int32Array input */
test("29. Int32Array input", () => {
    const i32 = new Int32Array([-1, 0, 1]);
    const df = $df.dataFrame({ i32 });
    const res = df.select([$df.col("i32").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "Int32Array arctan(-1)");
    assertEqual(res[1].a, 0, "Int32Array arctan(0)");
    assertApproxEqual(res[2].a, Math.PI / 4, 1e-12, "Int32Array arctan(1)");
});

/** 30. Non-zero byteOffset Float64Array subarray */
test("30. Non-zero byteOffset Float64Array subarray", () => {
    const backing = new Float64Array([99, -1, 0, 1, 99]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ sub });
    const res = df.select([$df.col("sub").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "subarray arctan(-1)");
    assertEqual(res[1].a, 0, "subarray arctan(0)");
    assertApproxEqual(res[2].a, Math.PI / 4, 1e-12, "subarray arctan(1)");
    assertEqual(backing[0], 99, "backing buffer sentinel must remain intact");
});

/** 31. Output schema dtype check */
test("31. Output schema dtype check", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    const out = df.select([$df.col("val").arctan().alias("a")]);
    assertEqual(String(out.schema.a.name), "Float64", "arctan output dtype should be Float64");
});

/** 32. $df.lit() evaluation (returns 1-row scalar result in select) */
test("32. $df.lit() evaluation (returns 1-row scalar result in select)", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.select([$df.lit(1).arctan().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(1).arctan() returns 1 row in select");
    assertApproxEqual(res[0].a, Math.PI / 4, 1e-12, "lit(1).arctan() row 0");
});

/** 33. df.slice(1, 3) evaluation */
test("33. df.slice(1, 3) evaluation", () => {
    const df = $df.dataFrame({ val: [-1, 0, 1, 100] });
    const res = df.slice(1, 3).select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should have 2 rows");
    assertEqual(res[0].a, 0, "slice row 0 arctan(0)");
    assertApproxEqual(res[1].a, Math.PI / 4, 1e-12, "slice row 1 arctan(1)");
});

/** 34. Empty slice/filter result */
test("34. Empty slice/filter result", () => {
    const df = $df.dataFrame({ val: [0, 1, 2] });
    const res = df.filter($df.col("val").gt(10)).select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty filter should return 0 rows");
});

/** 35. Discriminating groupBy().agg() sorted by group */
test("35. Discriminating groupBy().agg() sorted by group", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], val: [1, 0, 1, -1] });
    const res = df.groupBy("g").agg($df.col("val").arctan().mean().alias("m")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res[0].g, "a", "first group should be a");
    assertApproxEqual(res[0].m, -Math.PI / 8, 1e-12, "group a mean arctan");
    assertEqual(res[1].g, "b", "second group should be b");
    assertApproxEqual(res[1].m, Math.PI / 4, 1e-12, "group b mean arctan");
});

/** 36. Window .over("g") evaluation */
test("36. Window .over(\"g\") evaluation", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], val: [0, 1, -1] });
    const res = df.select([$df.col("val").arctan().mean().over("g").alias("w")]).toDicts() as any[];
    assertApproxEqual(res[0].w, Math.PI / 8, 1e-12, "group a window row 0");
    assertApproxEqual(res[1].w, Math.PI / 8, 1e-12, "group a window row 1");
    assertApproxEqual(res[2].w, -Math.PI / 4, 1e-12, "group b window row 2");
});

/** 37. Nested arr.eval() with inner nulls, empty array, and outer null */
test("37. Nested arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ val: [[-1, 0, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arctan()).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a[0], -Math.PI / 4, 1e-12, "arr.eval arctan(-1)");
    assertEqual(res[0].a[1], 0, "arr.eval arctan(0)");
    assertEqual(res[0].a[2], null, "arr.eval arctan(null)");
    assertDeepEqual(res[1].a, [], "empty array stays []");
    assertEqual(res[2].a, null, "null array stays null");
});

/** 38. Cross-DF expression reuse */
test("38. Cross-DF expression reuse", () => {
    const expr = $df.col("val").arctan().alias("a");
    const df1 = $df.dataFrame({ val: [1] });
    const df2 = $df.dataFrame({ val: [-1] });
    assertApproxEqual((df1.select([expr]).toDicts() as any[])[0].a, Math.PI / 4, 1e-12, "reuse on df1");
    assertApproxEqual((df2.select([expr]).toDicts() as any[])[0].a, -Math.PI / 4, 1e-12, "reuse on df2");
});

/** 39. Missing column throws */
test("39. Missing column throws", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    let threw = false;
    let message = "";
    try {
        df.select([$df.col("missing").arctan()]);
    } catch (e: any) {
        threw = true;
        message = String(e?.message ?? e);
    }
    assert(threw, "Expected missing column in arctan() to throw");
    assert(message.length > 0 && message.toLowerCase().includes("missing"), `Expected missing column message, got: ${message}`);
});

/** 40. Large 10k-row evaluation */
test("40. Large 10k-row evaluation", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i - n / 2;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows preserved");
    assertApproxEqual(res[n / 2].a, 0, 1e-12, "midpoint arctan(0)");
    assertApproxEqual(res[n - 1].a, Math.atan(n / 2 - 1), 1e-12, "last row arctan");
});

/** 41. Round-trip identity: tan(arctan(x)) === x */
test("41. Round-trip identity: tan(arctan(x)) === x", () => {
    const xs = [-10, -1, -0.5, 0, 0.5, 1, 10];
    const df = $df.dataFrame({ val: xs });
    const res = df.select([$df.col("val").arctan().tan().alias("rt")]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].rt, xs[i], 1e-11, `tan(arctan(${xs[i]})) should equal ${xs[i]}`);
    }
});

/** 42. Reflection identity: arctan(-x) === -arctan(x) */
test("42. Reflection identity: arctan(-x) === -arctan(x)", () => {
    const xs = [0, 0.25, 0.5, 1, Math.sqrt(3), 10];
    const df = $df.dataFrame({ pos: xs, neg: xs.map((x) => -x) });
    const res = df.select([
        $df.col("pos").arctan().alias("p"),
        $df.col("neg").arctan().alias("n"),
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].n, -res[i].p, 1e-12, `arctan(-${xs[i]}) should equal -arctan(${xs[i]})`);
    }
});

/** 43. Sparse JS array [0, , 0.5] */
test("43. Sparse JS array [0, , 0.5]", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [0, , 0.5] as any[];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "sparse[0] arctan(0)");
    assertEqual(res[1].a, null, "sparse[1] hole should be null");
    assertApproxEqual(res[2].a, Math.atan(0.5), 1e-12, "sparse[2] arctan(0.5)");
});

/** 44. BigInt array input */
test("44. BigInt array input", () => {
    const df = $df.dataFrame({ val: [-1n, 0n, 1n] as any });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "arctan(-1n)");
    assertEqual(res[1].a, 0, "arctan(0n)");
    assertApproxEqual(res[2].a, Math.PI / 4, 1e-12, "arctan(1n)");
});

/** 45. BigInt64Array input */
test("45. BigInt64Array input", () => {
    const b64 = new BigInt64Array([-1n, 0n, 1n]);
    const df = $df.dataFrame({ val: b64 as any });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Math.PI / 4, 1e-12, "arctan(-1n)");
    assertEqual(res[1].a, 0, "arctan(0n)");
    assertApproxEqual(res[2].a, Math.PI / 4, 1e-12, "arctan(1n)");
});

/** 46. BigUint64Array input */
test("46. BigUint64Array input", () => {
    const bu64 = new BigUint64Array([0n, 1n]);
    const df = $df.dataFrame({ val: bu64 as any });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctan(0n)");
    assertApproxEqual(res[1].a, Math.PI / 4, 1e-12, "arctan(1n)");
});

/** 47. ObjectType coercion trap: single-element numeric array [0.5] returns null */
test("47. ObjectType coercion trap: single-element numeric array [0.5] returns null", () => {
    const df = $df.dataFrame({ val: [[0.5] as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan([0.5]) should be null");
});

/** 48. ObjectType coercion trap: object with valueOf returning 0.5 returns null */
test("48. ObjectType coercion trap: object with valueOf returning 0.5 returns null", () => {
    const df = $df.dataFrame({ val: [{ valueOf: () => 0.5 } as any] });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctan({ valueOf: () => 0.5 }) should be null");
});

/** 49. Float32Array special values (NaN, +Infinity, -Infinity, -0) */
test("49. Float32Array special values (NaN, +Infinity, -Infinity, -0)", () => {
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ val: f32 });
    const res = df.select([$df.col("val").arctan().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "Float32Array arctan(NaN) should be NaN");
    assertApproxEqual(res[1].a, Math.PI / 2, 1e-6, "Float32Array arctan(+Infinity) should be pi/2");
    assertApproxEqual(res[2].a, -Math.PI / 2, 1e-6, "Float32Array arctan(-Infinity) should be -pi/2");
    assert(Object.is(res[3].a, -0), "Float32Array arctan(-0) should be -0");
});

/** 50. Multiple arctan() calls in one select */
test("50. Multiple arctan() calls in one select", () => {
    const df = $df.dataFrame({ a: [1, 0], b: [-1, 0.5] });
    const res = df.select([
        $df.col("a").arctan().alias("ra"),
        $df.col("b").arctan().alias("rb"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].ra, Math.PI / 4, 1e-12, "ra[0]");
    assertEqual(res[1].ra, 0, "ra[1]");
    assertApproxEqual(res[0].rb, -Math.PI / 4, 1e-12, "rb[0]");
    assertApproxEqual(res[1].rb, Math.atan(0.5), 1e-12, "rb[1]");
});

/** 51. 0-row groupBy().agg() */
test("51. 0-row groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").arctan().mean().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "0-row groupBy().agg() should return 0 rows");
});
