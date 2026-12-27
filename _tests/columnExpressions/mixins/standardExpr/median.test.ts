import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/median.test.ts...");

// 1. Even length basic behavior
{
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 40 }]);
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 25, "even length median");
}

// 2. Odd length basic behavior
{
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "odd length median");
}

// 3. Single row
{
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 42, "single row median");
}

// 4. Empty DataFrame
{
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res.length, 1, "empty df returns one agg row");
    assert(res[0].m === null || Number.isNaN(res[0].m), `empty df median should be null or NaN, got ${res[0].m}`);
}

// 5. Unsorted input produces correct median
{
    const df = $df.dataFrame({ val: [50, 10, 40, 20, 30] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 30, "unsorted input median");
}

// 6. Source DataFrame order is not mutated
{
    const df = $df.dataFrame({ val: [50, 10, 40, 20, 30] });
    df.select([$df.col("val").median().alias("m")]);
    assertDeepEqual(df.toDicts(), [{ val: 50 }, { val: 10 }, { val: 40 }, { val: 20 }, { val: 30 }], "source order preserved");
}

// 7. All null values
{
    const df = $df.dataFrame({ val: [null, null, null] as (number | null)[] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all null median");
}

// 8. All undefined values
{
    const df = $df.dataFrame({ val: [undefined, undefined, undefined] as (number | undefined)[] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assert(res[0].m === null || Number.isNaN(res[0].m), `all undefined median should be null or NaN, got ${res[0].m}`);
}

// 9. All NaN values
{
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assert(res[0].m === null || Number.isNaN(res[0].m), `all NaN median should be null or NaN, got ${res[0].m}`);
}

// 10. Mixed nulls, undefined, and NaN ignored
{
    const df = $df.dataFrame({ val: [null, 10, NaN, 30, undefined, 20, null] as (number | null | undefined)[] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "mixed nulls/undefined/NaN ignored");
}

// 11. Single valid value with nulls
{
    const df = $df.dataFrame({ val: [null, 7, null] as (number | null)[] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 7, "single valid value with nulls");
}

// 12. Positive Infinity
{
    const df = $df.dataFrame({ val: [1, Infinity, Infinity] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "positive Infinity median");
}

// 13. Negative Infinity
{
    const df = $df.dataFrame({ val: [-Infinity, -Infinity, 1] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -Infinity, "negative Infinity median");
}

// 14. Both -Infinity and +Infinity (even length)
{
    const df = $df.dataFrame({ val: [-Infinity, Infinity] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), `median of [-Infinity, Infinity] should be NaN, got ${res[0].m}`);
}

// 15. Negative zero and positive zero
{
    const df = $df.dataFrame({ val: [-0, 0] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assert(res[0].m === 0, `median of [-0, 0] should be 0, got ${res[0].m}`);
}

// 16. Number.MIN_VALUE and Number.MAX_VALUE
{
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, Number.MIN_VALUE, Number.MAX_VALUE] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MIN_VALUE, "MIN_VALUE/MAX_VALUE odd median");
}

// 17. Number.MAX_SAFE_INTEGER even-length midpoint
{
    const hi = Number.MAX_SAFE_INTEGER;
    const lo = hi - 2;
    const df = $df.dataFrame({ val: [lo, hi] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, hi - 1, "MAX_SAFE_INTEGER even midpoint");
}

// 18. Duplicates and constant values
{
    const df = $df.dataFrame({ val: [5, 5, 5, 5, 5] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 5, "constant duplicates median");
}

// 19. Extreme outlier robustness
{
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 1e12] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 3, "extreme outlier robustness");
}

// 20. Negative numbers
{
    const df = $df.dataFrame({ val: [-10, -2, -5, -1, -8] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -5, "negative numbers median");
}

// 21. TypedArray input immutability
{
    const arr = new Float64Array([30, 10, 50, 20, 40]);
    const snapshot = Array.from(arr);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 30, "TypedArray median");
    assertDeepEqual(Array.from(arr), snapshot, "TypedArray not mutated");
}

// 22. groupBy().agg() basic
{
    const df = $df.dataFrame({ g: ["a", "b", "a", "b", "a"], val: [1, 10, 3, 20, 2] });
    const res = df.groupBy("g").agg([$df.col("val").median().alias("m")]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res[0].m, 2, "group a median");
    assertEqual(res[1].m, 15, "group b median");
}

// 23. groupBy().agg() with all-null group
{
    const df = $df.dataFrame({ g: ["a", "a", "b", "b"], val: [10, 20, null, null] as (number | null)[] });
    const res = df.groupBy("g").agg([$df.col("val").median().alias("m")]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res[0].m, 15, "group a non-null median");
    assertEqual(res[1].m, null, "group b all-null median");
}

// 24. groupBy().agg() on empty DataFrame
{
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty groupBy agg returns 0 rows");
}

// 25. groupBy().agg() with __proto__ group key
{
    const df = $df.dataFrame({ g: ["__proto__", "__proto__", "normal"], val: [10, 30, 5] });
    const res = df.groupBy("g").agg([$df.col("val").median().alias("m")]).sort({ by: "g" }).toDicts() as any[];
    const protoRow = res.find((r) => r.g === "__proto__");
    const normalRow = res.find((r) => r.g === "normal");
    assertEqual(protoRow.m, 20, "__proto__ group median");
    assertEqual(normalRow.m, 5, "normal group median");
}

// 26. .over() window with interleaved groups
{
    const df = $df.dataFrame({ g: ["a", "b", "a", "b", "a"], val: [1, 10, 3, 20, 2] });
    const res = df.withColumns([$df.col("val").median().over("g").alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.m), [2, 15, 2, 15, 2], "over() interleaved groups");
}

// 27. .over() window with null key
{
    const df = $df.dataFrame({ g: [null, "a", null, "a"] as (string | null)[], val: [10, 1, 30, 3] });
    const res = df.withColumns([$df.col("val").median().over("g").alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.m), [20, 2, 20, 2], "over() null key");
}

// 28. .over() window with multi-column partition
{
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [10, 20, 5, 100],
    });
    const res = df.withColumns([$df.col("val").median().over(["g1", "g2"]).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.m), [15, 15, 5, 100], "over() multi-col partition");
}

// 29. Filter / predicate before median
{
    const df = $df.dataFrame({ val: [1, 2, 3, 100, 200, 300] });
    const res = df.filter($df.col("val").gt(10)).select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 200, "median after filter");
}

// 30. Expr reuse across different DataFrame sizes
{
    const expr = $df.col("val").median().alias("m");
    const df1 = $df.dataFrame({ val: [1, 3, 2] });
    const df2 = $df.dataFrame({ val: [10, 20, 30, 40, 50, 60] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].m, 2, "reused expr on df1");
    assertEqual(r2[0].m, 35, "reused expr on df2");
}

// 31. Idempotency (repeated calls yield identical result)
{
    const df = $df.dataFrame({ val: [9, 1, 5, 3, 7] });
    const r1 = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    const r2 = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertEqual(r1[0].m, r2[0].m, "idempotent median");
}

// 32. Computed input expression
{
    const df = $df.dataFrame({ val: [1, 2, 3, 4] });
    const res = df.select([$df.col("val").mul(2).median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 5, "computed input median");
}

// 33. Special column names
{
    const df = $df.dataFrame([{ "val with space": 10 }, { "val with space": 30 }, { "val with space": 20 }]);
    const res = df.select([$df.col("val with space").median().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "special column name median");
}

// 34. Missing column throws
{
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("missing").median().alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
}

// 35. Large dataset (10,000 rows)
{
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertApproxEqual(res[0].m, 4999.5, 1e-6, "large dataset (10k rows) median");
}

// 36. Floating-point values (even length midpoint)
{
    const df = $df.dataFrame({ val: [1.5, 2.5, 3.5, 4.5] });
    const res = df.select([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertApproxEqual(res[0].m, 3.0, 1e-9, "floating-point even length median");
}

// 37. withColumns() broadcasts scalar median across all rows
{
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.withColumns([$df.col("val").median().alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.m), [25, 25, 25, 25], "withColumns() broadcasts median");
}

// 38. Chaining arithmetic after median()
{
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.select([$df.col("val").median().add(5).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 25, "median().add(5) chaining");
}
