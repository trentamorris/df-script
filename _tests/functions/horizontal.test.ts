import { $df } from "df-script";
import { assert, test } from "../testHelper";

console.log("Running functions/horizontal.test.ts...");

const df = $df.dataFrame({
    a: [1, 10, 100],
    b: [2, 20, 200],
    c: [3, 30, 300]
});

/** 1. Horizontal evaluation with sum aggregator */
test("1. Horizontal evaluation with sum aggregator", () => {
    const resSum = df.select([
        $df.horizontal("a", "b", "c").eval($df.element().sum()).alias("sum")
    ]).toDicts();

    if (resSum[0].sum !== 6) throw new Error("Row 0 sum failed: " + resSum[0].sum);
    if (resSum[1].sum !== 60) throw new Error("Row 1 sum failed: " + resSum[1].sum);
    if (resSum[2].sum !== 600) throw new Error("Row 2 sum failed: " + resSum[2].sum);
});

/** 2. Horizontal evaluation with mean aggregator */
test("2. Horizontal evaluation with mean aggregator", () => {
    const resMean = df.select([
        $df.horizontal("a", "b", "c").eval($df.element().mean()).alias("mean")
    ]).toDicts();

    if (resMean[0].mean !== 2) throw new Error("Row 0 mean failed: " + resMean[0].mean);
    if (resMean[1].mean !== 20) throw new Error("Row 1 mean failed: " + resMean[1].mean);
    if (resMean[2].mean !== 200) throw new Error("Row 2 mean failed: " + resMean[2].mean);
});

/** 3. Horizontal evaluation with boolean check (gt and all) */
test("3. Horizontal evaluation with boolean check (gt and all)", () => {
    const boolDf = $df.dataFrame({
        x: [5, -2, 10],
        y: [8, -3, -1],
        z: [1, -5, 4]
    });

    const resBool = boolDf.select([
        $df.horizontal("x", "y", "z").eval($df.element().gt(0).all()).alias("all_pos")
    ]).toDicts();

    if (resBool[0].all_pos !== true || resBool[1].all_pos !== false || resBool[2].all_pos !== false) {
        throw new Error("Horizontal boolean all() failed");
    }
});

/** 4. Horizontal evaluation with boolean check (gt and any) */
test("4. Horizontal evaluation with boolean check (gt and any)", () => {
    const boolDf = $df.dataFrame({
        x: [5, -2, 10],
        y: [8, -3, -1],
        z: [1, -5, 4]
    });

    const resBool = boolDf.select([
        $df.horizontal("x", "y", "z").eval($df.element().gt(0).any()).alias("any_pos")
    ]).toDicts();

    if (resBool[0].any_pos !== true || resBool[1].any_pos !== false || resBool[2].any_pos !== true) {
        throw new Error("Horizontal boolean any() failed");
    }
});

/** 5. Raw array chaining via .arr.min() */
test("5. Raw array chaining via .arr.min()", () => {
    const resArr = df.select([
        $df.horizontal("a", "b", "c").arr.min().alias("min_val")
    ]).toDicts();

    if (resArr[0].min_val !== 1 || resArr[1].min_val !== 10 || resArr[2].min_val !== 100) {
        throw new Error("Horizontal .arr.min() failed");
    }
});

/** 6. Raw array chaining via .arr.max() */
test("6. Raw array chaining via .arr.max()", () => {
    const resArr = df.select([
        $df.horizontal("a", "b", "c").arr.max().alias("max_val")
    ]).toDicts();

    if (resArr[0].max_val !== 3 || resArr[1].max_val !== 30 || resArr[2].max_val !== 300) {
        throw new Error("Horizontal .arr.max() failed");
    }
});

/** 7. Direct .min() forwarded automatically via Proxy without typing .arr */
test("7. Direct .min() forwarded automatically via Proxy without typing .arr", () => {
    const resDirect = df.select([
        $df.horizontal("a", "b", "c").min().alias("min_val")
    ]).toDicts();

    if (resDirect[0].min_val !== 1 || resDirect[1].min_val !== 10 || resDirect[2].min_val !== 100) {
        throw new Error("Direct horizontal .min() failed");
    }
});

/** 8. Direct .max() forwarded automatically via Proxy without typing .arr */
test("8. Direct .max() forwarded automatically via Proxy without typing .arr", () => {
    const resDirect = df.select([
        $df.horizontal("a", "b", "c").max().alias("max_val")
    ]).toDicts();

    if (resDirect[0].max_val !== 3 || resDirect[1].max_val !== 30 || resDirect[2].max_val !== 300) {
        throw new Error("Direct horizontal .max() failed");
    }
});

/** 9. Direct .sum() forwarded automatically via Proxy without typing .arr */
test("9. Direct .sum() forwarded automatically via Proxy without typing .arr", () => {
    const resDirect = df.select([
        $df.horizontal("a", "b", "c").sum().alias("sum_val")
    ]).toDicts();

    if (resDirect[0].sum_val !== 6 || resDirect[1].sum_val !== 60 || resDirect[2].sum_val !== 600) {
        throw new Error("Direct horizontal .sum() failed");
    }
});

/** 10. Direct .mean() forwarded automatically via Proxy without typing .arr */
test("10. Direct .mean() forwarded automatically via Proxy without typing .arr", () => {
    const resDirect = df.select([
        $df.horizontal("a", "b", "c").mean().alias("mean_val")
    ]).toDicts();

    if (resDirect[0].mean_val !== 2 || resDirect[1].mean_val !== 20 || resDirect[2].mean_val !== 200) {
        throw new Error("Direct horizontal .mean() failed");
    }
});

/** 11. Array arguments and selectors ($df.all()) */
test("11. Array arguments and selectors ($df.all())", () => {
    const resAll = df.select([
        $df.horizontal($df.all()).eval($df.element().sum()).alias("all_sum")
    ]).toDicts();

    if (resAll[0].all_sum !== 6 || resAll[1].all_sum !== 60 || resAll[2].all_sum !== 600) {
        throw new Error("Horizontal with $df.all() failed");
    }
});

/** 12. Regex column selection */
test("12. Regex column selection", () => {
    const resRegex = df.select([
        $df.horizontal([/^[ab]$/]).eval($df.element().sum()).alias("ab_sum")
    ]).toDicts();

    if (resRegex[0].ab_sum !== 3 || resRegex[1].ab_sum !== 30 || resRegex[2].ab_sum !== 300) {
        throw new Error("Horizontal with regex failed");
    }
});

/** 13. Single column input (wraps each row in 1-element array) */
test("13. Single column input (wraps each row in 1-element array)", () => {
    const resSingle = df.select([
        $df.horizontal("a").alias("single_arr")
    ]).toDicts();
    if (!Array.isArray(resSingle[0].single_arr) || resSingle[0].single_arr.length !== 1 || resSingle[0].single_arr[0] !== 1) {
        throw new Error("Single column horizontal failed");
    }
});

/** 14. Empty dataframe / 0 rows */
test("14. Empty dataframe / 0 rows", () => {
    const emptyDf = $df.dataFrame({
        a: [] as number[],
        b: [] as number[]
    });
    const resEmpty = emptyDf.select([
        $df.horizontal("a", "b").eval($df.element().sum()).alias("sum")
    ]).toDicts();
    if (resEmpty.length !== 0) {
        throw new Error("Empty dataframe horizontal failed");
    }
});

/** 15. Null and undefined raw array preservation */
test("15. Null and undefined raw array preservation", () => {
    const nullDf = $df.dataFrame({
        a: [1, null, undefined, 4],
        b: [null, 2, undefined, 5]
    });
    const resNull = nullDf.select([
        $df.horizontal("a", "b").alias("raw")
    ]).toDicts();

    if (resNull[0].raw[0] !== 1 || resNull[0].raw[1] !== null) throw new Error("Null raw row 0 failed");
    if (resNull[1].raw[0] !== null || resNull[1].raw[1] !== 2) throw new Error("Null raw row 1 failed");
});

/** 16. Null and undefined handling in .arr.sum() */
test("16. Null and undefined handling in .arr.sum()", () => {
    const nullDf = $df.dataFrame({
        a: [1, null, undefined, 4],
        b: [null, 2, undefined, 5]
    });
    const resNull = nullDf.select([
        $df.horizontal("a", "b").arr.sum().alias("sum")
    ]).toDicts();

    if (resNull[3].sum !== 9) throw new Error("Null sum row 3 failed");
});

/** 17. Mixed literals and column expressions */
test("17. Mixed literals and column expressions", () => {
    const resLit = df.select([
        $df.horizontal("a", $df.lit(100), "b").eval($df.element().sum()).alias("mixed_sum")
    ]).toDicts();
    if (resLit[0].mixed_sum !== 103) throw new Error("Mixed literal horizontal row 0 failed: " + resLit[0].mixed_sum);
    if (resLit[1].mixed_sum !== 130) throw new Error("Mixed literal horizontal row 1 failed: " + resLit[1].mixed_sum);
});

/** 18. Excluding columns with $df.exclude() */
test("18. Excluding columns with $df.exclude()", () => {
    const resExclude = df.select([
        $df.horizontal($df.exclude("c")).eval($df.element().sum()).alias("no_c_sum")
    ]).toDicts();
    if (resExclude[0].no_c_sum !== 3) throw new Error("Exclude horizontal row 0 failed");
});

/** 19. Non-aggregating element-wise transformation returning arrays */
test("19. Non-aggregating element-wise transformation returning arrays", () => {
    const resTransform = df.select([
        $df.horizontal("a", "b").eval($df.element().mul(2)).alias("doubled")
    ]).toDicts();
    if (resTransform[0].doubled[0] !== 2 || resTransform[0].doubled[1] !== 4) {
        throw new Error("Element-wise transform failed");
    }
});

/** 20. Mixed string/numeric data (array coerces to common Utf8 array type) */
test("20. Mixed string/numeric data (array coerces to common Utf8 array type)", () => {
    const mixedTypeDf = $df.dataFrame({
        name: ["Alice", "Bob"],
        code: ["A1", "B2"],
        city: ["NYC", "LA"]
    });
    const resMixed = mixedTypeDf.select([
        $df.horizontal("name", "code", "city").alias("str_arr")
    ]).toDicts();
    if (resMixed[0].str_arr[0] !== "Alice" || resMixed[0].str_arr[1] !== "A1" || resMixed[0].str_arr[2] !== "NYC") {
        throw new Error("Mixed string array failed");
    }
});

const dfEdge = $df.dataFrame({ a: [1, 2, null], b: [10, null, 30], c: [100, 200, 300] });

/** 21. Horizontal sum across columns with nulls */
test("21. Horizontal sum across columns with nulls", () => {
    const r1 = dfEdge.select($df.horizontal("a", "b").sum().alias("s")).toDicts() as any[];
    assert(r1[0].s === 11 && r1[1].s === 2 && r1[2].s === 30, "1: Horizontal sum with nulls failed");
});

/** 22. Horizontal min with nulls */
test("22. Horizontal min with nulls", () => {
    const r2 = dfEdge.select($df.horizontal("a", "b", "c").min().alias("mn")).toDicts() as any[];
    assert(r2[0].mn === 1 && r2[1].mn === 2, "2: Horizontal min failed");
});

/** 23. Horizontal max with nulls */
test("23. Horizontal max with nulls", () => {
    const r2 = dfEdge.select($df.horizontal("a", "b", "c").max().alias("mx")).toDicts() as any[];
    assert(r2[0].mx === 100 && r2[1].mx === 200, "2: Horizontal max failed");
});

/** 24. Horizontal mean */
test("24. Horizontal mean", () => {
    const r3 = dfEdge.select($df.horizontal("a", "b").mean().alias("m")).toDicts() as any[];
    assert(r3[0].m === 5.5 && r3[1].m === 2 && r3[2].m === 30, "3: Horizontal mean failed");
});

/** 25. Array argument syntax $df.horizontal(["a", "b"]) */
test("25. Array argument syntax $df.horizontal([\"a\", \"b\"])", () => {
    const r4 = dfEdge.select($df.horizontal(["a", "b"]).sum().alias("s")).toDicts() as any[];
    assert(r4[0].s === 11, "4: Array arg syntax failed");
});

/** 26. Selector syntax $df.horizontal($df.all()) */
test("26. Selector syntax $df.horizontal($df.all())", () => {
    const r5 = dfEdge.select($df.horizontal($df.all()).sum().alias("s")).toDicts() as any[];
    assert(r5[0].s === 111 && r5[1].s === 202 && r5[2].s === 330, "5: Selector $df.all() failed");
});

/** 27. Horizontal eval with $df.element() */
test("27. Horizontal eval with $df.element()", () => {
    const r6 = dfEdge.select($df.horizontal("a", "c").eval($df.element<number>().mul(2)).alias("e")).toDicts() as any[];
    assert(JSON.stringify(r6[0].e) === "[2,200]", "6: Horizontal eval failed");
});

/** 28. Horizontal with literal expression */
test("28. Horizontal with literal expression", () => {
    const r7 = dfEdge.select($df.horizontal("a", $df.lit(5)).sum().alias("s")).toDicts() as any[];
    assert(r7[0].s === 6 && r7[2].s === 5, "7: Horizontal with lit() failed");
});

/** 29. Horizontal on all-null row */
test("29. Horizontal on all-null row", () => {
    const dfAllNull = $df.dataFrame({ a: [null], b: [null] });
    const r8 = dfAllNull.select($df.horizontal("a", "b").min().alias("mn")).toDicts() as any[];
    assert(r8[0].mn === null, "8: All-null row horizontal min should be null");
});

/** 30. Horizontal on 0-row DataFrame */
test("30. Horizontal on 0-row DataFrame", () => {
    const dfEmpty = $df.dataFrame({ a: [], b: [] });
    const r9 = dfEmpty.select($df.horizontal("a", "b").sum().alias("s"));
    assert(r9.height === 0 && r9.width === 1, "9: 0-row DataFrame horizontal failed");
});

/** 31. Single column horizontal sum */
test("31. Single column horizontal sum", () => {
    const r10 = dfEdge.select($df.horizontal("c").sum().alias("s")).toDicts() as any[];
    assert(r10[0].s === 100 && r10[2].s === 300, "10: Single column horizontal failed");
});
