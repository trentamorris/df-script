import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/all.test.ts...");

/** 1. all returns true when all elements are true */
test("1. all returns true when all elements are true", () => {
    const df = $df.dataFrame({ val: [true, true, true] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "all true");
});

/** 2. all returns false when all elements are false */
test("2. all returns false when all elements are false", () => {
    const df = $df.dataFrame({ val: [false, false, false] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "all false");
});

/** 3. all returns false for mixed true and false */
test("3. all returns false for mixed true and false", () => {
    const df = $df.dataFrame({ val: [true, false, true] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "mixed true/false");
});

/** 4. all returns true for single true element */
test("4. all returns true for single true element", () => {
    const df = $df.dataFrame({ val: [true] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "single true");
});

/** 5. all returns false for single false element */
test("5. all returns false for single false element", () => {
    const df = $df.dataFrame({ val: [false] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "single false");
});

/** 6. all handles all null values */
test("6. all handles all null values", () => {
    const df = $df.dataFrame({ val: [null, null] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "all null");
});

/** 7. all handles true and null */
test("7. all handles true and null", () => {
    const df = $df.dataFrame({ val: [true, null] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "true + null");
});

/** 8. all handles false and null */
test("8. all handles false and null", () => {
    const df = $df.dataFrame({ val: [false, null] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "false + null");
});

/** 9. all handles undefined values */
test("9. all handles undefined values", () => {
    const df = $df.dataFrame({ val: [true, undefined] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "true + undefined");
});

/** 10. all handles empty DataFrame (0 rows) */
test("10. all handles empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ val: [] as boolean[] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, null, "empty DF returns null");
});

/** 11. all handles empty slice */
test("11. all handles empty slice", () => {
    const df = $df.dataFrame({ val: [false, false] }).slice(0, 0);
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, null, "empty slice returns null");
});

/** 12. all handles empty filter result */
test("12. all handles empty filter result", () => {
    const df = $df.dataFrame({ val: [false, true] }).filter($df.col("val").eq(null));
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, null, "empty filter returns null");
});

/** 13. truthy/falsy coercion: 0 is falsy */
test("13. truthy/falsy coercion: 0 is falsy", () => {
    const df = $df.dataFrame({ val: [1, 0, 2] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "0 is falsy");
});

/** 14. truthy/falsy coercion: positive 1 is truthy */
test("14. truthy/falsy coercion: positive 1 is truthy", () => {
    const df = $df.dataFrame({ val: [1, 1, 1] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "1 is truthy");
});

/** 15. truthy/falsy coercion: negative -1 is truthy */
test("15. truthy/falsy coercion: negative -1 is truthy", () => {
    const df = $df.dataFrame({ val: [-1, -2, 1] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "-1 is truthy");
});

/** 16. truthy/falsy coercion: empty string "" is falsy */
test("16. truthy/falsy coercion: empty string \"\" is falsy", () => {
    const df = $df.dataFrame({ val: ["hi", ""] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "empty string is falsy");
});

/** 17. truthy/falsy coercion: non-empty string "hi" is truthy */
test("17. truthy/falsy coercion: non-empty string \"hi\" is truthy", () => {
    const df = $df.dataFrame({ val: ["hi", "ok"] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "non-empty strings are truthy");
});

/** 18. truthy/falsy coercion: NaN is falsy */
test("18. truthy/falsy coercion: NaN is falsy", () => {
    const df = $df.dataFrame({ val: [1, NaN] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "NaN is falsy");
});

/** 19. truthy/falsy coercion: Infinity is truthy */
test("19. truthy/falsy coercion: Infinity is truthy", () => {
    const df = $df.dataFrame({ val: [Infinity, -Infinity] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "Infinity is truthy");
});

/** 20. truthy/falsy coercion: objects are truthy */
test("20. truthy/falsy coercion: objects are truthy", () => {
    const df = $df.dataFrame({ val: [{ a: 1 }, {}] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "objects are truthy");
});

/** 21. isNull().all() returns true when all are null */
test("21. isNull().all() returns true when all are null", () => {
    const df = $df.dataFrame({ val: [null, null] });
    const res = df.select($df.col("val").isNull().all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "isNull().all() all null");
});

/** 22. isNull().all() returns false when one is non-null */
test("22. isNull().all() returns false when one is non-null", () => {
    const df = $df.dataFrame({ val: [null, 1] });
    const res = df.select($df.col("val").isNull().all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "isNull().all() mixed");
});

/** 23. isNan().all() returns true when all are NaN */
test("23. isNan().all() returns true when all are NaN", () => {
    const df = $df.dataFrame({ val: [NaN, NaN] });
    const res = df.select($df.col("val").isNan().all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "isNan().all() all NaN");
});

/** 24. isNan().all() returns false when one is valid number */
test("24. isNan().all() returns false when one is valid number", () => {
    const df = $df.dataFrame({ val: [NaN, 5] });
    const res = df.select($df.col("val").isNan().all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "isNan().all() mixed");
});

/** 25. gt(0).all() returns true when all > 0 */
test("25. gt(0).all() returns true when all > 0", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.col("val").gt(0).all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "gt(0).all() true");
});

/** 26. gt(0).all() returns false when one <= 0 */
test("26. gt(0).all() returns false when one <= 0", () => {
    const df = $df.dataFrame({ val: [1, 0, 3] });
    const res = df.select($df.col("val").gt(0).all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "gt(0).all() false");
});

/** 27. TypedArray input: Uint8Array all non-zero */
test("27. TypedArray input: Uint8Array all non-zero", () => {
    const df = $df.dataFrame({ val: new Uint8Array([1, 2, 255]) });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "Uint8Array all non-zero");
});

/** 28. TypedArray input: Uint8Array with zero */
test("28. TypedArray input: Uint8Array with zero", () => {
    const df = $df.dataFrame({ val: new Uint8Array([1, 0, 2]) });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "Uint8Array with zero");
});

/** 29. TypedArray input: Int32Array with negative and positive */
test("29. TypedArray input: Int32Array with negative and positive", () => {
    const df = $df.dataFrame({ val: new Int32Array([-1, 1, 42]) });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "Int32Array all non-zero");
});

/** 30. TypedArray input: Float64Array with NaN */
test("30. TypedArray input: Float64Array with NaN", () => {
    const df = $df.dataFrame({ val: new Float64Array([1.5, NaN, 2.5]) });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "Float64Array with NaN");
});

/** 31. schema dtype is Boolean */
test("31. schema dtype is Boolean", () => {
    const df = $df.dataFrame({ val: [true, false] });
    const res = df.select($df.col("val").all().alias("a"));
    assertEqual(res.schema["a"], DataTypeRegistry.Boolean, "schema dtype is Boolean");
});

/** 32. default unaliased column name preserved */
test("32. default unaliased column name preserved", () => {
    const df = $df.dataFrame({ val: [true, true] });
    const res = df.select($df.col("val").all());
    assert(res.columns.includes("val"), "default unaliased name is val");
    assertEqual((res.toDicts() as any[])[0].val, true, "default unaliased value");
});

/** 33. $df.lit(true).all() */
test("33. $df.lit(true).all()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.lit(true).all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "lit(true).all()");
});

/** 34. $df.lit(false).all() */
test("34. $df.lit(false).all()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.lit(false).all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "lit(false).all()");
});

/** 35. df.slice(1, 3) respects sliced window */
test("35. df.slice(1, 3) respects sliced window", () => {
    const df = $df.dataFrame({ val: [false, true, true, false] }).slice(1, 3);
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "slice(1, 3) all true");
});

/** 36. discriminating groupBy().agg() + sort({ by: "g" }) */
test("36. discriminating groupBy().agg() + sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a", "c"],
        val: [true, true, false, true, false],
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").all().alias("all_val"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g: "a", all_val: true },
            { g: "b", all_val: false },
            { g: "c", all_val: false },
        ],
        "groupBy().agg() discriminating groups",
    );
});

/** 37. discriminating over("g") window aggregation */
test("37. discriminating over(\"g\") window aggregation", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b"],
        val: [true, true, true, false],
    });
    const res = df
        .withColumns($df.col("val").all().over("g").alias("grp_all"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.grp_all),
        [true, false, true, false],
        "over('g') discriminating window",
    );
});

/** 38. arr.eval() with element().all() */
test("38. arr.eval() with element().all()", () => {
    const df = $df.dataFrame({
        arr: [[true, true], [true, false], [false, false]],
    });
    const res = df
        .select($df.col("arr").arr.eval($df.element().all()).alias("a"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.a),
        [[true], [false], [false]],
        "arr.eval with element().all()",
    );
});

/** 39. withColumns() does not mutate original DataFrame */
test("39. withColumns() does not mutate original DataFrame", () => {
    const df = $df.dataFrame({ val: [true, false] });
    const colsBefore = [...df.columns];
    const res = df.withColumns($df.col("val").all().alias("all_val"));
    assertDeepEqual(df.columns, colsBefore, "original DF columns unchanged");
    assert(res.columns.includes("all_val"), "new DF has all_val");
});

/** 40. idempotency: repeated calls yield identical results */
test("40. idempotency: repeated calls yield identical results", () => {
    const df = $df.dataFrame({ val: [true, true, false] });
    const expr = $df.col("val").all().alias("a");
    const r1 = df.select(expr).toDicts() as any[];
    const r2 = df.select(expr).toDicts() as any[];
    assertEqual(r1[0].a, r2[0].a, "idempotent result");
});

/** 41. duplicate values produce same boolean outcome */
test("41. duplicate values produce same boolean outcome", () => {
    const df = $df.dataFrame({ val: [true, true, true, true, true] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "duplicates all true");
});

/** 42. 10k rows all true */
test("42. 10k rows all true", () => {
    const n = 10000;
    const vals = new Array<boolean>(n).fill(true);
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "10k rows all true");
});

/** 43. 10k rows with single false at last position */
test("43. 10k rows with single false at last position", () => {
    const n = 10000;
    const vals = new Array<boolean>(n).fill(true);
    vals[n - 1] = false;
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "10k rows last false");
});

/** 44. null at index 0 followed by true */
test("44. null at index 0 followed by true", () => {
    const df = $df.dataFrame({ val: [null, true] });
    const res = df.select($df.col("val").all().alias("a"));
    assertEqual(res.height, 1, "reduction height is 1");
    assertEqual((res.toDicts() as any[])[0].a, false, "[null, true].all() === false");
});

/** 45. undefined at index 0 followed by true */
test("45. undefined at index 0 followed by true", () => {
    const df = $df.dataFrame({ val: [undefined, true] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "[undefined, true].all() === false");
});

/** 46. false at index 0 followed by true */
test("46. false at index 0 followed by true", () => {
    const df = $df.dataFrame({ val: [false, true] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "[false, true].all() === false");
});

/** 47. all-undefined column */
test("47. all-undefined column", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "[undefined, undefined].all() === false");
});

/** 48. gt(0).all() with inner null treats null as false */
test("48. gt(0).all() with inner null treats null as false", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const res = df.select($df.col("val").gt(0).all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "gt(0) with null yields [true, null, true] -> all() is false");
});

/** 49. -0 in Float64Array is falsy */
test("49. -0 in Float64Array is falsy", () => {
    const df = $df.dataFrame({ val: new Float64Array([1, -0, 1]) });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "Float64Array([1, -0, 1]).all() === false");
});

/** 50. Truthy strings that look falsy ("false", "0", " ") */
test("50. Truthy strings that look falsy (\"false\", \"0\", \" \")", () => {
    const df = $df.dataFrame({ val: ["false", "0", " "] });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "non-empty strings are truthy");
});

/** 51. TypedArray subarray with non-zero byteOffset */
test("51. TypedArray subarray with non-zero byteOffset", () => {
    const raw = new Uint8Array([0, 1, 2, 0]);
    const view = raw.subarray(1, 3); // [1, 2]
    const df = $df.dataFrame({ val: view });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "subarray([1, 2]).all() === true");
});

/** 52. Empty Uint8Array returns null */
test("52. Empty Uint8Array returns null", () => {
    const df = $df.dataFrame({ val: new Uint8Array([]) });
    const res = df.select($df.col("val").all().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, null, "empty Uint8Array returns null");
});

/** 53. Empty inner array and null outer row in arr.eval() */
test("53. Empty inner array and null outer row in arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[], [true], null] as any[] });
    const res = df.select($df.col("arr").arr.eval($df.element().all()).alias("a")).toDicts() as any[];
    assertDeepEqual(res[0].a, [true], "empty inner array in arr.eval returns vacuous [true]");
    assertDeepEqual(res[1].a, [true], "[true] returns [true]");
    assertEqual(res[2].a, null, "null outer row stays null");
});

/** 54. Reusing the same expression across different DataFrames (both true->false and false->true) */
test("54. Reusing the same expression across different DataFrames (both true->false and false->true)", () => {
    const expr = $df.col("val").all().alias("a");
    const r1 = $df.dataFrame({ val: [true, true] }).select(expr).toDicts() as any[];
    const r2 = $df.dataFrame({ val: [false, true] }).select(expr).toDicts() as any[];
    const r3 = $df.dataFrame({ val: [true, true] }).select(expr).toDicts() as any[];
    assertEqual(r1[0].a, true, "first DF all true");
    assertEqual(r2[0].a, false, "second DF not polluted by cached true");
    assertEqual(r3[0].a, true, "third DF not polluted by cached false");
});

/** 55. Missing column throws referencing column name */
test("55. Missing column throws referencing column name", () => {
    const df = $df.dataFrame({ val: [true, true] });
    let threw = false;
    try {
        df.select($df.col("missing").all());
    } catch (e: any) {
        threw = String(e?.message ?? e).includes("missing");
    }
    assert(threw, "missing column should throw referencing 'missing'");
});

/** 56. Sparse JS array with hole */
test("56. Sparse JS array with hole", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [true, , true] as any[];
    const res = $df.dataFrame({ val: sparse }).select($df.col("val").all().alias("a")).toArray("a");
    assertEqual(res[0], false, "sparse array hole is falsy");
});

/** 57. Multi-byte Int32Array subarray with non-zero byteOffset */
test("57. Multi-byte Int32Array subarray with non-zero byteOffset", () => {
    const raw = new Int32Array([0, 1, 2, 0]);
    const view = raw.subarray(1, 3); // [1, 2]
    const res = $df.dataFrame({ val: view }).select($df.col("val").all().alias("a")).toArray("a");
    assertEqual(res[0], true, "Int32Array subarray([1, 2]).all() === true");
});

/** 58. Plain JS -0 is falsy */
test("58. Plain JS -0 is falsy", () => {
    const res = $df.dataFrame({ val: [1, -0, 1] }).select($df.col("val").all().alias("a")).toArray("a");
    assertEqual(res[0], false, "[1, -0, 1].all() === false");
});

/** 59. BigInt values ([1n, 0n] -> false, [1n, -1n] -> true) */
test("59. BigInt values ([1n, 0n] -> false, [1n, -1n] -> true)", () => {
    const f = $df.dataFrame({ val: [1n, 0n] }).select($df.col("val").all().alias("a")).toArray("a");
    const t = $df.dataFrame({ val: [1n, -1n] }).select($df.col("val").all().alias("a")).toArray("a");
    assertEqual(f[0], false, "[1n, 0n].all() === false");
    assertEqual(t[0], true, "[1n, -1n].all() === true");
});

/** 60. Multiple .all() calls in one select */
test("60. Multiple .all() calls in one select", () => {
    const df = $df.dataFrame({ a: [true, true], b: [true, false] });
    const res = df.select([$df.col("a").all().alias("aa"), $df.col("b").all().alias("bb")]).toDicts() as any[];
    assertEqual(res[0].aa, true, "first all() === true");
    assertEqual(res[0].bb, false, "second all() === false");
});

/** 61. De Morgan duality on non-null booleans: col.all() === col.not().any().not() */
test("61. De Morgan duality on non-null booleans: col.all() === col.not().any().not()", () => {
    for (const vals of [[true, true], [false, false], [true, false], [false, true]]) {
        const df = $df.dataFrame({ val: vals });
        const lhs = df.select($df.col("val").all().alias("a")).toArray("a");
        const rhs = df.select($df.col("val").not().any().not().alias("a")).toArray("a");
        assertDeepEqual(lhs, rhs, `De Morgan duality for ${JSON.stringify(vals)}`);
    }
});

/** 62. groupBy("g") on 0-row DataFrame returns 0 rows */
test("62. groupBy(\"g\") on 0-row DataFrame returns 0 rows", () => {
    const emptyDf = $df.dataFrame({ g: [] as string[], val: [] as boolean[] });
    const res = emptyDf.groupBy("g").agg($df.col("val").all().alias("a"));
    assertEqual(res.height, 0, "0-row groupBy returns 0 rows");
});

/** 63. 10k rows with single false at index 0 */
test("63. 10k rows with single false at index 0", () => {
    const vals = new Array<boolean>(10_000).fill(true);
    vals[0] = false;
    const res = $df.dataFrame({ val: vals }).select($df.col("val").all().alias("a")).toArray("a");
    assertEqual(res[0], false, "10k rows with false at index 0");
});

console.log("Passed columnExpressions/mixins/standardExpr/all.test.ts (63 tests)!");
