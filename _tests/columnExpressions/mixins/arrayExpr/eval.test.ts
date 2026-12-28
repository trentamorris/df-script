import { $df } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/eval.test.ts...");

/** 1. Evaluate element-wise expression over arrays */
test("1. Evaluate element-wise expression over arrays", () => {
    const df = $df.dataFrame([
        { numbers: [1, 2, 3] },
        { numbers: [10, 20] },
        { numbers: null }
    ]);

    const res = df.select([
        $df.col("numbers").arr.eval($df.element().mul(2)).alias("doubled")
    ]).toDicts() as any[];

    assertDeepEqual(res[0].doubled, [2, 4, 6], "row 0");
    assertDeepEqual(res[1].doubled, [20, 40], "row 1");
    assertDeepEqual(res[2].doubled, null, "row 2");
});

/** 2. Composite expression with aggregation on RHS: element().sub(element().mean()) */
test("2. Composite expression with aggregation on RHS: element().sub(element().mean())", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [10, 20]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().sub($df.element().mean())).alias("centered")
    ).toDicts() as any[];

    assertDeepEqual(res[0].centered, [-1, 0, 1], "row 0");
    assertDeepEqual(res[1].centered, [-5, 5], "row 1");
});

/** 3. Outer column reference inside .arr.eval */
test("3. Outer column reference inside .arr.eval", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [10, 20]], b: [100, 200] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().add($df.col("b"))).alias("res")
    ).toDicts() as any[];

    assertDeepEqual(res[0].res, [101, 102, 103], "row 0");
    assertDeepEqual(res[1].res, [210, 220], "row 1");
});

/** 4. Post-aggregation binary op referencing another aggregation */
test("4. Post-aggregation binary op referencing another aggregation", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().sum().add($df.element().max())).alias("res")
    ).toDicts() as any[];

    assertDeepEqual(res[0].res, [9], "row 0");
    assertDeepEqual(res[1].res, [14], "row 1");
});

/** 5. Chained pre-agg + agg + post-agg ops */
test("5. Chained pre-agg + agg + post-agg ops", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().mul(2).sum().add(10)).alias("res")
    ).toDicts() as any[];

    assertDeepEqual(res[0].res, [22], "row 0");
    assertDeepEqual(res[1].res, [28], "row 1");
});

/** 6. Empty array, null cell, and array containing nulls */
test("6. Empty array, null cell, and array containing nulls", () => {
    const df = $df.dataFrame({ a: [[], null, [1, null, 3]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().sum()).alias("sum_eval"),
        $df.col("a").arr.eval($df.element().mul(2)).alias("mul_eval")
    ).toDicts() as any[];

    assertDeepEqual(res[0].sum_eval, [0], "empty sum");
    assertDeepEqual(res[1].sum_eval, null, "null sum");
    assertDeepEqual(res[2].sum_eval, [4], "inner null sum");
    assertDeepEqual(res[0].mul_eval, [], "empty mul");
    assertDeepEqual(res[1].mul_eval, null, "null mul");
    assertDeepEqual(res[2].mul_eval, [2, null, 6], "inner null mul");
});

/** 7. Nested 2D/3D jagged .arr.eval (element-wise & global agg) */
test("7. Nested 2D/3D jagged .arr.eval (element-wise & global agg)", () => {
    const df = $df.dataFrame({
        a: [
            [[1, 2], [], null, [3, 4, 5]],
            [],
            null,
            [[], [-10, 0, 10]]
        ]
    });
    const res = df.withColumns(
        $df.col("a").arr.eval(
            $df.element().arr.eval($df.element().mul(2).add(1))
        ).alias("nested_2d"),
        $df.col("a").arr.eval(
            $df.element().arr.eval($df.element().sum())
        ).alias("nested_sums")
    ).toDicts() as any[];

    assertDeepEqual(res[0].nested_2d, [[3, 5], [], null, [7, 9, 11]], "nested_2d row 0");
    assertDeepEqual(res[1].nested_2d, [], "nested_2d row 1");
    assertDeepEqual(res[2].nested_2d, null, "nested_2d row 2");
    assertDeepEqual(res[3].nested_2d, [[], [-19, 1, 21]], "nested_2d row 3");

    assertDeepEqual(res[0].nested_sums, [[3], [0], null, [12]], "nested_sums row 0");
    assertDeepEqual(res[1].nested_sums, [], "nested_sums row 1");
    assertDeepEqual(res[2].nested_sums, null, "nested_sums row 2");
    assertDeepEqual(res[3].nested_sums, [[0], [0]], "nested_sums row 3");
});

/** 8. Window expression inside .arr.eval */
test("8. Window expression inside .arr.eval", () => {
    const df = $df.dataFrame({ a: [[1, 2, 1], [4, 5]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().mul(2).sum().over($df.element())).alias("win")
    ).toDicts() as any[];

    assertDeepEqual(res[0].win, [4, 4, 4], "row 0");
    assertDeepEqual(res[1].win, [8, 10], "row 1");
});

/** 9. TypedArrays & JS arrays */
test("9. TypedArrays & JS arrays", () => {
    const dfI32 = $df.dataFrame({ a: [new Int32Array([-3, 0, 7, 2]), new Int32Array([])] });
    const resI32 = dfI32.withColumns(
        $df.col("a").arr.sort({ descending: true }).alias("desc_sorted"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(0))).alias("gt_zero"),
        $df.col("a").arr.eval($df.element().add(1)).alias("plus_one"),
        $df.col("a").arr.eval($df.element().sum()).alias("sum_wrapped")
    ).toDicts() as any[];

    assertDeepEqual(Array.from(resI32[0].desc_sorted), [7, 2, 0, -3], "int32 desc_sorted");
    assertDeepEqual(Array.from(resI32[0].gt_zero), [7, 2], "int32 gt_zero");
    assertDeepEqual(Array.from(resI32[0].plus_one), [-2, 1, 8, 3], "int32 plus_one");
    assertDeepEqual(resI32[0].sum_wrapped, [6], "int32 sum_wrapped");
    assertDeepEqual(Array.from(resI32[1].desc_sorted), [], "empty int32 desc_sorted");
    assertDeepEqual(Array.from(resI32[1].gt_zero), [], "empty int32 gt_zero");
    assertDeepEqual(Array.from(resI32[1].plus_one), [], "empty int32 plus_one");
    assertDeepEqual(resI32[1].sum_wrapped, [0], "empty int32 sum_wrapped");

    const dfU16 = $df.dataFrame({ a: [new Uint16Array([0, 255, 128])] });
    const resU16 = dfU16.withColumns(
        $df.col("a").arr.sort({ descending: true }).alias("desc_sorted"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(0))).alias("gt_zero"),
        $df.col("a").arr.eval($df.element().add(1)).alias("plus_one"),
        $df.col("a").arr.eval($df.element().sum()).alias("sum_wrapped")
    ).toDicts() as any[];

    assertDeepEqual(Array.from(resU16[0].desc_sorted), [255, 128, 0], "uint16 desc_sorted");
    assertDeepEqual(Array.from(resU16[0].gt_zero), [255, 128], "uint16 gt_zero");
    assertDeepEqual(Array.from(resU16[0].plus_one), [1, 256, 129], "uint16 plus_one");
    assertDeepEqual(resU16[0].sum_wrapped, [383], "uint16 sum_wrapped");

    const dfF64 = $df.dataFrame({ a: [new Float64Array([NaN, -Infinity, -0, 0, Infinity, 1.5])] });
    const resF64 = dfF64.withColumns(
        $df.col("a").arr.sort({ descending: true }).alias("desc_sorted"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(0))).alias("gt_zero")
    ).toDicts() as any[];

    if (!Number.isNaN(resF64[0].desc_sorted[resF64[0].desc_sorted.length - 1])) {
        throw new Error("Expected NaN last in Float64Array desc_sorted");
    }
    assertDeepEqual(Array.from(resF64[0].gt_zero), [Infinity, 1.5], "float64 gt_zero");

    const dfMixed = $df.dataFrame({ a: [[10, -5, null, undefined]] });
    const resMixed = dfMixed.withColumns(
        $df.col("a").arr.eval($df.element().filter($df.element().gt(0))).alias("gt_zero"),
        $df.col("a").arr.eval($df.element().sum()).alias("sum_wrapped")
    ).toDicts() as any[];

    assertDeepEqual(resMixed[0].gt_zero, [10], "mixed null/undef gt_zero");
    assertDeepEqual(resMixed[0].sum_wrapped, [5], "mixed null/undef sum_wrapped");
});

/** 10. Weird scalars, all-null arrays & empty outer DataFrame */
test("10. Weird scalars, all-null arrays & empty outer DataFrame", () => {
    const df = $df.dataFrame({
        a: [
            [null, undefined, NaN, Infinity, -Infinity, -0, 0, NaN],
            [null, null, null],
            [],
            null,
            undefined
        ]
    });
    const res = df.withColumns(
        $df.col("a").arr.unique().alias("uniq"),
        $df.col("a").arr.eval($df.element().filter($df.element().isNull().not())).alias("no_nulls"),
        $df.col("a").arr.sort({ nullsLast: false }).alias("nulls_first"),
        $df.col("a").arr.eval($df.element().mean()).alias("mean_wrapped")
    ).toDicts() as any[];

    if (!Array.isArray(res[0].uniq)) throw new Error("Expected uniq array");
    if (res[0].uniq.length >= 8) throw new Error("Expected duplicates deduplicated in uniq");
    if (!Array.isArray(res[0].no_nulls)) throw new Error("Expected no_nulls array");
    if (res[0].no_nulls.some((v: any) => v === null || v === undefined)) throw new Error("Expected nulls stripped in row 0");
    if (res[0].nulls_first[0] !== null && res[0].nulls_first[0] !== undefined) throw new Error("Expected null first in nulls_first");
    assertDeepEqual(res[1].no_nulls, [], "all-null dropNulls");
    assertDeepEqual(res[2].no_nulls, [], "empty dropNulls");
    assertDeepEqual(res[3].no_nulls, null, "null row");
    assertDeepEqual(res[4].no_nulls, null, "undefined row");
    assertDeepEqual(res[1].mean_wrapped, [null], "all-null mean");

    const emptyDf = $df.dataFrame({ a: [] as number[][] });
    const emptyRes = emptyDf.withColumns(
        $df.col("a").arr.eval($df.element().mul(10)).alias("scaled")
    ).toDicts() as any[];
    assertDeepEqual(emptyRes, [], "empty df");
});

/** 11. Chained length-changing & reordering ops inside eval */
test("11. Chained length-changing & reordering ops inside eval", () => {
    const df = $df.dataFrame({
        a: [[5, null, 2, 5, 1, 9, 2, 8], [1], [], [null, null]]
    });
    const res = df.withColumns(
        $df.col("a")
            .arr.eval($df.element().filter($df.element().isNull().not()))
            .arr.unique()
            .arr.eval($df.element().filter($df.element().gt(1)))
            .arr.sort({ descending: true })
            .arr.slice(0, 2)
            .alias("pipeline")
    ).toDicts() as any[];

    assertDeepEqual(res[0].pipeline, [9, 8], "row 0");
    assertDeepEqual(res[1].pipeline, [], "row 1");
    assertDeepEqual(res[2].pipeline, [], "row 2");
    assertDeepEqual(res[3].pipeline, [], "row 3");
});

/** 12. Namespaced .str.* ops inside eval + chained .arr.* after eval */
{
    const strDf = $df.dataFrame({
        s: [["  alpha ", "", null, "BETA", "alpha"], [], null]
    });
    const res = strDf.withColumns(
        $df.col("s")
            .arr.eval($df.element().str.trim().str.toLowerCase())
            .arr.unique()
            .arr.sort()
            .arr.join("|", { ignoreNulls: true })
            .alias("normalized")
    ).toDicts() as any[];

    assertDeepEqual(res[0].normalized, "alpha|beta", "row 0");
    assertDeepEqual(res[1].normalized, "", "row 1");
    assertDeepEqual(res[2].normalized, null, "row 2");
}

/** 13. Namespaced .dt.* ops inside eval + chained .arr.* after eval */
{
    const dtDf = $df.dataFrame({
        d: [
            [new Date("2025-01-15T00:00:00Z"), null, new Date("2024-12-31T00:00:00Z")],
            []
        ]
    });
    const res = dtDf.withColumns(
        $df.col("d")
            .arr.eval($df.element().dt.year())
            .arr.sort()
            .alias("years_sorted"),
        $df.col("d")
            .arr.eval($df.element().dt.year())
            .arr.sort()
            .arr.len()
            .alias("year_count")
    ).toDicts() as any[];

    assertDeepEqual(res[0].years_sorted, [2024, 2025, null], "row 0 years_sorted");
    assertDeepEqual(res[1].years_sorted, [], "row 1 years_sorted");
    assertDeepEqual(res[0].year_count, 3, "row 0");
    assertDeepEqual(res[1].year_count, 0, "row 1");
}

/** 14. Non-array cell values return null */
test("14. Non-array cell values return null", () => {
    const df = $df.dataFrame({
        num: [42],
        str: ["hello"],
        bool: [true],
        obj: [{ x: 1 }]
    });
    const res = df.withColumns(
        $df.col("num").arr.eval($df.element().mul(2)).alias("num_out"),
        $df.col("str").arr.eval($df.element().mul(2)).alias("str_out"),
        $df.col("bool").arr.eval($df.element().mul(2)).alias("bool_out"),
        $df.col("obj").arr.eval($df.element().mul(2)).alias("obj_out")
    ).toDicts() as any[];

    assertDeepEqual(res[0].num_out, null, "number cell");
    assertDeepEqual(res[0].str_out, null, "string cell");
    assertDeepEqual(res[0].bool_out, null, "boolean cell");
    assertDeepEqual(res[0].obj_out, null, "object cell");
});

/** 15. Sparse arrays with holes */
test("15. Sparse arrays with holes", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 3];
    const df = $df.dataFrame({ a: [sparse, new Array(3)] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().mul(2)).alias("doubled"),
        $df.col("a").arr.eval($df.element().sum()).alias("sum_wrapped")
    ).toDicts() as any[];

    assertDeepEqual(res[0].sum_wrapped, [4], "sparse sum");
    assertDeepEqual(res[1].sum_wrapped, [null], "all-hole sum");
    if (res[0].doubled.length !== 3 || res[0].doubled[0] !== 2 || res[0].doubled[2] !== 6) {
        throw new Error("Expected sparse doubled length 3 with [2, _, 6]");
    }
});

/** 16. Immutability of input arrays and TypedArrays */
test("16. Immutability of input arrays and TypedArrays", () => {
    const origArr = [3, 1, 2];
    const origTyped = new Int32Array([5, 10, 15]);
    const df = $df.dataFrame({ a: [origArr, origTyped] });
    df.withColumns(
        $df.col("a").arr.eval($df.element().mul(10)).alias("scaled"),
        $df.col("a").arr.eval($df.element().reverse()).alias("rev"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(5))).alias("filtered")
    ).toDicts();

    assertDeepEqual(origArr, [3, 1, 2], "origArr unmutated");
    assertDeepEqual(Array.from(origTyped), [5, 10, 15], "origTyped unmutated");
});

/** 17. Outer column in post-agg, null/NaN outer values, and nested 2D outer column */
test("17. Outer column in post-agg, null/NaN outer values, and nested 2D outer column", () => {
    const df = $df.dataFrame({
        a: [[1, 2, 3], [10, 20], [5, 6]],
        b: [100, null, NaN]
    });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().sum().add($df.col("b"))).alias("sum_plus_b"),
        $df.col("a").arr.eval($df.element().add($df.col("b"))).alias("elem_plus_b")
    ).toDicts() as any[];

    assertDeepEqual(res[0].sum_plus_b, [106], "row 0 sum_plus_b");
    assertDeepEqual(res[1].sum_plus_b, [null], "row 1 null b");
    if (!Number.isNaN(res[2].sum_plus_b[0])) throw new Error("Expected NaN for row 2 sum_plus_b");
    assertDeepEqual(res[0].elem_plus_b, [101, 102, 103], "row 0 elem_plus_b");
    assertDeepEqual(res[1].elem_plus_b, [null, null], "row 1 null elem_plus_b");

    const nestedDf = $df.dataFrame({
        m: [[[1, 2], [3, 4]], [[10]]],
        k: [100, 200]
    });
    const nestedRes = nestedDf.withColumns(
        $df.col("m").arr.eval(
            $df.element().arr.eval($df.element().add($df.col("k")))
        ).alias("nested_k")
    ).toDicts() as any[];
    assertDeepEqual(nestedRes[0].nested_k, [[101, 102], [103, 104]], "nested outer col row 0");
    assertDeepEqual(nestedRes[1].nested_k, [[210]], "nested outer col row 1");
});

/** 18. Global aggregations (min, max, count, first, last) */
test("18. Global aggregations (min, max, count, first, last)", () => {
    const df = $df.dataFrame({ a: [[4, 1, 9, 2], [], [null, 5]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().min()).alias("mn"),
        $df.col("a").arr.eval($df.element().max()).alias("mx"),
        $df.col("a").arr.eval($df.element().count()).alias("cnt"),
        $df.col("a").arr.eval($df.element().first()).alias("fst"),
        $df.col("a").arr.eval($df.element().last()).alias("lst")
    ).toDicts() as any[];

    assertDeepEqual(res[0].mn, [1], "row 0 min");
    assertDeepEqual(res[0].mx, [9], "row 0 max");
    assertDeepEqual(res[0].cnt, [4], "row 0 count");
    assertDeepEqual(res[0].fst, [4], "row 0 first");
    assertDeepEqual(res[0].lst, [2], "row 0 last");
    assertDeepEqual(res[1].mn, [null], "empty min");
    assertDeepEqual(res[1].mx, [null], "empty max");
    assertDeepEqual(res[1].cnt, [0], "empty count");
    assertDeepEqual(res[2].mn, [5], "row 2 min");
    assertDeepEqual(res[2].mx, [5], "row 2 max");
});

/** 19. Non-element() literal sub-expression */
test("19. Non-element() literal sub-expression", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [], null] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.lit(7)).alias("lit_eval")
    ).toDicts() as any[];

    assertDeepEqual(res[0].lit_eval, [7, 7, 7], "lit on non-empty");
    assertDeepEqual(res[1].lit_eval, [], "lit on empty");
    assertDeepEqual(res[2].lit_eval, null, "lit on null");
});

/** 20. Back-to-back .arr.eval chaining & sibling isolation */
test("20. Back-to-back .arr.eval chaining & sibling isolation", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
    const res = df.withColumns(
        $df.col("a")
            .arr.eval($df.element().add(1))
            .arr.eval($df.element().mul(10))
            .alias("chained"),
        $df.col("a")
            .arr.eval($df.element().sub(1))
            .alias("sibling")
    ).toDicts() as any[];

    assertDeepEqual(res[0].chained, [20, 30, 40], "row 0 chained");
    assertDeepEqual(res[1].chained, [50, 60], "row 1 chained");
    assertDeepEqual(res[0].sibling, [0, 1, 2], "row 0 sibling");
    assertDeepEqual(res[1].sibling, [3, 4], "row 1 sibling");
});

/** 21. Execution contexts: filter and groupBy().agg() */
test("21. Execution contexts: filter and groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 2], [10, 20], [3, 4]]
    });
    const filtered = df.filter(
        $df.col("a").arr.eval($df.element().sum()).arr.first().gt(10)
    ).toDicts() as any[];

    assertDeepEqual(filtered.length, 1, "filter count");
    assertDeepEqual(filtered[0].a, [10, 20], "filter row");

    const grouped = df.groupBy("g").agg(
        $df.col("a").arr.eval($df.element().sum()).arr.first().sum().alias("group_sum")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grouped, [{ g: "x", group_sum: 33 }, { g: "y", group_sum: 7 }], "groupBy agg");
});

/** 22. Boolean element arrays */
test("22. Boolean element arrays", () => {
    const df = $df.dataFrame({ b: [[true, false, true], [false, false], [], null] });
    const res = df.withColumns(
        $df.col("b").arr.eval($df.element().not()).alias("negated")
    ).toDicts() as any[];

    assertDeepEqual(res[0].negated, [false, true, false], "row 0 negated");
    assertDeepEqual(res[1].negated, [true, true], "row 1 negated");
    assertDeepEqual(res[2].negated, [], "row 2 empty");
    assertDeepEqual(res[3].negated, null, "row 3 null");
});

/** 23. Global agg + post-agg (and outer column) on empty array */
test("23. Global agg + post-agg (and outer column) on empty array", () => {
    const df = $df.dataFrame({
        a: [[], [], [1, 2]],
        b: [100, null, 10]
    });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().sum().add(10)).alias("sum_plus_10"),
        $df.col("a").arr.eval($df.element().sum().add($df.col("b"))).alias("sum_plus_b")
    ).toDicts() as any[];

    assertDeepEqual(res[0].sum_plus_10, [10], "empty sum+10");
    assertDeepEqual(res[1].sum_plus_10, [10], "empty sum+10 row 1");
    assertDeepEqual(res[2].sum_plus_10, [13], "non-empty sum+10");
    assertDeepEqual(res[0].sum_plus_b, [100], "empty sum+b");
    assertDeepEqual(res[1].sum_plus_b, [null], "empty sum+null b");
    assertDeepEqual(res[2].sum_plus_b, [13], "non-empty sum+b");
});

/** 24. Non-agg element-wise op with outer column on empty array */
test("24. Non-agg element-wise op with outer column on empty array", () => {
    const df = $df.dataFrame({ a: [[], [1, 2]], b: [100, 200] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().add($df.col("b"))).alias("out")
    ).toDicts() as any[];

    assertDeepEqual(res[0].out, [], "empty elem+b");
    assertDeepEqual(res[1].out, [201, 202], "non-empty elem+b");
});

/** 25. Statistical global aggs on empty and single-element arrays */
test("25. Statistical global aggs on empty and single-element arrays", () => {
    const df = $df.dataFrame({ a: [[], [5], [2, 4, 6]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().mean()).alias("mn"),
        $df.col("a").arr.eval($df.element().median()).alias("med"),
        $df.col("a").arr.eval($df.element().std()).alias("s"),
        $df.col("a").arr.eval($df.element().variance()).alias("v")
    ).toDicts() as any[];

    assertDeepEqual(res[0].mn, [null], "empty mean");
    assertDeepEqual(res[0].med, [null], "empty median");
    assertDeepEqual(res[0].s, [0], "empty std");
    assertDeepEqual(res[0].v, [0], "empty variance");
    assertDeepEqual(res[1].mn, [5], "single mean");
    assertDeepEqual(res[1].med, [5], "single median");
    assertDeepEqual(res[2].mn, [4], "row 2 mean");
    assertDeepEqual(res[2].med, [4], "row 2 median");
});

/** 26. Pre-agg + agg (and post-agg) on empty array */
test("26. Pre-agg + agg (and post-agg) on empty array", () => {
    const df = $df.dataFrame({ a: [[], [1, 2, 3]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().mul(2).sum()).alias("scaled_sum"),
        $df.col("a").arr.eval($df.element().mul(2).sum().add(10)).alias("scaled_sum_10")
    ).toDicts() as any[];

    assertDeepEqual(res[0].scaled_sum, [0], "empty mul(2).sum()");
    assertDeepEqual(res[1].scaled_sum, [12], "non-empty mul(2).sum()");
    assertDeepEqual(res[0].scaled_sum_10, [10], "empty mul(2).sum()+10");
    assertDeepEqual(res[1].scaled_sum_10, [22], "non-empty mul(2).sum()+10");
});

/** 27. Conditional expression (when/then/otherwise) inside .arr.eval */
test("27. Conditional expression (when/then/otherwise) inside .arr.eval", () => {
    const df = $df.dataFrame({ a: [[-2, 0, 3, null, 5], [], null] });
    const res = df.withColumns(
        $df.col("a").arr.eval(
            $df.when($df.element().gt(0)).then($df.element()).otherwise(0)
        ).alias("clamped")
    ).toDicts() as any[];

    assertDeepEqual(res[0].clamped, [0, 0, 3, 0, 5], "row 0 clamped");
    assertDeepEqual(res[1].clamped, [], "row 1 empty");
    assertDeepEqual(res[2].clamped, null, "row 2 null");
});

/** 28. True 3D jagged nesting */
test("28. True 3D jagged nesting", () => {
    const df = $df.dataFrame({
        a: [
            [[[1, 2], []], null, [[3]]],
            []
        ]
    });
    const res = df.withColumns(
        $df.col("a").arr.eval(
            $df.element().arr.eval(
                $df.element().arr.eval($df.element().mul(10))
            )
        ).alias("nested_3d")
    ).toDicts() as any[];

    assertDeepEqual(res[0].nested_3d, [[[10, 20], []], null, [[30]]], "3D row 0");
    assertDeepEqual(res[1].nested_3d, [], "3D row 1");
});

/** 29. Bare outer column reference inside .arr.eval */
test("29. Bare outer column reference inside .arr.eval", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], []], b: [99, 88] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.col("b")).alias("b_ref")
    ).toDicts() as any[];

    assertDeepEqual(res[0].b_ref, [99, 99, 99], "non-empty outer col ref");
    assertDeepEqual(res[1].b_ref, [88], "empty outer col ref");
});

/** 30. filter() reducing array to empty followed by aggregations */
test("30. filter() reducing array to empty followed by aggregations", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [100, 200]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().filter($df.element().gt(50)).sum()).alias("f_sum"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(50)).mean()).alias("f_mean"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(50)).min()).alias("f_min"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(50)).max()).alias("f_max"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(50)).count()).alias("f_cnt")
    ).toDicts() as any[];

    assertDeepEqual(res[0].f_sum, [null], "filtered-empty sum");
    assertDeepEqual(res[0].f_mean, [null], "filtered-empty mean");
    assertDeepEqual(res[0].f_min, [null], "filtered-empty min");
    assertDeepEqual(res[0].f_max, [null], "filtered-empty max");
    assertDeepEqual(res[0].f_cnt, [0], "filtered-empty count");
    assertDeepEqual(res[1].f_sum, [300], "non-empty f_sum");
    assertDeepEqual(res[1].f_cnt, [2], "non-empty f_cnt");
});

/** 31. Explicit all-null array [null, null] vs empty [] with sum() */
test("31. Explicit all-null array [null, null] vs empty [] with sum()", () => {
    const df = $df.dataFrame({ a: [[null, null], [], [1, null]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().sum()).alias("s")
    ).toDicts() as any[];

    assertDeepEqual(res[0].s, [null], "all-null sum");
    assertDeepEqual(res[1].s, [0], "empty sum");
    assertDeepEqual(res[2].s, [1], "partial-null sum");
});

/** 32. Global agg inside filter() predicate and when/then/otherwise */
test("32. Global agg inside filter() predicate and when/then/otherwise", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4], [5]], fallback: [-1, -2] });
    const res = df.withColumns(
        $df.col("a").arr.eval(
            $df.element().filter($df.element().gt($df.element().mean()))
        ).alias("above_mean"),
        $df.col("a").arr.eval(
            $df.when($df.element().gt($df.element().mean()))
                .then($df.element())
                .otherwise($df.col("fallback"))
        ).alias("when_agg")
    ).toDicts() as any[];

    assertDeepEqual(res[0].above_mean, [3, 4], "row 0 above_mean");
    assertDeepEqual(res[1].above_mean, [], "row 1 above_mean");
    assertDeepEqual(res[0].when_agg, [-1, -1, 3, 4], "row 0 when_agg");
    assertDeepEqual(res[1].when_agg, [-2], "row 1 when_agg");
});

/** 33. Outer column on LHS of binary op with global agg on empty array */
test("33. Outer column on LHS of binary op with global agg on empty array", () => {
    const df = $df.dataFrame({ a: [[], [1, 2]], b: [100, 50] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.col("b").sub($df.element().sum())).alias("diff")
    ).toDicts() as any[];

    assertDeepEqual(res[0].diff, [null], "empty b - sum()");
    assertDeepEqual(res[1].diff, [47, 47], "non-empty b - sum()");
});

/** 34. Outer column reference inside filter() predicate */
test("34. Outer column reference inside filter() predicate", () => {
    const df = $df.dataFrame({
        a: [[1, 5, 10], [2, 4, 6], [1, 2]],
        threshold: [4, 5, null]
    });
    const res = df.withColumns(
        $df.col("a").arr.eval(
            $df.element().filter($df.element().gt($df.col("threshold")))
        ).alias("gt_thresh")
    ).toDicts() as any[];

    assertDeepEqual(res[0].gt_thresh, [5, 10], "row 0 gt_thresh");
    assertDeepEqual(res[1].gt_thresh, [6], "row 1 gt_thresh");
    assertDeepEqual(res[2].gt_thresh, [], "row 2 null thresh");
});

/** 35. Regression: top-level col.filter() outside .arr.eval() still nullifies */
test("35. Regression: top-level col.filter() outside .arr.eval() still nullifies", () => {
    const df = $df.dataFrame({ x: [-2, 0, 3, 5] });
    const res = df.select(
        $df.col("x").filter($df.col("x").gt(0)).alias("f")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.f), [null, null, 3, 5], "top-level filter nullifies");
});

/** 36. Chained filter().mul(2) then filter() via back-to-back .arr.eval() */
test("36. Chained filter().mul(2) then filter() via back-to-back .arr.eval()", () => {
    const df = $df.dataFrame({ a: [[-1, 1, 2, 3, 4], [0, -5]] });
    const res = df.withColumns(
        $df.col("a")
            .arr.eval($df.element().filter($df.element().gt(0)).mul(2))
            .arr.eval($df.element().filter($df.element().gt(4)))
            .alias("chained_filter")
    ).toDicts() as any[];

    assertDeepEqual(res[0].chained_filter, [6, 8], "row 0 chained_filter");
    assertDeepEqual(res[1].chained_filter, [], "row 1 chained_filter");
});

/** 37. filter() inside nested 2D .arr.eval() */
test("37. filter() inside nested 2D .arr.eval()", () => {
    const df = $df.dataFrame({
        m: [[[-1, 2, 3], [-5, -1], [0, 10]]]
    });
    const res = df.withColumns(
        $df.col("m").arr.eval(
            $df.element().arr.eval($df.element().filter($df.element().gt(0)))
        ).alias("nested_pos")
    ).toDicts() as any[];

    assertDeepEqual(res[0].nested_pos, [[2, 3], [], [10]], "nested 2D filter");
});

/** 38. Multiple outer columns in one eval */
test("38. Multiple outer columns in one eval", () => {
    const df = $df.dataFrame({
        a: [[1, 2, 3], [4, 5]],
        scale: [10, 2],
        offset: [1, -3]
    });
    const res = df.withColumns(
        $df.col("a").arr.eval(
            $df.element().mul($df.col("scale")).add($df.col("offset"))
        ).alias("affine")
    ).toDicts() as any[];

    assertDeepEqual(res[0].affine, [11, 21, 31], "row 0 affine");
    assertDeepEqual(res[1].affine, [5, 7], "row 1 affine");
});

/** 39. Self-referencing the target column inside .arr.eval() */
test("39. Self-referencing the target column inside .arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [10, 20]] });
    const res = df.withColumns(
        $df.col("a").arr.eval(
            $df.element().add($df.col("a").arr.len())
        ).alias("plus_len")
    ).toDicts() as any[];

    assertDeepEqual(res[0].plus_len, [4, 5, 6], "row 0 plus_len");
    assertDeepEqual(res[1].plus_len, [12, 22], "row 1 plus_len");
});

/** 40. Non-existent outer column throws error */
test("40. Non-existent outer column throws error", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    let threw = false;
    try {
        df.withColumns(
            $df.col("a").arr.eval($df.element().add($df.col("missing"))).alias("bad")
        ).toDicts();
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing outer column to throw");
});

/** 41. Positional / stateful ops (shift, cumSum) inside .arr.eval() */
test("41. Positional / stateful ops (shift, cumSum) inside .arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [5], [], [1, null, 3]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().shift(1)).alias("shifted"),
        $df.col("a").arr.eval($df.element().cumSum()).alias("csum")
    ).toDicts() as any[];

    assertDeepEqual(res[0].shifted, [null, 1, 2], "row 0 shift");
    assertDeepEqual(res[1].shifted, [null], "single shift");
    assertDeepEqual(res[2].shifted, [], "empty shift");
    assertDeepEqual(res[0].csum, [1, 3, 6], "row 0 cumSum");
    assertDeepEqual(res[1].csum, [5], "single cumSum");
    assertDeepEqual(res[2].csum, [], "empty cumSum");
});

/** 42. Window (.over()) edge cases: empty, null row, nulls inside array */
test("42. Window (.over()) edge cases: empty, null row, nulls inside array", () => {
    const df = $df.dataFrame({ a: [[], null, [1, null, 1, null]] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().sum().over($df.element())).alias("win")
    ).toDicts() as any[];

    assertDeepEqual(res[0].win, [], "empty win");
    assertDeepEqual(res[1].win, null, "null row win");
    assertDeepEqual(res[2].win, [2, null, 2, null], "nulls inside win");
});

/** 43. Array of structs / objects with .struct.field() */
test("43. Array of structs / objects with .struct.field()", () => {
    const df = $df.dataFrame({
        items: [
            [{ x: 1, y: 2 }, { x: 10, y: 20 }],
            [],
            null
        ]
    });
    const res = df.withColumns(
        $df.col("items").arr.eval($df.element().struct.field("x")).alias("xs")
    ).toDicts() as any[];

    assertDeepEqual(res[0].xs, [1, 10], "row 0 struct field");
    assertDeepEqual(res[1].xs, [], "row 1 empty");
    assertDeepEqual(res[2].xs, null, "row 2 null");
});

/** 44. Division by zero propagation */
test("44. Division by zero propagation", () => {
    const df = $df.dataFrame({ a: [[1, 0, -2]], zero: [0] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().div(0)).alias("div_lit_0"),
        $df.col("a").arr.eval($df.element().div($df.col("zero"))).alias("div_col_0")
    ).toDicts() as any[];

    assertDeepEqual(res[0].div_lit_0, [null, null, null], "div literal 0");
    assertDeepEqual(res[0].div_col_0, [null, null, null], "div col 0");
});

/** 45. Large array stack-safety test (100,000 elements) */
test("45. Large array stack-safety test (100,000 elements)", () => {
    const N = 100_000;
    const big = new Array<number>(N);
    for (let i = 0; i < N; i++) big[i] = i;
    const df = $df.dataFrame({ a: [big] });
    const res = df.withColumns(
        $df.col("a").arr.eval($df.element().min()).alias("mn"),
        $df.col("a").arr.eval($df.element().max()).alias("mx"),
        $df.col("a").arr.eval($df.element().filter($df.element().gt(N - 3))).alias("top2")
    ).toDicts() as any[];

    assertDeepEqual(res[0].mn, [0], "large min");
    assertDeepEqual(res[0].mx, [N - 1], "large max");
    assertDeepEqual(res[0].top2, [N - 2, N - 1], "large filter");
});

/** 46. Nested 2D eval reducing inner sums to outer sum */
test("46. Nested 2D eval reducing inner sums to outer sum", () => {
    const df = $df.dataFrame({
        m: [[[1, 2], [3, 4, 5]], [[10], []]]
    });
    const res = df.withColumns(
        $df.col("m").arr.eval(
            $df.element().arr.eval($df.element().sum())
        ).arr.eval($df.element().arr.first().sum()).alias("total")
    ).toDicts() as any[];

    assertDeepEqual(res[0].total, [15], "row 0 total");
    assertDeepEqual(res[1].total, [10], "row 1 total");
});
