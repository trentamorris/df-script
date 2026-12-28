import { $df } from "df-script";
import { assertEqual, assertApproxEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/rollingStd.test.ts...");

/** 1. rollingStd basic increasing values with window size 2 (sample std, ddof=1) */
test("1. rollingStd basic increasing values with window size 2 (sample std, ddof=1)", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").rollingStd(2).alias("s")]).toDicts() as { s: number }[];
    assertEqual(res[0].s, 0, "first row std is 0");
    assertApproxEqual(res[1].s, Math.sqrt(50), 1e-9, "window [10,20] std");
    assertApproxEqual(res[2].s, Math.sqrt(50), 1e-9, "window [20,30] std");
});

/** 2. rollingStd basic values with window size 3 */
test("2. rollingStd basic values with window size 3", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertEqual(res[0].s, 0, "row 0");
    assertApproxEqual(res[1].s, Math.sqrt(50), 1e-9, "row 1 window [10,20]");
    assertApproxEqual(res[2].s, 10, 1e-9, "row 2 window [10,20,30]");
    assertApproxEqual(res[3].s, 10, 1e-9, "row 3 window [20,30,40]");
});

/** 3. rollingStd of constant values is 0 */
test("3. rollingStd of constant values is 0", () => {
    const df = $df.dataFrame({ val: [5, 5, 5, 5] });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, 0, `constant row ${i}`);
    }
});

/** 4. rollingStd with window size 1 always returns 0 */
test("4. rollingStd with window size 1 always returns 0", () => {
    const df = $df.dataFrame({ val: [1, 100, -50] });
    const res = df.select([$df.col("val").rollingStd(1).alias("s")]).toDicts() as { s: number }[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, 0, `window 1 row ${i}`);
    }
});

/** 5. rollingStd with window size larger than DataFrame length */
test("5. rollingStd with window size larger than DataFrame length", () => {
    const df = $df.dataFrame({ val: [2, 4, 4, 4, 5, 5, 7, 9] });
    const res = df.select([$df.col("val").rollingStd(20).alias("s")]).toDicts() as { s: number }[];
    // Sample std of [2,4,4,4,5,5,7,9]: mean=5, sum((x-5)^2)=32, variance=32/7
    assertApproxEqual(res[res.length - 1].s, Math.sqrt(32 / 7), 1e-9, "expanding sample std");
});

/** 6. rollingStd on single-row DataFrame returns 0 */
test("6. rollingStd on single-row DataFrame returns 0", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertEqual(res[0].s, 0, "single row std");
});

/** 7. rollingStd on empty DataFrame returns empty result */
test("7. rollingStd on empty DataFrame returns empty result", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").rollingStd(2).alias("s")]).toDicts();
    assertEqual(res.length, 0, "empty dataframe length");
});

/** 8. rollingStd skips null values inside window */
test("8. rollingStd skips null values inside window", () => {
    const df = $df.dataFrame({ val: [10, null, 20, 30] });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertEqual(res[0].s, 0, "row 0 [10]");
    assertEqual(res[1].s, 0, "row 1 [10, null]");
    assertApproxEqual(res[2].s, Math.sqrt(50), 1e-9, "row 2 [10, null, 20]");
    assertApproxEqual(res[3].s, Math.sqrt(50), 1e-9, "row 3 [null, 20, 30]");
});

/** 9. rollingStd on all-null window returns 0 */
test("9. rollingStd on all-null window returns 0", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").rollingStd(2).alias("s")]).toDicts() as { s: number }[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].s, 0, `all null row ${i}`);
    }
});

/** 10. rollingStd skips NaN values inside window */
test("10. rollingStd skips NaN values inside window", () => {
    const df = $df.dataFrame({ val: [10, NaN, 20] });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(res[2].s, Math.sqrt(50), 1e-9, "NaN skipped in window");
});

/** 11. rollingStd with negative numbers and zero */
test("11. rollingStd with negative numbers and zero", () => {
    const df = $df.dataFrame({ val: [-10, 0, 10] });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(res[2].s, 10, 1e-9, "symmetric around zero");
});

/** 12. rollingStd with floating-point values */
test("12. rollingStd with floating-point values", () => {
    const df = $df.dataFrame({ val: [1.5, 2.5, 3.5] });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(res[2].s, 1, 1e-9, "floating point std");
});

/** 13. rollingStd in withColumns preserves existing columns */
test("13. rollingStd in withColumns preserves existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], val: [10, 20, 30] });
    const res = df.withColumns($df.col("val").rollingStd(2).alias("s")).toDicts() as { id: number; s: number }[];
    assertEqual(res[0].id, 1, "id preserved");
    assertApproxEqual(res[1].s, Math.sqrt(50), 1e-9, "std computed");
});

/** 14. rollingStd after df.sort */
test("14. rollingStd after df.sort", () => {
    const df = $df.dataFrame({ val: [30, 10, 20] }).sort({ by: "val" });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(res[2].s, 10, 1e-9, "rollingStd after sort");
});

/** 15. rollingStd does not mutate backing TypedArray */
test("15. rollingStd does not mutate backing TypedArray", () => {
    const raw = new Float64Array([10, 20, 30, 40]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(res[2].s, 10, 1e-9, "TypedArray rollingStd result");
    assertEqual(Array.from(raw).every((v, i) => v === snapshot[i]), true, "TypedArray remains unmutated");
});

/** 16. rollingStd on sliced and filtered DataFrames */
test("16. rollingStd on sliced and filtered DataFrames", () => {
    const base = $df.dataFrame({ val: [5, 10, 20, 30, 40, 2] });
    const sliced = base.slice(1, 4).select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(sliced[2].s, 10, 1e-9, "sliced rollingStd");
    const filtered = base.filter($df.col("val").gt(9)).select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(filtered[2].s, 10, 1e-9, "filtered rollingStd");
});

/** 17. rollingStd with interleaved, null-key, and multi-column .over() partitions */
test("17. rollingStd with interleaved, null-key, and multi-column .over() partitions", () => {
    const df = $df.dataFrame({
        g1: ["a", "b", "a", null, "b", null, "a"],
        g2: [1, 1, 1, 1, 1, 1, 2],
        val: [10, 100, 20, 50, 110, 60, 5],
    });
    const single = df.select([$df.col("val").rollingStd(2).over(["g1"]).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(single[2].s, Math.sqrt(50), 1e-9, "single-col .over() group a");
    assertApproxEqual(single[4].s, Math.sqrt(50), 1e-9, "single-col .over() group b");
    assertApproxEqual(single[5].s, Math.sqrt(50), 1e-9, "single-col .over() null key");
    const multi = df.select([$df.col("val").rollingStd(2).over(["g1", "g2"]).alias("s")]).toDicts() as { s: number }[];
    assertEqual(multi[6].s, 0, "multi-col .over() new subgroup resets window");
});

/** 18. rollingStd with NaN, Infinity, -Infinity, and -0 */
test("18. rollingStd with NaN, Infinity, -Infinity, and -0", () => {
    const df = $df.dataFrame({ val: [-0, 0, 10, Infinity, -Infinity, NaN] });
    const res = df.select([$df.col("val").rollingStd(2).alias("s")]).toDicts() as { s: number }[];
    assertEqual(res[1].s, 0, "-0 and 0 std is 0");
    assertEqual(res[4].s, 0, "Infinity/-Infinity skipped leaves 0");
    assertEqual(res[5].s, 0, "NaN/-Infinity skipped leaves 0");
});

/** 19. rollingStd with constant [0.1, 0.1, 0.1] */
test("19. rollingStd with constant [0.1, 0.1, 0.1]", () => {
    const df = $df.dataFrame({ val: [0.1, 0.1, 0.1] });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertApproxEqual(res[2].s, 0, 1e-9, "constant 0.1 std is 0");
});

/** 20. Reusing a rollingStd Expr across DataFrames of different sizes */
test("20. Reusing a rollingStd Expr across DataFrames of different sizes", () => {
    const expr = $df.col("val").rollingStd(3).alias("s");
    const dfSmall = $df.dataFrame({ val: [10, 20] });
    const dfLarge = $df.dataFrame({ val: [10, 20, 30, 40] });
    const rSmall = dfSmall.select([expr]).toDicts() as { s: number }[];
    const rLarge = dfLarge.select([expr]).toDicts() as { s: number }[];
    assertApproxEqual(rSmall[1].s, Math.sqrt(50), 1e-9, "reused expr on small df");
    assertApproxEqual(rLarge[3].s, 10, 1e-9, "reused expr on large df");
});

/** 21. rollingStd is idempotent across repeated evaluations */
test("21. rollingStd is idempotent across repeated evaluations", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const expr = $df.col("val").rollingStd(3).alias("s");
    const first = df.select([expr]).toDicts() as { s: number }[];
    const second = df.select([expr]).toDicts() as { s: number }[];
    for (let i = 0; i < first.length; i++) {
        assertApproxEqual(first[i].s, second[i].s, 1e-12, `idempotent row ${i}`);
    }
});

/** 22. rollingStd with special column names */
test("22. rollingStd with special column names", () => {
    const df = $df.dataFrame({ "val with spaces & $!": [10, 20, 30] });
    const res = df.select([$df.col("val with spaces & $!").rollingStd(3).alias("s.out[0]")]).toDicts() as Record<string, number>[];
    assertApproxEqual(res[2]["s.out[0]"], 10, 1e-9, "special column names");
});

/** 23. rollingStd throws a clear error for a missing column */
test("23. rollingStd throws a clear error for a missing column", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let errMsg = "";
    try {
        df.select([$df.col("missing_col").rollingStd(2).alias("s")]);
    } catch (e: unknown) {
        errMsg = e instanceof Error ? e.message : String(e);
    }
    assertEqual(errMsg.toLowerCase().includes("missing_col"), true, `missing column error mentions column name: ${errMsg}`);
});

/** 24. rollingStd on a 10,000-row dataset */
test("24. rollingStd on a 10,000-row dataset", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").rollingStd(3).alias("s")]).toDicts() as { s: number }[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].s, 0, "10k row 0");
    assertApproxEqual(res[2].s, 1, 1e-9, "10k row 2");
    assertApproxEqual(res[n - 1].s, 1, 1e-9, "10k last row");
});

console.log("All rollingStd tests passed!");
