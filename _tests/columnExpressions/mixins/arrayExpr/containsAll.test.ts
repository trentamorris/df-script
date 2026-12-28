import { test } from "../../../testHelper";
import { $df, ObjectDataType } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/containsAll.test.ts...");

/** 1. Literal target arrays on string arrays */
test("1. Literal target arrays on string arrays", () => {
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.containsAll(["apple", "cherry"]).alias("has_both"),
        $df.col("tags").arr.containsAll(["apple", "grape"]).alias("has_missing")
    ]).toDicts() as any[];

    if (res[0].has_both !== true) throw new Error("Expected true");
    if (res[0].has_missing !== false) throw new Error("Expected false");
    if (res[1].has_both !== null) throw new Error("Expected null");
});

/** 2. TypedArray support (Int32Array) */
test("2. TypedArray support (Int32Array)", () => {
    const dfTyped = $df.dataFrame([
        { typed_array: new Int32Array([10, 20, 30]) }
    ]);

    const resTyped = dfTyped.select([
        $df.col("typed_array").arr.containsAll(new Int32Array([10, 30])).alias("typed_all")
    ]).toDicts() as any[];

    if (resTyped[0].typed_all !== true) throw new Error("Expected typed_all true");
});

/** 3. Dynamic column expression target */
test("3. Dynamic column expression target", () => {
    const dfDyn = $df.dataFrame([
        { list: ["a", "b", "c"], targets: ["a", "c"] },
        { list: ["a", "b"], targets: ["a", "c"] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resDyn = dfDyn.select(
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_all")
    ).toDicts() as any[];

    if (resDyn[0].dyn_all !== true) throw new Error("Expected dyn_all true for subset");
    if (resDyn[1].dyn_all !== false) throw new Error("Expected dyn_all false for missing");
});

/** 4. Empty arrays and empty targets */
test("4. Empty arrays and empty targets", () => {
    const dfEmpty = $df.dataFrame([
        { list: [], targets: [] },
        { list: ["a"], targets: [] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resEmpty = dfEmpty.select(
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_all")
    ).toDicts() as any[];

    if (resEmpty[0].dyn_all !== true) throw new Error("Expected dyn_all true for empty list with empty targets");
    if (resEmpty[1].dyn_all !== true) throw new Error("Expected dyn_all true for empty targets");
});

/** 5. Null list or null target column (Kleene logic) */
test("5. Null list or null target column (Kleene logic)", () => {
    const dfNulls = $df.dataFrame([
        { list: ["a"], targets: null },
        { list: null, targets: ["a"] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resNulls = dfNulls.select(
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_all")
    ).toDicts() as any[];

    if (resNulls[0].dyn_all !== null) throw new Error("Expected dyn_all null for null target column (Kleene logic)");
    if (resNulls[1].dyn_all !== null) throw new Error("Expected dyn_all null for null list column (Kleene logic)");
});

/** 6. Dynamic Float64Array targets */
test("6. Dynamic Float64Array targets", () => {
    const dfF64 = $df.dataFrame([
        { list: new Float64Array([1.5, 2.5]), targets: new Float64Array([1.5]) }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resF64 = dfF64.select(
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_all")
    ).toDicts() as any[];

    if (resF64[0].dyn_all !== true) throw new Error("Expected dyn_all true for Float64Array");
});

/** 7. Special numeric equality: NaN, -0/+0, Infinity/-Infinity */
test("7. Special numeric equality: NaN, -0/+0, Infinity/-Infinity", () => {
    const df = $df.dataFrame({ a: [[0, NaN, Infinity, -Infinity]] });
    const res = df.select(
        $df.col("a").arr.containsAll([-0, NaN, Infinity, -Infinity]).alias("all_special")
    ).toDicts() as any[];
    if (res[0].all_special !== true) throw new Error("Expected all_special true");
});

/** 8. Duplicate elements in target list */
test("8. Duplicate elements in target list", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    const res = df.select(
        $df.col("a").arr.containsAll([1, 1, 2, 2]).alias("dup_all")
    ).toDicts() as any[];
    if (res[0].dup_all !== true) throw new Error("Expected subset match with duplicate targets");
});

/** 9. null and undefined inside target array */
test("9. null and undefined inside target array", () => {
    const df = $df.dataFrame({ a: [[null, 1]], b: [[undefined, 1]], c: [[1, 2]] });
    const res = df.select(
        $df.col("a").arr.containsAll([null]).alias("has_null"),
        $df.col("b").arr.containsAll([undefined]).alias("has_undef"),
        $df.col("c").arr.containsAll([null]).alias("no_null")
    ).toDicts() as any[];
    if (res[0].has_null !== true) throw new Error("Expected has_null true");
    if (res[0].has_undef !== false) throw new Error("Expected has_undef false (undefined normalized to null)");
    if (res[0].no_null !== false) throw new Error("Expected no_null false");
});

/** 10. Empty row array with non-empty target */
test("10. Empty row array with non-empty target", () => {
    const df = $df.dataFrame({ a: [[]] as string[][] });
    const res = df.select(
        $df.col("a").arr.containsAll(["a"]).alias("out")
    ).toDicts() as any[];
    if (res[0].out !== false) throw new Error("Expected false for empty row with non-empty target");
});

/** 11. TypedArray subarray with non-zero byteOffset */
test("11. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([99, 1, 2, 3, 88]);
    const view = backing.subarray(1, 4); // [1, 2, 3]
    const df = $df.dataFrame({ a: [view] });
    const res = df.select(
        $df.col("a").arr.containsAll([1, 3]).alias("in_view"),
        $df.col("a").arr.containsAll([1, 99]).alias("outside_view")
    ).toDicts() as any[];
    if (res[0].in_view !== true) throw new Error("Expected [1, 3] in view");
    if (res[0].outside_view !== false) throw new Error("Expected 99 outside view");
});

/** 12. BigInt64Array and empty DataFrame */
test("12. BigInt64Array and empty DataFrame", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([1n, 2n, 3n])] });
    const res = df.select(
        $df.col("a").arr.containsAll([1n, 3n]).alias("ok"),
        $df.col("a").arr.containsAll([1n, 9n]).alias("miss")
    ).toDicts() as any[];
    if (res[0].ok !== true) throw new Error("Expected ok true");
    if (res[0].miss !== false) throw new Error("Expected miss false");

    const empty = $df.dataFrame({ a: [] as number[][] });
    if (empty.select($df.col("a").arr.containsAll([1]).alias("out")).toDicts().length !== 0) {
        throw new Error("Expected empty df result");
    }
});

/** 13. Strict type equality (no coercion) */
test("13. Strict type equality (no coercion)", () => {
    const df = $df.dataFrame({ n: [[1]], z: [[0]], b: [[1n]] });
    const res = df.select(
        $df.col("n").arr.containsAll(["1"]).alias("str_num"),
        $df.col("z").arr.containsAll([false]).alias("bool_zero"),
        $df.col("n").arr.containsAll([true]).alias("bool_one"),
        $df.col("b").arr.containsAll([1]).alias("num_bigint")
    ).toDicts() as any[];
    if (res[0].str_num !== false) throw new Error("Expected false for [1] vs ['1']");
    if (res[0].bool_zero !== false) throw new Error("Expected false for [0] vs [false]");
    if (res[0].bool_one !== false) throw new Error("Expected false for [1] vs [true]");
    if (res[0].num_bigint !== false) throw new Error("Expected false for [1n] vs [1]");
});

/** 14. NaN and -0 inside Float64Array / Float32Array */
test("14. NaN and -0 inside Float64Array / Float32Array", () => {
    const df = $df.dataFrame({
        f64: [new Float64Array([0, NaN, Infinity])],
        f32: [new Float32Array([1.5, NaN])]
    });
    const res = df.select(
        $df.col("f64").arr.containsAll([-0, NaN]).alias("f64_ok"),
        $df.col("f32").arr.containsAll([1.5, NaN]).alias("f32_ok")
    ).toDicts() as any[];
    if (res[0].f64_ok !== true) throw new Error("Expected f64_ok true");
    if (res[0].f32_ok !== true) throw new Error("Expected f32_ok true");
});

/** 15. Cross-type JS array / TypedArray matching */
test("15. Cross-type JS array / TypedArray matching", () => {
    const df = $df.dataFrame({
        js: [[1, 2, 3]],
        i32: [new Int32Array([1, 2, 3])]
    });
    const res = df.select(
        $df.col("js").arr.containsAll(new Int32Array([1, 3])).alias("js_i32"),
        $df.col("i32").arr.containsAll(new Float64Array([1, 3])).alias("i32_f64")
    ).toDicts() as any[];
    if (res[0].js_i32 !== true) throw new Error("Expected js_i32 true");
    if (res[0].i32_f64 !== true) throw new Error("Expected i32_f64 true");
});

/** 16. null row with empty target [] returns null (Kleene logic) */
test("16. null row with empty target [] returns null (Kleene logic)", () => {
    const df = $df.dataFrame({ list: [null], targets: [[]] }, { list: ObjectDataType, targets: ObjectDataType });
    const res = df.select(
        $df.col("list").arr.containsAll([]).alias("lit_empty"),
        $df.col("list").arr.containsAll($df.col("targets")).alias("dyn_empty")
    ).toDicts() as any[];
    if (res[0].lit_empty !== null) throw new Error("Expected null for null list with literal []");
    if (res[0].dyn_empty !== null) throw new Error("Expected null for null list with dynamic []");
});

/** 17. Large array (50+ elements) with NaN, -0, null */
test("17. Large array (50+ elements) with NaN, -0, null", () => {
    const big: any[] = new Array(60).fill(1);
    big[10] = 0; big[30] = NaN; big[50] = null;
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.containsAll([-0, NaN, null, 1]).alias("ok")).toDicts() as any[];
    if (res[0].ok !== true) throw new Error("Expected ok true for large array");
});

/** 18. Subarray with non-zero byteOffset as target */
test("18. Subarray with non-zero byteOffset as target", () => {
    const backing = new Int32Array([99, 1, 3, 88]);
    const targetView = backing.subarray(1, 3); // [1, 3]
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.containsAll(targetView).alias("ok")).toDicts() as any[];
    if (res[0].ok !== true) throw new Error("Expected ok true for subarray target");
});
