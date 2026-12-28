import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/filter.test.ts...");

/** 1. Standalone expression evaluation via select */
test("1. Standalone expression evaluation via select", () => {
    const colData = [10, 20, 30, 40, 50];
    const expr = $df.col("a").filter($df.col("a").gt(25));
    const dfStandalone = $df.dataFrame({ a: colData });
    const resStandalone = dfStandalone.select([expr.alias("res")]).toDicts() as any[];
    if (resStandalone.length !== 5 || resStandalone[0].res !== null || resStandalone[1].res !== null || resStandalone[2].res !== 30 || resStandalone[3].res !== 40 || resStandalone[4].res !== 50) {
        throw new Error(`1. StandardExpr.filter standalone evaluation failed: ${JSON.stringify(resStandalone)}`);
    }
});

/** 2. Filter in select with aggregation (.sum(), .mean(), .min(), .max(), .count()) */
test("2. Filter in select with aggregation (.sum(), .mean(), .min(), .max(), .count())", () => {
    const df1 = $df.dataFrame({ a: [10, 20, 30, 40, 50] });
    const resAgg = df1.select([
        $df.col("a").filter($df.col("a").gt(25)).sum().alias("sum_gt_25"),
        $df.col("a").filter($df.col("a").lt(35)).mean().alias("mean_lt_35"),
        $df.col("a").filter($df.col("a").ge(20)).min().alias("min_ge_20"),
        $df.col("a").filter($df.col("a").le(40)).max().alias("max_le_40"),
        $df.col("a").filter($df.col("a").gt(30)).count().alias("cnt_gt_30")
    ]).toDicts() as any[];

    if (resAgg[0].sum_gt_25 !== 120 || resAgg[0].mean_lt_35 !== 20 || resAgg[0].min_ge_20 !== 20 || resAgg[0].max_le_40 !== 40 || resAgg[0].cnt_gt_30 !== 2) {
        throw new Error(`2. StandardExpr.filter in select agg failed: ${JSON.stringify(resAgg)}`);
    }
});

/** 3. Filter with nulls / isNotNull in aggregation */
test("3. Filter with nulls / isNotNull in aggregation", () => {
    const df2 = $df.dataFrame({ a: [10, null, 30, null, 50] });
    const resNullAgg = df2.select([
        $df.col("a").filter($df.col("a").isNull().not()).sum().alias("sum_clean"),
        $df.col("a").filter($df.col("a").isNull().not()).count().alias("count_clean")
    ]).toDicts() as any[];

    if (resNullAgg[0].sum_clean !== 90 || resNullAgg[0].count_clean !== 3) {
        throw new Error(`3. StandardExpr.filter isNotNull failed: ${JSON.stringify(resNullAgg)}`);
    }
});

/** 4. Filter with NaNs / isNotNan in aggregation */
test("4. Filter with NaNs / isNotNan in aggregation", () => {
    const dfNans = $df.dataFrame({ a: [10, NaN, 30, NaN, 50] });
    const resNanAgg = dfNans.select([
        $df.col("a").filter($df.col("a").isNan().not()).sum().alias("sum_no_nan"),
        $df.col("a").filter($df.col("a").isNan().not()).mean().alias("mean_no_nan")
    ]).toDicts() as any[];

    if (resNanAgg[0].sum_no_nan !== 90 || resNanAgg[0].mean_no_nan !== 30) {
        throw new Error(`4. StandardExpr.filter isNotNan failed: ${JSON.stringify(resNanAgg)}`);
    }
});

/** 5. Conditional aggregation in groupBy across multiple categories */
test("5. Conditional aggregation in groupBy across multiple categories", () => {
    const dfGroup = $df.dataFrame({
        dept: ["Sales", "Sales", "Sales", "Eng", "Eng", "Eng"],
        type: ["FT", "Contractor", "FT", "FT", "Contractor", "Contractor"],
        salary: [100, 50, 120, 200, 80, 90]
    });
    const resGroup = dfGroup.groupBy("dept").agg(
        $df.col("salary").filter($df.col("type").eq("FT")).mean().alias("avg_ft"),
        $df.col("salary").filter($df.col("type").eq("Contractor")).mean().alias("avg_contractor")
    ).toDicts() as any[];

    const salesRow = resGroup.find(r => r.dept === "Sales");
    const engRow = resGroup.find(r => r.dept === "Eng");

    if (salesRow.avg_ft !== 110 || salesRow.avg_contractor !== 50) {
        throw new Error(`5. StandardExpr.filter conditional aggregation for Sales failed: ${JSON.stringify(salesRow)}`);
    }
    if (engRow.avg_ft !== 200 || engRow.avg_contractor !== 85) {
        throw new Error(`5. StandardExpr.filter conditional aggregation for Eng failed: ${JSON.stringify(engRow)}`);
    }
});

const dfWithCol = $df.dataFrame({ val: [10, 20, 30, 40] });

/** 6. withColumns element-wise masking */
test("6. withColumns element-wise masking", () => {
    const resWithCol = dfWithCol.withColumns(
        $df.col("val").filter($df.col("val").ge(25)).alias("masked")
    ).toDicts() as any[];
    if (resWithCol[0].masked !== null || resWithCol[1].masked !== null || resWithCol[2].masked !== 30 || resWithCol[3].masked !== 40) {
        throw new Error(`6. withColumns masking failed: ${JSON.stringify(resWithCol)}`);
    }
});

/** 7. All elements match (full retention) */
test("7. All elements match (full retention)", () => {
    const resAllMatch = dfWithCol.select([
        $df.col("val").filter($df.col("val").gt(0)).sum().alias("all_sum")
    ]).toDicts() as any[];
    if (resAllMatch[0].all_sum !== 100) throw new Error("7. All match filter failed");
});

/** 8. No elements match (all nullified -> count returns 0) */
test("8. No elements match (all nullified -> count returns 0)", () => {
    const resNoMatch = dfWithCol.select([
        $df.col("val").filter($df.col("val").gt(1000)).count().alias("zero_cnt")
    ]).toDicts() as any[];
    if (resNoMatch[0].zero_cnt !== 0) throw new Error("8. No match count failed");
});

/** 9. Boolean literal predicate ($df.lit(true)) */
test("9. Boolean literal predicate ($df.lit(true))", () => {
    const resLitTrue = dfWithCol.select([
        $df.col("val").filter($df.lit(true)).sum().alias("s")
    ]).toDicts() as any[];
    if (resLitTrue[0].s !== 100) throw new Error("9. Lit true filter failed");
});

/** 10. Boolean literal predicate ($df.lit(false)) */
test("10. Boolean literal predicate ($df.lit(false))", () => {
    const resLitFalse = dfWithCol.select([
        $df.col("val").filter($df.lit(false)).count().alias("cnt")
    ]).toDicts() as any[];
    if (resLitFalse[0].cnt !== 0) throw new Error("10. Lit false filter failed");
});

/** 11. String column filtering with .str namespace */
test("11. String column filtering with .str namespace", () => {
    const dfStrings = $df.dataFrame({
        name: ["Alice", "Bob", "Alex", "Charlie", "Anna"],
        score: [85, 90, 75, 95, 80]
    });
    const resStrFilter = dfStrings.select([
        $df.col("score").filter($df.col("name").str.startsWith("A")).mean().alias("avg_a_names")
    ]).toDicts() as any[];
    // Alice (85) + Alex (75) + Anna (80) = 240 / 3 = 80
    if (resStrFilter[0].avg_a_names !== 80) throw new Error("11. String filter failed");
});

/** 12. Negative numbers filtering */
test("12. Negative numbers filtering", () => {
    const dfNeg = $df.dataFrame({ v: [-10, -5, 0, 5, 10] });
    const resNeg = dfNeg.select([
        $df.col("v").filter($df.col("v").lt(0)).sum().alias("neg_sum")
    ]).toDicts() as any[];
    if (resNeg[0].neg_sum !== -15) throw new Error("12. Negative filter failed");
});

/** 13. Zero and signed zero preservation */
test("13. Zero and signed zero preservation", () => {
    const dfZeros = $df.dataFrame({ v: [0, -0, +0, 10] });
    const resZeros = dfZeros.select([
        $df.col("v").filter($df.col("v").eq(0)).count().alias("zero_count")
    ]).toDicts() as any[];
    if (resZeros[0].zero_count !== 3) throw new Error("13. Zero count filter failed");
});

/** 14. Boolean column filtering (false !== null) */
test("14. Boolean column filtering (false !== null)", () => {
    const dfBools = $df.dataFrame({ b: [true, false, true, false, null] });
    const resBools = dfBools.select([
        $df.col("b").filter($df.col("b").eq(false)).count().alias("false_count")
    ]).toDicts() as any[];
    if (resBools[0].false_count !== 2) throw new Error("14. False boolean count failed");
});

/** 15. Empty string column filtering with implode */
test("15. Empty string column filtering with implode", () => {
    const dfEmptyStr = $df.dataFrame({ s: ["", "abc", "", "def", null] });
    const resEmptyStr = dfEmptyStr.select([
        $df.col("s").filter($df.col("s").eq("")).implode().alias("empty_str_list")
    ]).toDicts() as any[];
    if (JSON.stringify(resEmptyStr[0].empty_str_list) !== JSON.stringify(["", null, "", null, null])) {
        throw new Error("15. Empty string list failed");
    }
});

const dfMulti = $df.dataFrame({ a: [1, 2, 3, 4, 5], b: [10, 20, 30, 40, 50] });

/** 16. Multiple condition combining with .and() */
test("16. Multiple condition combining with .and()", () => {
    const resAnd = dfMulti.select([
        $df.col("b").filter($df.col("a").gt(1).and($df.col("a").lt(5))).sum().alias("b_sum")
    ]).toDicts() as any[];
    // Rows a=2,3,4 -> b=20,30,40 -> sum=90
    if (resAnd[0].b_sum !== 90) throw new Error("16. .and() filter failed");
});

/** 17. Multiple condition combining with .or() */
test("17. Multiple condition combining with .or()", () => {
    const resOr = dfMulti.select([
        $df.col("b").filter($df.col("a").eq(1).or($df.col("a").eq(5))).sum().alias("b_sum")
    ]).toDicts() as any[];
    // Rows a=1,5 -> b=10,50 -> sum=60
    if (resOr[0].b_sum !== 60) throw new Error("17. .or() filter failed");
});

/** 18. Not condition with .not() */
test("18. Not condition with .not()", () => {
    const resNot = dfMulti.select([
        $df.col("b").filter($df.col("a").eq(3).not()).sum().alias("b_sum")
    ]).toDicts() as any[];
    // Exclude a=3 (b=30) -> 150 - 30 = 120
    if (resNot[0].b_sum !== 120) throw new Error("18. .not() filter failed");
});

/** 19. Chained mathematical transformations after filter */
test("19. Chained mathematical transformations after filter", () => {
    const dfMath = $df.dataFrame({ a: [-8, 8, 27, 64] });
    const resMath = dfMath.select([
        $df.col("a").filter($df.col("a").gt(0)).cbrt().sum().alias("cbrt_sum")
    ]).toDicts() as any[];
    // a=8(cbrt=2) + 27(cbrt=3) + 64(cbrt=4) = 9
    if (Math.abs(resMath[0].cbrt_sum - 9) > 1e-6) throw new Error("19. Chained math after filter failed");
});

/** 20. Large scale 10,000 row aggregation */
test("20. Large scale 10,000 row aggregation", () => {
    const largeArr = Array.from({ length: 10000 }, (_, i) => i);
    const dfLarge = $df.dataFrame({ id: largeArr });
    const resLarge = dfLarge.select([
        $df.col("id").filter($df.col("id").ge(9000)).count().alias("count_top_1000")
    ]).toDicts() as any[];
    if (resLarge[0].count_top_1000 !== 1000) throw new Error("20. Large scale filter count failed");
});

/** 21. Imploding filtered values in groupBy */
test("21. Imploding filtered values in groupBy", () => {
    const dfEvents = $df.dataFrame({
        userId: [1, 1, 1, 2, 2],
        event: ["click", "error", "buy", "click", "error"],
        isError: [false, true, false, false, true]
    });
    const resImplode = dfEvents.groupBy("userId").agg(
        $df.col("event").filter($df.col("isError").eq(true)).implode().alias("errors")
    ).toDicts() as any[];

    const user1 = resImplode.find(r => r.userId === 1);
    const user2 = resImplode.find(r => r.userId === 2);
    if (JSON.stringify(user1.errors) !== JSON.stringify([null, "error", null]) || JSON.stringify(user2.errors) !== JSON.stringify([null, "error"])) {
        throw new Error(`21. StandardExpr.filter implode in groupBy failed: ${JSON.stringify(resImplode)}`);
    }
});

/** 22. Cumulative aggregation on filtered values (nulls skipped in cumSum) */
test("22. Cumulative aggregation on filtered values (nulls skipped in cumSum)", () => {
    const dfCum = $df.dataFrame({ val: [10, 20, 30, 40] });
    const resCum = dfCum.withColumns(
        $df.col("val").filter($df.col("val").eq(20).not()).cumSum().alias("cum_sum_no_20")
    ).toDicts() as any[];
    if (resCum[0].cum_sum_no_20 !== 10 || resCum[1].cum_sum_no_20 !== 10 || resCum[2].cum_sum_no_20 !== 40 || resCum[3].cum_sum_no_20 !== 80) {
        throw new Error(`22. Filtered cumSum failed: ${JSON.stringify(resCum)}`);
    }
});

/** 23. Edge Case: Date predicate comparison filtering */
test("23. Edge Case: Date predicate comparison filtering", () => {
    const dfDates = $df.dataFrame({
        d: [new Date("2026-01-01"), new Date("2026-06-01"), new Date("2026-12-31")],
        v: [10, 20, 30]
    });
    const resDates = dfDates.select([
        $df.col("v").filter($df.col("d").gt(new Date("2026-03-01"))).alias("res")
    ]).toDicts() as any[];
    if (resDates[0].res !== null || resDates[1].res !== 20 || resDates[2].res !== 30) {
        throw new Error("23. Date predicate comparison filtering failed");
    }
});

/** 24. Edge Case: BigInt predicate comparison filtering */
test("24. Edge Case: BigInt predicate comparison filtering", () => {
    const dfBigInts = $df.dataFrame({
        b: [10n, 20n, 30n],
        v: ["a", "b", "c"]
    });
    const resBigInts = dfBigInts.select([
        $df.col("v").filter($df.col("b").ge(20n)).alias("res")
    ]).toDicts() as any[];
    if (resBigInts[0].res !== null || resBigInts[1].res !== "b" || resBigInts[2].res !== "c") {
        throw new Error("24. BigInt predicate comparison filtering failed");
    }
});

/** 25. Edge Case: Predicate column containing NaN and null */
test("25. Edge Case: Predicate column containing NaN and null", () => {
    const dfPredicateNulls = $df.dataFrame({
        a: [NaN, 10, null, 20],
        v: [1, 2, 3, 4]
    });
    const resPredNulls = dfPredicateNulls.select([
        $df.col("v").filter($df.col("a").gt(5)).alias("res")
    ]).toDicts() as any[];
    if (resPredNulls[0].res !== null || resPredNulls[1].res !== 2 || resPredNulls[2].res !== null || resPredNulls[3].res !== 4) {
        throw new Error("25. Predicate containing NaN and null failed");
    }
});

/** 26. Edge Case: Multi-column left projection with filter */
test("26. Edge Case: Multi-column left projection with filter", () => {
    const dfMultiFilter = $df.dataFrame({
        a: [10, 20, 30],
        b: [100, 200, 300]
    });
    const resMultiFilter = dfMultiFilter.select([
        $df.col(["a", "b"]).filter($df.col("a").gt(15))
    ]).toDicts() as any[];
    if (resMultiFilter[0].a !== null || resMultiFilter[0].b !== null ||
        resMultiFilter[1].a !== 20 || resMultiFilter[1].b !== 200 ||
        resMultiFilter[2].a !== 30 || resMultiFilter[2].b !== 300) {
        throw new Error("26. Multi-column left projection with filter failed");
    }
});

/** 27. Edge Case: Chained filter expressions (.filter().filter()) */
test("27. Edge Case: Chained filter expressions (.filter().filter())", () => {
    const dfChain = $df.dataFrame({ a: [10, 20, 30] });
    const resChain = dfChain.select([
        $df.col("a").filter($df.col("a").gt(10)).filter($df.col("a").lt(30)).alias("res")
    ]).toDicts() as any[];
    if (resChain[0].res !== null || resChain[1].res !== 20 || resChain[2].res !== null) {
        throw new Error("27. Chained filter expressions failed");
    }
});

/** 28. Edge Case: Single-row DataFrame */
test("28. Edge Case: Single-row DataFrame", () => {
    const dfSingle = $df.dataFrame({ a: [10] });
    const resSingleMatch = dfSingle.select([$df.col("a").filter($df.col("a").eq(10)).alias("res")]).toDicts() as any[];
    const resSingleMismatch = dfSingle.select([$df.col("a").filter($df.col("a").eq(99)).alias("res")]).toDicts() as any[];
    if (resSingleMatch[0].res !== 10 || resSingleMismatch[0].res !== null) {
        throw new Error("28. Single-row filter failed");
    }
});

/** 29. Edge Case: Empty DataFrame */
test("29. Edge Case: Empty DataFrame", () => {
    const dfEmpty = $df.dataFrame([{ a: 1 }]).filter($df.col("a").eq(999));
    const resEmpty = dfEmpty.select([$df.col("a").filter($df.col("a").eq(1)).alias("res")]).toDicts();
    if (resEmpty.length !== 0) {
        throw new Error("29. Empty DataFrame filter failed");
    }
});


/** 30. TypedArray inputs (Int32Array, Float64Array) */
test("30. TypedArray inputs (Int32Array, Float64Array)", () => {
    const dfTyped = $df.dataFrame({
        i: new Int32Array([1, 2, 3, 4]),
        f: new Float64Array([1.5, NaN, 3.5, 4.5])
    });
    const resTyped = dfTyped.select([
        $df.col("i").filter($df.col("i").gt(2)).alias("i_f"),
        $df.col("f").filter($df.col("f").gt(2)).alias("f_f")
    ]).toDicts() as any[];
    assertDeepEqual(resTyped.map(r => r.i_f), [null, null, 3, 4], "30. Int32Array filter");
    assertDeepEqual(resTyped.map(r => r.f_f), [null, null, 3.5, 4.5], "30. Float64Array filter with NaN");
});

/** 31. Float64Array.subarray() view and backing buffer immutability */
test("31. Float64Array.subarray() view and backing buffer immutability", () => {
    const backing = new Float64Array([99, 10, 20, 30, 40, 88]);
    const view = backing.subarray(1, 5);
    const snapshot = Array.from(backing);
    const dfSub = $df.dataFrame({ v: view });
    const resSub = dfSub.select([
        $df.col("v").filter($df.col("v").ge(25)).alias("f")
    ]).toDicts() as any[];
    assertDeepEqual(resSub.map(r => r.f), [null, null, 30, 40], "31. Subarray filter result");
    assertDeepEqual(Array.from(backing), snapshot, "31. Backing buffer unmodified");
});

/** 32. 0-row DataFrame schema preservation with DataTypeRegistry */
test("32. 0-row DataFrame schema preservation with DataTypeRegistry", () => {
    const emptyTyped = $df.dataFrame({ a: [] as number[] }, { a: DataTypeRegistry.Float64 });
    const res = emptyTyped.select([$df.col("a").filter($df.col("a").gt(0))]);
    assertEqual(res.height, 0, "32. 0-row height preserved");
    assertEqual(res.schema.a, DataTypeRegistry.Float64, "32. 0-row schema preserved");
});

/** 33. slice(start, end) view with expr filter */
test("33. slice(start, end) view with expr filter", () => {
    const dfBase = $df.dataFrame({ v: [10, 20, 30, 40, 50] });
    const resSlice = dfBase.slice(1, 4).select([
        $df.col("v").filter($df.col("v").gt(25)).alias("f")
    ]).toDicts() as any[];
    assertDeepEqual(resSlice.map(r => r.f), [null, 30, 40], "33. slice(1,4) filter");
});

/** 34. Empty DataFrame.filter() result passed to expr filter */
test("34. Empty DataFrame.filter() result passed to expr filter", () => {
    const dfBase = $df.dataFrame({ v: [10, 20, 30] });
    const resEmpty = dfBase.filter($df.col("v").eq(999)).select([
        $df.col("v").filter($df.col("v").gt(0)).alias("f")
    ]);
    assertEqual(resEmpty.height, 0, "34. Empty DF filter height is 0");
});

/** 35. .over("g") with expr filter */
test("35. .over(\"g\") with expr filter", () => {
    const dfOver = $df.dataFrame({
        g: ["A", "A", "B", "B"],
        v: [10, 30, 5, 25]
    });
    const resOver = dfOver.withColumns(
        $df.col("v").filter($df.col("v").gt(15)).over("g").alias("f")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(resOver.map(r => r.f), [null, 30, null, 25], "35. over('g') filter");
});

/** 36. Interleaved & null-key .over("g") with expr filter */
test("36. Interleaved & null-key .over(\"g\") with expr filter", () => {
    const dfInter = $df.dataFrame({
        g: [null, "A", null, "A"],
        v: [1, 20, 30, 5]
    });
    const resInter = dfInter.withColumns(
        $df.col("v").filter($df.col("v").gt(10)).over("g").alias("f")
    ).toDicts() as any[];
    assertDeepEqual(resInter.map(r => r.f), [null, 20, 30, null], "36. Interleaved null-key over('g') filter");
});

/** 37. Multi-column .over(["g1", "g2"]) with expr filter */
test("37. Multi-column .over([\"g1\", \"g2\"]) with expr filter", () => {
    const dfMultiOver = $df.dataFrame({
        g1: ["A", "A", "A", "A"],
        g2: [1, 1, 2, 2],
        v: [5, 15, 25, 3]
    });
    const resMultiOver = dfMultiOver.withColumns(
        $df.col("v").filter($df.col("v").ge(15)).over(["g1", "g2"]).alias("f")
    ).toDicts() as any[];
    assertDeepEqual(resMultiOver.map(r => r.f), [null, 15, 25, null], "37. Multi-col over(['g1','g2']) filter");
});

/** 38. withColumns() overwrite existing column leaves source untouched */
test("38. withColumns() overwrite existing column leaves source untouched", () => {
    const dfSrc = $df.dataFrame({ v: [10, 20, 30] });
    const dfOut = dfSrc.withColumns($df.col("v").filter($df.col("v").gt(15)));
    assertDeepEqual(dfOut.toDicts().map((r: any) => r.v), [null, 20, 30], "38. withColumns overwrite");
    assertDeepEqual(dfSrc.toDicts().map((r: any) => r.v), [10, 20, 30], "38. Source untouched");
});

/** 39. Default unaliased column name matches source column name */
test("39. Default unaliased column name matches source column name", () => {
    const dfUnaliased = $df.dataFrame({ price: [5, 15, 25] });
    const res = dfUnaliased.select([$df.col("price").filter($df.col("price").gt(10))]);
    assertDeepEqual(res.columns, ["price"], "39. Unaliased filter preserves column name");
});

/** 40. Missing column error cites "missing" */
test("40. Missing column error cites \"missing\"", () => {
    const dfMiss = $df.dataFrame({ a: [1, 2] });
    let msg = "";
    try {
        dfMiss.select([$df.col("missing").filter($df.col("a").gt(0))]);
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.toLowerCase().includes("missing"), `40. Missing column error should cite 'missing', got: ${msg}`);
});

/** 41. Cross-DataFrame expression reuse */
test("41. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("v").filter($df.col("v").gt(10)).alias("f");
    const r1 = $df.dataFrame({ v: [5, 15] }).select([expr]).toDicts() as any[];
    const r2 = $df.dataFrame({ v: [20, 2] }).select([expr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.f), [null, 15], "41. Reuse on df1");
    assertDeepEqual(r2.map(r => r.f), [20, null], "41. Reuse on df2");
});

/** 42. Materialized source DataFrame immutability check */
test("42. Materialized source DataFrame immutability check", () => {
    const dfMat = $df.dataFrame({ v: [10, 20, 30] });
    const before = dfMat.toDicts();
    dfMat.select([$df.col("v").filter($df.col("v").gt(20))]).toDicts();
    assertDeepEqual(dfMat.toDicts(), before, "42. Source DF immutable after filter");
});

/** 43. Explicit undefined in predicate and value columns dropped under Kleene logic */
test("43. Explicit undefined in predicate and value columns dropped under Kleene logic", () => {
    const dfUndef = $df.dataFrame({
        v: [1, undefined, 3, 4],
        p: [undefined, 10, 20, null]
    });
    const resUndef = dfUndef.select([
        $df.col("v").filter($df.col("p").gt(5)).alias("f")
    ]).toDicts() as any[];
    assertDeepEqual(resUndef.map(r => r.f), [null, null, 3, null], "43. Undefined/null predicate dropped");
});

/** 44. Sparse array input with holes */
test("44. Sparse array input with holes", () => {
    const sparse = new Array<number | null>(4);
    sparse[0] = 10;
    sparse[2] = 30;
    const dfSparse = $df.dataFrame({ v: sparse });
    const resSparse = dfSparse.select([
        $df.col("v").filter($df.col("v").ge(10)).alias("f")
    ]).toDicts() as any[];
    assertDeepEqual(resSparse.map(r => r.f), [10, null, 30, null], "44. Sparse array filter");
});

/** 45. NaN, +Infinity, -Infinity, and -0 handling */
test("45. NaN, +Infinity, -Infinity, and -0 handling", () => {
    const dfSpec = $df.dataFrame({ v: [NaN, Infinity, -Infinity, -0, 5] });
    const resSpec = dfSpec.select([
        $df.col("v").filter($df.col("v").ge(0)).alias("ge0"),
        $df.col("v").filter($df.col("v").isFinite()).alias("fin")
    ]).toDicts() as any[];
    assertEqual(resSpec[0].ge0, null, "45. NaN fails ge(0)");
    assertEqual(resSpec[1].ge0, Infinity, "45. +Infinity passes ge(0)");
    assertEqual(resSpec[2].ge0, null, "45. -Infinity fails ge(0)");
    assert(Object.is(resSpec[3].ge0, -0), "45. -0 preserved on pass");
    assertEqual(resSpec[4].ge0, 5, "45. 5 passes ge(0)");
    assertEqual(resSpec[1].fin, null, "45. +Infinity fails isFinite");
    assertEqual(resSpec[2].fin, null, "45. -Infinity fails isFinite");
    assertEqual(resSpec[4].fin, 5, "45. 5 passes isFinite");
});

/** 46. Empty slice(2, 2) passed to expr filter */
test("46. Empty slice(2, 2) passed to expr filter", () => {
    const dfBase = $df.dataFrame({ v: [10, 20, 30, 40] });
    const resEmptySlice = dfBase.slice(2, 2).select([
        $df.col("v").filter($df.col("v").gt(0)).alias("f")
    ]);
    assertEqual(resEmptySlice.height, 0, "46. Empty slice(2,2) filter height is 0");
});

/** 47. 0-row DataFrame with over("g") */
test("47. 0-row DataFrame with over(\"g\")", () => {
    const dfZeroOver = $df.dataFrame({ g: [] as string[], v: [] as number[] });
    const resZeroOver = dfZeroOver.withColumns(
        $df.col("v").filter($df.col("v").gt(0)).over("g").alias("f")
    );
    assertEqual(resZeroOver.height, 0, "47. 0-row over('g') height is 0");
    assertDeepEqual(resZeroOver.columns, ["g", "v", "f"], "47. 0-row over('g') columns preserved");
});

/** 48. Distinct null, "null", and "" group keys in over("g") */
test("48. Distinct null, \"null\", and \"\" group keys in over(\"g\")", () => {
    const dfKeys = $df.dataFrame({
        g: [null, "null", "", null, "null", ""],
        v: [1, 20, 300, 10, 2, 30]
    });
    const resKeys = dfKeys.withColumns(
        $df.col("v").filter($df.col("v").ge(10)).over("g").alias("f")
    ).toDicts() as any[];
    assertDeepEqual(resKeys.map(r => r.f), [null, 20, 300, 10, null, 30], "48. null vs 'null' vs '' group keys stay distinct");
});

/** 49. Pre-alias preservation across expr filter */
test("49. Pre-alias preservation across expr filter", () => {
    const dfPre = $df.dataFrame({ raw: [5, 15, 25] });
    const resPre = dfPre.select([
        $df.col("raw").alias("renamed").filter($df.col("raw").gt(10))
    ]);
    assertDeepEqual(resPre.columns, ["renamed"], "49. Pre-alias name preserved after filter");
    assertDeepEqual(resPre.toDicts().map((r: any) => r.renamed), [null, 15, 25], "49. Pre-alias values filtered");
});

/** 50. Multiple filter() calls on the same column in one select() */
test("50. Multiple filter() calls on the same column in one select()", () => {
    const dfMultiCall = $df.dataFrame({ v: [1, 2, 3, 4] });
    const resMultiCall = dfMultiCall.select([
        $df.col("v").filter($df.col("v").gt(2)).alias("gt2"),
        $df.col("v").filter($df.col("v").le(2)).alias("le2")
    ]).toDicts() as any[];
    assertDeepEqual(resMultiCall.map(r => r.gt2), [null, null, 3, 4], "50. Multi-call gt2");
    assertDeepEqual(resMultiCall.map(r => r.le2), [1, 2, null, null], "50. Multi-call le2");
});

/** 51. Extended cross-DataFrame expression reuse with different heights */
test("51. Extended cross-DataFrame expression reuse with different heights", () => {
    const expr = $df.col("v").filter($df.col("v").ge(10)).alias("f");
    const r1 = $df.dataFrame({ v: [5, 10, 15] }).select([expr]).toDicts() as any[];
    const r2 = $df.dataFrame({ v: [20, 1, 9, 10, 100] }).select([expr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.f), [null, 10, 15], "51. Extended reuse df1");
    assertDeepEqual(r2.map(r => r.f), [20, null, null, 10, 100], "51. Extended reuse df2");
});

/** 52. Non-empty TypedArray input immutability */
test("52. Non-empty TypedArray input immutability", () => {
    const srcArr = new Int32Array([10, 20, 30, 40]);
    const snap = Array.from(srcArr);
    const dfTa = $df.dataFrame({ v: srcArr });
    const resTa = dfTa.select([$df.col("v").filter($df.col("v").gt(25)).alias("f")]).toDicts() as any[];
    assertDeepEqual(resTa.map(r => r.f), [null, null, 30, 40], "52. TypedArray filter result");
    assertDeepEqual(Array.from(srcArr), snap, "52. Non-empty TypedArray untouched");
});

console.log("Passed columnExpressions/mixins/standardExpr/filter.test.ts");
