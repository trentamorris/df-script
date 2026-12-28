import { $df } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/rollingRank.test.ts...");

/** 1. rollingRank basic ascending values with window size 2 */
test("1. rollingRank basic ascending values with window size 2", () => {
    const df = $df.dataFrame({ val: [10, 20, 15, 30] });
    const res = df.select([$df.col("val").rollingRank(2).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, 2, 1, 2], "basic ascending window 2");
});

/** 2. rollingRank basic descending values with window size 3 */
test("2. rollingRank basic descending values with window size 3", () => {
    const df = $df.dataFrame({ val: [30, 20, 10, 5] });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, 1, 1, 1], "basic descending window 3");
});

/** 3. rollingRank tied values within window receive competition rank */
test("3. rollingRank tied values within window receive competition rank", () => {
    const df = $df.dataFrame({ val: [10, 10, 20, 20] });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, 1, 3, 2], "tied values in window 3");
});

/** 4. rollingRank with window size 1 always yields 1 for non-null values */
test("4. rollingRank with window size 1 always yields 1 for non-null values", () => {
    const df = $df.dataFrame({ val: [50, 10, 30] });
    const res = df.select([$df.col("val").rollingRank(1).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, 1, 1], "window size 1");
});

/** 5. rollingRank with window size larger than DataFrame length */
test("5. rollingRank with window size larger than DataFrame length", () => {
    const df = $df.dataFrame({ val: [30, 10, 20] });
    const res = df.select([$df.col("val").rollingRank(10).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, 1, 2], "window larger than df length");
});

/** 6. rollingRank on single-row DataFrame */
test("6. rollingRank on single-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1], "single row");
});

/** 7. rollingRank on empty DataFrame */
test("7. rollingRank on empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").rollingRank(2).alias("r")]).toDicts();
    assertEqual(res.length, 0, "empty dataframe length");
});

/** 8. rollingRank returns null when current value is null */
test("8. rollingRank returns null when current value is null", () => {
    const df = $df.dataFrame({ val: [10, null, 20] });
    const res = df.select([$df.col("val").rollingRank(2).alias("r")]).toDicts() as { r: number | null }[];
    assertEqual(res[1].r, null, "null current value yields null");
});

/** 9. rollingRank ignores earlier nulls in the window */
test("9. rollingRank ignores earlier nulls in the window", () => {
    const df = $df.dataFrame({ val: [10, null, 20, 15] });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, null, 2, 1], "ignores earlier nulls");
});

/** 10. rollingRank on all-null column yields all nulls */
test("10. rollingRank on all-null column yields all nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").rollingRank(2).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [null, null, null], "all null column");
});

/** 11. rollingRank with negative numbers and zero */
test("11. rollingRank with negative numbers and zero", () => {
    const df = $df.dataFrame({ val: [-5, 0, -10, -2] });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, 2, 1, 2], "negative numbers and zero");
});

/** 12. rollingRank with floating-point values */
test("12. rollingRank with floating-point values", () => {
    const df = $df.dataFrame({ val: [1.5, 1.25, 1.75, 1.5] });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, 1, 3, 2], "floating point values");
});

/** 13. rollingRank in withColumns preserves existing columns */
test("13. rollingRank in withColumns preserves existing columns", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], val: [10, 30, 20] });
    const res = df.withColumns($df.col("val").rollingRank(2).alias("r")).toDicts() as { id: number; val: number; r: number }[];
    assertDeepEqual(res.map(x => x.id), [1, 2, 3], "id column preserved");
    assertDeepEqual(res.map(x => x.r), [1, 2, 1], "rank column computed");
});

/** 14. rollingRank after df.sort */
test("14. rollingRank after df.sort", () => {
    const df = $df.dataFrame({ val: [30, 10, 20] }).sort({ by: "val" });
    const res = df.select([$df.col("val").rollingRank(2).alias("r")]).toDicts() as { r: number | null }[];
    assertDeepEqual(res.map(x => x.r), [1, 2, 2], "rollingRank after sort");
});

/** 15. Multiple rollingRank window sizes in the same select */
test("15. Multiple rollingRank window sizes in the same select", () => {
    const df = $df.dataFrame({ val: [5, 10, 15, 2] });
    const res = df.select([
        $df.col("val").rollingRank(2).alias("r2"),
        $df.col("val").rollingRank(4).alias("r4"),
    ]).toDicts() as { r2: number; r4: number }[];
    assertDeepEqual(res.map(x => x.r2), [1, 2, 2, 1], "r2 values");
    assertDeepEqual(res.map(x => x.r4), [1, 2, 3, 1], "r4 values");
});

/** 16. rollingRank does not mutate backing TypedArray */
test("16. rollingRank does not mutate backing TypedArray", () => {
    const raw = new Float64Array([30, 10, 20, 40]);
    const snapshot = Array.from(raw);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number }[];
    assertDeepEqual(res.map(x => x.r), [1, 1, 2, 3], "TypedArray rollingRank result");
    assertDeepEqual(Array.from(raw), snapshot, "TypedArray remains unmutated");
});

/** 17. rollingRank on sliced and filtered DataFrames */
test("17. rollingRank on sliced and filtered DataFrames", () => {
    const base = $df.dataFrame({ val: [5, 50, 10, 40, 20, 30] });
    const sliced = base.slice(1, 4).select([$df.col("val").rollingRank(2).alias("r")]).toDicts() as { r: number }[];
    assertDeepEqual(sliced.map(x => x.r), [1, 1, 2], "sliced rollingRank");
    const filtered = base.filter($df.col("val").gt(15)).select([$df.col("val").rollingRank(2).alias("r")]).toDicts() as { r: number }[];
    assertDeepEqual(filtered.map(x => x.r), [1, 1, 1, 2], "filtered rollingRank");
});

/** 18. rollingRank with interleaved, null-key, and multi-column .over() partitions */
test("18. rollingRank with interleaved, null-key, and multi-column .over() partitions", () => {
    const df = $df.dataFrame({
        g1: ["a", "b", "a", null, "b", null, "a"],
        g2: [1, 1, 1, 1, 1, 1, 2],
        val: [30, 10, 20, 50, 5, 40, 1],
    });
    const single = df.select([$df.col("val").rollingRank(2).over(["g1"]).alias("r")]).toDicts() as { r: number }[];
    assertDeepEqual(single.map(x => x.r), [1, 1, 1, 1, 1, 1, 1], "single-col .over() with null key");
    const multi = df.select([$df.col("val").rollingRank(2).over(["g1", "g2"]).alias("r")]).toDicts() as { r: number }[];
    assertDeepEqual(multi.map(x => x.r), [1, 1, 1, 1, 1, 1, 1], "multi-col .over() with null key");
});

/** 19. rollingRank with NaN, Infinity, -Infinity, and -0 */
test("19. rollingRank with NaN, Infinity, -Infinity, and -0", () => {
    const df = $df.dataFrame({ val: [-Infinity, -0, 0, Infinity, NaN] });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number | null }[];
    assertEqual(res[0].r, 1, "-Infinity rank");
    assertEqual(res[1].r, 2, "-0 rank");
    assertEqual(res[2].r, 2, "0 ties with -0");
    assertEqual(res[3].r, 3, "Infinity rank");
    assertEqual(typeof res[4].r === "number" || res[4].r === null, true, "NaN rank does not crash");
});

/** 20. rollingRank with constant [0.1, 0.1, 0.1] */
test("20. rollingRank with constant [0.1, 0.1, 0.1]", () => {
    const df = $df.dataFrame({ val: [0.1, 0.1, 0.1] });
    const res = df.select([$df.col("val").rollingRank(3).alias("r")]).toDicts() as { r: number }[];
    assertDeepEqual(res.map(x => x.r), [1, 1, 1], "constant 0.1 values all rank 1");
});

/** 21. Reusing a rollingRank Expr across DataFrames of different sizes */
test("21. Reusing a rollingRank Expr across DataFrames of different sizes", () => {
    const expr = $df.col("val").rollingRank(3).alias("r");
    const dfSmall = $df.dataFrame({ val: [20, 10] });
    const dfLarge = $df.dataFrame({ val: [10, 30, 20, 40, 5] });
    const rSmall = dfSmall.select([expr]).toDicts() as { r: number }[];
    const rLarge = dfLarge.select([expr]).toDicts() as { r: number }[];
    assertDeepEqual(rSmall.map(x => x.r), [1, 1], "reused expr on small df");
    assertDeepEqual(rLarge.map(x => x.r), [1, 2, 2, 3, 1], "reused expr on large df");
});

/** 22. rollingRank is idempotent across repeated evaluations */
test("22. rollingRank is idempotent across repeated evaluations", () => {
    const df = $df.dataFrame({ val: [40, 10, 30, 20, 50] });
    const expr = $df.col("val").rollingRank(3).alias("r");
    const first = df.select([expr]).toDicts() as { r: number }[];
    const second = df.select([expr]).toDicts() as { r: number }[];
    assertDeepEqual(first.map(x => x.r), second.map(x => x.r), "idempotent evaluation");
});

/** 23. rollingRank with special column names */
test("23. rollingRank with special column names", () => {
    const df = $df.dataFrame({ "val with spaces & $!": [30, 10, 20] });
    const res = df.select([$df.col("val with spaces & $!").rollingRank(2).alias("r.out[0]")]).toDicts() as Record<string, number>[];
    assertDeepEqual(res.map(x => x["r.out[0]"]), [1, 1, 2], "special column names");
});

/** 24. rollingRank throws a clear error for a missing column */
test("24. rollingRank throws a clear error for a missing column", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let errMsg = "";
    try {
        df.select([$df.col("missing_col").rollingRank(2).alias("r")]);
    } catch (e: unknown) {
        errMsg = e instanceof Error ? e.message : String(e);
    }
    assertEqual(errMsg.toLowerCase().includes("missing_col"), true, `missing column error mentions column name: ${errMsg}`);
});

/** 25. rollingRank on a 10,000-row dataset */
test("25. rollingRank on a 10,000-row dataset", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").rollingRank(5).alias("r")]).toDicts() as { r: number }[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].r, 1, "10k row 0");
    assertEqual(res[4].r, 5, "10k row 4");
    assertEqual(res[n - 1].r, 5, "10k last row");
});

console.log("All rollingRank tests passed!");
