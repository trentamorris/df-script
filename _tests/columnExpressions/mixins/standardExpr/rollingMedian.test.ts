import { $df } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/rollingMedian.test.ts...");

/** 1. rollingMedian basic behavior with windowSize = 2 (even window averages middle two) */
test("1. rollingMedian basic behavior with windowSize = 2 (even window averages middle two)", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }]);
    const res = df.select([$df.col("val").rollingMedian(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 25, 35], "rollingMedian(2) mismatch");
});

/** 2. Odd windowSize = 3 returns middle sorted value */
test("2. Odd windowSize = 3 returns middle sorted value", () => {
    const df = $df.dataFrame({ val: [10, 50, 20, 40, 30] });
    const res = df.select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 30, 20, 40, 30], "rollingMedian(3) mismatch");
});

/** 3. windowSize = 1 returns exact input values */
test("3. windowSize = 1 returns exact input values", () => {
    const df = $df.dataFrame({ val: [5, 12, 3, 9] });
    const res = df.select([$df.col("val").rollingMedian(1).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [5, 12, 3, 9], "rollingMedian(1) mismatch");
});

/** 4. windowSize greater than DataFrame length computes expanding median */
test("4. windowSize greater than DataFrame length computes expanding median", () => {
    const df = $df.dataFrame({ val: [10, 30, 20] });
    const res = df.select([$df.col("val").rollingMedian(10).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 20, 20], "rollingMedian(10) expanding median mismatch");
});

/** 5. windowSize equal to DataFrame length */
test("5. windowSize equal to DataFrame length", () => {
    const df = $df.dataFrame({ val: [40, 10, 30, 20] });
    const res = df.select([$df.col("val").rollingMedian(4).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [40, 25, 30, 25], "rollingMedian(4) mismatch");
});

/** 6. Empty DataFrame returns empty result */
test("6. Empty DataFrame returns empty result", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").rollingMedian(2).alias("m")]).toDicts();
    assertEqual(res.length, 0, "empty DataFrame should return 0 rows");
});

/** 7. Single-row DataFrame returns the single value */
test("7. Single-row DataFrame returns the single value", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [42], "single-row rollingMedian mismatch");
});

/** 8. Null values in window are ignored when computing median */
test("8. Null values in window are ignored when computing median", () => {
    const df = $df.dataFrame({ val: [10, null, 20, 30] });
    const res = df.select([$df.col("val").rollingMedian(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 20, 25], "rollingMedian with nulls mismatch");
});

/** 9. Window containing only null values returns null */
test("9. Window containing only null values returns null", () => {
    const df = $df.dataFrame({ val: [null, null, 10] });
    const res = df.select([$df.col("val").rollingMedian(2).alias("m")]).toDicts() as { m: number | null }[];
    assertEqual(res[0].m, null, "all-null window row 0 should be null");
    assertEqual(res[1].m, null, "all-null window row 1 should be null");
    assertEqual(res[2].m, 10, "window [null, 10] should be 10");
});

/** 10. Undefined values in window are ignored when computing median */
test("10. Undefined values in window are ignored when computing median", () => {
    const df = $df.dataFrame({ val: [10, undefined, 30] });
    const res = df.select([$df.col("val").rollingMedian(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 10, 30], "rollingMedian with undefined mismatch");
});

/** 11. Negative numbers and mixed signs */
test("11. Negative numbers and mixed signs", () => {
    const df = $df.dataFrame({ val: [-10, 10, -20, -30] });
    const res = df.select([$df.col("val").rollingMedian(2).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [-10, 0, -5, -25], "rollingMedian negative/mixed mismatch");
});

/** 12. Unsorted values within each window */
test("12. Unsorted values within each window", () => {
    const df = $df.dataFrame({ val: [100, 1, 50, 2, 75] });
    const res = df.select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [100, 50.5, 50, 2, 50], "unsorted window rollingMedian mismatch");
});

/** 13. Floating-point values and precision */
test("13. Floating-point values and precision", () => {
    const df = $df.dataFrame({ val: [0.1, 0.2, 0.3] });
    const res = df.select([$df.col("val").rollingMedian(2).alias("m")]).toDicts() as { m: number }[];
    assertApproxEqual(res[0].m, 0.1, 1e-10, "float row 0");
    assertApproxEqual(res[1].m, 0.15, 1e-10, "float row 1");
    assertApproxEqual(res[2].m, 0.25, 1e-10, "float row 2");
});

/** 14. Duplicate values in window */
test("14. Duplicate values in window", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 1] });
    const res = df.select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [7, 7, 7, 7], "duplicate values rollingMedian mismatch");
});

/** 15. Decimal windowSize is floored */
test("15. Decimal windowSize is floored", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.select([$df.col("val").rollingMedian(2.9).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 25, 35], "floored windowSize mismatch");
});

/** 16. windowSize = 0 throws error */
test("16. windowSize = 0 throws error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("val").rollingMedian(0).alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "windowSize = 0 should throw");
});

/** 17. Negative windowSize throws error */
test("17. Negative windowSize throws error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("val").rollingMedian(-2).alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "negative windowSize should throw");
});

/** 18. NaN windowSize throws error */
test("18. NaN windowSize throws error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("val").rollingMedian(NaN).alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "NaN windowSize should throw");
});

/** 19. Partitioned rollingMedian with .over("group") */
test("19. Partitioned rollingMedian with .over(\"group\")", () => {
    const df = $df.dataFrame({
        id: [1, 2, 3, 4],
        group: ["a", "a", "b", "b"],
        val: [10, 20, 100, 200]
    });
    const res = df
        .withColumns($df.col("val").rollingMedian(2).over("group").alias("m"))
        .sort({ by: "id" })
        .toDicts() as { id: number; m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 15, 100, 150], "partitioned rollingMedian mismatch");
});

/** 20. Immutability: original DataFrame is unchanged */
test("20. Immutability: original DataFrame is unchanged", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    df.select([$df.col("val").rollingMedian(2).alias("m")]);
    const orig = df.toDicts() as { val: number }[];
    assertDeepEqual(orig.map(r => r.val), [10, 20, 30], "original DataFrame mutated");
});

/** 21. TypedArray input immutability */
test("21. TypedArray input immutability", () => {
    const raw = new Float64Array([10, 50, 20, 40]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 30, 20, 40], "TypedArray rollingMedian mismatch");
    assertDeepEqual(Array.from(raw), snapshot, "Float64Array mutated");
});

/** 22. rollingMedian after slice() and filter() */
test("22. rollingMedian after slice() and filter()", () => {
    const df = $df.dataFrame({ val: [10, 50, 20, 40, 30, 60] });
    const sliced = df.slice(1, 5).select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(sliced.map(r => r.m), [50, 35, 40, 30], "sliced rollingMedian mismatch");
    const filtered = df.filter($df.col("val").gt(20)).select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(filtered.map(r => r.m), [50, 45, 40, 40], "filtered rollingMedian mismatch");
});

/** 23. Interleaved, null-key, and multi-column .over() partitioning */
test("23. Interleaved, null-key, and multi-column .over() partitioning", () => {
    const df = $df.dataFrame({
        id: [1, 2, 3, 4, 5, 6],
        g1: ["a", "b", "a", null, "b", null],
        g2: [1, 1, 1, 1, 1, 1],
        val: [10, 100, 20, 5, 200, 15]
    });
    const res = df
        .withColumns($df.col("val").rollingMedian(2).over("g1").alias("m"))
        .sort({ by: "id" })
        .toDicts() as { id: number; m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 100, 15, 5, 150, 10], "interleaved/null-key .over() mismatch");
    const multi = df
        .withColumns($df.col("val").rollingMedian(2).over("g1", "g2").alias("m"))
        .sort({ by: "id" })
        .toDicts() as { id: number; m: number | null }[];
    assertDeepEqual(multi.map(r => r.m), [10, 100, 15, 5, 150, 10], "multi-column .over() mismatch");
});

/** 24. NaN, ±Infinity, and -0 handling */
test("24. NaN, ±Infinity, and -0 handling", () => {
    const df = $df.dataFrame({ val: [NaN, 10, Infinity, -Infinity, -0] });
    const res = df.select([$df.col("val").rollingMedian(2).alias("m")]).toDicts() as { m: number | null }[];
    assert(res[0].m === null || Number.isNaN(res[0].m), "row 0 should be null or NaN");
    assertEqual(res.length, 5, "row count preserved with non-finite values");
    assert(res[2].m === null || res[2].m === 10 || res[2].m === Infinity || Number.isNaN(res[2].m), "row 2 [10, Infinity]");
    assert(res[3].m === null || Number.isNaN(res[3].m), "row 3 [Infinity, -Infinity]");
    assert(res[4].m === null || res[4].m === -Infinity || Number.isNaN(res[4].m) || Object.is(res[4].m, -0) || res[4].m === 0, "row 4 [-Infinity, -0]");
});

/** 25. Number.MAX_VALUE and Number.MIN_VALUE */
test("25. Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const dfMax = $df.dataFrame({ val: [Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE] });
    const resMax = dfMax.select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number }[];
    assertEqual(resMax[0].m, Number.MAX_VALUE, "MAX_VALUE row 0");
    assertEqual(resMax[2].m, Number.MAX_VALUE, "MAX_VALUE odd window row 2");

    const dfMin = $df.dataFrame({ val: [Number.MIN_VALUE, Number.MIN_VALUE, Number.MIN_VALUE] });
    const resMin = dfMin.select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number }[];
    assertEqual(resMin[0].m, Number.MIN_VALUE, "MIN_VALUE row 0");
    assertEqual(resMin[2].m, Number.MIN_VALUE, "MIN_VALUE odd window row 2");
});

/** 26. Catastrophic cancellation stability check */
test("26. Catastrophic cancellation stability check", () => {
    const df = $df.dataFrame({ val: [1e16, 1, 2, -1e16] });
    const res = df.select([$df.col("val").rollingMedian(3).alias("m")]).toDicts() as { m: number }[];
    assertEqual(res[0].m, 1e16, "cancel row 0");
    assertEqual(res[2].m, 2, "cancel row 2 median should be 2");
    assertEqual(res[3].m, 1, "cancel row 3 median should be 1");
});

/** 27. Expr reuse across different DataFrame sizes and idempotency */
test("27. Expr reuse across different DataFrame sizes and idempotency", () => {
    const expr = $df.col("val").rollingMedian(3).alias("m");
    const dfSmall = $df.dataFrame({ val: [30, 10] });
    const dfEmpty = $df.dataFrame({ val: [] as number[] });
    const dfLarge = $df.dataFrame({ val: [10, 50, 20, 40, 30] });

    const r1 = dfSmall.select([expr]).toDicts() as { m: number | null }[];
    const r2 = dfEmpty.select([expr]).toDicts() as { m: number | null }[];
    const r3 = dfLarge.select([expr]).toDicts() as { m: number | null }[];
    const r1Again = dfSmall.select([expr]).toDicts() as { m: number | null }[];

    assertDeepEqual(r1.map(r => r.m), [30, 20], "reuse small mismatch");
    assertEqual(r2.length, 0, "reuse empty mismatch");
    assertDeepEqual(r3.map(r => r.m), [10, 30, 20, 40, 30], "reuse large mismatch");
    assertDeepEqual(r1Again.map(r => r.m), [30, 20], "idempotency mismatch");
});

/** 28. Special column names (spaces, dots, unicode) */
test("28. Special column names (spaces, dots, unicode)", () => {
    const colName = "val.price (€) #1";
    const df = $df.dataFrame({ [colName]: [10, 50, 20] });
    const res = df.select([$df.col(colName).rollingMedian(3).alias("m")]).toDicts() as { m: number | null }[];
    assertDeepEqual(res.map(r => r.m), [10, 30, 20], "special column name mismatch");
});

/** 29. Missing column throws error mentioning column name */
test("29. Missing column throws error mentioning column name", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let msg = "";
    try {
        df.select([$df.col("does_not_exist").rollingMedian(2).alias("m")]);
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.length > 0 && msg.includes("does_not_exist"), `Expected error mentioning missing column, got: ${msg}`);
});

/** 30. 10k-row dataset performance & correctness */
test("30. 10k-row dataset performance & correctness", () => {
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = i + 1;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").rollingMedian(9).alias("m")]).toDicts() as { m: number }[];
    assertEqual(res.length, n, "10k row count mismatch");
    assertEqual(res[0].m, 1, "10k row 0 mismatch");
    assertEqual(res[8].m, 5, "10k row 8 mismatch");
    assertEqual(res[n - 1].m, n - 4, "10k last row mismatch");
});
