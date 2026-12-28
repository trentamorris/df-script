import { $df } from "df-script";
import { assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/rank.test.ts...");

const dfTies = $df.dataFrame([
    { val: 10 },
    { val: 20 },
    { val: 20 },
    { val: 30 }
]);

/** 1. Standard default ranking (with gaps for ties) */
test("1. Standard default ranking (with gaps for ties)", () => {
    const res = dfTies.withColumns([
        $df.col("val").rank().alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [1, 2, 2, 4], "Case 1 failed: standard rank with gaps");
});

/** 2. Dense ranking ({ dense: true }) */
test("2. Dense ranking ({ dense: true })", () => {
    const res = dfTies.withColumns([
        $df.col("val").rank({ dense: true }).alias("r_dense")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r_dense), [1, 2, 2, 3], "Case 2 failed: dense rank without gaps");
});

/** 3. Partitioned / window ranking */
test("3. Partitioned / window ranking", () => {
    const dfPartitioned = $df.dataFrame([
        { grp: "A", val: 50 },
        { grp: "A", val: 10 },
        { grp: "B", val: 100 },
        { grp: "B", val: 50 }
    ]);
    const res = dfPartitioned.withColumns([
        $df.col("val").rank().over("grp").alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [2, 1, 2, 1], "Case 3 failed: window partitionBy ranking");
});

/** 4. Null values handling in ranking */
test("4. Null values handling in ranking", () => {
    const dfNulls = $df.dataFrame([
        { val: 10 },
        { val: null },
        { val: 20 }
    ]);
    const res = dfNulls.withColumns([
        $df.col("val").rank().alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [1, null, 2], "Case 4 failed: null handling in rank");
});

/** 5. All identical values (standard rank) */
test("5. All identical values (standard rank)", () => {
    const dfSame = $df.dataFrame([
        { val: 42 },
        { val: 42 },
        { val: 42 }
    ]);
    const res = dfSame.withColumns([
        $df.col("val").rank().alias("r_std")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r_std), [1, 1, 1], "Case 5 failed: all identical standard rank");
});

/** 6. All identical values (dense rank) */
test("6. All identical values (dense rank)", () => {
    const dfSame = $df.dataFrame([
        { val: 42 },
        { val: 42 },
        { val: 42 }
    ]);
    const res = dfSame.withColumns([
        $df.col("val").rank({ dense: true }).alias("r_dense")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r_dense), [1, 1, 1], "Case 6 failed: all identical dense rank");
});

/** 7. Negative and floating point numbers */
test("7. Negative and floating point numbers", () => {
    const dfFloats = $df.dataFrame([
        { val: -10.5 },
        { val: -20.0 },
        { val: 0.0 },
        { val: 1.5 }
    ]);
    const res = dfFloats.withColumns([
        $df.col("val").rank().alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [2, 1, 3, 4], "Case 7 failed: negative and float values rank");
});

/** 8. Lexicographical String column ranking (standard) */
test("8. Lexicographical String column ranking (standard)", () => {
    const dfStrings = $df.dataFrame([
        { s: "zebra" },
        { s: "apple" },
        { s: "mango" },
        { s: "apple" }
    ]);
    const res = dfStrings.withColumns([
        $df.col("s").rank().alias("r_std")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r_std), [4, 1, 3, 1], "Case 8 failed: string standard rank");
});

/** 9. Lexicographical String column ranking (dense) */
test("9. Lexicographical String column ranking (dense)", () => {
    const dfStrings = $df.dataFrame([
        { s: "zebra" },
        { s: "apple" },
        { s: "mango" },
        { s: "apple" }
    ]);
    const res = dfStrings.withColumns([
        $df.col("s").rank({ dense: true }).alias("r_dense")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r_dense), [3, 1, 2, 1], "Case 9 failed: string dense rank");
});

/** 10. Single-row DataFrame */
test("10. Single-row DataFrame", () => {
    const dfSingle = $df.dataFrame([{ val: 100 }]);
    const res = dfSingle.withColumns([$df.col("val").rank().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 1, "Case 10 failed: single row rank");
});

/** 11. Empty DataFrame with schema preserved */
test("11. Empty DataFrame with schema preserved", () => {
    const dfEmpty = $df.dataFrame([{ val: 1 }]).filter($df.col("val").eq(999));
    const res = dfEmpty.withColumns([$df.col("val").rank().alias("r")]).toDicts();
    assertEqual(res.length, 0, "Case 11 failed: empty DataFrame rank");
});

/** 12. Downstream expression chaining after rank */
test("12. Downstream expression chaining after rank", () => {
    const res = dfTies.withColumns([
        $df.col("val").rank().mul(10).alias("r_x10")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r_x10), [10, 20, 20, 40], "Case 12 failed: chaining mul(10) on rank");
});

/** 13. Explicit { dense: false } matches default */
test("13. Explicit { dense: false } matches default", () => {
    const res = dfTies.withColumns([
        $df.col("val").rank({ dense: false }).alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [1, 2, 2, 4], "Case 13 failed: explicit dense false");
});

/** 14. Partitioned dense ranking with ties */
test("14. Partitioned dense ranking with ties", () => {
    const dfPartTies = $df.dataFrame([
        { grp: "A", val: 10 },
        { grp: "A", val: 10 },
        { grp: "A", val: 20 },
        { grp: "B", val: 5 },
        { grp: "B", val: 5 },
        { grp: "B", val: 15 }
    ]);
    const res = dfPartTies.withColumns([
        $df.col("val").rank({ dense: true }).over("grp").alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [1, 1, 2, 1, 1, 2], "Case 14 failed: partitioned dense ranking with ties");
});

/** 15. All null values yield all null ranks */
test("15. All null values yield all null ranks", () => {
    const dfAllNull = $df.dataFrame([{ val: null }, { val: null }, { val: null }]);
    const res = dfAllNull.withColumns([
        $df.col("val").rank().alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [null, null, null], "Case 15 failed: all null values rank");
});

/** 16. Descending input order produces correct ascending ranks */
test("16. Descending input order produces correct ascending ranks", () => {
    const dfDesc = $df.dataFrame([
        { val: 40 },
        { val: 30 },
        { val: 20 },
        { val: 10 }
    ]);
    const res = dfDesc.withColumns([
        $df.col("val").rank().alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [4, 3, 2, 1], "Case 16 failed: descending input order rank");
});

/** 17. Nulls with dense ranking do not increment dense rank */
test("17. Nulls with dense ranking do not increment dense rank", () => {
    const dfNullDense = $df.dataFrame([
        { val: 10 },
        { val: null },
        { val: 10 },
        { val: 20 }
    ]);
    const res = dfNullDense.withColumns([
        $df.col("val").rank({ dense: true }).alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [1, null, 1, 2], "Case 17 failed: nulls with dense ranking");
});

/** 18. Sorting by computed rank column */
test("18. Sorting by computed rank column", () => {
    const dfUnsorted = $df.dataFrame([
        { id: 1, val: 30 },
        { id: 2, val: 10 },
        { id: 3, val: 20 }
    ]);
    const res = dfUnsorted
        .withColumns([$df.col("val").rank().alias("r")])
        .sort({ by: "r" })
        .toDicts() as any[];
    assertDeepEqual(res.map((d) => d.id), [2, 3, 1], "Case 18 failed: sort by rank");
});

/** 19. Does not mutate original DataFrame */
test("19. Does not mutate original DataFrame", () => {
    const orig = $df.dataFrame([{ val: 30 }, { val: 10 }, { val: 20 }]);
    orig.withColumns([$df.col("val").rank().alias("r")]);
    assertDeepEqual(orig.columns, ["val"], "Case 19 failed: original df columns mutated");
});

/** 20. Interleaved groups and null partition key with .over() */
test("20. Interleaved groups and null partition key with .over()", () => {
    const dfInterleaved = $df.dataFrame([
        { grp: "A", val: 30 },
        { grp: null, val: 20 },
        { grp: "B", val: 5 },
        { grp: "A", val: 10 },
        { grp: null, val: 10 },
        { grp: "B", val: 15 }
    ]);
    const res = dfInterleaved.withColumns([
        $df.col("val").rank().over("grp").alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [2, 2, 1, 1, 1, 2], "Case 20 failed: interleaved/null-key .over() rank");
});

/** 21. Multi-column .over() partitioning */
test("21. Multi-column .over() partitioning", () => {
    const dfMulti = $df.dataFrame([
        { g1: "X", g2: 1, val: 20 },
        { g1: "X", g2: 2, val: 100 },
        { g1: "X", g2: 1, val: 10 },
        { g1: "X", g2: 2, val: 50 }
    ]);
    const res = dfMulti.withColumns([
        $df.col("val").rank().over(["g1", "g2"]).alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [2, 2, 1, 1], "Case 21 failed: multi-column .over() rank");
});

/** 22. Rank after slice() and filter() */
test("22. Rank after slice() and filter()", () => {
    const dfBase = $df.dataFrame([
        { id: 1, val: 100 },
        { id: 2, val: 20 },
        { id: 3, val: 50 },
        { id: 4, val: 20 },
        { id: 5, val: 10 }
    ]);
    const res = dfBase
        .filter($df.col("val").le(50))
        .slice(0, 3)
        .withColumns([$df.col("val").rank().alias("r")])
        .toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [1, 3, 1], "Case 22 failed: rank after filter and slice");
});

/** 23. NaN, ±Infinity, and -0 handling */
test("23. NaN, ±Infinity, and -0 handling", () => {
    const dfSpecial = $df.dataFrame([
        { val: Infinity },
        { val: -Infinity },
        { val: -0 },
        { val: 0 },
        { val: 1 }
    ]);
    const res = dfSpecial.withColumns([
        $df.col("val").rank().alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [5, 1, 2, 2, 4], "Case 23 failed: ±Infinity and -0 rank");
});

/** 24. Date, BigInt, and empty/Unicode string ranking */
test("24. Date, BigInt, and empty/Unicode string ranking", () => {
    const d1 = new Date("2020-01-01T00:00:00Z");
    const d2 = new Date("2022-01-01T00:00:00Z");
    const dfDate = $df.dataFrame([{ dt: d2 }, { dt: d1 }, { dt: d2 }]);
    const resDate = dfDate.withColumns([$df.col("dt").rank().alias("r")]).toDicts() as any[];
    assertDeepEqual(resDate.map((d) => d.r), [2, 1, 2], "Case 24a failed: Date rank");

    const dfBig = $df.dataFrame([{ b: 30n }, { b: 10n }, { b: 20n }]);
    const resBig = dfBig.withColumns([$df.col("b").rank().alias("r")]).toDicts() as any[];
    assertDeepEqual(resBig.map((d) => d.r), [3, 1, 2], "Case 24b failed: BigInt rank");

    const dfUni = $df.dataFrame([{ s: "b" }, { s: "" }, { s: "a" }, { s: "é" }]);
    const resUni = dfUni.withColumns([$df.col("s").rank().alias("r")]).toDicts() as any[];
    assertDeepEqual(resUni.map((d) => d.r), [3, 1, 2, 4], "Case 24c failed: empty/Unicode string rank");
});

/** 25. TypedArray column immutability */
test("25. TypedArray column immutability", () => {
    const typed = new Float64Array([30, 10, 20, 10]);
    const snapshot = Array.from(typed);
    const dfTyped = $df.dataFrame({ val: typed });
    const res = dfTyped.withColumns([$df.col("val").rank().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [4, 1, 3, 1], "Case 25a failed: TypedArray rank");
    assertDeepEqual(Array.from(typed), snapshot, "Case 25b failed: TypedArray mutated");
});

/** 26. Reusing the same rank Expr across DataFrames of different sizes */
test("26. Reusing the same rank Expr across DataFrames of different sizes", () => {
    const rankExpr = $df.col("val").rank().alias("r");
    const dfSmall = $df.dataFrame([{ val: 2 }, { val: 1 }]);
    const dfLarge = $df.dataFrame([{ val: 5 }, { val: 2 }, { val: 5 }, { val: 1 }]);
    assertDeepEqual(
        (dfSmall.withColumns([rankExpr]).toDicts() as any[]).map((d) => d.r),
        [2, 1],
        "Case 26a failed: reused rank expr on small df"
    );
    assertDeepEqual(
        (dfLarge.withColumns([rankExpr]).toDicts() as any[]).map((d) => d.r),
        [3, 2, 3, 1],
        "Case 26b failed: reused rank expr on larger df"
    );
});

/** 27. Special column names and missing column error */
test("27. Special column names and missing column error", () => {
    const colName = "user.score (日本語)";
    const dfSpecial = $df.dataFrame([{ [colName]: 20 }, { [colName]: 10 }, { [colName]: 30 }]);
    const res = dfSpecial.withColumns([$df.col(colName).rank().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((d) => d.r), [2, 1, 3], "Case 27a failed: special column name rank");

    let threw = false;
    try {
        dfSpecial.withColumns([$df.col("does_not_exist").rank().alias("r")]);
    } catch (err: any) {
        threw = err instanceof Error && /does_not_exist/i.test(err.message);
    }
    assertEqual(threw, true, "Case 27b failed: missing column should throw mentioning column name");
});

/** 28. Large 10,000-row dataset ranking (standard and dense) */
test("28. Large 10,000-row dataset ranking (standard and dense)", () => {
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = (n - 1 - i) % 100;
    const dfBig = $df.dataFrame({ val: vals });
    const res = dfBig.withColumns([
        $df.col("val").rank().alias("r_std"),
        $df.col("val").rank({ dense: true }).alias("r_dense")
    ]).toDicts() as any[];
    assertEqual(res.length, n, "Case 28a failed: row count mismatch");
    // val=99 at i=0 is the largest value (100 rows per value 0..99)
    assertEqual(res[0].r_std, 9901, "Case 28b failed: 10k standard rank max value");
    assertEqual(res[0].r_dense, 100, "Case 28c failed: 10k dense rank max value");
    // val=0 at i=99 is the smallest value
    assertEqual(res[99].r_std, 1, "Case 28d failed: 10k standard rank min value");
    assertEqual(res[99].r_dense, 1, "Case 28e failed: 10k dense rank min value");
});

console.log("All rank tests passed!");
