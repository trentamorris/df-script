import { test } from "../../../testHelper";
import { $df } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/filter.test.ts...");

/** 1. Filter out null elements with isNotNull */
test("1. Filter out null elements with isNotNull", () => {
    const df1 = $df.dataFrame([
        { numbers: [3, 1, 4, 1, 5, 9, null, 2] },
        { numbers: null }
    ]);
    const res1 = df1.select([
        $df.col("numbers").arr.filter($df.element().isNull().not()).alias("no_nulls")
    ]).toDicts() as any[];

    if (res1[0].no_nulls.length !== 7 || res1[0].no_nulls.includes(null)) throw new Error("1. no_nulls failed");
    if (res1[1].no_nulls !== null) throw new Error("1. null array failed");
});

/** 2. Basic numeric filter (gt) */
test("2. Basic numeric filter (gt)", () => {
    const df1 = $df.dataFrame([
        { numbers: [3, 1, 4, 1, 5, 9, null, 2] }
    ]);
    const res1 = df1.select([
        $df.col("numbers").arr.filter($df.element().gt(3)).alias("gt_3")
    ]).toDicts() as any[];

    if (res1[0].gt_3.length !== 3 || res1[0].gt_3[0] !== 4 || res1[0].gt_3[1] !== 5 || res1[0].gt_3[2] !== 9) throw new Error("2. gt_3 failed");
});

/** 3. Empty array rows */
test("3. Empty array rows", () => {
    const dfEmpty = $df.dataFrame({ a: [[], [1, 2], []] });
    const resEmpty = dfEmpty.select([$df.col("a").arr.filter($df.element().gt(0)).alias("f")]).toDicts() as any[];
    if (resEmpty[0].f.length !== 0 || resEmpty[1].f.length !== 2 || resEmpty[2].f.length !== 0) {
        throw new Error("2. Empty array rows failed");
    }
});

/** 4. Filter matches none in array */
test("4. Filter matches none in array", () => {
    const dfEmpty = $df.dataFrame({ a: [[], [1, 2], []] });
    const resNone = dfEmpty.select([$df.col("a").arr.filter($df.element().gt(100)).alias("f")]).toDicts() as any[];
    if (resNone[0].f.length !== 0 || resNone[1].f.length !== 0 || resNone[2].f.length !== 0) {
        throw new Error("3. Match none in array failed");
    }
});

/** 5. Filter matches all in array */
test("5. Filter matches all in array", () => {
    const dfEmpty = $df.dataFrame({ a: [[], [1, 2], []] });
    const resAll = dfEmpty.select([$df.col("a").arr.filter($df.element().lt(100)).alias("f")]).toDicts() as any[];
    if (resAll[0].f.length !== 0 || resAll[1].f.length !== 2 || resAll[2].f.length !== 0) {
        throw new Error("4. Match all in array failed");
    }
});

/** 6. String element filtering with .str namespace */
test("6. String element filtering with .str namespace", () => {
    const dfStr = $df.dataFrame({
        tags: [["apple", "banana", "avocado"], ["cherry", "apricot"], []]
    });
    const resStr = dfStr.select([
        $df.col("tags").arr.filter($df.element().str.startsWith("a")).alias("a_tags")
    ]).toDicts() as any[];
    if (JSON.stringify(resStr[0].a_tags) !== JSON.stringify(["apple", "avocado"])) throw new Error("5. String startsWith failed for row 0");
    if (JSON.stringify(resStr[1].a_tags) !== JSON.stringify(["apricot"])) throw new Error("5. String startsWith failed for row 1");
    if (JSON.stringify(resStr[2].a_tags) !== JSON.stringify([])) throw new Error("5. String startsWith failed for empty row");
});

/** 7. Filtering NaNs inside array */
test("7. Filtering NaNs inside array", () => {
    const dfNans = $df.dataFrame({
        vals: [[1, NaN, 2, NaN, 3], [NaN, NaN], [4, 5]]
    });
    const resNans = dfNans.select([
        $df.col("vals").arr.filter($df.element().isNan().not()).alias("clean")
    ]).toDicts() as any[];
    if (JSON.stringify(resNans[0].clean) !== JSON.stringify([1, 2, 3])) throw new Error("6. NaN filter failed for row 0");
    if (JSON.stringify(resNans[1].clean) !== JSON.stringify([])) throw new Error("6. NaN filter failed for row 1");
    if (JSON.stringify(resNans[2].clean) !== JSON.stringify([4, 5])) throw new Error("6. NaN filter failed for row 2");
});

/** 8. Boolean elements in array (falsy preservation: false !== null) */
test("8. Boolean elements in array (falsy preservation: false !== null)", () => {
    const dfBools = $df.dataFrame({
        flags: [[true, false, true, false], [false, false], [null, true]]
    });
    const resBools = dfBools.select([
        $df.col("flags").arr.filter($df.element().eq(false)).alias("falses")
    ]).toDicts() as any[];
    if (JSON.stringify(resBools[0].falses) !== JSON.stringify([false, false])) throw new Error("7. Falsy boolean filter failed row 0");
    if (JSON.stringify(resBools[1].falses) !== JSON.stringify([false, false])) throw new Error("7. Falsy boolean filter failed row 1");
    if (JSON.stringify(resBools[2].falses) !== JSON.stringify([])) throw new Error("7. Falsy boolean filter failed row 2");
});

/** 9. Zero and signed zero preservation */
test("9. Zero and signed zero preservation", () => {
    const dfZeros = $df.dataFrame({
        nums: [[0, -0, 1, 2, 0], [-1, 0, 1]]
    });
    const resZeros = dfZeros.select([
        $df.col("nums").arr.filter($df.element().eq(0)).alias("zeros")
    ]).toDicts() as any[];
    if (resZeros[0].zeros.length !== 3) throw new Error("8. Zero elements filter failed");
    if (resZeros[1].zeros.length !== 1) throw new Error("8. Zero elements filter failed row 1");
});

/** 10. TypedArray inside cells (Float64Array, Int32Array) */
test("10. TypedArray inside cells (Float64Array, Int32Array)", () => {
    const dfTyped = $df.dataFrame({
        floats: [new Float64Array([10.5, 20.5, 30.5]), new Int32Array([1, 2, 3, 4])]
    });
    const resTyped = dfTyped.select([
        $df.col("floats").arr.filter($df.element().gt(15)).alias("gt15")
    ]).toDicts() as any[];
    if (JSON.stringify(resTyped[0].gt15) !== JSON.stringify([20.5, 30.5])) throw new Error("9. Float64Array filter failed");
    if (JSON.stringify(resTyped[1].gt15) !== JSON.stringify([])) throw new Error("9. Int32Array filter failed");
});

/** 11. Chained array operations: .arr.filter(...).arr.len() */
test("11. Chained array operations: .arr.filter(...).arr.len()", () => {
    const dfChain = $df.dataFrame({
        items: [[1, 2, 3, 4, 5], [10, 20], [100]]
    });
    const resChain = dfChain.select([
        $df.col("items").arr.filter($df.element().gt(2)).arr.len().alias("cnt")
    ]).toDicts() as any[];
    if (resChain[0].cnt !== 3 || resChain[1].cnt !== 2 || resChain[2].cnt !== 1) {
        throw new Error("10. Chained filter + len failed");
    }
});

/** 12. Array filter + explode */
test("12. Array filter + explode", () => {
    const dfExplode = $df.dataFrame({
        id: [1, 2],
        vals: [[10, 20, 30], [5, 15]]
    });
    const resExplode = dfExplode.withColumns(
        $df.col("vals").arr.filter($df.element().gt(12)).alias("gt12")
    ).explode("gt12").toDicts() as any[];
    if (resExplode.length !== 3) throw new Error(`11. Filter + explode row count failed: expected 3, got ${resExplode.length}`);
    if (resExplode[0].gt12 !== 20 || resExplode[1].gt12 !== 30 || resExplode[2].gt12 !== 15) {
        throw new Error("11. Filter + explode values failed");
    }
});

/** 13. Non-array row cell values (null, undefined, arrays) */
test("13. Non-array row cell values (null, undefined, arrays)", () => {
    const dfMixed = $df.dataFrame({
        v: [[1, 2, 3], null, undefined, [4, 5]]
    });
    const resMixed = dfMixed.select([
        $df.col("v").arr.filter($df.element().gt(1)).alias("f")
    ]).toDicts() as any[];
    if (JSON.stringify(resMixed[0].f) !== JSON.stringify([2, 3])) throw new Error("12. Mixed row 0 failed");
    if (resMixed[1].f !== null) throw new Error("12. Null row failed");
    if (resMixed[2].f !== null) throw new Error("12. Undefined row failed");
    if (JSON.stringify(resMixed[3].f) !== JSON.stringify([4, 5])) throw new Error("12. Mixed row 3 failed");
});

/** 14. Logical AND condition on elements */
test("14. Logical AND condition on elements", () => {
    const dfAnd = $df.dataFrame({
        v: [[1, 5, 10, 15, 20], [2, 4, 6, 8]]
    });
    const resAnd = dfAnd.select([
        $df.col("v").arr.filter($df.element().gt(4).and($df.element().lt(16))).alias("between")
    ]).toDicts() as any[];
    if (JSON.stringify(resAnd[0].between) !== JSON.stringify([5, 10, 15])) throw new Error("13. AND filter row 0 failed");
    if (JSON.stringify(resAnd[1].between) !== JSON.stringify([6, 8])) throw new Error("13. AND filter row 1 failed");
});

/** 15. Logical OR condition on elements */
test("15. Logical OR condition on elements", () => {
    const dfAnd = $df.dataFrame({
        v: [[1, 5, 10, 15, 20], [2, 4, 6, 8]]
    });
    const resOr = dfAnd.select([
        $df.col("v").arr.filter($df.element().lt(3).or($df.element().gt(18))).alias("ends")
    ]).toDicts() as any[];
    if (JSON.stringify(resOr[0].ends) !== JSON.stringify([1, 20])) throw new Error("14. OR filter row 0 failed");
    if (JSON.stringify(resOr[1].ends) !== JSON.stringify([2])) throw new Error("14. OR filter row 1 failed");
});

/** 16. Element .between() test */
test("16. Element .between() test", () => {
    const dfAnd = $df.dataFrame({
        v: [[1, 5, 10, 15, 20], [2, 4, 6, 8]]
    });
    const resBetween = dfAnd.select([
        $df.col("v").arr.filter($df.element().between(5, 15)).alias("between")
    ]).toDicts() as any[];
    if (JSON.stringify(resBetween[0].between) !== JSON.stringify([5, 10, 15])) throw new Error("15. Between filter failed");
});

/** 17. Negative values filtering */
test("17. Negative values filtering", () => {
    const dfNeg = $df.dataFrame({
        v: [[-10, -5, 0, 5, 10], [-1, -2, -3]]
    });
    const resNeg = dfNeg.select([
        $df.col("v").arr.filter($df.element().lt(0)).alias("negs")
    ]).toDicts() as any[];
    if (JSON.stringify(resNeg[0].negs) !== JSON.stringify([-10, -5])) throw new Error("16. Neg filter row 0 failed");
    if (JSON.stringify(resNeg[1].negs) !== JSON.stringify([-1, -2, -3])) throw new Error("16. Neg filter row 1 failed");
});

/** 18. Single element arrays */
test("18. Single element arrays", () => {
    const dfSingle = $df.dataFrame({ v: [[1], [2], [3]] });
    const resSingle = dfSingle.select([
        $df.col("v").arr.filter($df.element().eq(2)).alias("two")
    ]).toDicts() as any[];
    if (JSON.stringify(resSingle[0].two) !== JSON.stringify([])) throw new Error("17. Single mismatch failed");
    if (JSON.stringify(resSingle[1].two) !== JSON.stringify([2])) throw new Error("17. Single match failed");
    if (JSON.stringify(resSingle[2].two) !== JSON.stringify([])) throw new Error("17. Single mismatch 2 failed");
});

/** 19. Large array in cell (1000 items) */
test("19. Large array in cell (1000 items)", () => {
    const largeArr = Array.from({ length: 1000 }, (_, i) => i);
    const dfLarge = $df.dataFrame({ v: [largeArr] });
    const resLarge = dfLarge.select([
        $df.col("v").arr.filter($df.element().ge(990)).alias("top10")
    ]).toDicts() as any[];
    if (resLarge[0].top10.length !== 10 || resLarge[0].top10[0] !== 990 || resLarge[0].top10[9] !== 999) {
        throw new Error("18. Large array filtering failed");
    }
});

/** 20. Empty strings in string arrays */
test("20. Empty strings in string arrays", () => {
    const dfEmptyStrs = $df.dataFrame({
        s: [["", "hello", "", "world"], ["", ""]]
    });
    const resEmptyStrs = dfEmptyStrs.select([
        $df.col("s").arr.filter($df.element().str.lenChars().gt(0)).alias("non_empty")
    ]).toDicts() as any[];
    if (JSON.stringify(resEmptyStrs[0].non_empty) !== JSON.stringify(["hello", "world"])) throw new Error("19. Empty string filter failed row 0");
    if (JSON.stringify(resEmptyStrs[1].non_empty) !== JSON.stringify([])) throw new Error("19. Empty string filter failed row 1");
});

/** 21. Immutability check: original data untouched */
test("21. Immutability check: original data untouched", () => {
    const originalArr = [1, 2, 3, 4];
    const dfImmut = $df.dataFrame({ a: [originalArr] });
    dfImmut.select([$df.col("a").arr.filter($df.element().gt(2)).alias("gt2")]);
    if (originalArr.length !== 4 || originalArr[0] !== 1) {
        throw new Error("20. Immutability violation: source array was modified");
    }
});

/** 22. Outer column reference in predicate (including null threshold and empty array) */
test("22. Outer column reference in predicate (including null threshold and empty array)", () => {
    const df = $df.dataFrame({
        vals: [[1, 5, 10], [2, 8], []],
        threshold: [4, null, 5]
    });
    const res = df.select(
        $df.col("vals").arr.filter($df.element().gt($df.col("threshold"))).alias("out")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].out) !== JSON.stringify([5, 10])) throw new Error("22. row 0 failed");
    if (JSON.stringify(res[1].out) !== JSON.stringify([])) throw new Error("22. null threshold failed");
    if (JSON.stringify(res[2].out) !== JSON.stringify([])) throw new Error("22. empty array failed");
});

/** 23. Aggregation in predicate: element().gt(element().mean()) */
test("23. Aggregation in predicate: element().gt(element().mean())", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 10], [5, 5, 5], []] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt($df.element().mean())).alias("above_mean")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].above_mean) !== JSON.stringify([10])) throw new Error("23. row 0 failed");
    if (JSON.stringify(res[1].above_mean) !== JSON.stringify([])) throw new Error("23. row 1 failed");
    if (JSON.stringify(res[2].above_mean) !== JSON.stringify([])) throw new Error("23. empty row failed");
});

/** 24. Scalar literal boolean masks ($df.lit(true), false, null) */
test("24. Scalar literal boolean masks ($df.lit(true), false, null)", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3], []] });
    const res = df.select(
        $df.col("a").arr.filter($df.lit(true)).alias("all_kept"),
        $df.col("a").arr.filter($df.lit(false)).alias("none_kept"),
        $df.col("a").arr.filter($df.lit(null)).alias("null_dropped")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].all_kept) !== JSON.stringify([1, 2, 3])) throw new Error("24. lit(true) failed");
    if (JSON.stringify(res[0].none_kept) !== JSON.stringify([])) throw new Error("24. lit(false) failed");
    if (JSON.stringify(res[0].null_dropped) !== JSON.stringify([])) throw new Error("24. lit(null) failed");
    if (JSON.stringify(res[1].all_kept) !== JSON.stringify([])) throw new Error("24. empty lit(true) failed");
});

/** 25. TypedArray subarray with non-zero byteOffset and Int32Array matching */
test("25. TypedArray subarray with non-zero byteOffset and Int32Array matching", () => {
    const backing = new Int32Array([99, -2, 5, 10, 88]);
    const view = backing.subarray(1, 4); // [-2, 5, 10]
    const df = $df.dataFrame({ a: [view, new Int32Array([])] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(0)).alias("pos")
    ).toDicts() as any[];

    if (JSON.stringify(Array.from(res[0].pos)) !== JSON.stringify([5, 10])) throw new Error("25. subarray failed");
    if (JSON.stringify(Array.from(res[1].pos)) !== JSON.stringify([])) throw new Error("25. empty Int32Array failed");
});

/** 26. TypedArray full-match preserves all elements and type */
test("26. TypedArray full-match preserves all elements and type", () => {
    const df = $df.dataFrame({ f: [new Float64Array([1.5, 2.5, 3.5])] });
    const res = df.select(
        $df.col("f").arr.filter($df.element().gt(0)).alias("all_pos")
    ).toDicts() as any[];

    if (JSON.stringify(Array.from(res[0].all_pos)) !== JSON.stringify([1.5, 2.5, 3.5])) throw new Error("26. Expected full match [1.5, 2.5, 3.5]");
});

/** 27. Non-array cell values return null */
test("27. Non-array cell values return null", () => {
    const df = $df.dataFrame({ num: [42], str: ["abc"], obj: [{}] });
    const res = df.select(
        $df.col("num").arr.filter($df.element().gt(0)).alias("n"),
        $df.col("str").arr.filter($df.element().gt(0)).alias("s"),
        $df.col("obj").arr.filter($df.element().gt(0)).alias("o")
    ).toDicts() as any[];

    if (res[0].n !== null || res[0].s !== null || res[0].o !== null) {
        throw new Error("27. Expected null for non-array cells");
    }
});

/** 28. All-null and mixed undefined/null arrays */
test("28. All-null and mixed undefined/null arrays", () => {
    const df = $df.dataFrame({ a: [[null, null], [1, undefined, 2, null]] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(0)).alias("pos")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].pos) !== JSON.stringify([])) throw new Error("28. all-null failed");
    if (JSON.stringify(res[1].pos) !== JSON.stringify([1, 2])) throw new Error("28. mixed null/undef failed");
});

/** 29. Infinity, -Infinity, and -0 sign preservation */
test("29. Infinity, -Infinity, and -0 sign preservation", () => {
    const df = $df.dataFrame({ a: [[-Infinity, -0, 0, Infinity, 1.5]] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().eq(0)).alias("zeros"),
        $df.col("a").arr.filter($df.element().gt(1)).alias("gt1")
    ).toDicts() as any[];

    if (res[0].zeros.length !== 2 || !Object.is(res[0].zeros[0], -0)) {
        throw new Error("29. Expected -0 preserved");
    }
    if (JSON.stringify(res[0].gt1) !== JSON.stringify([Infinity, 1.5])) throw new Error("29. Infinity failed");
});

/** 30. BigInt64Array */
test("30. BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([-5n, 0n, 10n, 20n])] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(0n)).alias("pos")
    ).toDicts() as any[];

    if (res[0].pos.length !== 2 || res[0].pos[0] !== 10n || res[0].pos[1] !== 20n) {
        throw new Error("30. BigInt64Array filter failed");
    }
});

/** 31. Sparse arrays */
test("31. Sparse arrays", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 3, , 5];
    const df = $df.dataFrame({ a: [sparse, new Array(3)] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(2)).alias("gt2")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].gt2) !== JSON.stringify([3, 5])) throw new Error("31. sparse array failed");
    if (JSON.stringify(res[1].gt2) !== JSON.stringify([])) throw new Error("31. all-hole array failed");
});

/** 32. Object.freeze() immutability */
test("32. Object.freeze() immutability", () => {
    const frozen = Object.freeze([1, 2, 3, 4]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(2)).alias("gt2")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].gt2) !== JSON.stringify([3, 4])) throw new Error("32. frozen array failed");
});

/** 33. Array of structs filtered by field */
test("33. Array of structs filtered by field", () => {
    const df = $df.dataFrame({
        items: [[{ name: "a", price: 10 }, { name: "b", price: 50 }, { name: "c", price: 5 }]]
    });
    const res = df.select(
        $df.col("items").arr.filter($df.element().struct.field("price").ge(10)).alias("expensive")
    ).toDicts() as any[];

    if (res[0].expensive.length !== 2 || res[0].expensive[0].name !== "a" || res[0].expensive[1].name !== "b") {
        throw new Error("33. struct array filter failed");
    }
});

/** 34. Chaining arr.filter().arr.sort().arr.sum() */
test("34. Chaining arr.filter().arr.sort().arr.sum()", () => {
    const df = $df.dataFrame({ a: [[5, -1, 3, 5, -2, 1]] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(0)).arr.unique().arr.sort().alias("pipeline"),
        $df.col("a").arr.filter($df.element().gt(0)).arr.sum().alias("pos_sum")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].pipeline) !== JSON.stringify([1, 3, 5])) throw new Error("34. pipeline failed");
    if (res[0].pos_sum !== 14) throw new Error("34. pos_sum failed");
});

/** 35. Nested 2D arr.filter() via .arr.eval() */
test("35. Nested 2D arr.filter() via .arr.eval()", () => {
    const df = $df.dataFrame({ m: [[[-1, 2, 3], [-5, -1], [0, 10]]] });
    const res = df.select(
        $df.col("m").arr.eval($df.element().arr.filter($df.element().gt(0))).alias("pos")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].pos) !== JSON.stringify([[2, 3], [], [10]])) {
        throw new Error("35. nested 2D filter failed");
    }
});

/** 36. when().then().otherwise() inside predicate */
test("36. when().then().otherwise() inside predicate", () => {
    const df = $df.dataFrame({ a: [[-3, -1, 0, 2, 5]] });
    const res = df.select(
        $df.col("a").arr.filter(
            $df.when($df.element().gt(0)).then(true).otherwise(false)
        ).alias("pos")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].pos) !== JSON.stringify([2, 5])) throw new Error("36. when predicate failed");
});

/** 37. df.filter() and 0-row DataFrame */
test("37. df.filter() and 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [[-1, -2], [1, 2], [3, -1]] });
    const kept = df.filter($df.col("a").arr.filter($df.element().gt(0)).arr.len().gt(0)).toDicts() as any[];
    if (kept.length !== 2) throw new Error("37. df.filter failed");

    const empty = $df.dataFrame({ a: [] as number[][] });
    const emptyRes = empty.select($df.col("a").arr.filter($df.element().gt(0)).alias("out")).toDicts() as any[];
    if (emptyRes.length !== 0) throw new Error("37. empty df failed");
});

/** 38. Large array (100,000 elements) */
test("38. Large array (100,000 elements)", () => {
    const N = 100_000;
    const big = new Array<number>(N);
    for (let i = 0; i < N; i++) big[i] = i;
    const df = $df.dataFrame({ a: [big] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(N - 3)).alias("top2")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].top2) !== JSON.stringify([N - 2, N - 1])) {
        throw new Error("38. large array filter failed");
    }
});

/** 39. Non-boolean predicate (truthiness) */
test("39. Non-boolean predicate (truthiness)", () => {
    const df = $df.dataFrame({ nums: [[0, 1, 2]], strs: [["", "a", "b"]] });
    const res = df.select(
        $df.col("nums").arr.filter($df.element()).alias("n"),
        $df.col("strs").arr.filter($df.element()).alias("s")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].n) !== JSON.stringify([1, 2])) throw new Error("39. numeric truthy predicate failed");
    if (JSON.stringify(res[0].s) !== JSON.stringify(["a", "b"])) throw new Error("39. string truthy predicate failed");
});

/** 40. Keeping null elements: isNull(), gt().not(), and Kleene or(lit(true)) */
test("40. Keeping null elements: isNull(), gt().not(), and Kleene or(lit(true))", () => {
    const df = $df.dataFrame({ a: [[1, null, 2, null]], b: [[null, 1]] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().isNull()).alias("only_nulls"),
        $df.col("b").arr.filter($df.element().gt(5).not()).alias("not_gt5"),
        $df.col("b").arr.filter($df.element().gt(5).or($df.lit(true))).alias("kleene_or")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].only_nulls) !== JSON.stringify([null, null])) throw new Error("40. isNull failed");
    if (JSON.stringify(res[0].not_gt5) !== JSON.stringify([1])) throw new Error("40. gt().not() failed");
    if (JSON.stringify(res[0].kleene_or) !== JSON.stringify([null, 1])) throw new Error("40. Kleene or failed");
});

/** 41. Order-dependent & window predicates on $df.element() */
test("41. Order-dependent & window predicates on $df.element()", () => {
    const df = $df.dataFrame({ a: [[1, 3, 2, 5, 4]], b: [[1, 2, 2, 3, 1]] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt($df.element().shift(1))).alias("inc"),
        $df.col("a").arr.filter($df.element().cumSum().le(6)).alias("csum_le6"),
        $df.col("b").arr.filter($df.element().isUnique()).alias("uniq_only")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].inc) !== JSON.stringify([3, 5])) throw new Error("41. shift predicate failed");
    if (JSON.stringify(res[0].csum_le6) !== JSON.stringify([1, 3, 2])) throw new Error("41. cumSum predicate failed");
    if (JSON.stringify(res[0].uniq_only) !== JSON.stringify([3])) throw new Error("41. isUnique predicate failed");
});

/** 42. Temporal (Date) arrays filtered via .dt.year() */
test("42. Temporal (Date) arrays filtered via .dt.year()", () => {
    const df = $df.dataFrame({
        d: [[new Date("2024-06-01T00:00:00Z"), new Date("2025-01-15T00:00:00Z"), new Date("2026-03-01T00:00:00Z")]]
    });
    const res = df.select(
        $df.col("d").arr.filter($df.element().dt.year().ge(2025)).alias("recent")
    ).toDicts() as any[];

    if (res[0].recent.length !== 2) throw new Error("42. Expected 2 recent dates");
});

/** 43. Outer column reference: null vals row and NaN threshold */
test("43. Outer column reference: null vals row and NaN threshold", () => {
    const df = $df.dataFrame({
        vals: [null, [1, 5, 10]],
        threshold: [4, NaN]
    });
    const res = df.select(
        $df.col("vals").arr.filter($df.element().gt($df.col("threshold"))).alias("out")
    ).toDicts() as any[];

    if (res[0].out !== null) throw new Error("43. Expected null for null vals row");
    if (JSON.stringify(res[1].out) !== JSON.stringify([])) throw new Error("43. Expected [] for NaN threshold");
});

/** 44. Nested 2D array with null inner array */
test("44. Nested 2D array with null inner array", () => {
    const df = $df.dataFrame({ m: [[[-1, 2], null, [3]]] });
    const res = df.select(
        $df.col("m").arr.eval($df.element().arr.filter($df.element().gt(0))).alias("pos")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].pos) !== JSON.stringify([[2], null, [3]])) {
        throw new Error("44. nested 2D null inner array failed");
    }
});

/** 45. Column literally named "element" does not collide with $df.element() */
test("45. Column literally named \"element\" does not collide with $df.element()", () => {
    const df = $df.dataFrame({ element: [10, 20], arr: [[5, 15], [25, 10]] });
    const res = df.select(
        $df.col("arr").arr.filter($df.element().gt($df.col("element"))).alias("out")
    ).toDicts() as any[];

    if (JSON.stringify(res.map((r) => r.out)) !== JSON.stringify([[15], [25]])) {
        throw new Error("45. column named 'element' collided");
    }
});

/** 46. Ragged arrays + multiple outer columns with between() */
test("46. Ragged arrays + multiple outer columns with between()", () => {
    const df = $df.dataFrame({
        vals: [[1, 5, 10], [], null, [2, 8], [3]],
        lo: [2, 0, 0, 5, 1],
        hi: [8, 10, 10, 10, 2]
    });
    const res = df.select(
        $df.col("vals").arr.filter($df.element().between($df.col("lo"), $df.col("hi"))).alias("out")
    ).toDicts() as any[];

    if (JSON.stringify(res.map((r) => r.out)) !== JSON.stringify([[5], [], null, [8], []])) {
        throw new Error("46. ragged between failed");
    }
});

/** 47. All-null column does not throw */
test("47. All-null column does not throw", () => {
    const df = $df.dataFrame({ a: [null, null] });
    const res = df.select($df.col("a").arr.filter($df.element().gt(0)).alias("out")).toDicts() as any[];

    if (res[0].out !== null || res[1].out !== null) {
        throw new Error("47. all-null column failed");
    }
});

/** 48. Dual side-by-side filters & chained filters */
test("48. Dual side-by-side filters & chained filters", () => {
    const df = $df.dataFrame({ a: [[-5, 2, 12, -1, 7]] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(0)).alias("pos"),
        $df.col("a").arr.filter($df.element().lt(0)).alias("neg"),
        $df.col("a").arr.filter($df.element().gt(0)).arr.filter($df.element().lt(10)).alias("mid")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].pos) !== JSON.stringify([2, 12, 7])) throw new Error("48. pos failed");
    if (JSON.stringify(res[0].neg) !== JSON.stringify([-5, -1])) throw new Error("48. neg failed");
    if (JSON.stringify(res[0].mid) !== JSON.stringify([2, 7])) throw new Error("48. mid failed");
});

/** 49. BigUint64Array above MAX_SAFE_INTEGER & empty subarray */
test("49. BigUint64Array above MAX_SAFE_INTEGER & empty subarray", () => {
    const emptyView = new Int32Array([1, 2, 3]).subarray(2, 2);
    const df = $df.dataFrame({
        u64: [new BigUint64Array([0n, 18446744073709551615n])],
        ev: [emptyView]
    });
    const res = df.select(
        $df.col("u64").arr.filter($df.element().gt(9007199254740991n)).alias("big"),
        $df.col("ev").arr.filter($df.element().gt(0)).alias("empty_v")
    ).toDicts() as any[];

    if (res[0].big.length !== 1 || res[0].big[0] !== 18446744073709551615n) {
        throw new Error("49. BigUint64Array failed");
    }
    if (JSON.stringify(Array.from(res[0].empty_v)) !== JSON.stringify([])) {
        throw new Error("49. empty subarray failed");
    }
});

/** 50. Surrogate pairs / emoji with str.lenChars() */
test("50. Surrogate pairs / emoji with str.lenChars()", () => {
    const df = $df.dataFrame({ s: [["🚀", "a", "🔥", "ab"]] });
    const res = df.select(
        $df.col("s").arr.filter($df.element().str.lenChars().eq(1)).alias("single")
    ).toDicts() as any[];

    if (JSON.stringify(res[0].single) !== JSON.stringify(["🚀", "a", "🔥"])) {
        throw new Error("50. emoji lenChars failed");
    }
});

/** 51. df.slice() before .arr.filter() with outer column */
test("51. df.slice() before .arr.filter() with outer column", () => {
    const df = $df.dataFrame({
        a: [[1, 10], [2, 20], [3, 30], [4, 40]],
        t: [5, 15, 25, 35]
    }).slice(1, 3);
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt($df.col("t"))).alias("out")
    ).toDicts() as any[];

    if (JSON.stringify(res.map((r) => r.out)) !== JSON.stringify([[20], [30]])) {
        throw new Error("51. df.slice before arr.filter failed");
    }
});
