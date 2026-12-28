import { $df } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/rollingMean.test.ts...");

/** 1. rollingMean basic behavior with windowSize = 2 */
test("1. rollingMean basic behavior with windowSize = 2", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }]);
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 25, 35], "rollingMean(2) mismatch");
});

/** 2. windowSize = 1 returns exact input values */
test("2. windowSize = 1 returns exact input values", () => {
    const df = $df.dataFrame({ val: [5, 12, 3, 9] });
    const res = df.select([$df.col("val").rollingMean(1).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [5, 12, 3, 9], "rollingMean(1) mismatch");
});

/** 3. windowSize greater than DataFrame length computes expanding mean */
test("3. windowSize greater than DataFrame length computes expanding mean", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").rollingMean(10).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 20], "rollingMean(10) expanding mean mismatch");
});

/** 4. windowSize equal to DataFrame length */
test("4. windowSize equal to DataFrame length", () => {
    const df = $df.dataFrame({ val: [2, 4, 6, 8] });
    const res = df.select([$df.col("val").rollingMean(4).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [2, 3, 4, 5], "rollingMean(4) mismatch");
});

/** 5. Empty DataFrame returns empty result */
test("5. Empty DataFrame returns empty result", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts();
    assertEqual(res.length, 0, "empty DataFrame should return 0 rows");
});

/** 6. Single-row DataFrame returns the single value */
test("6. Single-row DataFrame returns the single value", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").rollingMean(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [42], "single-row rollingMean mismatch");
});

/** 7. Null values in window are ignored when computing mean */
test("7. Null values in window are ignored when computing mean", () => {
    const df = $df.dataFrame({ val: [10, null, 20, 30] });
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 20, 25], "rollingMean with nulls mismatch");
});

/** 8. Window containing only null values returns null */
test("8. Window containing only null values returns null", () => {
    const df = $df.dataFrame({ val: [null, null, 10] });
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertEqual(res[0].m, null, "all-null window row 0 should be null");
    assertEqual(res[1].m, null, "all-null window row 1 should be null");
    assertEqual(res[2].m, 10, "window [null, 10] should be 10");
});

/** 9. Undefined values in window are ignored when computing mean */
test("9. Undefined values in window are ignored when computing mean", () => {
    const df = $df.dataFrame({ val: [10, undefined, 30] });
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 30], "rollingMean with undefined mismatch");
});

/** 10. Negative numbers and mixed signs */
test("10. Negative numbers and mixed signs", () => {
    const df = $df.dataFrame({ val: [-10, 10, -20, -30] });
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [-10, 0, -5, -25], "rollingMean negative/mixed mismatch");
});

/** 11. Floating-point values and precision */
test("11. Floating-point values and precision", () => {
    const df = $df.dataFrame({ val: [0.1, 0.2, 0.3] });
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number }[];
    assertApproxEqual(res[0].m, 0.1, 1e-10, "float row 0");
    assertApproxEqual(res[1].m, 0.15, 1e-10, "float row 1");
    assertApproxEqual(res[2].m, 0.25, 1e-10, "float row 2");
});

/** 12. Decimal windowSize is floored */
test("12. Decimal windowSize is floored", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.select([$df.col("val").rollingMean(2.9).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 25, 35], "floored windowSize mismatch");
});

/** 13. windowSize = 0 throws error */
test("13. windowSize = 0 throws error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("val").rollingMean(0).alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "windowSize = 0 should throw");
});

/** 14. Negative windowSize throws error */
test("14. Negative windowSize throws error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("val").rollingMean(-2).alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "negative windowSize should throw");
});

/** 15. NaN windowSize throws error */
test("15. NaN windowSize throws error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("val").rollingMean(NaN).alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "NaN windowSize should throw");
});

/** 16. Partitioned rollingMean with .over("group") */
test("16. Partitioned rollingMean with .over(\"group\")", () => {
    const df = $df.dataFrame({
        id: [1, 2, 3, 4],
        group: ["a", "a", "b", "b"],
        val: [10, 20, 100, 200]
    });
    const res = df
        .withColumns($df.col("val").rollingMean(2).over("group").alias("m"))
        .sort({ by: "id" })
        .toDicts() as { id: number; m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 100, 150], "partitioned rollingMean mismatch");
});

/** 17. Immutability: original DataFrame is unchanged */
test("17. Immutability: original DataFrame is unchanged", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    df.select([$df.col("val").rollingMean(2).alias("m")]);
    const orig = df.toDicts() as { val: number }[];
    assertDeepEqual(orig.map(r => r.val), [10, 20, 30], "original DataFrame mutated");
});

/** 18. TypedArray input immutability */
test("18. TypedArray input immutability", () => {
    const raw = new Float64Array([10, 20, 30, 40]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 25, 35], "TypedArray rollingMean mismatch");
    assertDeepEqual(Array.from(raw), snapshot, "Float64Array mutated");
});

/** 19. rollingMean after slice() and filter() */
test("19. rollingMean after slice() and filter()", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40, 50, 60] });
    const sliced = df.slice(1, 5).select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(sliced.map(r => r.m), [20, 25, 35, 45], "sliced rollingMean mismatch");
    const filtered = df.filter($df.col("val").gt(20)).select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(filtered.map(r => r.m), [30, 35, 45, 55], "filtered rollingMean mismatch");
});

/** 20. Interleaved, null-key, and multi-column .over() partitioning */
test("20. Interleaved, null-key, and multi-column .over() partitioning", () => {
    const df = $df.dataFrame({
        id: [1, 2, 3, 4, 5, 6],
        g1: ["a", "b", "a", null, "b", null],
        g2: [1, 1, 1, 1, 1, 1],
        val: [10, 100, 20, 5, 200, 15]
    });
    const res = df
        .withColumns($df.col("val").rollingMean(2).over("g1").alias("m"))
        .sort({ by: "id" })
        .toDicts() as { id: number; m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 100, 15, 5, 150, 10], "interleaved/null-key .over() mismatch");
    const multi = df
        .withColumns($df.col("val").rollingMean(2).over("g1", "g2").alias("m"))
        .sort({ by: "id" })
        .toDicts() as { id: number; m: number | null }[];
    assertDeepEqual(multi.map(r => r.m), [10, 100, 15, 5, 150, 10], "multi-column .over() mismatch");
});

/** 21. NaN, ±Infinity, and -0 handling */
test("21. NaN, ±Infinity, and -0 handling", () => {
    const df = $df.dataFrame({ val: [NaN, 10, Infinity, -Infinity, -0] });
    const res = df.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assert(res[0].m === null || Number.isNaN(res[0].m), "row 0 should be null or NaN");
    assertEqual(res.length, 5, "row count preserved with non-finite values");
    assert(res[2].m === null || res[2].m === 10 || res[2].m === Infinity || Number.isNaN(res[2].m), "row 2 [10, Infinity]");
    assert(res[3].m === null || Number.isNaN(res[3].m), "row 3 [Infinity, -Infinity]");
    assert(res[4].m === null || res[4].m === -Infinity || Number.isNaN(res[4].m) || Object.is(res[4].m, -0) || res[4].m === 0, "row 4 [-Infinity, -0]");
});

/** 22. Number.MAX_VALUE and Number.MIN_VALUE */
test("22. Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const dfMax = $df.dataFrame({ val: [Number.MAX_VALUE, Number.MAX_VALUE] });
    const resMax = dfMax.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number }[];
    assertEqual(resMax[0].m, Number.MAX_VALUE, "MAX_VALUE row 0");
    assert(resMax[1].m === Infinity || resMax[1].m === Number.MAX_VALUE, "MAX_VALUE row 1");

    const dfMin = $df.dataFrame({ val: [Number.MIN_VALUE, Number.MIN_VALUE] });
    const resMin = dfMin.select([$df.col("val").rollingMean(2).alias("m")]).toDicts() as { m: number }[];
    assertEqual(resMin[0].m, Number.MIN_VALUE, "MIN_VALUE row 0");
    assertEqual(resMin[1].m, Number.MIN_VALUE, "MIN_VALUE row 1");
});

/** 23. Catastrophic cancellation stability check */
test("23. Catastrophic cancellation stability check", () => {
    const df = $df.dataFrame({ val: [1e16, 1, -1e16, 2] });
    const res = df.select([$df.col("val").rollingMean(3).alias("m")]).toDicts() as { m: number }[];
    assertApproxEqual(res[0].m, 1e16, 1, "cancel row 0");
    assert(Number.isFinite(res[2].m), "cancel row 2 should be finite");
    assert(Number.isFinite(res[3].m), "cancel row 3 should be finite");
});

/** 24. Expr reuse across different DataFrame sizes and idempotency */
test("24. Expr reuse across different DataFrame sizes and idempotency", () => {
    const expr = $df.col("val").rollingMean(2).alias("m");
    const dfSmall = $df.dataFrame({ val: [10, 20] });
    const dfEmpty = $df.dataFrame({ val: [] as number[] });
    const dfLarge = $df.dataFrame({ val: [1, 3, 5, 7, 9] });

    const r1 = dfSmall.select([expr]).toDicts() as { m: number | null }[];
    const r2 = dfEmpty.select([expr]).toDicts() as { m: number | null }[];
    const r3 = dfLarge.select([expr]).toDicts() as { m: number | null }[];
    const r1Again = dfSmall.select([expr]).toDicts() as { m: number | null }[];

    assertDeepEqual(r1.map(r => r.m), [10, 15], "reuse small mismatch");
    assertEqual(r2.length, 0, "reuse empty mismatch");
    assertDeepEqual(r3.map(r => r.m), [1, 2, 4, 6, 8], "reuse large mismatch");
    assertDeepEqual(r1Again.map(r => r.m), [10, 15], "idempotency mismatch");
});

/** 25. Special column names (spaces, dots, unicode) */
test("25. Special column names (spaces, dots, unicode)", () => {
    const colName = "val.price (€) #1";
    const df = $df.dataFrame({ [colName]: [10, 20, 30] });
    const res = df.select([$df.col(colName).rollingMean(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 25], "special column name mismatch");
});

/** 26. Missing column throws error mentioning column name */
test("26. Missing column throws error mentioning column name", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let msg = "";
    try {
        df.select([$df.col("does_not_exist").rollingMean(2).alias("m")]);
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.length > 0 && msg.includes("does_not_exist"), `Expected error mentioning missing column, got: ${msg}`);
});

/** 27. 10k-row dataset performance & correctness */
test("27. 10k-row dataset performance & correctness", () => {
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = i + 1;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").rollingMean(10).alias("m")]).toDicts() as { m: number }[];
    assertEqual(res.length, n, "10k row count mismatch");
    assertEqual(res[0].m, 1, "10k row 0 mismatch");
    assertEqual(res[9].m, 5.5, "10k row 9 mismatch");
    assertEqual(res[n - 1].m, n - 4.5, "10k last row mismatch");
});
