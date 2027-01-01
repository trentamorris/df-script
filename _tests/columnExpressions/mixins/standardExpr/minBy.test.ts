import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";


const dfBasic = $df.dataFrame([
    { name: "Alice", score: 80 },
    { name: "Bob", score: 95 },
    { name: "Charlie", score: 70 }
]);

test("Basic minBy with column expression", () => {
    const resBasic = dfBasic.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(resBasic[0].lowest, "Charlie", "Case 1 failed: basic minBy with column expression");
});

test("minBy with an array of values (literal series)", () => {
    const resArray = dfBasic.select([
        $df.col("name").minBy([10, 20, 5]).alias("lowest_arr")
    ]).toDicts() as any[];
    assertEqual(resArray[0].lowest_arr, "Charlie", "Case 2 failed: minBy with array literal");
});

test("GroupBy aggregation with minBy", () => {
    const dfGrouped = $df.dataFrame([
        { dept: "Engineering", emp: "Alice", salary: 120 },
        { dept: "Engineering", emp: "Bob", salary: 150 },
        { dept: "Sales", emp: "Charlie", salary: 110 },
        { dept: "Sales", emp: "Diana", salary: 90 }
    ]);
    const resGrouped = dfGrouped.groupBy("dept").agg([
        $df.col("emp").minBy($df.col("salary")).alias("lowest_paid")
    ]).sort({ by: "dept" }).toDicts() as any[];
    assertEqual(resGrouped.length, 2, "Case 3 failed: grouped row count");
    assertEqual(resGrouped[0].lowest_paid, "Alice", "Case 3 failed: Engineering lowest_paid");
    assertEqual(resGrouped[1].lowest_paid, "Diana", "Case 3 failed: Sales lowest_paid");
});

test("Tie-breaking behavior (first minimum occurrence wins)", () => {
    const dfTies = $df.dataFrame([
        { item: "first_min", score: 10 },
        { item: "second_min", score: 10 },
        { item: "high", score: 50 }
    ]);
    const resTies = dfTies.select([
        $df.col("item").minBy($df.col("score")).alias("winner")
    ]).toDicts() as any[];
    assertEqual(resTies[0].winner, "first_min", "Case 4 failed: tie-breaking should pick first minimum");
});

test("Null handling in `by` column", () => {
    const dfNullsInBy = $df.dataFrame([
        { name: "Alice", score: null },
        { name: "Bob", score: 20 },
        { name: "Charlie", score: 15 },
        { name: "Diana", score: null }
    ]);
    const resNullsInBy = dfNullsInBy.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(resNullsInBy[0].lowest, "Charlie", "Case 5 failed: minBy should ignore nulls in by column");
});

test("Null handling in target column (non-null key with null value ignored in favor of non-null pair)", () => {
    const dfNullTarget = $df.dataFrame([
        { name: "Alice", score: 100 },
        { name: null, score: 5 },
        { name: "Charlie", score: 25 }
    ]);
    const resNullTarget = dfNullTarget.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(resNullTarget[0].lowest, "Charlie", "Case 6 failed: minBy should pick lowest non-null target pair");
});

test("All `by` values are null (returns null)", () => {
    const dfAllNullBy = $df.dataFrame([
        { name: "Alice", score: null },
        { name: "Bob", score: null }
    ]);
    const resAllNull = dfAllNullBy.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(resAllNull[0].lowest, null, "Case 7 failed: all null by column should return null");
});

test("Lexicographical string ordering in `by` column", () => {
    const dfStrBy = $df.dataFrame([
        { id: 1, code: "bravo" },
        { id: 2, code: "zulu" },
        { id: 3, code: "alpha" }
    ]);
    const resStrBy = dfStrBy.select([
        $df.col("id").minBy($df.col("code")).alias("min_str_id")
    ]).toDicts() as any[];
    assertEqual(resStrBy[0].min_str_id, 3, "Case 8 failed: string ordering in by column");
});

test("Date ordering in `by` column", () => {
    const d1 = new Date("2024-01-01");
    const d2 = new Date("2025-06-15");
    const d3 = new Date("2023-12-31");
    const dfDateBy = $df.dataFrame([
        { event: "launch", date: d1 },
        { event: "v2", date: d2 },
        { event: "concept", date: d3 }
    ]);
    const resDateBy = dfDateBy.select([
        $df.col("event").minBy($df.col("date")).alias("earliest")
    ]).toDicts() as any[];
    assertEqual(resDateBy[0].earliest, "concept", "Case 9 failed: date ordering in by column");
});

test("Negative numeric values in `by` column", () => {
    const dfNeg = $df.dataFrame([
        { tag: "neg_twenty", temp: -20 },
        { tag: "neg_five", temp: -5 },
        { tag: "neg_fifty", temp: -50 }
    ]);
    const resNeg = dfNeg.select([
        $df.col("tag").minBy($df.col("temp")).alias("coldest")
    ]).toDicts() as any[];
    assertEqual(resNeg[0].coldest, "neg_fifty", "Case 10 failed: negative values in by column");
});

test("Single-row DataFrame", () => {
    const dfSingle = $df.dataFrame([{ label: "only", score: 42 }]);
    const resSingle = dfSingle.select([
        $df.col("label").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(resSingle[0].lowest, "only", "Case 11 failed: single-row DataFrame minBy");
});

test("Empty DataFrame", () => {
    const dfEmpty = $df.dataFrame({ name: [] as string[], score: [] as number[] });
    const res = dfEmpty.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res.length, 1, "Case 12 failed: empty df returns single agg row");
    assertEqual(res[0].lowest, null, "Case 12 failed: empty df returns null");
});

test("All target values are null with non-null keys", () => {
    const df = $df.dataFrame([
        { name: null, score: 10 },
        { name: null, score: 5 },
        { name: null, score: 20 }
    ]);
    const res = df.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, null, "Case 13 failed: all null target should return null");
});

test("Both target and key are all null", () => {
    const df = $df.dataFrame([
        { name: null, score: null },
        { name: null, score: null }
    ]);
    const res = df.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, null, "Case 14 failed: all null key and value should return null");
});

test("Single-row DataFrame with null key and non-null value", () => {
    const df = $df.dataFrame([{ name: "Alice", score: null }]);
    const res = df.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, null, "Case 15 failed: single row null key should return null");
});

test("Single-row DataFrame with non-null key and null value", () => {
    const df = $df.dataFrame([{ name: null, score: 42 }]);
    const res = df.select([
        $df.col("name").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, null, "Case 16 failed: single row null value should return null");
});

test("All keys tied (first occurrence wins)", () => {
    const df = $df.dataFrame([
        { item: "a", score: 7 },
        { item: "b", score: 7 },
        { item: "c", score: 7 }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "a", "Case 17 failed: all tied keys should return first occurrence");
});

test("Minimum key at the last row", () => {
    const df = $df.dataFrame([
        { item: "a", score: 100 },
        { item: "b", score: 50 },
        { item: "c", score: 1 }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "c", "Case 18 failed: minimum at last row");
});

test("NaN in `by` column is ignored", () => {
    const df = $df.dataFrame([
        { item: "nan_row", score: NaN },
        { item: "valid_high", score: 20 },
        { item: "valid_low", score: 5 }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "valid_low", "Case 19 failed: NaN key should be ignored");
});

test("All NaN in `by` column returns null", () => {
    const df = $df.dataFrame([
        { item: "a", score: NaN },
        { item: "b", score: NaN }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, null, "Case 20 failed: all NaN keys should return null");
});

test("-Infinity in `by` column wins as minimum", () => {
    const df = $df.dataFrame([
        { item: "neg_huge", score: -1e308 },
        { item: "neg_inf", score: -Infinity },
        { item: "zero", score: 0 }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "neg_inf", "Case 21 failed: -Infinity should be minimum");
});

test("+Infinity in `by` column loses to finite numbers", () => {
    const df = $df.dataFrame([
        { item: "pos_inf", score: Infinity },
        { item: "finite", score: 1e308 }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "finite", "Case 22 failed: +Infinity should lose to finite number");
});

test("All +Infinity in `by` column returns first row", () => {
    const df = $df.dataFrame([
        { item: "first_inf", score: Infinity },
        { item: "second_inf", score: Infinity }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "first_inf", "Case 23 failed: all +Infinity should return first row");
});

test("-0 and +0 tie-breaking (first occurrence wins)", () => {
    const df = $df.dataFrame([
        { item: "pos_zero", score: 0 },
        { item: "neg_zero", score: -0 },
        { item: "one", score: 1 }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "pos_zero", "Case 24 failed: -0 and +0 should tie and pick first");
});

test("BigInt values as `by` keys", () => {
    const df = $df.dataFrame([
        { item: "mid", key: 100n },
        { item: "min", key: -9007199254740993n },
        { item: "max", key: 9007199254740993n }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("key")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "min", "Case 25 failed: BigInt key ordering");
});

test("Computed expression as `by` argument", () => {
    const df = $df.dataFrame([
        { item: "a", x: 10, y: 2 },
        { item: "b", x: 5, y: 1 },
        { item: "c", x: 20, y: 19 }
    ]);
    const res = df.select([
        $df.col("item").minBy($df.col("x").sub($df.col("y"))).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "c", "Case 26 failed: computed by expression");
});

test("groupBy().agg() with an all-null key group", () => {
    const df = $df.dataFrame([
        { g: "A", item: "x", score: null },
        { g: "A", item: "y", score: null },
        { g: "B", item: "z", score: 10 }
    ]);
    const res = df.groupBy("g").agg([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res[0].lowest, null, "Case 27 failed: all-null group should return null");
    assertEqual(res[1].lowest, "z", "Case 27 failed: non-null group should return z");
});

test("groupBy().agg() with interleaved group rows", () => {
    const df = $df.dataFrame([
        { g: "A", item: "a1", score: 30 },
        { g: "B", item: "b1", score: 5 },
        { g: "A", item: "a2", score: 10 },
        { g: "B", item: "b2", score: 20 },
        { g: "A", item: "a3", score: 25 }
    ]);
    const res = df.groupBy("g").agg([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res[0].lowest, "a2", "Case 28 failed: interleaved group A");
    assertEqual(res[1].lowest, "b1", "Case 28 failed: interleaved group B");
});

test("groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], item: [] as string[], score: [] as number[] });
    const res = df.groupBy("g").agg([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res.length, 0, "Case 29 failed: empty groupBy agg should return 0 rows");
});

test("groupBy().agg() with \"__proto__\" group key", () => {
    const df = $df.dataFrame([
        { g: "__proto__", item: "p1", score: 20 },
        { g: "__proto__", item: "p2", score: 5 },
        { g: "normal", item: "n1", score: 1 }
    ]);
    const res = df.groupBy("g").agg([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "Case 30 failed: __proto__ group count");
    assertEqual(res[0].g, "__proto__", "Case 30 failed: __proto__ key preserved");
    assertEqual(res[0].lowest, "p2", "Case 30 failed: __proto__ group minBy");
    assertEqual(res[1].lowest, "n1", "Case 30 failed: normal group minBy");
});

test("Window .over() with interleaved partitions", () => {
    const df = $df.dataFrame([
        { g: "A", item: "a1", score: 30 },
        { g: "B", item: "b1", score: 5 },
        { g: "A", item: "a2", score: 10 },
        { g: "B", item: "b2", score: 20 }
    ]);
    const res = df.withColumns([
        $df.col("item").minBy($df.col("score")).over("g").alias("win_min")
    ]).toDict().win_min as any[];
    assertDeepEqual(res, ["a2", "b1", "a2", "b1"], "Case 31 failed: .over() interleaved");
});

test("Window .over() with null key in one partition", () => {
    const df = $df.dataFrame([
        { g: "A", item: "a1", score: null },
        { g: "A", item: "a2", score: null },
        { g: "B", item: "b1", score: 10 },
        { g: "B", item: "b2", score: 3 }
    ]);
    const res = df.withColumns([
        $df.col("item").minBy($df.col("score")).over("g").alias("win_min")
    ]).toDict().win_min as any[];
    assertDeepEqual(res, [null, null, "b2", "b2"], "Case 32 failed: .over() null key partition");
});

test("Window .over() with multiple partition columns", () => {
    const df = $df.dataFrame([
        { g1: "A", g2: 1, item: "a1_hi", score: 50 },
        { g1: "A", g2: 1, item: "a1_lo", score: 10 },
        { g1: "A", g2: 2, item: "a2_only", score: 5 }
    ]);
    const res = df.withColumns([
        $df.col("item").minBy($df.col("score")).over(["g1", "g2"]).alias("win_min")
    ]).toDict().win_min as any[];
    assertDeepEqual(res, ["a1_lo", "a1_lo", "a2_only"], "Case 33 failed: .over() multi-col partition");
});

test("Predicate pushdown / filter before minBy", () => {
    const df = $df.dataFrame([
        { active: false, item: "inactive_min", score: 1 },
        { active: true, item: "active_hi", score: 50 },
        { active: true, item: "active_lo", score: 10 }
    ]);
    const res = df.filter($df.col("active").eq(true)).select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "active_lo", "Case 34 failed: filter before minBy");
});

test("Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("item").minBy($df.col("score")).alias("lowest");
    const dfSmall = $df.dataFrame([
        { item: "s1", score: 10 },
        { item: "s2", score: 5 }
    ]);
    const dfLarge = $df.dataFrame([
        { item: "l1", score: 100 },
        { item: "l2", score: 2 },
        { item: "l3", score: 50 },
        { item: "l4", score: 25 }
    ]);
    const r1 = dfSmall.select([expr]).toDicts() as any[];
    const r2 = dfLarge.select([expr]).toDicts() as any[];
    assertEqual(r1[0].lowest, "s2", "Case 35 failed: expr reuse small df");
    assertEqual(r2[0].lowest, "l2", "Case 35 failed: expr reuse large df");
});

test("Idempotency (repeated evaluation yields same result and does not mutate df)", () => {
    const df = $df.dataFrame([
        { item: "a", score: 30 },
        { item: "b", score: 10 },
        { item: "c", score: 20 }
    ]);
    const expr = $df.col("item").minBy($df.col("score")).alias("lowest");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    assertEqual(r1[0].lowest, "b", "Case 36 failed: first eval");
    assertEqual(r2[0].lowest, "b", "Case 36 failed: second eval");
    assertEqual(df.height, 3, "Case 36 failed: df height unchanged");
});

test("Missing `by` column throws", () => {
    let threw = false;
    try {
        dfBasic.select([
            $df.col("name").minBy($df.col("does_not_exist")).alias("lowest")
        ]);
    } catch {
        threw = true;
    }
    assert(threw, "Case 37 failed: missing by column should throw");
});

test("Missing target column throws", () => {
    let threw = false;
    try {
        dfBasic.select([
            $df.col("does_not_exist").minBy($df.col("score")).alias("lowest")
        ]);
    } catch {
        threw = true;
    }
    assert(threw, "Case 38 failed: missing target column should throw");
});

test("Special column names (spaces, punctuation, unicode)", () => {
    const df = $df.dataFrame([
        { "user name!": "Alice", "score (%)": 90 },
        { "user name!": "Bob", "score (%)": 15 },
        { "user name!": "Charlie", "score (%)": 40 }
    ]);
    const res = df.select([
        $df.col("user name!").minBy($df.col("score (%)")).alias("min (user)")
    ]).toDicts() as any[];
    assertEqual(res[0]["min (user)"], "Bob", "Case 39 failed: special column names");
});

test("Large dataset (10,000 rows)", () => {
    const n = 10_000;
    const items = new Array<string>(n);
    const scores = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        items[i] = `row_${i}`;
        scores[i] = (i === 7777) ? -99999 : n - i;
    }
    const df = $df.dataFrame({ item: items, score: scores });
    const res = df.select([
        $df.col("item").minBy($df.col("score")).alias("lowest")
    ]).toDicts() as any[];
    assertEqual(res[0].lowest, "row_7777", "Case 40 failed: large dataset 10k rows");
});
