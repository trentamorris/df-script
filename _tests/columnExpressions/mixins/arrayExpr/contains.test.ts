import { test } from "../../../testHelper";
import { $df, ObjectDataType } from "df-script";

console.log("Running columnExpressions/mixins/arrayExpr/contains.test.ts...");

/** 1. Literal target in string arrays */
test("1. Literal target in string arrays", () => {
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: [] },
        { tags: null }
    ]);

    const res = df.select([
        $df.col("tags").arr.contains("banana").alias("has_banana"),
        $df.col("tags").arr.contains("orange").alias("has_orange")
    ]).toDicts() as any[];

    if (res[0].has_banana !== true) throw new Error("Expected has_banana true");
    if (res[0].has_orange !== false) throw new Error("Expected has_orange false");
    if (res[1].has_banana !== false) throw new Error("Expected false for empty array");
    if (res[2].has_banana !== null) throw new Error("Expected null for null array");
});

/** 2. Dynamic column expression as target */
test("2. Dynamic column expression as target", () => {
    const dfDyn = $df.dataFrame([
        { list: [1, 2, 3], target: 2 },
        { list: [1, 2, 3], target: 99 },
        { list: null, target: 2 },
        { list: [1, 2, 3], target: null }
    ]);
    const resDyn = dfDyn.select(
        $df.col("list").arr.contains($df.col("target")).alias("found")
    ).toDicts() as any[];

    if (resDyn[0].found !== true) throw new Error("Expected true for dynamic target 2");
    if (resDyn[1].found !== false) throw new Error("Expected false for dynamic target 99");
    if (resDyn[2].found !== null) throw new Error("Expected null for null list with dynamic target");
    if (resDyn[3].found !== null) throw new Error("Expected null for dynamic target null (Kleene logic)");
});

/** 3. Undefined target with Kleene logic */
test("3. Undefined target with Kleene logic", () => {
    const dfEdge = $df.dataFrame([
        { arr: [undefined, null, 0] },
        { arr: [1, 2] },
        { arr: null }
    ], { arr: ObjectDataType });

    const resEdge = dfEdge.select([
        $df.col("arr").arr.contains($df.lit(undefined)).alias("has_undefined")
    ]).toDicts() as any[];

    // When target item is undefined/null, Kleene logic in evalBinaryOp evaluates to null
    if (resEdge[0].has_undefined !== null) throw new Error("Expected has_undefined null due to Kleene logic");
    if (resEdge[1].has_undefined !== null) throw new Error("Expected has_undefined null due to Kleene logic");
    if (resEdge[2].has_undefined !== null) throw new Error("Expected null for null arr");
});

/** 4. Float64Array with NaN and float targets */
test("4. Float64Array with NaN and float targets", () => {
    const dfF64 = $df.dataFrame([
        { f64: new Float64Array([NaN, 1.5]) },
        { f64: new Float64Array([0]) }
    ], { f64: ObjectDataType });

    const resF64 = dfF64.select([
        $df.col("f64").arr.contains($df.lit(NaN)).alias("f64_has_nan"),
        $df.col("f64").arr.contains($df.lit(1.5)).alias("f64_has_float")
    ]).toDicts() as any[];

    if (resF64[0].f64_has_nan !== true) throw new Error("Expected f64_has_nan true for Float64Array with NaN");
    if (resF64[0].f64_has_float !== true) throw new Error("Expected f64_has_float true");
    if (resF64[1].f64_has_nan !== false) throw new Error("Expected f64_has_nan false");
});

/** 5. Boolean arrays with true and false targets */
test("5. Boolean arrays with true and false targets", () => {
    const dfBools = $df.dataFrame([
        { bools: [true, false] },
        { bools: [] },
        { bools: null }
    ], { bools: ObjectDataType });

    const resBools = dfBools.select([
        $df.col("bools").arr.contains($df.lit(true)).alias("has_true"),
        $df.col("bools").arr.contains($df.lit(false)).alias("has_false")
    ]).toDicts() as any[];

    if (resBools[0].has_true !== true) throw new Error("Expected has_true true");
    if (resBools[0].has_false !== true) throw new Error("Expected has_false true");
    if (resBools[1].has_true !== false) throw new Error("Expected has_true false for empty bools");
    if (resBools[2].has_true !== null) throw new Error("Expected null for null bools");
});

/** 6. Non-array plain object with length property returns null */
test("6. Non-array plain object with length property returns null", () => {
    const dfNonArr = $df.dataFrame([
        { f64: { length: 2, 0: 1 } }
    ], { f64: ObjectDataType });

    const resNonArr = dfNonArr.select([
        $df.col("f64").arr.contains($df.lit(NaN)).alias("f64_has_nan")
    ]).toDicts() as any[];

    // Plain object with length property -> must be null
    if (resNonArr[0].f64_has_nan !== null) throw new Error("Expected null for plain object with length property");
});

/** 7. SameValueZero: -0/+0, NaN in JS array, Infinity/-Infinity */
test("7. SameValueZero: -0/+0, NaN in JS array, Infinity/-Infinity", () => {
    const df = $df.dataFrame({ a: [[0, NaN, Infinity, -Infinity]] });
    const res = df.select(
        $df.col("a").arr.contains(-0).alias("neg_zero"),
        $df.col("a").arr.contains(NaN).alias("nan"),
        $df.col("a").arr.contains(Infinity).alias("pos_inf"),
        $df.col("a").arr.contains(-Infinity).alias("neg_inf")
    ).toDicts() as any[];

    if (res[0].neg_zero !== true) throw new Error("Expected -0 to match +0");
    if (res[0].nan !== true) throw new Error("Expected NaN to match NaN in JS array");
    if (res[0].pos_inf !== true) throw new Error("Expected Infinity match");
    if (res[0].neg_inf !== true) throw new Error("Expected -Infinity match");
});

/** 8. Strict equality (no type coercion) */
test("8. Strict equality (no type coercion)", () => {
    const df = $df.dataFrame({ nums: [[1, 2]], strs: [["1", "2"]], nul: [[undefined]] });
    const res = df.select(
        $df.col("nums").arr.contains("1").alias("str_in_num"),
        $df.col("strs").arr.contains(1).alias("num_in_str"),
        $df.col("nums").arr.contains(false).alias("bool_in_num"),
        $df.col("nums").arr.contains(1n).alias("bigint_in_num")
    ).toDicts() as any[];

    if (res[0].str_in_num !== false) throw new Error("Expected strict false for '1' in [1,2]");
    if (res[0].num_in_str !== false) throw new Error("Expected strict false for 1 in ['1','2']");
    if (res[0].bool_in_num !== false) throw new Error("Expected strict false for false in [1,2]");
    if (res[0].bigint_in_num !== false) throw new Error("Expected strict false for 1n in [1,2]");
});

/** 9. TypedArray subarray with non-zero byteOffset */
test("9. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([99, 1, 2, 3, 88]);
    const view = backing.subarray(1, 4); // [1, 2, 3]
    const df = $df.dataFrame({ a: [view] });
    const res = df.select(
        $df.col("a").arr.contains(2).alias("in_view"),
        $df.col("a").arr.contains(99).alias("before_view"),
        $df.col("a").arr.contains(88).alias("after_view")
    ).toDicts() as any[];

    if (res[0].in_view !== true) throw new Error("Expected 2 in subarray view");
    if (res[0].before_view !== false) throw new Error("Expected 99 excluded from subarray view");
    if (res[0].after_view !== false) throw new Error("Expected 88 excluded from subarray view");
});

/** 10. BigInt64Array */
test("10. BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([1n, 2n, 3n])] });
    const res = df.select(
        $df.col("a").arr.contains(2n).alias("has_2n"),
        $df.col("a").arr.contains(9n).alias("has_9n")
    ).toDicts() as any[];

    if (res[0].has_2n !== true) throw new Error("Expected 2n true");
    if (res[0].has_9n !== false) throw new Error("Expected 9n false");
});

/** 11. Empty DataFrame (0 rows) and df.filter() */
test("11. Empty DataFrame (0 rows) and df.filter()", () => {
    const empty = $df.dataFrame({ tags: [] as string[][] });
    const emptyRes = empty.select($df.col("tags").arr.contains("a").alias("out")).toDicts() as any[];
    if (emptyRes.length !== 0) throw new Error("Expected empty df result");

    const df = $df.dataFrame({ tags: [["a", "b"], ["c"], null] });
    const filtered = df.filter($df.col("tags").arr.contains("a")).toDicts() as any[];
    if (filtered.length !== 1) throw new Error("Expected 1 filtered row");
});

/** 12. Float32Array with NaN and -0 */
test("12. Float32Array with NaN and -0", () => {
    const df = $df.dataFrame({ f32: [new Float32Array([0, NaN, 1.5])] });
    const res = df.select(
        $df.col("f32").arr.contains(-0).alias("neg_zero"),
        $df.col("f32").arr.contains(NaN).alias("nan")
    ).toDicts() as any[];
    if (res[0].neg_zero !== true) throw new Error("Expected -0 match in Float32Array");
    if (res[0].nan !== true) throw new Error("Expected NaN match in Float32Array");
});

/** 13. Reference equality for nested arrays and Date objects */
test("13. Reference equality for nested arrays and Date objects", () => {
    const nested = [1, 2];
    const dt = new Date(0);
    const df = $df.dataFrame({ arr: [[nested]], dates: [[dt]] });
    const res = df.select(
        $df.col("arr").arr.contains([1, 2] as any).alias("new_arr"),
        $df.col("dates").arr.contains(new Date(0)).alias("new_date")
    ).toDicts() as any[];
    if (res[0].new_arr !== false) throw new Error("Expected reference equality (false) for new array");
    if (res[0].new_date !== false) throw new Error("Expected reference equality (false) for new Date");
});
