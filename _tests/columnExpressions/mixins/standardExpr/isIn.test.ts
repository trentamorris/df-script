import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/isIn.test.ts...");

/** 1. Basic numeric membership */
test("1. Basic numeric membership", () => {
    const df = $df.dataFrame({ val: [10, 25, 30, 40] });
    const res = df.select($df.col("val").isIn([10, 30]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, false], "basic numeric membership");
});

/** 2. Empty candidate list returns false for non-null and null for null */
test("2. Empty candidate list returns false for non-null and null for null", () => {
    const df = $df.dataFrame({ val: [1, 2, null] });
    const res = df.select($df.col("val").isIn([]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, null], "empty candidate list");
});

/** 3. Null and undefined in column yield null (strict Object.is) */
test("3. Null and undefined in column yield null (strict Object.is)", () => {
    const df = $df.dataFrame({ val: [1, null, undefined, 2] });
    const res = df.select($df.col("val").isIn([1, null, undefined]).alias("r")).toDict()["r"];
    assert(Object.is(res[0], true), "1 should be true");
    assert(Object.is(res[1], null), "null should yield null");
    assert(Object.is(res[2], null), "undefined should yield null");
    assert(Object.is(res[3], false), "2 should be false");
});

/** 4. All-null column */
test("4. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").isIn([1, 2, null]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [null, null, null], "all-null column");
});

/** 5. Duplicate values in candidate list */
test("5. Duplicate values in candidate list", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.col("val").isIn([1, 1, 1, 2, 2]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false], "duplicate values in list");
});

/** 6. 0 and -0 equivalence */
test("6. 0 and -0 equivalence", () => {
    const df = $df.dataFrame({ val: [0, -0, 1] });
    const res = df.select($df.col("val").isIn([0]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false], "0 and -0 match 0");
});

/** 7. NaN membership in candidate list */
test("7. NaN membership in candidate list", () => {
    const df = $df.dataFrame({ val: [NaN, 10, null] });
    const res = df.select($df.col("val").isIn([NaN, 20]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, null], "NaN matches NaN in candidate list");
});

/** 8. Infinity and -Infinity membership */
test("8. Infinity and -Infinity membership", () => {
    const df = $df.dataFrame({ val: [Infinity, -Infinity, 0, NaN] });
    const res = df.select($df.col("val").isIn([Infinity, -Infinity]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false, false], "Infinity and -Infinity");
});

/** 9. Strings including prototype keys __proto__ and constructor */
test("9. Strings including prototype keys __proto__ and constructor", () => {
    const df = $df.dataFrame({ s: ["__proto__", "constructor", "toString", "apple"] });
    const res = df.select($df.col("s").isIn(["__proto__", "constructor"]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false, false], "prototype key strings");
});

/** 10. Boolean membership */
test("10. Boolean membership", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const res = df.select($df.col("b").isIn([true]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, null], "boolean membership");
});

/** 11. Date values including invalid Date */
test("11. Date values including invalid Date", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2025-06-15T00:00:00Z");
    const invalid = new Date(NaN);
    const df = $df.dataFrame({ d: [d1, d2, invalid, null] });
    const res = df.select($df.col("d").isIn([new Date("2025-01-01T00:00:00Z"), invalid]).alias("r")).toDict()["r"];
    assertEqual(res[0], true, "matching Date");
    assertEqual(res[1], false, "non-matching Date");
    assertEqual(res[3], null, "null Date");
});

/** 12. BigInt membership */
test("12. BigInt membership", () => {
    const df = $df.dataFrame({ bi: [10n, 20n, 30n, null] });
    const res = df.select($df.col("bi").isIn([10n, 30n]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, null], "BigInt membership");
});

/** 13. TypedArray candidate list */
test("13. TypedArray candidate list", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4] });
    const res = df.select($df.col("val").isIn(new Int32Array([2, 4]) as any).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false, true], "TypedArray candidate list");
});

/** 14. Set candidate value (not unwrapped by buildCanonicalSet, treated as single value) */
test("14. Set candidate value (not unwrapped by buildCanonicalSet, treated as single value)", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select($df.col("val").isIn(new Set([1, 2]) as any).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, false], "Set is treated as scalar in current implementation");
});

/** 15. Sparse array column */
test("15. Sparse array column", () => {
    const sparse: (number | null)[] = new Array(4);
    sparse[0] = 10;
    sparse[2] = 20;
    const df = $df.dataFrame({ val: sparse });
    const res = df.select($df.col("val").isIn([10, 30]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, null, false, null], "sparse array column");
});

/** 16. Int32Array column */
test("16. Int32Array column", () => {
    const df = $df.dataFrame({ val: new Int32Array([1, 2, 3]) });
    const res = df.select($df.col("val").isIn([1, 3]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Int32Array column");
});

/** 17. Float64Array column with NaN and Infinity */
test("17. Float64Array column with NaN and Infinity", () => {
    const df = $df.dataFrame({ val: new Float64Array([1.5, NaN, Infinity, -Infinity]) });
    const res = df.select($df.col("val").isIn([NaN, Infinity]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, true, false], "Float64Array column");
});

/** 18. Float32Array column */
test("18. Float32Array column", () => {
    const df = $df.dataFrame({ val: new Float32Array([0, 1, 2]) });
    const res = df.select($df.col("val").isIn([0, 2]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "Float32Array column");
});

/** 19. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("19. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Int32Array([99, 10, 20, 30, 88]);
    const snapshot = Array.from(backing);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").isIn([10, 30]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "subarray isIn");
    assertDeepEqual(Array.from(backing), snapshot, "backing buffer untouched");
});

/** 20. Zero-row DataFrame preserves Boolean schema */
test("20. Zero-row DataFrame preserves Boolean schema", () => {
    const df = $df.dataFrame({ val: [] }, { val: DataTypeRegistry.Float64 });
    const out = df.select($df.col("val").isIn([1, 2]).alias("r"));
    assertEqual(out.height, 0, "0-row height");
    assertEqual(out.schema["r"], DataTypeRegistry.Boolean, "0-row Boolean schema");
});

/** 21. Single-row DataFrame */
test("21. Single-row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").isIn([42]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true], "single-row DataFrame");
});

/** 22. Works after slice() */
test("22. Works after slice()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] }).slice(1, 4);
    const res = df.select($df.col("val").isIn([2, 4]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "after slice(1, 4)");
});

/** 23. Works after empty filter() */
test("23. Works after empty filter()", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] }).filter($df.col("val").gt(100));
    const out = df.select($df.col("val").isIn([1]).alias("r"));
    assertEqual(out.height, 0, "empty filter height");
    assertEqual(out.schema["r"], DataTypeRegistry.Boolean, "empty filter Boolean schema");
});

/** 24. Interleaved and null-key groupBy().agg() and .over("g") */
test("24. Interleaved and null-key groupBy().agg() and .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", null, "b", "a", null, "b"],
        val: [1, 2, 3, 4, 5, 6]
    });
    const overRes = df.withColumns($df.col("val").isIn([1, 3, 5]).over("g").alias("r")).sort({ by: "g" });
    assertEqual(overRes.height, 6, "over height");
    const aggRes = df.groupBy("g").agg($df.col("val").isIn([1, 2, 3]).sum().alias("cnt")).sort({ by: "g" });
    assertEqual(aggRes.height, 3, "groupBy agg height");
});

/** 25. Works inside arr.eval() */
test("25. Works inside arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[1, 2, 3], [4, 5]] });
    const res = df.select($df.col("arr").arr.eval($df.element().isIn([2, 4])).alias("r")).toDict()["r"];
    assertDeepEqual(res, [[false, true, false], [true, false]], "arr.eval isIn");
});

/** 26. withColumns() overwrite and append */
test("26. withColumns() overwrite and append", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const appended = df.withColumns($df.col("val").isIn([2]).alias("flag"));
    assertDeepEqual(appended.toDict()["val"], [1, 2, 3], "append keeps original");
    assertDeepEqual(appended.toDict()["flag"], [false, true, false], "append adds flag");
    const overwritten = df.withColumns($df.col("val").isIn([2]).alias("val"));
    assertDeepEqual(overwritten.toDict()["val"], [false, true, false], "overwrite replaces val");
});

/** 27. Default unaliased column name */
test("27. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    const out = df.select($df.col("val").isIn([1]));
    assertEqual(out.columns.length, 1, "single column");
    assertDeepEqual(out.toDict()[out.columns[0]], [true, false], "unaliased column values");
});

/** 28. Missing column throws error citing missing column name */
test("28. Missing column throws error citing missing column name", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing_col").isIn([1]).alias("r"));
    } catch (e: any) {
        threw = /missing/i.test(String(e?.message ?? e));
    }
    assert(threw, "missing column error should mention missing");
});

/** 29. Cross-DataFrame expression reuse */
test("29. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").isIn([1, 3]).alias("r");
    const df1 = $df.dataFrame({ val: [1, 2] });
    const df2 = $df.dataFrame({ val: [3, 4] });
    assertDeepEqual(df1.select(expr).toDict()["r"], [true, false], "reuse df1");
    assertDeepEqual(df2.select(expr).toDict()["r"], [true, false], "reuse df2");
});

/** 30. Materialized source immutability */
test("30. Materialized source immutability", () => {
    const src = [1, 2, 3];
    const df = $df.dataFrame({ val: src });
    const res = df.select($df.col("val").isIn([2]).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false], "isIn result");
    assertDeepEqual(src, [1, 2, 3], "source array unchanged");
    assertDeepEqual(df.toDict()["val"], [1, 2, 3], "df column unchanged");
});

/** 31. Large 10,000-row DataFrame */
test("31. Large 10,000-row DataFrame", () => {
    const N = 10000;
    const vals = new Int32Array(N);
    for (let i = 0; i < N; i++) vals[i] = i % 10;
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").isIn([0, 5]).alias("r")).toDict()["r"];
    assertEqual(res.length, N, "10k length");
    let matches = 0;
    for (let i = 0; i < N; i++) {
        const expected = i % 10 === 0 || i % 10 === 5;
        if (res[i] !== expected) throw new Error(`Mismatch at row ${i}`);
        if (res[i]) matches++;
    }
    assertEqual(matches, 2000, "10k match count");
});

console.log("ALL columnExpressions/mixins/standardExpr/isIn.test.ts PASSED!");
