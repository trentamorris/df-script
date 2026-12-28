import { test } from "../../../testHelper";
import { $df, ObjectDataType } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/containsAny.test.ts...");

/** 1. Literal target arrays on string arrays */
test("1. Literal target arrays on string arrays", () => {
    const df = $df.dataFrame([
        { tags: ["apple", "banana"] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.containsAny(["banana", "grape"]).alias("has_any"),
        $df.col("tags").arr.containsAny(["pear", "grape"]).alias("has_none")
    ]).toDicts() as any[];

    if (res[0].has_any !== true) throw new Error("Expected true");
    if (res[0].has_none !== false) throw new Error("Expected false");
    if (res[1].has_any !== null) throw new Error("Expected null");
});

/** 2. TypedArray support (Int32Array) */
test("2. TypedArray support (Int32Array)", () => {
    const dfTyped = $df.dataFrame([
        { typed_array: new Int32Array([10, 20, 30]) }
    ]);

    const resTyped = dfTyped.select([
        $df.col("typed_array").arr.containsAny(new Int32Array([10, 40])).alias("typed_any")
    ]).toDicts() as any[];

    if (resTyped[0].typed_any !== true) throw new Error("Expected typed_any true");
});

/** 3. Dynamic column expression target */
test("3. Dynamic column expression target", () => {
    const dfDyn = $df.dataFrame([
        { list: ["a", "b", "c"], targets: ["x", "c"] },
        { list: ["a", "b"], targets: ["x", "y"] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resDyn = dfDyn.select(
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_any")
    ).toDicts() as any[];

    if (resDyn[0].dyn_any !== true) throw new Error("Expected dyn_any true for intersecting target");
    if (resDyn[1].dyn_any !== false) throw new Error("Expected dyn_any false for disjoint target");
});

/** 4. Empty arrays and empty targets */
test("4. Empty arrays and empty targets", () => {
    const dfEmpty = $df.dataFrame([
        { list: [], targets: [] },
        { list: ["a"], targets: [] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resEmpty = dfEmpty.select(
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_any")
    ).toDicts() as any[];

    if (resEmpty[0].dyn_any !== false) throw new Error("Expected dyn_any false for empty list with empty targets");
    if (resEmpty[1].dyn_any !== false) throw new Error("Expected dyn_any false for empty targets");
});

/** 5. Null list or null target column (Kleene logic) */
test("5. Null list or null target column (Kleene logic)", () => {
    const dfNulls = $df.dataFrame([
        { list: ["a"], targets: null },
        { list: null, targets: ["a"] }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resNulls = dfNulls.select(
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_any")
    ).toDicts() as any[];

    if (resNulls[0].dyn_any !== null) throw new Error("Expected dyn_any null for null target column (Kleene logic)");
    if (resNulls[1].dyn_any !== null) throw new Error("Expected dyn_any null for null list column (Kleene logic)");
});

/** 6. Dynamic Float64Array targets */
test("6. Dynamic Float64Array targets", () => {
    const dfF64 = $df.dataFrame([
        { list: new Float64Array([1.5, 2.5]), targets: new Float64Array([2.5, 9.9]) }
    ], { list: ObjectDataType, targets: ObjectDataType });

    const resF64 = dfF64.select(
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_any")
    ).toDicts() as any[];

    if (resF64[0].dyn_any !== true) throw new Error("Expected dyn_any true for Float64Array match");
});

/** 7. Special numeric equality: NaN, -0/+0, Infinity/-Infinity */
test("7. Special numeric equality: NaN, -0/+0, Infinity/-Infinity", () => {
    const df = $df.dataFrame({ a: [[0, NaN, Infinity]] });
    const res = df.select(
        $df.col("a").arr.containsAny([-0, 99]).alias("neg_zero"),
        $df.col("a").arr.containsAny([NaN, 99]).alias("nan"),
        $df.col("a").arr.containsAny([-Infinity, 99]).alias("neg_inf")
    ).toDicts() as any[];
    if (res[0].neg_zero !== true) throw new Error("Expected -0 match");
    if (res[0].nan !== true) throw new Error("Expected NaN match");
    if (res[0].neg_inf !== false) throw new Error("Expected -Infinity false");
});

/** 8. Duplicate elements in target list */
test("8. Duplicate elements in target list", () => {
    const df = $df.dataFrame({ a: [[1, 2]] });
    const res = df.select(
        $df.col("a").arr.containsAny([9, 9, 1]).alias("dup_any")
    ).toDicts() as any[];
    if (res[0].dup_any !== true) throw new Error("Expected dup_any true");
});

/** 9. null and undefined inside target array */
test("9. null and undefined inside target array", () => {
    const df = $df.dataFrame({ a: [[null, 1]], b: [[undefined, 1]], c: [[1, 2]] });
    const res = df.select(
        $df.col("a").arr.containsAny([null, 9]).alias("has_null"),
        $df.col("b").arr.containsAny([undefined, 9]).alias("has_undef"),
        $df.col("c").arr.containsAny([null, 9]).alias("no_null")
    ).toDicts() as any[];
    if (res[0].has_null !== true) throw new Error("Expected has_null true");
    if (res[0].has_undef !== false) throw new Error("Expected has_undef false (undefined normalized to null)");
    if (res[0].no_null !== false) throw new Error("Expected no_null false");
});

/** 10. Empty row array with non-empty target */
test("10. Empty row array with non-empty target", () => {
    const df = $df.dataFrame({ a: [[]] as string[][] });
    const res = df.select(
        $df.col("a").arr.containsAny(["a"]).alias("out")
    ).toDicts() as any[];
    if (res[0].out !== false) throw new Error("Expected false for empty row with non-empty target");
});

/** 11. TypedArray subarray with non-zero byteOffset */
test("11. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([99, 1, 2, 3, 88]);
    const view = backing.subarray(1, 4); // [1, 2, 3]
    const df = $df.dataFrame({ a: [view] });
    const res = df.select(
        $df.col("a").arr.containsAny([99, 2]).alias("in_view"),
        $df.col("a").arr.containsAny([99, 88]).alias("outside_view")
    ).toDicts() as any[];
    if (res[0].in_view !== true) throw new Error("Expected 2 in view");
    if (res[0].outside_view !== false) throw new Error("Expected 99/88 outside view");
});

/** 12. BigInt64Array and empty DataFrame */
test("12. BigInt64Array and empty DataFrame", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([1n, 2n, 3n])] });
    const res = df.select(
        $df.col("a").arr.containsAny([9n, 3n]).alias("ok"),
        $df.col("a").arr.containsAny([8n, 9n]).alias("miss")
    ).toDicts() as any[];
    if (res[0].ok !== true) throw new Error("Expected ok true");
    if (res[0].miss !== false) throw new Error("Expected miss false");

    const empty = $df.dataFrame({ a: [] as number[][] });
    if (empty.select($df.col("a").arr.containsAny([1]).alias("out")).toDicts().length !== 0) {
        throw new Error("Expected empty df result");
    }
});

/** 13. Strict type equality (no coercion) */
test("13. Strict type equality (no coercion)", () => {
    const df = $df.dataFrame({ n: [[1]], z: [[0]], b: [[1n]] });
    const res = df.select(
        $df.col("n").arr.containsAny(["1"]).alias("str_num"),
        $df.col("z").arr.containsAny([false]).alias("bool_zero"),
        $df.col("b").arr.containsAny([1]).alias("num_bigint")
    ).toDicts() as any[];
    if (res[0].str_num !== false) throw new Error("Expected false for [1] vs ['1']");
    if (res[0].bool_zero !== false) throw new Error("Expected false for [0] vs [false]");
    if (res[0].num_bigint !== false) throw new Error("Expected false for [1n] vs [1]");
});

/** 14. NaN and -0 inside Float64Array / Float32Array */
test("14. NaN and -0 inside Float64Array / Float32Array", () => {
    const df = $df.dataFrame({
        f64: [new Float64Array([0, NaN])],
        f32: [new Float32Array([1.5, NaN])]
    });
    const res = df.select(
        $df.col("f64").arr.containsAny([99, -0]).alias("f64_zero"),
        $df.col("f32").arr.containsAny([99, NaN]).alias("f32_nan")
    ).toDicts() as any[];
    if (res[0].f64_zero !== true) throw new Error("Expected f64_zero true");
    if (res[0].f32_nan !== true) throw new Error("Expected f32_nan true");
});

/** 15. Cross-type JS array / TypedArray matching */
test("15. Cross-type JS array / TypedArray matching", () => {
    const df = $df.dataFrame({ js: [[1, 2, 3]], i32: [new Int32Array([1, 2, 3])] });
    const res = df.select(
        $df.col("js").arr.containsAny(new Int32Array([9, 3])).alias("js_i32"),
        $df.col("i32").arr.containsAny(new Float64Array([9, 2])).alias("i32_f64")
    ).toDicts() as any[];
    if (res[0].js_i32 !== true) throw new Error("Expected js_i32 true");
    if (res[0].i32_f64 !== true) throw new Error("Expected i32_f64 true");
});

/** 16. null row with empty target [] returns null (Kleene logic) */
test("16. null row with empty target [] returns null (Kleene logic)", () => {
    const df = $df.dataFrame({ list: [null], targets: [[]] }, { list: ObjectDataType, targets: ObjectDataType });
    const res = df.select(
        $df.col("list").arr.containsAny([]).alias("lit_empty"),
        $df.col("list").arr.containsAny($df.col("targets")).alias("dyn_empty")
    ).toDicts() as any[];
    if (res[0].lit_empty !== null) throw new Error("Expected null for null list with literal []");
    if (res[0].dyn_empty !== null) throw new Error("Expected null for null list with dynamic []");
});

/** 17. Subarray with non-zero byteOffset as target */
test("17. Subarray with non-zero byteOffset as target", () => {
    const backing = new Int32Array([99, 2, 88]);
    const targetView = backing.subarray(1, 2); // [2]
    const df = $df.dataFrame({ a: [[1, 2, 3]] });
    const res = df.select($df.col("a").arr.containsAny(targetView).alias("ok")).toDicts() as any[];
    if (res[0].ok !== true) throw new Error("Expected ok true for subarray target");
});
