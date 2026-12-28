import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/variance.test.ts...");

/** 1. Basic sample variance (exact formula, ddof=1) */
test("1. Basic sample variance (exact formula, ddof=1)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 100, 1e-9, "variance of [10, 20, 30]");
});

/** 2. Two-element sample variance */
test("2. Two-element sample variance", () => {
    const df = $df.dataFrame({ val: [2, 6] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 8, 1e-9, "variance of [2, 6]");
});

/** 3. Three-element non-integer sample variance */
test("3. Three-element non-integer sample variance", () => {
    const df = $df.dataFrame({ val: [1, 2, 4] });
    // mean = 7/3, sum sq diff = 16/9 + 1/9 + 25/9 = 42/9 = 14/3, var = 7/3
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 7 / 3, 1e-9, "variance of [1, 2, 4]");
});

/** 4. Constant column has variance 0 */
test("4. Constant column has variance 0", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertEqual(res[0].v, 0, "constant column variance is 0");
});

/** 5. All zeros and signed zeros have variance 0 */
test("5. All zeros and signed zeros have variance 0", () => {
    const df = $df.dataFrame({ val: [0, -0, 0, -0] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertEqual(res[0].v, 0, "signed zeros variance is 0");
});

/** 6. Negative numbers */
test("6. Negative numbers", () => {
    const df = $df.dataFrame({ val: [-10, -20, -30] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 100, 1e-9, "variance of [-10, -20, -30]");
});

/** 7. Empty DataFrame returns null */
test("7. Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertEqual(res[0].v, null, "empty DataFrame variance is null");
});

/** 8. Single-row DataFrame returns 0 */
test("8. Single-row DataFrame returns 0", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertEqual(res[0].v, 0, "single-row variance is 0");
});

/** 9. Single valid value among nulls returns 0 */
test("9. Single valid value among nulls returns 0", () => {
    const df = $df.dataFrame({ val: [null, 42, undefined, null] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertEqual(res[0].v, 0, "single valid among nulls is 0");
});

/** 10. All-null column returns 0 */
test("10. All-null column returns 0", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertEqual(res[0].v, 0, "all-null variance is 0");
});

/** 11. Mixed null and undefined are skipped */
test("11. Mixed null and undefined are skipped", () => {
    const df = $df.dataFrame({ val: [10, null, 20, undefined, 30] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 100, 1e-9, "skips null and undefined");
});

/** 12. NaN values are skipped */
test("12. NaN values are skipped", () => {
    const df = $df.dataFrame({ val: [10, NaN, 20, 30] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 100, 1e-9, "skips NaN");
});

/** 13. Positive and negative Infinity are skipped */
test("13. Positive and negative Infinity are skipped", () => {
    const df = $df.dataFrame({ val: [10, Infinity, 20, -Infinity, 30] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 100, 1e-9, "skips Infinity and -Infinity");
});

/** 14. Shift invariance with large offset: 1e9 + [1, 2, 3] */
test("14. Shift invariance with large offset: 1e9 + [1, 2, 3]", () => {
    const base = 1e9;
    const df = $df.dataFrame({ val: [base + 1, base + 2, base + 3] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 1, 1e-6, "shift invariance 1e9 + [1,2,3]");
});

/** 15. Extreme small magnitudes */
test("15. Extreme small magnitudes", () => {
    const df = $df.dataFrame({ val: [1e-6, 2e-6, 3e-6] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 1e-12, 1e-20, "small magnitude variance");
});

/** 16. Coercion guard: numeric strings parsed, booleans/objects ignored */
test("16. Coercion guard: numeric strings parsed, booleans/objects ignored", () => {
    const df = $df.dataFrame({ val: [10, "20", true, false, {}, [], 30] as any[] });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, 100, 1e-9, "coerces numeric strings, ignores booleans/objects");
});

/** 17. All 8 TypedArrays + buffer immutability */
test("17. All 8 TypedArrays + buffer immutability", () => {
    const arrays = [
        new Int8Array([10, 20, 30]),
        new Uint8Array([10, 20, 30]),
        new Uint8ClampedArray([10, 20, 30]),
        new Int16Array([10, 20, 30]),
        new Uint16Array([10, 20, 30]),
        new Int32Array([10, 20, 30]),
        new Uint32Array([10, 20, 30]),
        new Float32Array([10, 20, 30]),
        new Float64Array([10, 20, 30])
    ];
    for (let i = 0; i < arrays.length; i++) {
        const arr = arrays[i];
        const df = $df.dataFrame({ val: arr });
        const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
        assertApproxEqual(res[0].v, 100, 1e-6, `TypedArray[${i}] variance`);
        assertEqual(arr[0], 10, `TypedArray[${i}][0] immutable`);
        assertEqual(arr[1], 20, `TypedArray[${i}][1] immutable`);
        assertEqual(arr[2], 30, `TypedArray[${i}][2] immutable`);
    }
});

/** 18. groupBy().agg() single key, unsorted */
test("18. groupBy().agg() single key, unsorted", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a", "b", "a"],
        val: [2, 10, 6, 20, 4, 30]
    });
    const res = df
        .groupBy("g")
        .agg([$df.col("val").variance().alias("v")])
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res[0].g, "a", "group a");
    assertApproxEqual(res[0].v, 100, 1e-9, "group a variance");
    assertEqual(res[1].g, "b", "group b");
    assertApproxEqual(res[1].v, 4, 1e-9, "group b variance");
});

/** 19. groupBy().agg() multi-key */
test("19. groupBy().agg() multi-key", () => {
    const df = $df.dataFrame({
        g1: ["x", "x", "x", "y", "y"],
        g2: [1, 1, 1, 2, 2],
        val: [10, 20, 30, 5, 15]
    });
    const res = df
        .groupBy(["g1", "g2"])
        .agg([$df.col("val").variance().alias("v")])
        .sort({ by: "g1" })
        .toDicts() as any[];
    assertApproxEqual(res[0].v, 100, 1e-9, "multi-key (x,1)");
    assertApproxEqual(res[1].v, 50, 1e-9, "multi-key (y,2)");
});

/** 20. Empty groupBy().agg() */
test("20. Empty groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg([$df.col("val").variance().alias("v")]).toDicts();
    assertEqual(res.length, 0, "empty groupBy().agg()");
});

/** 21. Window function .over("g") */
test("21. Window function .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "a", "b", "b"], val: [10, 20, 30, 2, 6] });
    const res = df.select([$df.col("val").variance().over("g").alias("w")]).toDicts() as any[];
    assertApproxEqual(res[0].w, 100, 1e-9, "over [0]");
    assertApproxEqual(res[1].w, 100, 1e-9, "over [1]");
    assertApproxEqual(res[2].w, 100, 1e-9, "over [2]");
    assertApproxEqual(res[3].w, 8, 1e-9, "over [3]");
    assertApproxEqual(res[4].w, 8, 1e-9, "over [4]");
});

/** 22. Chaining with arithmetic: .variance().add(5) and .mul(-1) */
test("22. Chaining with arithmetic: .variance().add(5) and .mul(-1)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([
        $df.col("val").variance().add(5).alias("plus5"),
        $df.col("val").variance().mul(-1).alias("neg")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].plus5, 105, 1e-9, "variance().add(5)");
    assertApproxEqual(res[0].neg, -100, 1e-9, "variance().mul(-1)");
});

/** 23. 10,000-row stress test */
test("23. 10,000-row stress test", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i;
    }
    // Sample variance of 0..n-1 is n*(n+1)/12
    const expected = (n * (n + 1)) / 12;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").variance().alias("v")]).toDicts() as any[];
    assertApproxEqual(res[0].v, expected, 1e-4, "10k rows variance");
});

/** 24. Missing column throws */
test("24. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("missing").variance()]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});
