import { $df } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/argMin.test.ts...");

/** 1. Basic positive integer array */
test("1. Basic positive integer array", () => {
    const df = $df.dataFrame({ x: [[3, 1, 9, 2], [], null] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [1, null, null], "basic argMin");
});

/** 2. All-null array returns null */
test("2. All-null array returns null", () => {
    const df = $df.dataFrame({ x: [[null, null]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, null, "all-null");
});

/** 3. All-undefined array returns null */
test("3. All-undefined array returns null", () => {
    const df = $df.dataFrame({ x: [[undefined, undefined]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, null, "all-undefined");
});

/** 4. All-NaN array returns null */
test("4. All-NaN array returns null", () => {
    const df = $df.dataFrame({ x: [[NaN, NaN]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, null, "all-NaN");
});

/** 5. Mixed null, NaN, and undefined array returns null */
test("5. Mixed null, NaN, and undefined array returns null", () => {
    const df = $df.dataFrame({ x: [[null, NaN, undefined]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, null, "mixed null/NaN/undefined");
});

/** 6. Leading, middle, and trailing nulls preserve original indices */
test("6. Leading, middle, and trailing nulls preserve original indices", () => {
    const df = $df.dataFrame({ x: [[null, 5, 2, null], [null, null, 9]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [2, 2], "nulls preserve index");
});

/** 7. Leading, middle, and trailing NaNs preserve original indices */
test("7. Leading, middle, and trailing NaNs preserve original indices", () => {
    const df = $df.dataFrame({ x: [[NaN, 1, 9, NaN]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 1, "NaNs preserve index");
});

/** 8. Ties return first occurrence index */
test("8. Ties return first occurrence index", () => {
    const df = $df.dataFrame({ x: [[5, 2, 5, 2], [1, 1, 1]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [1, 0], "ties first occurrence");
});

/** 9. Signed zero ties return first occurrence */
test("9. Signed zero ties return first occurrence", () => {
    const df = $df.dataFrame({ x: [[-0, 0], [0, -0]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [0, 0], "signed zero");
});

/** 10. Negative numbers */
test("10. Negative numbers", () => {
    const df = $df.dataFrame({ x: [[-10, -2, -50, -1]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 2, "negative numbers");
});

/** 11. Infinity and -Infinity */
test("11. Infinity and -Infinity", () => {
    const df = $df.dataFrame({ x: [[-Infinity, 0, Infinity], [Infinity, Infinity], [-Infinity, -Infinity]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [0, 0, 0], "infinities");
});

/** 12. Undefined row cell returns null */
test("12. Undefined row cell returns null", () => {
    const df = $df.dataFrame({ x: [undefined] as any[] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, null, "undefined row");
});

/** 13. Non-array cell values return null */
test("13. Non-array cell values return null", () => {
    const df = $df.dataFrame({ num: [42], str: ["hi"], obj: [{}] });
    const res = df.select(
        $df.col("num").arr.argMin().alias("num"),
        $df.col("str").arr.argMin().alias("str"),
        $df.col("obj").arr.argMin().alias("obj")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { num: null, str: null, obj: null }, "non-array cells");
});

/** 14. Single-element arrays */
test("14. Single-element arrays", () => {
    const df = $df.dataFrame({ x: [[42], [-42], [NaN], [null]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [0, 0, null, null], "single element");
});

/** 15. Sparse array with holes */
test("15. Sparse array with holes", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [, 3, , 1,];
    const df = $df.dataFrame({ x: [sparse] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 3, "sparse array");
});

/** 16. Int32Array */
test("16. Int32Array", () => {
    const df = $df.dataFrame({ x: [new Int32Array([-5, 10, -12]), new Int32Array([])] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [2, null], "int32");
});

/** 17. Float64Array with NaN and Infinity */
test("17. Float64Array with NaN and Infinity", () => {
    const df = $df.dataFrame({ x: [new Float64Array([NaN, 1.5, Infinity, -Infinity])] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 3, "float64");
});

/** 18. BigInt64Array */
test("18. BigInt64Array", () => {
    const df = $df.dataFrame({ x: [new BigInt64Array([-5n, 10n, -12n]), new BigInt64Array([])] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [2, null], "bigint64");
});

/** 19. Large array (10,000 elements) */
test("19. Large array (10,000 elements)", () => {
    const N = 10_000;
    const atStart = new Array<number>(N).fill(0); atStart[0] = -99;
    const atMid = new Array<number>(N).fill(0); atMid[5000] = -99;
    const atEnd = new Array<number>(N).fill(0); atEnd[N - 1] = -99;
    const df = $df.dataFrame({ x: [atStart, atMid, atEnd] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [0, 5000, N - 1], "large array");
});

/** 20. Composition with arr.get() */
test("20. Composition with arr.get()", () => {
    const df = $df.dataFrame({ x: [[3, 1, 9, 2], null] });
    const res = df.select($df.col("x").arr.get($df.col("x").arr.argMin()).alias("min_val")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.min_val), [1, null], "arr.get(argMin)");
});

/** 21. df.filter() context */
test("21. df.filter() context", () => {
    const df = $df.dataFrame({ x: [[1, 9, 2], [9, 1, 2]] });
    const filtered = df.filter($df.col("x").arr.argMin().eq(0)).toDicts() as any[];
    assertDeepEqual(filtered.length, 1, "filter count");
    assertDeepEqual(filtered[0].x, [1, 9, 2], "filter row");
});

/** 22. Nested 2D .arr.eval(element().arr.argMin()) */
test("22. Nested 2D .arr.eval(element().arr.argMin())", () => {
    const df = $df.dataFrame({ m: [[[1, 9, 2], [5, 3], []], null] });
    const res = df.select($df.col("m").arr.eval($df.element().arr.argMin()).alias("idxs")).toDicts() as any[];
    assertDeepEqual(res[0].idxs, [0, 1, null], "nested 2D argMin");
    assertDeepEqual(res[1].idxs, null, "nested null row");
});

/** 23. Precision-losing BigInt values beyond MAX_SAFE_INTEGER */
test("23. Precision-losing BigInt values beyond MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ x: [[9007199254740993n, 9007199254740992n, 9007199254740994n]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 1, "bigint precision argMin");
});

/** 24. Numeric extremes (MAX_VALUE, -MAX_VALUE, MIN_VALUE) */
test("24. Numeric extremes (MAX_VALUE, -MAX_VALUE, MIN_VALUE)", () => {
    const df = $df.dataFrame({
        x: [[Number.MAX_VALUE, 1e308], [-1e308, -Number.MAX_VALUE], [Number.MIN_VALUE, 0]]
    });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.idx), [1, 1, 1], "numeric extremes");
});

/** 25. Cross-column arr.get() */
test("25. Cross-column arr.get()", () => {
    const df = $df.dataFrame({
        labels: [["Q1", "Q2", "Q3"], ["Q1", "Q2"]],
        scores: [[50, 10, 30], [null, null]]
    });
    const res = df.select(
        $df.col("labels").arr.get($df.col("scores").arr.argMin()).alias("worst_q")
    ).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.worst_q), ["Q2", null], "cross-column arr.get");
});

/** 26. Empty DataFrame (0 rows) */
test("26. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ x: [] as number[][] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res, [], "empty df");
});

/** 27. Chained on computed array expression */
test("27. Chained on computed array expression", () => {
    const df = $df.dataFrame({ x: [[-10, 3, 5, -2]] });
    const res = df.select(
        $df.col("x").arr.eval($df.element().abs()).arr.argMin().alias("idx")
    ).toDicts() as any[];
    assertDeepEqual(res[0].idx, 3, "computed array argMin");
});

/** 28. Object.freeze() immutability */
test("28. Object.freeze() immutability", () => {
    const frozen = Object.freeze([3, 1, 9, 2]);
    const df = $df.dataFrame({ x: [frozen] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 1, "frozen argMin");
});

/** 29. Windowed .over() composition */
test("29. Windowed .over() composition", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], x: [[1, 9], [9, 1], [3, 2, 1]] });
    const res = df.withColumns(
        $df.col("x").arr.argMin().mean().over("g").alias("g_mean_idx")
    ).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.g_mean_idx), [0.5, 0.5, 2], "windowed argMin");
});

/** 30. TypedArray subarray with non-zero byteOffset */
test("30. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([-999, 5, 1, 8, 999]);
    const view = backing.subarray(1, 4); // [5, 1, 8]
    const df = $df.dataFrame({ x: [view] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 1, "subarray argMin");
});

/** 31. BigUint64Array above Int64 max */
test("31. BigUint64Array above Int64 max", () => {
    const df = $df.dataFrame({ x: [new BigUint64Array([10n, 18446744073709551615n, 0n])] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 2, "biguint64 argMin");
});

/** 32. 200,000-element array (V8 spread call-stack trap) */
test("32. 200,000-element array (V8 spread call-stack trap)", () => {
    const N = 200_000;
    const big = new Float64Array(N);
    for (let i = 0; i < N; i++) big[i] = N - i;
    const df = $df.dataFrame({ x: [big] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, N - 1, "200k argMin");
});

/** 33. Falsy values (0, 0n, empty string) not skipped */
test("33. Falsy values (0, 0n, empty string) not skipped", () => {
    const df = $df.dataFrame({
        nums: [[null, 0, 5]],
        bigs: [[null, 0n, 5n]],
        strs: [[null, "", "a"]]
    });
    const res = df.select(
        $df.col("nums").arr.argMin().alias("n"),
        $df.col("bigs").arr.argMin().alias("b"),
        $df.col("strs").arr.argMin().alias("s")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { n: 1, b: 1, s: 1 }, "falsy values argMin");
});

/** 34. Subnormals: 0, Number.MIN_VALUE, -Number.MIN_VALUE */
test("34. Subnormals: 0, Number.MIN_VALUE, -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ x: [[0, Number.MIN_VALUE, -Number.MIN_VALUE]] });
    const res = df.select($df.col("x").arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, 2, "subnormals argMin");
});

/** 35. Double .arr.argMin() on scalar returns null */
test("35. Double .arr.argMin() on scalar returns null", () => {
    const df = $df.dataFrame({ x: [[1, 9, 2]] });
    const res = df.select($df.col("x").arr.argMin().arr.argMin().alias("idx")).toDicts() as any[];
    assertDeepEqual(res[0].idx, null, "double argMin");
});
