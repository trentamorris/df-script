import { $df, Object as ObjectType } from "df-script";
import { assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Empty array returns null", () => {
    const df = $df.dataFrame({ a: [[]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Empty array");
});

test("Single element array returns that element", () => {
    const df = $df.dataFrame({ a: [[42]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 42, "Single element");
});

test("Even count of elements", () => {
    const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 2.5, "Even count");
});

test("Odd count of elements", () => {
    const df = $df.dataFrame({ a: [[10, 20, 30]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "Odd count");
});

test("All-null inner array returns null", () => {
    const df = $df.dataFrame({ a: [[null, null, null]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "All-null inner array");
});

test("All-undefined inner array returns null", () => {
    const df = $df.dataFrame({ a: [[undefined, undefined]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "All-undefined inner array");
});

test("Mixed null and undefined with numbers ignores nullish values", () => {
    const df = $df.dataFrame({ a: [[10, null, 20, undefined, 30]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "Mixed null/undefined with numbers");
});

test("Null row returns null", () => {
    const df = $df.dataFrame({ a: [null] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Null row");
});

test("Undefined row returns null", () => {
    const df = $df.dataFrame({ a: [undefined] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Undefined row");
});

test("Non-array scalar rows return null", () => {
    const df = $df.dataFrame({ a: [42, "hello", true, { x: 1 }] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null, null], "Non-array scalars");
});

test("Sparse array holes are ignored", () => {
    const sparse = [10, , , 20];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15, "Sparse array holes");
});

test("Frozen array works without mutation", () => {
    const frozen = Object.freeze([2, 4, 6]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 4, "Frozen array");
});

test("Negative numbers", () => {
    const df = $df.dataFrame({ a: [[-10, -20, -30]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], -20, "Negative numbers");
});

test("Floating point precision with Neumaier summation", () => {
    const df = $df.dataFrame({ a: [[1e16, 1, -1e16]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertApproxEqual(res[0], 1 / 3, 1e-12, "Neumaier float precision");
});

test("All zeros returns 0", () => {
    const df = $df.dataFrame({ a: [[0, 0, 0]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 0, "All zeros");
});

test("Negative zero normalizes to 0 via Neumaier sum", () => {
    const df = $df.dataFrame({ a: [[-0, -0]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 0, "Negative zero");
});

test("NaN with other numbers is skipped by getArrayStats", () => {
    const df = $df.dataFrame({ a: [[10, NaN, 20]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15, "NaN with other numbers");
});

test("All-NaN array returns null", () => {
    const df = $df.dataFrame({ a: [[NaN, NaN]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "All-NaN array");
});

test("Infinity with finite number is ignored by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[Infinity, 1]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 1, "Infinity with finite number");
});

test("-Infinity with finite number is ignored by toValidNumber", () => {
    const df = $df.dataFrame({ a: [[-Infinity, 1]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 1, "-Infinity with finite number");
});

test("Infinity and -Infinity are both ignored, returning null", () => {
    const df = $df.dataFrame({ a: [[Infinity, -Infinity]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Infinity + -Infinity");
});

test("Int32Array support", () => {
    const df = $df.dataFrame({ a: [new Int32Array([10, 20, 30])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "Int32Array");
});

test("Float64Array support", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.5, 2.5, 3.5])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 2.5, "Float64Array");
});

test("BigInt64Array support", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([10n, 20n, 30n])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "BigInt64Array");
});

test("BigUint64Array support", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([5n, 15n, 25n])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15, "BigUint64Array");
});

test("TypedArray subarray with non-zero byteOffset", () => {
    const base = new Int32Array([100, 10, 20, 30, 999]);
    const sub = base.subarray(1, 4);
    const df = $df.dataFrame({ a: [sub] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 20, "TypedArray non-zero byteOffset subarray");
});

test("Empty TypedArray returns null", () => {
    const df = $df.dataFrame({ a: [new Float64Array([])] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "Empty TypedArray");
});

test("Zero-row DataFrame returns empty column", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(res, [], "0-row DataFrame");
});

test("All-null column returns all nulls", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null], "All-null column");
});

test("All-empty-array column returns all nulls", () => {
    const df = $df.dataFrame({ a: [[], [], []] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(res, [null, null, null], "All-empty column");
});

test("Works with df.slice(start, end) (end is exclusive)", () => {
    const df = $df.dataFrame({ a: [[1, 2], [10, 20], [100, 200], [1000, 2000]] });
    const res = df.slice(1, 3).select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [15, 150], "df.slice(1, 3)");
});

test("Default output column name matches input column name", () => {
    const df = $df.dataFrame({ vals: [[2, 4, 6]] });
    const res = df.select($df.col("vals").arr.mean()).toDict()["vals"];
    assertEqual(res[0], 4, "Default column name");
});

test("Works inside withColumns", () => {
    const df = $df.dataFrame({ id: [1, 2], a: [[2, 4], [10, 20]] });
    const out = df.withColumns($df.col("a").arr.mean().alias("m")).toDict();
    assertDeepEqual(Array.from(out["id"]), [1, 2], "withColumns id preserved");
    assertDeepEqual(Array.from(out["m"]), [3, 15], "withColumns mean");
});

test("Works inside filter", () => {
    const df = $df.dataFrame({ id: [1, 2, 3], a: [[1, 3], [10, 20], [2, 4]] });
    const out = df.filter($df.col("a").arr.mean().gt(5)).toDict();
    assertDeepEqual(Array.from(out["id"]), [2], "filter by arr.mean()");
});

test("Works inside groupBy agg", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[10, 20], [30, 50], [5, 15]] });
    const out = df.groupBy("g").agg($df.col("a").arr.mean().mean().alias("avg_m")).sort({ by: "g" }).toDict();
    assertDeepEqual(Array.from(out["g"]), ["x", "y"], "groupBy keys");
    assertDeepEqual(Array.from(out["avg_m"]), [27.5, 10], "groupBy agg with arr.mean()");
});

test("Works with window function .over()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[10, 20], [30, 50], [5, 15]] });
    const out = df.select($df.col("a").arr.mean().mean().over("g").alias("w")).toDict()["w"];
    assertDeepEqual(Array.from(out), [27.5, 27.5, 10], "over() window");
});

test("Expression chaining after arr.mean()", () => {
    const df = $df.dataFrame({ a: [[10, 20], [30, 50]] });
    const out = df.select($df.col("a").arr.mean().mul(2).add(1).alias("c")).toDict()["c"];
    assertDeepEqual(Array.from(out), [31, 81], "Chaining mul().add()");
});

test("Large 100k+ element array", () => {
    const len = 100_001;
    const big = new Float64Array(len);
    for (let i = 0; i < len; i++) {
        big[i] = i;
    }
    const df = $df.dataFrame({ a: [big] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 50_000, "100k+ element array");
});

test("Plain BigInt array", () => {
    const df = $df.dataFrame({ a: [[10n, 20n, 30n]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [20], "plain BigInt array mean");
});

test("Overflow-adjacent large numbers", () => {
    const df = $df.dataFrame({ a: [[Number.MAX_VALUE, Number.MAX_VALUE]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], Infinity, "mean of MAX_VALUE pair overflows to Infinity");
});

test("Non-numeric string elements inside array", () => {
    const df = $df.dataFrame({ a: [["10", "20"]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15, "numeric string elements coerced in mean");
});

test("Boolean elements inside array", () => {
    const df = $df.dataFrame({ a: [[true, false]] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 0.5, "boolean elements coerced in mean");
});

test("Mixed numeric and non-numeric elements inside array", () => {
    const df = $df.dataFrame({ a: [[10, "20", true, {}, 30]] }, { a: ObjectType });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], 15.25, "mixed array coerces numeric strings and booleans, skips objects");
});

test("NaN and Infinity inside Float64Array", () => {
    const df = $df.dataFrame({
        a: [new Float64Array([NaN, 10, Infinity, 20]), new Float64Array([NaN, NaN])]
    });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertDeepEqual(Array.from(res), [15, null], "Float64Array skips NaN and Infinity");
});

test("All-hole sparse array", () => {
    const df = $df.dataFrame({ a: [new Array(5)] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "all-hole sparse array returns null");
});

test("Array-like plain object", () => {
    const df = $df.dataFrame({ a: [{ length: 2, 0: 10, 1: 20 }] });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "array-like plain object returns null");
});

test("Empty, whitespace, and non-numeric strings are skipped (not coerced to 0)", () => {
    const df = $df.dataFrame({
        a: [["", "   ", "abc"], [10, "", "   ", "abc", 20]]
    }, { a: ObjectType });
    const res = df.select($df.col("a").arr.mean().alias("m")).toDict()["m"];
    assertEqual(res[0], null, "blank and non-numeric strings return null");
    assertEqual(res[1], 15, "blank and non-numeric strings skipped in mixed array");
});
