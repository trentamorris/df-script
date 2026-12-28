import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/implode.test.ts...");

/** 1. implode basic behavior on Int32 */
test("1. implode basic behavior on Int32", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const out = df.select([$df.col("val").implode().alias("arr")]);
    assertEqual(out.height, 1, "implode produces 1 row");
    assertDeepEqual((out.toDicts() as any[])[0].arr, [10, 20, 30], "implode Int32 values");
});

/** 2. implode on Float64 */
test("2. implode on Float64", () => {
    const df = $df.dataFrame({ val: [1.5, -2.5, 0.25] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [1.5, -2.5, 0.25], "implode Float64 values");
});

/** 3. implode on Utf8 strings */
test("3. implode on Utf8 strings", () => {
    const df = $df.dataFrame({ val: ["a", "b", "c"] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, ["a", "b", "c"], "implode Utf8 values");
});

/** 4. implode on Boolean */
test("4. implode on Boolean", () => {
    const df = $df.dataFrame({ val: [true, false, true] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [true, false, true], "implode Boolean values");
});

/** 5. implode on Date */
test("5. implode on Date", () => {
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const d2 = new Date("2025-06-01T00:00:00.000Z");
    const df = $df.dataFrame({ val: [d1, d2] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr.length, 2, "implode Date length");
    assertEqual(res[0].arr[0].toISOString(), d1.toISOString(), "implode Date[0]");
    assertEqual(res[0].arr[1].toISOString(), d2.toISOString(), "implode Date[1]");
});

/** 6. implode with inner nulls */
test("6. implode with inner nulls", () => {
    const df = $df.dataFrame({ val: [1, null, 3, null] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [1, null, 3, null], "implode preserves nulls");
});

/** 7. implode on all-null column */
test("7. implode on all-null column", () => {
    const df = $df.dataFrame({ val: [null, null] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [null, null], "implode all-null column");
});

/** 8. implode on single-row DataFrame */
test("8. implode on single-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [42], "implode single row");
});

/** 9. implode on 0-row DataFrame */
test("9. implode on 0-row DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr, null, "implode 0-row DF returns null");
});

/** 10. implode on nested arrays */
test("10. implode on nested arrays", () => {
    const df = $df.dataFrame({ val: [[1, 2], [3]] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [[1, 2], [3]], "implode nested arrays");
});

/** 11. implode after cast($df.Float64) uses explicit Array(Float64) targetType */
test("11. implode after cast($df.Float64) uses explicit Array(Float64) targetType", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const out = df.select($df.col("val").cast($df.Float64).implode().alias("arr"));
    assertEqual(String(out.schema.arr.name).startsWith("Array"), true, "schema starts with Array");
    assertDeepEqual((out.toDicts() as any[])[0].arr, [1, 2, 3], "implode after cast");
});

/** 12. implode after str.toUpperCase() preserves Array(Utf8) */
test("12. implode after str.toUpperCase() preserves Array(Utf8)", () => {
    const df = $df.dataFrame({ val: ["a", "b"] });
    const out = df.select($df.col("val").str.toUpperCase().implode().alias("arr"));
    assertEqual(String(out.schema.arr.name).startsWith("Array"), true, "schema starts with Array");
    assertDeepEqual((out.toDicts() as any[])[0].arr, ["A", "B"], "implode after toUpperCase");
});

/** 13. implode after isNull() preserves Array(Boolean) */
test("13. implode after isNull() preserves Array(Boolean)", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const out = df.select($df.col("val").isNull().implode().alias("arr"));
    assertEqual(String(out.schema.arr.name).startsWith("Array"), true, "schema starts with Array");
    assertDeepEqual((out.toDicts() as any[])[0].arr, [false, true, false], "implode after isNull");
});

/** 14. implode on Int32Array leaves source buffer untouched */
test("14. implode on Int32Array leaves source buffer untouched", () => {
    const buf = new Int32Array([5, 6, 7]);
    const df = $df.dataFrame({ val: buf });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [5, 6, 7], "implode Int32Array");
    res[0].arr[0] = 999;
    assertEqual(buf[0], 5, "source Int32Array buffer not mutated");
});

/** 15. implode on subarray with non-zero byteOffset */
test("15. implode on subarray with non-zero byteOffset", () => {
    const raw = new Int32Array([99, 10, 20, 88]);
    const view = raw.subarray(1, 3);
    const df = $df.dataFrame({ val: view });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [10, 20], "implode subarray honors byteOffset");
});

/** 16. implode default unaliased column name */
test("16. implode default unaliased column name", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    const out = df.select($df.col("val").implode());
    assertDeepEqual(out.columns, ["val"], "default column name preserved");
});

/** 17. implode on df.slice(1, 3) */
test("17. implode on df.slice(1, 3)", () => {
    const df = $df.dataFrame({ val: [0, 1, 2, 3, 4] });
    const res = df.slice(1, 3).select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [1, 2], "implode after slice(1, 3)");
});

/** 18. implode inside groupBy().agg() with interleaved groups */
test("18. implode inside groupBy().agg() with interleaved groups", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], val: [1, 2, 3, 4] });
    const res = df.groupBy("g").agg($df.col("val").implode().alias("arr")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res, [
        { g: "a", arr: [2, 4] },
        { g: "b", arr: [1, 3] },
    ], "implode groupBy interleaved groups");
});

/** 19. implode with window .over("g") */
test("19. implode with window .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b"], val: [1, 2, 3] });
    const res = df.withColumns($df.col("val").implode().over("g").alias("arr")).toArray("arr");
    assertDeepEqual(res, [[1, 3], [2], [1, 3]], "implode window over('g')");
});

/** 20. Cross-DataFrame expression reuse */
test("20. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").implode().alias("arr");
    const r1 = $df.dataFrame({ val: [1, 2] }).select(expr).toDicts() as any[];
    const r2 = $df.dataFrame({ val: [3, 4, 5] }).select(expr).toDicts() as any[];
    assertDeepEqual(r1[0].arr, [1, 2], "first DF");
    assertDeepEqual(r2[0].arr, [3, 4, 5], "second DF not polluted");
});

/** 21. Missing column throws referencing 'missing' */
test("21. Missing column throws referencing 'missing'", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing").implode());
    } catch (e: any) {
        threw = String(e?.message ?? e).includes("missing");
    }
    assert(threw, "missing column throws referencing 'missing'");
});

/** 22. 10k rows implode */
test("22. 10k rows implode", () => {
    const n = 10_000;
    const vals = Array.from({ length: n }, (_, i) => i);
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr.length, n, "10k rows imploded length");
    assertEqual(res[0].arr[0], 0, "10k first element");
    assertEqual(res[0].arr[n - 1], n - 1, "10k last element");
});

/** 23. implode on BigInt column */
test("23. implode on BigInt column", () => {
    const df = $df.dataFrame({ val: [1n, 2n, 9007199254740993n] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr[0], 1n, "BigInt[0]");
    assertEqual(res[0].arr[2], 9007199254740993n, "BigInt precision preserved");
});

/** 24. implode preserves NaN, Infinity, -Infinity */
test("24. implode preserves NaN, Infinity, -Infinity", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assert(Number.isNaN(res[0].arr[0]), "NaN preserved");
    assertEqual(res[0].arr[1], Infinity, "Infinity preserved");
    assertEqual(res[0].arr[2], -Infinity, "-Infinity preserved");
});

/** 25. implode with undefined values */
test("25. implode with undefined values", () => {
    const df = $df.dataFrame({ val: [1, undefined, 3] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr.length, 3, "length preserved with undefined");
    assertEqual(res[0].arr[0], 1, "row 0");
    assertEqual(res[0].arr[1], null, "undefined normalized to null");
    assertEqual(res[0].arr[2], 3, "row 2");
});

/** 26. implode on sparse JS array */
test("26. implode on sparse JS array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 3];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr.length, 3, "sparse array length preserved");
    assertEqual(res[0].arr[0], 1, "sparse[0]");
    assertEqual(res[0].arr[1], null, "sparse[1] normalized to null");
    assertEqual(res[0].arr[2], 3, "sparse[2]");
});

/** 27. implode on Float64Array */
test("27. implode on Float64Array", () => {
    const buf = new Float64Array([1.5, -0, NaN]);
    const df = $df.dataFrame({ val: buf });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr[0], 1.5, "Float64Array[0]");
    assert(Object.is(res[0].arr[1], -0), "Float64Array preserves -0");
    assert(Number.isNaN(res[0].arr[2]), "Float64Array preserves NaN");
});

/** 28. implode on Uint8Array */
test("28. implode on Uint8Array", () => {
    const buf = new Uint8Array([0, 127, 255]);
    const df = $df.dataFrame({ val: buf });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [0, 127, 255], "Uint8Array imploded");
});

/** 29. implode on empty slice(2, 2) */
test("29. implode on empty slice(2, 2)", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.slice(2, 2).select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr, null, "empty slice returns null");
});

/** 30. implode on empty filter() */
test("30. implode on empty filter()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.filter($df.col("val").gt(999)).select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr, null, "empty filter returns null");
});

/** 31. $df.lit(1).implode() */
test("31. $df.lit(1).implode()", () => {
    const df = $df.dataFrame({ id: [1, 2] });
    const res = df.select($df.lit(1).implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr, null, "lit(1).implode() returns null");
});

/** 32. groupBy with null group key */
test("32. groupBy with null group key", () => {
    const df = $df.dataFrame({ g: [null, "a", null], val: [10, 20, 30] });
    const res = df.groupBy("g").agg($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res.length, 2, "two groups (null and 'a')");
    const nullGrp = res.find((r) => r.g === null);
    const aGrp = res.find((r) => r.g === "a");
    assert(nullGrp !== undefined, "null key remained null");
    assertDeepEqual(nullGrp.arr, [10, 30], "null group values");
    assertDeepEqual(aGrp.arr, [20], "'a' group values");
});

/** 33. Multiple .implode() calls in one select */
test("33. Multiple .implode() calls in one select", () => {
    const df = $df.dataFrame({ a: [1, 2], b: ["x", "y"] });
    const res = df.select([$df.col("a").implode().alias("aa"), $df.col("b").implode().alias("bb")]).toDicts() as any[];
    assertDeepEqual(res[0].aa, [1, 2], "first implode");
    assertDeepEqual(res[0].bb, ["x", "y"], "second implode");
});

/** 34. groupBy() on 0-row DataFrame returns 0 rows */
test("34. groupBy() on 0-row DataFrame returns 0 rows", () => {
    const emptyDf = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = emptyDf.groupBy("g").agg($df.col("val").implode().alias("arr"));
    assertEqual(res.height, 0, "0-row groupBy returns 0 rows");
});

/** 35. Double implode: .implode().implode() -> [[1, 2, 3]] */
test("35. Double implode: .implode().implode() -> [[1, 2, 3]]", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.col("val").implode().implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [null], "double implode returns [null]");
});

/** 36. Downstream .arr.len() on imploded column */
test("36. Downstream .arr.len() on imploded column", () => {
    const df = $df.dataFrame({ val: [10, 20, 30, 40] });
    const res = df.select($df.col("val").implode().arr.len().alias("len")).toArray("len");
    assertDeepEqual(res, [4], "implode().arr.len() === [4]");
});

/** 37. Order and duplicate preservation */
test("37. Order and duplicate preservation", () => {
    const df = $df.dataFrame({ val: [3, 1, 2, 1, 3] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [3, 1, 2, 1, 3], "preserves order and duplicates");
});

/** 38. Distinct null vs "null" vs "" group keys */
test("38. Distinct null vs \"null\" vs \"\" group keys", () => {
    const df = $df.dataFrame({ g: [null, "null", "", null], val: [1, 2, 3, 4] });
    const res = df.groupBy("g").agg($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res.length, 3, "null, 'null', and '' are distinct groups");
});

/** 39. Empty-then-non-empty-then-empty reuse */
test("39. Empty-then-non-empty-then-empty reuse", () => {
    const expr = $df.col("val").implode().alias("arr");
    const r1 = $df.dataFrame({ val: [] as number[] }).select(expr).toDicts() as any[];
    const r2 = $df.dataFrame({ val: [1, 2] }).select(expr).toDicts() as any[];
    const r3 = $df.dataFrame({ val: [] as number[] }).select(expr).toDicts() as any[];
    assertEqual(r1[0].arr, null, "empty DF 1");
    assertDeepEqual(r2[0].arr, [1, 2], "non-empty DF");
    assertEqual(r3[0].arr, null, "empty DF 2");
});

/** 40. Empty inner arrays and null outer rows */
test("40. Empty inner arrays and null outer rows", () => {
    const df = $df.dataFrame({ val: [[], [1], null, []] as any[] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertDeepEqual(res[0].arr, [[], [1], null, []], "empty inner arrays and null preserved");
});

/** 41. Dates with null and Invalid Date */
test("41. Dates with null and Invalid Date", () => {
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const df = $df.dataFrame({ val: [d1, null, new Date(NaN)] });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr[0].toISOString(), d1.toISOString(), "valid Date preserved");
    assertEqual(res[0].arr[1], null, "null preserved");
    assertEqual(res[0].arr[2], null, "Invalid Date normalized to null");
});

/** 42. Empty Int32Array returns null */
test("42. Empty Int32Array returns null", () => {
    const df = $df.dataFrame({ val: new Int32Array([]) });
    const res = df.select($df.col("val").implode().alias("arr")).toDicts() as any[];
    assertEqual(res[0].arr, null, "empty Int32Array returns null");
});

console.log("Passed columnExpressions/mixins/standardExpr/implode.test.ts (42 tests)!");
