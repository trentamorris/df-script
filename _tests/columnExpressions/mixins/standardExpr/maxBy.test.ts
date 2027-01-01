declare const process: any;
import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


const dfBasic = $df.dataFrame([
    { name: "Alice", score: 80 },
    { name: "Bob", score: 95 },
    { name: "Charlie", score: 70 }
]);

test("Basic maxBy with column expression", () => {
    const res = dfBasic.select([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "Bob", "Case 1: basic maxBy with column expression");
});

test("maxBy with an array of values (literal series)", () => {
    const res = dfBasic.select([
        $df.col("name").maxBy([10, 20, 5]).alias("top_arr")
    ]).toDicts() as any[];
    assertEqual(res[0].top_arr, "Bob", "Case 2: maxBy with array literal");
});

test("GroupBy aggregation with maxBy", () => {
    const dfGrouped = $df.dataFrame([
        { dept: "Engineering", emp: "Alice", salary: 120 },
        { dept: "Engineering", emp: "Bob", salary: 150 },
        { dept: "Sales", emp: "Charlie", salary: 110 },
        { dept: "Sales", emp: "Diana", salary: 90 }
    ]);
    const res = dfGrouped.groupBy("dept").agg([
        $df.col("emp").maxBy($df.col("salary")).alias("highest_paid")
    ]).sort({ by: "dept" }).toDicts() as any[];
    assertEqual(res.length, 2, "Case 3: grouped row count");
    assertEqual(res[0].highest_paid, "Bob", "Case 3: Engineering highest paid");
    assertEqual(res[1].highest_paid, "Charlie", "Case 3: Sales highest paid");
});

test("Tie-breaking behavior (first maximum occurrence wins)", () => {
    const dfTies = $df.dataFrame([
        { item: "first_max", score: 100 },
        { item: "second_max", score: 100 },
        { item: "low", score: 50 }
    ]);
    const res = dfTies.select([
        $df.col("item").maxBy($df.col("score")).alias("winner")
    ]).toDicts() as any[];
    assertEqual(res[0].winner, "first_max", "Case 4: tie-breaking picks first maximum");
});

test("Null handling in `by` column (non-null key with non-null value wins over null key)", () => {
    const dfNullsInBy = $df.dataFrame([
        { name: "Alice", score: 10 },
        { name: "Bob", score: null },
        { name: "Charlie", score: 25 },
        { name: "Diana", score: null }
    ]);
    const res = dfNullsInBy.select([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "Charlie", "Case 5: ignores nulls in by column");
});

test("Null handling in target column (non-null key with null value)", () => {
    const dfNullTarget = $df.dataFrame([
        { name: "Alice", score: 10 },
        { name: null, score: 99 },
        { name: "Charlie", score: 25 }
    ]);
    const res = dfNullTarget.select([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "Charlie", "Case 6: skips null target pair");
});

test("All `by` values are null (returns null)", () => {
    const dfAllNullBy = $df.dataFrame([
        { name: "Alice", score: null },
        { name: "Bob", score: null }
    ]);
    const res = dfAllNullBy.select([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, null, "Case 7: all null by column returns null");
});

test("Lexicographical string ordering in `by` column", () => {
    const dfStrBy = $df.dataFrame([
        { id: 1, code: "bravo" },
        { id: 2, code: "zulu" },
        { id: 3, code: "alpha" }
    ]);
    const res = dfStrBy.select([
        $df.col("id").maxBy($df.col("code")).alias("max_str_id")
    ]).toDicts() as any[];
    assertEqual(res[0].max_str_id, 2, "Case 8: string ordering in by column");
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
    const res = dfDateBy.select([
        $df.col("event").maxBy($df.col("date")).alias("latest")
    ]).toDicts() as any[];
    assertEqual(res[0].latest, "v2", "Case 9: date ordering in by column");
});

test("Negative numeric values in `by` column", () => {
    const dfNeg = $df.dataFrame([
        { tag: "neg_twenty", temp: -20 },
        { tag: "neg_five", temp: -5 },
        { tag: "neg_fifty", temp: -50 }
    ]);
    const res = dfNeg.select([
        $df.col("tag").maxBy($df.col("temp")).alias("warmest")
    ]).toDicts() as any[];
    assertEqual(res[0].warmest, "neg_five", "Case 10: negative values in by column");
});

test("Single-row DataFrame", () => {
    const dfSingle = $df.dataFrame([{ label: "only", score: 42 }]);
    const res = dfSingle.select([
        $df.col("label").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "only", "Case 11: single-row DataFrame");
});

test("Empty DataFrame returns null", () => {
    const dfEmpty = $df.dataFrame({ name: [] as string[], score: [] as number[] });
    const res = dfEmpty.select([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res.length, 1, "Case 12: empty df agg produces 1 row");
    assertEqual(res[0].top, null, "Case 12: empty df returns null");
});

test("All target values are null with non-null keys", () => {
    const dfAllNullVal = $df.dataFrame([
        { name: null as string | null, score: 10 },
        { name: null as string | null, score: 20 }
    ]);
    const res = dfAllNullVal.select([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, null, "Case 13: all-null target returns null");
});

test("All target and key values are null", () => {
    const dfAllNullBoth = $df.dataFrame([
        { name: null as string | null, score: null as number | null },
        { name: null as string | null, score: null as number | null }
    ]);
    const res = dfAllNullBoth.select([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, null, "Case 14: all-null both returns null");
});

test("All keys tied (picks first row)", () => {
    const dfAllTied = $df.dataFrame([
        { item: "a", score: 7 },
        { item: "b", score: 7 },
        { item: "c", score: 7 }
    ]);
    const res = dfAllTied.select([
        $df.col("item").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "a", "Case 15: all keys tied picks first");
});

test("NaN key mixed with valid numeric keys", () => {
    const dfNaN = $df.dataFrame([
        { item: "nan_row", score: NaN },
        { item: "valid_low", score: 5 },
        { item: "valid_high", score: 42 }
    ]);
    const res = dfNaN.select([
        $df.col("item").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "valid_high", "Case 16: NaN key ignored in favor of valid max");
});

test("All NaN keys return null", () => {
    const dfAllNaN = $df.dataFrame([
        { item: "a", score: NaN },
        { item: "b", score: NaN }
    ]);
    const res = dfAllNaN.select([
        $df.col("item").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, null, "Case 17: all NaN keys return null");
});

test("+Infinity key wins over finite numbers", () => {
    const dfPosInf = $df.dataFrame([
        { item: "finite", score: 1e308 },
        { item: "inf", score: Infinity },
        { item: "neg_inf", score: -Infinity }
    ]);
    const res = dfPosInf.select([
        $df.col("item").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "inf", "Case 18: +Infinity wins");
});

test("-Infinity key as only finite/infinite value wins over nothing else", () => {
    const dfNegInf = $df.dataFrame([
        { item: "neg_inf_a", score: -Infinity },
        { item: "neg_inf_b", score: -Infinity }
    ]);
    const res = dfNegInf.select([
        $df.col("item").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "neg_inf_a", "Case 19: -Infinity first tie wins");
});

test("-0 and +0 tie-breaking (first occurrence wins)", () => {
    const dfSignedZero = $df.dataFrame([
        { item: "neg_zero", score: -0 },
        { item: "pos_zero", score: +0 },
        { item: "neg_one", score: -1 }
    ]);
    const res = dfSignedZero.select([
        $df.col("item").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "neg_zero", "Case 20: -0 and +0 tie picks first");
});

test("BigInt ordering in `by` column", () => {
    const dfBigInt = $df.dataFrame([
        { id: "small", big: 10n },
        { id: "huge", big: 9007199254740995n },
        { id: "mid", big: 9007199254740991n }
    ]);
    const res = dfBigInt.select([
        $df.col("id").maxBy($df.col("big")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "huge", "Case 21: BigInt ordering in by column");
});

test("Computed `by` expression", () => {
    const dfComputed = $df.dataFrame([
        { name: "Alice", base: 10, bonus: 5 },
        { name: "Bob", base: 8, bonus: 20 },
        { name: "Charlie", base: 15, bonus: 2 }
    ]);
    const res = dfComputed.select([
        $df.col("name").maxBy($df.col("base").add($df.col("bonus"))).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "Bob", "Case 22: computed by expression");
});

test("groupBy().agg() with an all-null key group", () => {
    const dfGrpNull = $df.dataFrame([
        { grp: "A", name: "x", score: null as number | null },
        { grp: "A", name: "y", score: null as number | null },
        { grp: "B", name: "z", score: 10 }
    ]);
    const res = dfGrpNull.groupBy("grp").agg([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).sort({ by: "grp" }).toDicts() as any[];
    assertEqual(res[0].top, null, "Case 23: all-null group returns null");
    assertEqual(res[1].top, "z", "Case 23: non-null group unaffected");
});

test("groupBy().agg() with interleaved groups", () => {
    const dfInterleaved = $df.dataFrame([
        { grp: "A", name: "a1", score: 10 },
        { grp: "B", name: "b1", score: 50 },
        { grp: "A", name: "a2", score: 30 },
        { grp: "B", name: "b2", score: 20 },
        { grp: "A", name: "a3", score: 25 }
    ]);
    const res = dfInterleaved.groupBy("grp").agg([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).sort({ by: "grp" }).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.top),
        ["a2", "b1"],
        "Case 24: interleaved groupBy maxBy"
    );
});

test("groupBy().agg() on empty DataFrame", () => {
    const dfEmptyGrp = $df.dataFrame({
        grp: [] as string[],
        name: [] as string[],
        score: [] as number[]
    });
    const res = dfEmptyGrp.groupBy("grp").agg([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res.length, 0, "Case 25: empty groupBy returns 0 rows");
});

test("groupBy().agg() with `__proto__` group key", () => {
    const dfProto = $df.dataFrame([
        { grp: "__proto__", name: "p1", score: 1 },
        { grp: "__proto__", name: "p2", score: 9 },
        { grp: "normal", name: "n1", score: 5 }
    ]);
    const res = dfProto.groupBy("grp").agg([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).sort({ by: "grp" }).toDicts() as any[];
    assertEqual(res.length, 2, "Case 26: __proto__ group count");
    const protoRow = res.find(r => r.grp === "__proto__");
    assertEqual(protoRow.top, "p2", "Case 26: __proto__ group maxBy");
});

test("Window `.over()` with interleaved groups", () => {
    const dfOver = $df.dataFrame([
        { grp: "A", name: "a1", score: 10 },
        { grp: "B", name: "b1", score: 50 },
        { grp: "A", name: "a2", score: 30 },
        { grp: "B", name: "b2", score: 20 }
    ]);
    const res = dfOver.withColumns([
        $df.col("name").maxBy($df.col("score")).over("grp").alias("top")
    ]).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.top),
        ["a2", "b1", "a2", "b1"],
        "Case 27: .over() interleaved groups"
    );
});

test("Window `.over()` with null key inside a group", () => {
    const dfOverNull = $df.dataFrame([
        { grp: "A", name: "a1", score: null as number | null },
        { grp: "A", name: "a2", score: 15 },
        { grp: "B", name: "b1", score: null as number | null }
    ]);
    const res = dfOverNull.withColumns([
        $df.col("name").maxBy($df.col("score")).over("grp").alias("top")
    ]).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.top),
        ["a2", "a2", null],
        "Case 28: .over() with null keys"
    );
});

test("Window `.over()` with multi-column partition", () => {
    const dfOverMulti = $df.dataFrame([
        { dept: "E", loc: "NY", name: "a", score: 10 },
        { dept: "E", loc: "NY", name: "b", score: 25 },
        { dept: "E", loc: "SF", name: "c", score: 99 },
        { dept: "E", loc: "SF", name: "d", score: 50 }
    ]);
    const res = dfOverMulti.withColumns([
        $df.col("name").maxBy($df.col("score")).over(["dept", "loc"]).alias("top")
    ]).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.top),
        ["b", "b", "c", "c"],
        "Case 29: .over() multi-column partition"
    );
});

test("Predicate pushdown (filter before select maxBy)", () => {
    const dfFilter = $df.dataFrame([
        { name: "Alice", score: 100, active: false },
        { name: "Bob", score: 80, active: true },
        { name: "Charlie", score: 90, active: true }
    ]);
    const res = dfFilter.filter($df.col("active").eq(true)).select([
        $df.col("name").maxBy($df.col("score")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "Charlie", "Case 30: filter + maxBy");
});

test("Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("name").maxBy($df.col("score")).alias("top");
    const dfSmall = $df.dataFrame([{ name: "solo", score: 1 }]);
    const dfLarger = $df.dataFrame([
        { name: "x", score: 2 },
        { name: "y", score: 9 },
        { name: "z", score: 4 }
    ]);
    const r1 = dfSmall.select([expr]).toDicts() as any[];
    const r2 = dfLarger.select([expr]).toDicts() as any[];
    assertEqual(r1[0].top, "solo", "Case 31: reused expr on small df");
    assertEqual(r2[0].top, "y", "Case 31: reused expr on larger df");
});

test("Idempotency (repeated evaluation returns identical result)", () => {
    const expr = $df.col("name").maxBy($df.col("score")).alias("top");
    const r1 = dfBasic.select([expr]).toDicts() as any[];
    const r2 = dfBasic.select([expr]).toDicts() as any[];
    assertDeepEqual(r1, r2, "Case 32: idempotent evaluation");
});

test("Missing column throws (missing target column)", () => {
    let threw = false;
    try {
        dfBasic.select([$df.col("missing_target").maxBy($df.col("score")).alias("top")]);
    } catch {
        threw = true;
    }
    assert(threw, "Case 33: missing target column should throw");
});

test("Missing column throws (missing `by` column)", () => {
    let threw = false;
    try {
        dfBasic.select([$df.col("name").maxBy($df.col("missing_by")).alias("top")]);
    } catch {
        threw = true;
    }
    assert(threw, "Case 34: missing by column should throw");
});

test("Special column names (spaces, dots, unicode)", () => {
    const dfSpecial = $df.dataFrame([
        { "full name": "Alpha", "user.score 🚀": 10 },
        { "full name": "Beta", "user.score 🚀": 99 },
        { "full name": "Gamma", "user.score 🚀": 42 }
    ]);
    const res = dfSpecial.select([
        $df.col("full name").maxBy($df.col("user.score 🚀")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "Beta", "Case 35: special column names");
});

test("Large dataset (10,000 rows)", () => {
    const n = 10000;
    const ids = new Array<number>(n);
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        ids[i] = i;
        vals[i] = i === 7777 ? 1000000 : i % 1000;
    }
    const dfLarge = $df.dataFrame({ id: ids, val: vals });
    const res = dfLarge.select([
        $df.col("id").maxBy($df.col("val")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, 7777, "Case 36: 10k row dataset maxBy");
});

test("Boolean ordering in `by` column (true > false)", () => {
    const dfBool = $df.dataFrame([
        { label: "first_false", flag: false },
        { label: "first_true", flag: true },
        { label: "second_true", flag: true }
    ]);
    const res = dfBool.select([
        $df.col("label").maxBy($df.col("flag")).alias("top")
    ]).toDicts() as any[];
    assertEqual(res[0].top, "first_true", "Case 37: boolean ordering picks first true");
});

test("withColumns() broadcasts maxBy result across all rows", () => {
    const res = dfBasic.withColumns([
        $df.col("name").maxBy($df.col("score")).alias("top_overall")
    ]).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.top_overall),
        ["Bob", "Bob", "Bob"],
        "Case 38: withColumns broadcasts maxBy"
    );
});

