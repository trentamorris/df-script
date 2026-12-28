import { $df } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/agg.test.ts...");

/** 1. Aggregate array elements with sum */
test("1. Aggregate array elements with sum", () => {
    const df = $df.dataFrame([
        { numbers: [1, 2, 3, 4] },
        { numbers: [10, 20] },
        { numbers: null }
    ]);
    const res = df.select([
        $df.col("numbers").arr.agg($df.element().sum()).alias("total")
    ]).toDicts() as any[];

    assertDeepEqual(res[0].total, 10, "row 0 sum");
    assertDeepEqual(res[1].total, 30, "row 1 sum");
    assertDeepEqual(res[2].total, null, "row 2 null");
});

/** 2. Empty array with sum() */
test("2. Empty array with sum()", () => {
    const df = $df.dataFrame({ a: [[]] as number[][] });
    const res = df.withColumns($df.col("a").arr.agg($df.element().sum()).alias("s")).toDicts() as any[];
    assertDeepEqual(res[0].s, 0, "empty sum");
});

/** 3. Empty array with mean() */
test("3. Empty array with mean()", () => {
    const df = $df.dataFrame({ a: [[]] as number[][] });
    const res = df.withColumns($df.col("a").arr.agg($df.element().mean()).alias("mn")).toDicts() as any[];
    assertDeepEqual(res[0].mn, null, "empty mean");
});

/** 4. Empty array with min() and max() */
test("4. Empty array with min() and max()", () => {
    const df = $df.dataFrame({ a: [[]] as number[][] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().min()).alias("lo"),
        $df.col("a").arr.agg($df.element().max()).alias("hi")
    ).toDicts() as any[];
    assertDeepEqual(res[0].lo, null, "empty min");
    assertDeepEqual(res[0].hi, null, "empty max");
});

/** 5. Empty array with count() */
test("5. Empty array with count()", () => {
    const df = $df.dataFrame({ a: [[]] as number[][] });
    const res = df.withColumns($df.col("a").arr.agg($df.element().count()).alias("cnt")).toDicts() as any[];
    assertDeepEqual(res[0].cnt, 0, "empty count");
});

/** 6. Empty array with first() and last() */
test("6. Empty array with first() and last()", () => {
    const df = $df.dataFrame({ a: [[]] as number[][] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().first()).alias("fst"),
        $df.col("a").arr.agg($df.element().last()).alias("lst")
    ).toDicts() as any[];
    assertDeepEqual(res[0].fst, null, "empty first");
    assertDeepEqual(res[0].lst, null, "empty last");
});

/** 7. mean() and median() on multi-element and single-element arrays */
test("7. mean() and median() on multi-element and single-element arrays", () => {
    const df = $df.dataFrame({ a: [[2, 4, 6], [5]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().mean()).alias("mn"),
        $df.col("a").arr.agg($df.element().median()).alias("med")
    ).toDicts() as any[];
    assertDeepEqual(res[0].mn, 4, "row 0 mean");
    assertDeepEqual(res[0].med, 4, "row 0 median");
    assertDeepEqual(res[1].mn, 5, "single mean");
    assertDeepEqual(res[1].med, 5, "single median");
});

/** 8. min(), max(), count(), first(), last() on multi-element and single-element arrays */
test("8. min(), max(), count(), first(), last() on multi-element and single-element arrays", () => {
    const df = $df.dataFrame({ a: [[2, 4, 6], [5]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().min()).alias("lo"),
        $df.col("a").arr.agg($df.element().max()).alias("hi"),
        $df.col("a").arr.agg($df.element().count()).alias("cnt"),
        $df.col("a").arr.agg($df.element().first()).alias("fst"),
        $df.col("a").arr.agg($df.element().last()).alias("lst")
    ).toDicts() as any[];
    assertDeepEqual(res[0].lo, 2, "row 0 min");
    assertDeepEqual(res[0].hi, 6, "row 0 max");
    assertDeepEqual(res[0].cnt, 3, "row 0 count");
    assertDeepEqual(res[0].fst, 2, "row 0 first");
    assertDeepEqual(res[0].lst, 6, "row 0 last");
    assertDeepEqual(res[1].lo, 5, "single min");
    assertDeepEqual(res[1].hi, 5, "single max");
    assertDeepEqual(res[1].cnt, 1, "single count");
    assertDeepEqual(res[1].fst, 5, "single first");
    assertDeepEqual(res[1].lst, 5, "single last");
});

/** 9. std() and variance() on multi-element arrays */
test("9. std() and variance() on multi-element arrays", () => {
    const df = $df.dataFrame({ a: [[2, 4, 4, 4, 5, 5, 7, 9]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().std()).alias("s"),
        $df.col("a").arr.agg($df.element().variance()).alias("v")
    ).toDicts() as any[];
    if (typeof res[0].s !== "number") throw new Error("Expected numeric std");
    if (typeof res[0].v !== "number") throw new Error("Expected numeric variance");
});

/** 10. Non-array cell: number */
test("10. Non-array cell: number", () => {
    const df = $df.dataFrame({ num: [42] });
    const res = df.withColumns($df.col("num").arr.agg($df.element().sum()).alias("n")).toDicts() as any[];
    assertDeepEqual(res[0].n, null, "number cell");
});

/** 11. Non-array cell: string */
test("11. Non-array cell: string", () => {
    const df = $df.dataFrame({ str: ["hello"] });
    const res = df.withColumns($df.col("str").arr.agg($df.element().sum()).alias("s")).toDicts() as any[];
    assertDeepEqual(res[0].s, null, "string cell");
});

/** 12. Non-array cell: boolean */
test("12. Non-array cell: boolean", () => {
    const df = $df.dataFrame({ bool: [true] });
    const res = df.withColumns($df.col("bool").arr.agg($df.element().sum()).alias("b")).toDicts() as any[];
    assertDeepEqual(res[0].b, null, "boolean cell");
});

/** 13. Non-array cell: plain object */
test("13. Non-array cell: plain object", () => {
    const df = $df.dataFrame({ obj: [{ x: 1 }] });
    const res = df.withColumns($df.col("obj").arr.agg($df.element().sum()).alias("o")).toDicts() as any[];
    assertDeepEqual(res[0].o, null, "object cell");
});

/** 14. Non-array cell: null and undefined */
test("14. Non-array cell: null and undefined", () => {
    const df = $df.dataFrame({ nul: [null], undef: [undefined] });
    const res = df.withColumns(
        $df.col("nul").arr.agg($df.element().sum()).alias("nl"),
        $df.col("undef").arr.agg($df.element().sum()).alias("u")
    ).toDicts() as any[];
    assertDeepEqual(res[0].nl, null, "null cell");
    assertDeepEqual(res[0].u, null, "undefined cell");
});

/** 15. All-null array */
test("15. All-null array", () => {
    const df = $df.dataFrame({ a: [[null, null]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).alias("s"),
        $df.col("a").arr.agg($df.element().mean()).alias("mn"),
        $df.col("a").arr.agg($df.element().count()).alias("cnt")
    ).toDicts() as any[];
    assertDeepEqual(res[0].s, null, "all-null sum");
    assertDeepEqual(res[0].mn, null, "all-null mean");
    assertDeepEqual(res[0].cnt, 0, "all-null count");
});

/** 16. Mixed null and undefined array */
test("16. Mixed null and undefined array", () => {
    const df = $df.dataFrame({ a: [[1, null, 3, undefined]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).alias("s"),
        $df.col("a").arr.agg($df.element().mean()).alias("mn"),
        $df.col("a").arr.agg($df.element().count()).alias("cnt")
    ).toDicts() as any[];
    assertDeepEqual(res[0].s, 4, "mixed-null sum");
    assertDeepEqual(res[0].mn, 2, "mixed-null mean");
    assertDeepEqual(res[0].cnt, 2, "mixed-null count");
});

/** 17. Sparse array with holes */
test("17. Sparse array with holes", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 3];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).alias("s"),
        $df.col("a").arr.agg($df.element().count()).alias("cnt")
    ).toDicts() as any[];
    assertDeepEqual(res[0].s, 4, "sparse sum");
    assertDeepEqual(res[0].cnt, 2, "sparse count");
});

/** 18. Int32Array and empty Int32Array */
test("18. Int32Array and empty Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([-3, 0, 7, 2]), new Int32Array([])] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).alias("s"),
        $df.col("a").arr.agg($df.element().max()).alias("hi")
    ).toDicts() as any[];
    assertDeepEqual(res[0].s, 6, "int32 sum");
    assertDeepEqual(res[0].hi, 7, "int32 max");
    assertDeepEqual(res[1].s, 0, "empty int32 sum");
    assertDeepEqual(res[1].hi, null, "empty int32 max");
});

    /** 19. Float64Array and empty Float64Array */
    {
        const df = $df.dataFrame({ a: [new Float64Array([1.5, 2.5, 5.0]), new Float64Array([])] });
        const res = df.withColumns(
            $df.col("a").arr.agg($df.element().mean()).alias("mn"),
            $df.col("a").arr.agg($df.element().sum()).alias("s")
        ).toDicts() as any[];
assertDeepEqual(res[0].mn, 3, "float64 mean");
assertDeepEqual(res[1].s, 0, "empty float64 sum");
}

/** 20. Pre-agg transformation inside agg() */
test("20. Pre-agg transformation inside agg()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().mul(2).sum()).alias("double_sum"),
        $df.col("a").arr.agg($df.element().add(1).mean()).alias("plus1_mean")
    ).toDicts() as any[];
    assertDeepEqual(res[0].double_sum, 12, "row 0 double_sum");
    assertDeepEqual(res[1].double_sum, 18, "row 1 double_sum");
    assertDeepEqual(res[0].plus1_mean, 3, "row 0 plus1_mean");
    assertDeepEqual(res[1].plus1_mean, 5.5, "row 1 plus1_mean");
});

/** 21. Post-agg operation after agg() */
test("21. Post-agg operation after agg()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [4, 5]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).add(10).alias("sum_plus10")
    ).toDicts() as any[];
    assertDeepEqual(res[0].sum_plus10, 16, "row 0 sum_plus10");
    assertDeepEqual(res[1].sum_plus10, 19, "row 1 sum_plus10");
});

/** 22. Non-aggregating element-wise expression takes index 0 (numeric) */
test("22. Non-aggregating element-wise expression takes index 0 (numeric)", () => {
    const df = $df.dataFrame({ nums: [[0, 10], [null, 20], []] });
    const res = df.withColumns($df.col("nums").arr.agg($df.element()).alias("n0")).toDicts() as any[];
    assertDeepEqual(res[0].n0, 0, "preserves 0");
    assertDeepEqual(res[1].n0, null, "null at index 0");
    assertDeepEqual(res[2].n0, null, "empty array");
});

/** 23. Non-aggregating element-wise expression takes index 0 (boolean & string) */
test("23. Non-aggregating element-wise expression takes index 0 (boolean & string)", () => {
    const df = $df.dataFrame({
        bools: [[false, true], [true, false]],
        strs: [["", "abc"], ["xyz", "def"]]
    });
    const res = df.withColumns(
        $df.col("bools").arr.agg($df.element()).alias("b0"),
        $df.col("strs").arr.agg($df.element()).alias("s0")
    ).toDicts() as any[];
    assertDeepEqual(res[0].b0, false, "preserves false");
    assertDeepEqual(res[1].b0, true, "preserves true");
    assertDeepEqual(res[0].s0, "", "preserves empty string");
    assertDeepEqual(res[1].s0, "xyz", "preserves string");
});

/** 24. Outer column reference inside agg() */
test("24. Outer column reference inside agg()", () => {
    const df = $df.dataFrame({
        a: [[1, 2, 3], [10, 20]],
        offset: [10, 5],
        weight: [2, 3]
    });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().add($df.col("offset")).sum()).alias("shifted_sum"),
        $df.col("a").arr.agg($df.element().mul($df.col("weight")).mean()).alias("weighted_mean")
    ).toDicts() as any[];
    assertDeepEqual(res[0].shifted_sum, 36, "row 0 shifted_sum");
    assertDeepEqual(res[1].shifted_sum, 40, "row 1 shifted_sum");
    assertDeepEqual(res[0].weighted_mean, 4, "row 0 weighted_mean");
    assertDeepEqual(res[1].weighted_mean, 45, "row 1 weighted_mean");
});

/** 25. Multiple agg() calls in one withColumns() do not leak state */
test("25. Multiple agg() calls in one withColumns() do not leak state", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [10, 20]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).alias("s"),
        $df.col("a").arr.agg($df.element().min()).alias("lo"),
        $df.col("a").arr.agg($df.element().max()).alias("hi"),
        $df.col("a").arr.agg($df.element().mean()).alias("mn")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { a: [1, 2, 3], s: 6, lo: 1, hi: 3, mn: 2 }, "row 0");
    assertDeepEqual(res[1], { a: [10, 20], s: 30, lo: 10, hi: 20, mn: 15 }, "row 1");
});

/** 26. Immutability of source arrays */
test("26. Immutability of source arrays", () => {
    const orig = [3, 1, 2];
    const df = $df.dataFrame({ a: [orig] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().mul(10).sum()).alias("s")
    ).toDicts() as any[];
    assertDeepEqual(res[0].s, 60, "scaled sum");
    assertDeepEqual(orig, [3, 1, 2], "source unmutated");
});

/** 27. agg() inside df.filter() */
test("27. agg() inside df.filter()", () => {
    const df = $df.dataFrame({ a: [[1, 2], [10, 20], [3, 4]] });
    const filtered = df.filter($df.col("a").arr.agg($df.element().sum()).gt(10)).toDicts() as any[];
    assertDeepEqual(filtered.length, 1, "filter count");
    assertDeepEqual(filtered[0].a, [10, 20], "filter row");
});

/** 28. agg() inside df.groupBy().agg() */
test("28. agg() inside df.groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 2], [10, 20], [3, 4]] });
    const grouped = df.groupBy("g").agg(
        $df.col("a").arr.agg($df.element().sum()).sum().alias("group_sum")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grouped, [{ g: "x", group_sum: 33 }, { g: "y", group_sum: 7 }], "groupBy agg");
});

/** 29. Empty DataFrame (0 rows) */
test("29. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.withColumns($df.col("a").arr.agg($df.element().sum()).alias("s")).toDicts() as any[];
    assertDeepEqual(res, [], "empty df");
});

/** 30. Chained filter().sum() inside agg() */
test("30. Chained filter().sum() inside agg()", () => {
    const df = $df.dataFrame({ a: [[-2, 1, 3, -4], [10, -5]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().filter($df.element().gt(0)).sum()).alias("pos_sum")
    ).toDicts() as any[];
    assertDeepEqual(res[0].pos_sum, 4, "row 0 pos_sum");
    assertDeepEqual(res[1].pos_sum, 10, "row 1 pos_sum");
});

/** 31. Nested 2D arrays */
test("31. Nested 2D arrays", () => {
    const df = $df.dataFrame({ m: [[[1, 2], [3, 4]], [[10]]] });
    const res = df.withColumns(
        $df.col("m").arr.agg($df.element().arr.len().count()).alias("inner_count")
    ).toDicts() as any[];
    assertDeepEqual(res[0].inner_count, 2, "row 0 inner count");
    assertDeepEqual(res[1].inner_count, 1, "row 1 inner count");
});

/** 32. Missing outer column throws ColumnNotFoundError */
test("32. Missing outer column throws ColumnNotFoundError", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    let caught: unknown = null;
    try {
        df.withColumns(
            $df.col("a").arr.agg($df.element().add($df.col("missing")).sum()).alias("bad")
        ).toDicts();
    } catch (err) {
        caught = err;
    }
    if (!(caught instanceof Error) || !/missing/i.test(caught.message)) {
        throw new Error(`Expected missing column error, got: ${caught}`);
    }
});

/** 33. NaN, Infinity, and -Infinity inside arrays */
test("33. NaN, Infinity, and -Infinity inside arrays", () => {
    const df = $df.dataFrame({ a: [[1, NaN, 3], [1, Infinity, -Infinity]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).alias("s"),
        $df.col("a").arr.agg($df.element().min()).alias("lo"),
        $df.col("a").arr.agg($df.element().max()).alias("hi")
    ).toDicts() as any[];

    assertDeepEqual(res[0].lo, 1, "NaN min");
    assertDeepEqual(res[0].hi, 3, "NaN max");
    assertDeepEqual(res[1].lo, -Infinity, "inf min");
    assertDeepEqual(res[1].hi, Infinity, "inf max");
});

/** 34. String arrays with str transform + first() */
test("34. String arrays with str transform + first()", () => {
    const df = $df.dataFrame({ s: [["hello", "world"], [], null] });
    const res = df.withColumns(
        $df.col("s").arr.agg($df.element().str.toUpperCase().first()).alias("first_upper")
    ).toDicts() as any[];

    assertDeepEqual(res[0].first_upper, "HELLO", "row 0 first_upper");
    assertDeepEqual(res[1].first_upper, null, "empty first_upper");
    assertDeepEqual(res[2].first_upper, null, "null first_upper");
});

/** 35. Boolean arrays with all() and any() */
test("35. Boolean arrays with all() and any()", () => {
    const df = $df.dataFrame({ b: [[true, true], [true, false], [false, false]] });
    const res = df.withColumns(
        $df.col("b").arr.agg($df.element().all()).alias("all_t"),
        $df.col("b").arr.agg($df.element().any()).alias("any_t")
    ).toDicts() as any[];

    assertDeepEqual(res[0].all_t, true, "row 0 all");
    assertDeepEqual(res[1].all_t, false, "row 1 all");
    assertDeepEqual(res[1].any_t, true, "row 1 any");
    assertDeepEqual(res[2].any_t, false, "row 2 any");
});

/** 36. filter() matching zero elements followed by sum() / mean() */
test("36. filter() matching zero elements followed by sum() / mean()", () => {
    const df = $df.dataFrame({ a: [[-2, -4], [1, 3]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().filter($df.element().gt(0)).sum()).alias("f_sum"),
        $df.col("a").arr.agg($df.element().filter($df.element().gt(0)).mean()).alias("f_mean")
    ).toDicts() as any[];

    assertDeepEqual(res[0].f_mean, null, "empty filtered mean");
    assertDeepEqual(res[1].f_sum, 4, "non-empty filtered sum");
    assertDeepEqual(res[1].f_mean, 2, "non-empty filtered mean");
});

/** 37. Nested 2D array with arr.sum().sum() */
test("37. Nested 2D array with arr.sum().sum()", () => {
    const df = $df.dataFrame({ m: [[[1, 2], [3, 4]], [[10], []]] });
    const res = df.withColumns(
        $df.col("m").arr.agg($df.element().arr.sum().sum()).alias("total")
    ).toDicts() as any[];

    assertDeepEqual(res[0].total, 10, "row 0 total");
    assertDeepEqual(res[1].total, 10, "row 1 total");
});

/** 38. arr.agg() combined with outer .over() window */
test("38. arr.agg() combined with outer .over() window", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 2], [10, 20], [3, 4]]
    });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).sum().over("g").alias("g_sum")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.g_sum), [33, 33, 7], "group window sum");
});

/** 39. Outer column is null on a row */
test("39. Outer column is null on a row", () => {
    const df = $df.dataFrame({
        a: [[1, 2], [3, 4]],
        offset: [10, null]
    });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().add($df.col("offset")).sum()).alias("s")
    ).toDicts() as any[];

    assertDeepEqual(res[0].s, 23, "row 0 non-null offset");
    assertDeepEqual(res[1].s, null, "row 1 null offset");
});

/** 40. Multiple outer columns in one agg() */
test("40. Multiple outer columns in one agg()", () => {
    const df = $df.dataFrame({
        a: [[1, 2, 3], [4, 5]],
        scale: [10, 2],
        offset: [1, -3]
    });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().mul($df.col("scale")).add($df.col("offset")).sum()).alias("affine_sum")
    ).toDicts() as any[];

    assertDeepEqual(res[0].affine_sum, 63, "row 0 affine_sum");
    assertDeepEqual(res[1].affine_sum, 12, "row 1 affine_sum");
});

/** 41. Self-referencing the target column inside agg() */
test("41. Self-referencing the target column inside agg()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], [10, 20]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().add($df.col("a").arr.len()).sum()).alias("plus_len_sum")
    ).toDicts() as any[];

    assertDeepEqual(res[0].plus_len_sum, 15, "row 0 plus_len_sum");
    assertDeepEqual(res[1].plus_len_sum, 34, "row 1 plus_len_sum");
});

/** 42. Array of structs/objects with .struct.field().sum() */
test("42. Array of structs/objects with .struct.field().sum()", () => {
    const df = $df.dataFrame({
        items: [[{ x: 1, y: 2 }, { x: 10, y: 20 }], [], null]
    });
    const res = df.withColumns(
        $df.col("items").arr.agg($df.element().struct.field("x").sum()).alias("x_sum")
    ).toDicts() as any[];

    assertDeepEqual(res[0].x_sum, 11, "row 0 x_sum");
    assertDeepEqual(res[1].x_sum, 0, "row 1 empty");
    assertDeepEqual(res[2].x_sum, null, "row 2 null");
});

/** 43. Division by zero inside agg() */
test("43. Division by zero inside agg()", () => {
    const df = $df.dataFrame({ a: [[1, 0, -2]] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().div(0).sum()).alias("div0_sum")
    ).toDicts() as any[];

    assertDeepEqual(res[0].div0_sum, null, "div by 0 sum");
});

/** 44. Large array stack-safety test (100,000 elements) */
test("44. Large array stack-safety test (100,000 elements)", () => {
    const N = 100_000;
    const big = new Array<number>(N);
    for (let i = 0; i < N; i++) big[i] = i;
    const df = $df.dataFrame({ a: [big] });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().min()).alias("mn"),
        $df.col("a").arr.agg($df.element().max()).alias("mx"),
        $df.col("a").arr.agg($df.element().sum()).alias("s")
    ).toDicts() as any[];

    assertDeepEqual(res[0].mn, 0, "large min");
    assertDeepEqual(res[0].mx, N - 1, "large max");
    assertDeepEqual(res[0].s, (N * (N - 1)) / 2, "large sum");
});

/** 45. Inner aggregation broadcast back against $df.element() */
test("45. Inner aggregation broadcast back against $df.element()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 10], [5, 5, 5]] });
    const res = df.select(
        $df.col("a").arr.agg(
            $df.element().filter($df.element().gt($df.element().mean())).count()
        ).alias("above_row_mean")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.above_row_mean), [1, 0], "above_row_mean");
});

/** 46. Large Float64Array (200k elements) stack safety */
test("46. Large Float64Array (200k elements) stack safety", () => {
    const big = new Float64Array(200_000);
    for (let i = 0; i < big.length; i++) big[i] = i;
    const df = $df.dataFrame({ a: [big] });
    const res = df.select(
        $df.col("a").arr.agg($df.element().min()).alias("lo"),
        $df.col("a").arr.agg($df.element().max()).alias("hi")
    ).toDicts() as any[];

    assertDeepEqual(res[0].lo, 0, "200k min");
    assertDeepEqual(res[0].hi, 199_999, "200k max");
});

/** 47. Array-of-structs with multi-field arithmetic and sum() */
test("47. Array-of-structs with multi-field arithmetic and sum()", () => {
    const df = $df.dataFrame({
        items: [
            [{ price: 10, qty: 2 }, { price: 5, qty: 4 }],
            [{ price: 100, qty: 1 }, { price: null, qty: 3 }],
            []
        ]
    });
    const res = df.select(
        $df.col("items").arr.agg(
            $df.element().struct.field("price")
                .mul($df.element().struct.field("qty"))
                .sum()
        ).alias("order_total")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.order_total), [40, 100, 0], "order_total");
});

/** 48. when().then().otherwise() + outer column inside agg() */
test("48. when().then().otherwise() + outer column inside agg()", () => {
    const df = $df.dataFrame({
        vals: [[1, 5, 10, null], [2, 8]],
        cap: [6, 5]
    });
    const res = df.select(
        $df.col("vals").arr.agg(
            $df.when($df.element().gt($df.col("cap")))
                .then($df.col("cap"))
                .otherwise($df.element())
                .sum()
        ).alias("capped_sum")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.capped_sum), [12, 7], "capped_sum");
});

/** 49. arr.agg() on a computed array expression */
test("49. arr.agg() on a computed array expression", () => {
    const df = $df.dataFrame({ a: [[10, null, 30, 20, 5], [1, 2]] });
    const res = df.select(
        $df.col("a")
            .arr.filter($df.element().isNull().not())
            .arr.sort({ descending: true })
            .arr.slice(0, 2)
            .arr.agg($df.element().mean())
            .alias("top2_mean")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.top2_mean), [25, 1.5], "top2_mean");
});

/** 50. Object.freeze() immutability under median() */
test("50. Object.freeze() immutability under median()", () => {
    const frozen = Object.freeze([30, 10, 20]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select(
        $df.col("a").arr.agg($df.element().median()).alias("med")
    ).toDicts() as any[];

    assertDeepEqual(res[0].med, 20, "frozen median");
});

/** 51. Catastrophic cancellation in variance() (Welford's algorithm) */
test("51. Catastrophic cancellation in variance() (Welford's algorithm)", () => {
    const df = $df.dataFrame({ a: [[1e9 + 1, 1e9 + 2, 1e9 + 3]] });
    const res = df.select(
        $df.col("a").arr.agg($df.element().variance()).alias("v")
    ).toDicts() as any[];

    assertDeepEqual(res[0].v, 1, "variance cancellation");
});

/** 52. Nested arr.agg() element shadowing + outer column scale */
test("52. Nested arr.agg() element shadowing + outer column scale", () => {
    const df = $df.dataFrame({
        m: [[[1, 2], [3, 4]], [[5]]],
        scale: [10, 2]
    });
    const res = df.select(
        $df.col("m").arr.agg(
            $df.element().arr.agg($df.element().sum()).sum()
        ).mul($df.col("scale")).alias("scaled_total")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.scaled_total), [100, 10], "scaled_total");
});

/** 53. dot() product inside arr.agg() */
test("53. dot() product inside arr.agg()", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4], [2, 2, 2]] });
    const res = df.select(
        $df.col("a").arr.agg($df.element().dot($df.element())).alias("sum_of_squares")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.sum_of_squares), [30, 12], "sum_of_squares");
});

/** 54. Windowed arr.agg() with .over() + null / empty rows in partition */
test("54. Windowed arr.agg() with .over() + null / empty rows in partition", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "A", "B", "B"],
        a: [[1, 2], null, [], [10], [20, 30]]
    });
    const res = df.withColumns(
        $df.col("a").arr.agg($df.element().sum()).sum().over("g").alias("group_arr_sum")
    ).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.group_arr_sum), [3, 3, 3, 60, 60], "group_arr_sum");
});
