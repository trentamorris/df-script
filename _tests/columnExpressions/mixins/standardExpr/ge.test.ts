import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/ge.test.ts...");

const dfCol = $df.dataFrame([
    { a: 10, b: 10 },
    { a: 15, b: 10 },
    { a: 5, b: 10 }
]);

/** 1. Column vs Column comparison */
test("1. Column vs Column comparison", () => {
    const res = dfCol.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, true, false], "Case 1: col vs col");
});

/** 2. Numeric scalar comparison */
test("2. Numeric scalar comparison", () => {
    const res = dfCol.select([$df.col("a").ge(10).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, true, false], "Case 2: numeric scalar");
});

/** 3. Negative numbers comparison */
test("3. Negative numbers comparison", () => {
    const df = $df.dataFrame({ a: [-10, -5, -1, 0] });
    const res = df.select([$df.col("a").ge(-5).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true, true], "Case 3: negative numbers");
});

/** 4. Subnormal numbers comparison */
test("4. Subnormal numbers comparison", () => {
    const df = $df.dataFrame({ a: [0, Number.MIN_VALUE, 5e-324, -Number.MIN_VALUE] });
    const res = df.select([$df.col("a").ge(Number.MIN_VALUE).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true, false], "Case 4: subnormal numbers");
});

/** 5. MAX_SAFE_INTEGER boundary comparison */
test("5. MAX_SAFE_INTEGER boundary comparison", () => {
    const max = Number.MAX_SAFE_INTEGER;
    const df = $df.dataFrame({ a: [max - 1, max, max] });
    const res = df.select([$df.col("a").ge(max).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true], "Case 5: MAX_SAFE_INTEGER");
});

/** 6. -0 vs 0 comparison */
test("6. -0 vs 0 comparison", () => {
    const df = $df.dataFrame({ a: [-0, 0, -0], b: [0, -0, -0] });
    const res = df.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, true, true], "Case 6: -0 vs 0");
});

/** 7. NaN edge cases */
test("7. NaN edge cases", () => {
    const df = $df.dataFrame([
        { a: NaN, b: 10 },
        { a: 10, b: NaN },
        { a: NaN, b: NaN },
        { a: NaN, b: null }
    ]);
    const res = df.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 7: NaN ge 10");
    assertEqual(res[1].g, false, "Case 7: 10 ge NaN");
    assertEqual(res[2].g, false, "Case 7: NaN ge NaN");
    assert(Object.is(res[3].g, null), "Case 7: NaN ge null should be strictly null");
});

/** 8. Infinity and -Infinity comparisons */
test("8. Infinity and -Infinity comparisons", () => {
    const df = $df.dataFrame({
        a: [Infinity, Infinity, -Infinity, -Infinity, 0],
        b: [Infinity, 100, -Infinity, -100, -Infinity]
    });
    const res = df.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, true, true, false, true], "Case 8: Infinity/-Infinity");
});

/** 9. null and undefined in column (strict Object.is null) */
test("9. null and undefined in column (strict Object.is null)", () => {
    const df = $df.dataFrame({ a: [10, null, undefined, 20] });
    const res = df.select([$df.col("a").ge(15).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 9: 10 ge 15");
    assert(Object.is(res[1].g, null), "Case 9: null ge 15 should be strictly null");
    assert(Object.is(res[2].g, null), "Case 9: undefined ge 15 should be strictly null");
    assertEqual(res[3].g, true, "Case 9: 20 ge 15");
});

/** 10. ge(null) scalar comparison */
test("10. ge(null) scalar comparison", () => {
    const df = $df.dataFrame({ a: [10, null, 20] });
    const res = df.select([$df.col("a").ge(null).alias("g")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].g, null), `Case 10: row ${i} ge(null) should be strictly null`);
    }
});

/** 11. ge(undefined) scalar comparison */
test("11. ge(undefined) scalar comparison", () => {
    const df = $df.dataFrame({ a: [10, null, 20] });
    const res = df.select([$df.col("a").ge(undefined as any).alias("g")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].g, null), `Case 11: row ${i} ge(undefined) should be strictly null`);
    }
});

/** 12. Strings lexicographical comparison */
test("12. Strings lexicographical comparison", () => {
    const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
    const res = df.select([$df.col("s").ge("banana").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true], "Case 12: strings lexicographical");
});

/** 13. Strings empty string comparison */
test("13. Strings empty string comparison", () => {
    const df = $df.dataFrame({ s: ["", "a", ""] });
    const res = df.select([$df.col("s").ge("").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, true, true], "Case 13: empty string ge empty");
});

/** 14. Strings case sensitivity */
test("14. Strings case sensitivity", () => {
    const df = $df.dataFrame({ s: ["A", "Z", "a", "z"] });
    const res = df.select([$df.col("s").ge("a").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true, true], "Case 14: case sensitivity");
});

/** 15. Strings Unicode comparison */
test("15. Strings Unicode comparison", () => {
    const df = $df.dataFrame({ s: ["e", "é", "α", "β"] });
    const res = df.select([$df.col("s").ge("é").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true, true], "Case 15: Unicode strings");
});

/** 16. Booleans comparison */
test("16. Booleans comparison", () => {
    const df = $df.dataFrame({ a: [true, true, false, false], b: [true, false, true, false] });
    const res = df.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, true, false, true], "Case 16: booleans");
});

/** 17. BigInt comparison */
test("17. BigInt comparison", () => {
    const df = $df.dataFrame({ n: [-5n, 0n, 10n, 20n] });
    const res = df.select([$df.col("n").ge(10n).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true, true], "Case 17: BigInt");
});

/** 18. Date objects comparison including 1ms boundary */
test("18. Date objects comparison including 1ms boundary", () => {
    const base = new Date("2026-06-01T00:00:00.000Z");
    const before = new Date(base.getTime() - 1);
    const after = new Date(base.getTime() + 1);
    const df = $df.dataFrame({ d: [before, base, after] });
    const res = df.select([$df.col("d").ge(base).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true], "Case 18: Date 1ms boundary");
});

/** 19. Invalid Date comparison */
test("19. Invalid Date comparison", () => {
    const valid = new Date("2026-06-01T00:00:00.000Z");
    const invalid = new Date("invalid");
    const df = $df.dataFrame({ d: [invalid, valid] });
    const res = df.select([$df.col("d").ge(valid).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 19: invalid Date ge valid Date");
    assertEqual(res[1].g, true, "Case 19: valid Date ge valid Date");
});

/** 20. $df.lit() comparison */
test("20. $df.lit() comparison", () => {
    const res = dfCol.select([$df.col("a").ge($df.lit(10)).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, true, false], "Case 20: $df.lit()");
});

/** 21. Array literal comparison */
test("21. Array literal comparison", () => {
    const res = dfCol.select([$df.col("a").ge([10, 20, 0]).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, false, true], "Case 21: array literal");
});

/** 22. Sparse array literal comparison */
test("22. Sparse array literal comparison", () => {
    const sparse = [10, , 0] as (number | undefined)[];
    const res = dfCol.select([$df.col("a").ge(sparse).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, true, "Case 22: sparse[0]");
    assert(Object.is(res[1].g, null), "Case 22: sparse hole should be strictly null");
    assertEqual(res[2].g, true, "Case 22: sparse[2]");
});

/** 23. TypedArray Int32Array comparison */
test("23. TypedArray Int32Array comparison", () => {
    const rhs = new Int32Array([10, 20, 0]);
    const res = dfCol.select([$df.col("a").ge(rhs).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, false, true], "Case 23: Int32Array");
});

/** 24. TypedArray Float64Array comparison */
test("24. TypedArray Float64Array comparison", () => {
    const rhs = new Float64Array([10.5, 15.0, 4.9]);
    const res = dfCol.select([$df.col("a").ge(rhs).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true], "Case 24: Float64Array");
});

/** 25. TypedArray Float32Array comparison */
test("25. TypedArray Float32Array comparison", () => {
    const rhs = new Float32Array([10.0, 15.5, 5.0]);
    const res = dfCol.select([$df.col("a").ge(rhs).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, false, true], "Case 25: Float32Array");
});

/** 26. TypedArray subarray with non-zero byteOffset + backing buffer check */
test("26. TypedArray subarray with non-zero byteOffset + backing buffer check", () => {
    const backing = new Float64Array([999, 1000, 10, 20, 0, 888]);
    const sub = backing.subarray(2, 5);
    assert(sub.byteOffset > 0, "Case 26: subarray should have non-zero byteOffset");
    const res = dfCol.select([$df.col("a").ge(sub).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, false, true], "Case 26: subarray values");
    assertDeepEqual(Array.from(backing), [999, 1000, 10, 20, 0, 888], "Case 26: backing buffer untouched");
});

/** 27. 0-row DataFrame schema check */
test("27. 0-row DataFrame schema check", () => {
    const dfEmpty = $df.dataFrame({ a: [] }, { a: DataTypeRegistry.Int32 });
    const res = dfEmpty.select([$df.col("a").ge(10).alias("g")]);
    assertEqual(res.height, 0, "Case 27: height 0");
    assertEqual(res.schema.g, DataTypeRegistry.Boolean, "Case 27: schema is Boolean");
});

/** 28. 1-row DataFrame comparison */
test("28. 1-row DataFrame comparison", () => {
    const dfOne = $df.dataFrame({ a: [42] });
    const res = dfOne.select([$df.col("a").ge(42).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true], "Case 28: 1-row DF");
});

/** 29. slice(start, end) end-exclusive view */
test("29. slice(start, end) end-exclusive view", () => {
    const df = $df.dataFrame({ a: [1, 5, 10, 15, 20] });
    const res = df.slice(1, 4).select([$df.col("a").ge(10).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true], "Case 29: slice(1, 4)");
});

/** 30. Empty filter() result preserving schema */
test("30. Empty filter() result preserving schema", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.filter($df.col("a").gt(100)).select([$df.col("a").ge(2).alias("g")]);
    assertEqual(res.height, 0, "Case 30: empty filter height");
    assertEqual(res.schema.g, DataTypeRegistry.Boolean, "Case 30: empty filter schema");
});

/** 31. filter() with ge() dropping null, undefined, and NaN */
test("31. filter() with ge() dropping null, undefined, and NaN", () => {
    const df = $df.dataFrame({ a: [5, null, 10, undefined, NaN, 15, 20] });
    const res = df.filter($df.col("a").ge(10)).toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [10, 15, 20], "Case 31: filter with ge");
});

/** 32. Interleaved and null-key groupBy().agg() */
test("32. Interleaved and null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a"],
        a: [1, 10, 5, 2, 2, 15]
    });
    const res = df.groupBy("g")
        .agg([$df.col("a").ge(10).any().alias("any_ge10")])
        .toDicts() as any[];
    assertEqual(res.length, 3, "Case 32: 3 groups");
    assertEqual(res.find(r => r.g === "a").any_ge10, true, "Case 32: group a");
    assertEqual(res.find(r => r.g === "b").any_ge10, false, "Case 32: group b");
    assertEqual(res.find(r => r.g === null).any_ge10, true, "Case 32: group null");
});

/** 33. Interleaved and null-key .over("g") */
test("33. Interleaved and null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a"],
        a: [1, 10, 5, 2, 2, 15]
    });
    const res = df.select([
        $df.col("g"),
        $df.col("a").ge(10).any().over("g").alias("ge10")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.ge10), [false, true, true, false, true, true], "Case 33: over('g')");
});

/** 34. Multi-col .over(["g1", "g2"]) with multi-row cross-combinations */
test("34. Multi-col .over([\"g1\", \"g2\"]) with multi-row cross-combinations", () => {
    const df = $df.dataFrame({
        g1: ["x", "x", "x", "y", "y"],
        g2: [1, 2, 1, 1, 2],
        a: [5, 2, 12, 3, 4]
    });
    const res = df.select([
        $df.col("a").ge(10).any().over(["g1", "g2"]).alias("ge10")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.ge10), [true, false, true, false, false], "Case 34: over(['g1', 'g2'])");
});

/** 35. .arr.eval() with ge() */
test("35. .arr.eval() with ge()", () => {
    const df = $df.dataFrame({ arr: [[1, 10, 20], [5, 9, 10]] });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().ge(10)).alias("mask")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].mask, [false, true, true], "Case 35: arr.eval row 0");
    assertDeepEqual(res[1].mask, [false, false, true], "Case 35: arr.eval row 1");
});

/** 36. withColumns() overwrite existing column */
test("36. withColumns() overwrite existing column", () => {
    const before = dfCol.toDicts() as any[];
    const out = dfCol.withColumns([$df.col("a").ge(10).alias("a")]);
    assertDeepEqual(out.columns, ["a", "b"], "Case 36: column order preserved");
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [true, true, false], "Case 36: withColumns overwrite");
    assertDeepEqual(res.map(r => r.b), [10, 10, 10], "Case 36: sibling b untouched");
    assertDeepEqual(dfCol.toDicts(), before, "Case 36: source dfCol unmutated");
});

/** 37. withColumns() append new column */
test("37. withColumns() append new column", () => {
    const before = dfCol.toDicts() as any[];
    const out = dfCol.withColumns([$df.col("a").ge(10).alias("flag")]);
    assertDeepEqual(out.columns, ["a", "b", "flag"], "Case 37: column order appended");
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.flag), [true, true, false], "Case 37: withColumns append");
    assertDeepEqual(res.map(r => r.a), [10, 15, 5], "Case 37: original column intact");
    assertDeepEqual(res.map(r => r.b), [10, 10, 10], "Case 37: sibling b untouched");
    assertDeepEqual(dfCol.toDicts(), before, "Case 37: source dfCol unmutated");
});

/** 38. Default unaliased column name */
test("38. Default unaliased column name", () => {
    const out = dfCol.select([$df.col("a").ge(10)]);
    assertDeepEqual(out.columns, ["a"], "Case 38: default unaliased column name");
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [true, true, false], "Case 38: default unaliased values");
});

/** 39. Missing column error on LHS citing "missing_lhs" */
test("39. Missing column error on LHS citing \"missing_lhs\"", () => {
    let threw = false;
    try {
        dfCol.select([$df.col("missing_lhs").ge(10)]);
    } catch (err) {
        threw = true;
        const msg = err instanceof Error ? err.message : String(err);
        assert(msg.toLowerCase().includes("missing_lhs"), `Case 39: error should cite "missing_lhs", got: ${msg}`);
    }
    assert(threw, "Case 39: should throw for missing LHS column");
});

/** 40. Missing column error on RHS citing "missing_rhs" */
test("40. Missing column error on RHS citing \"missing_rhs\"", () => {
    let threw = false;
    try {
        dfCol.select([$df.col("a").ge($df.col("missing_rhs"))]);
    } catch (err) {
        threw = true;
        const msg = err instanceof Error ? err.message : String(err);
        assert(msg.toLowerCase().includes("missing_rhs"), `Case 40: error should cite "missing_rhs", got: ${msg}`);
    }
    assert(threw, "Case 40: should throw for missing RHS column");
});

/** 41. Extended cross-DF expression reuse */
test("41. Extended cross-DF expression reuse", () => {
    const expr = $df.col("a").ge(10).alias("g");
    const df1 = $df.dataFrame({ a: [5, 10] });
    const df2 = $df.dataFrame({ a: [15, 2, 10] });
    const df3 = $df.dataFrame({ a: [null, 9, 10] });
    assertDeepEqual((df1.select([expr]).toDicts() as any[]).map(r => r.g), [false, true], "Case 41: df1");
    assertDeepEqual((df2.select([expr]).toDicts() as any[]).map(r => r.g), [true, false, true], "Case 41: df2");
    const r3 = df3.select([expr]).toDicts() as any[];
    assert(Object.is(r3[0].g, null), "Case 41: df3 null row should be strictly null");
    assertEqual(r3[1].g, false, "Case 41: df3 row 1");
    assertEqual(r3[2].g, true, "Case 41: df3 row 2");
});

/** 42. Materialized source immutability including caller arrays/TypedArrays */
test("42. Materialized source immutability including caller arrays/TypedArrays", () => {
    const rawArr = [10, 15, 5];
    const rawTyped = new Float64Array([10, 12, 8]);
    const dfSrc = $df.dataFrame({ a: rawArr, b: rawTyped });
    const before = dfSrc.toDicts() as any[];
    const out = dfSrc.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(out.map(r => r.g), [true, true, false], "Case 42: result values");
    assertDeepEqual(dfSrc.toDicts(), before, "Case 42: source DF unchanged");
    assertDeepEqual(rawArr, [10, 15, 5], "Case 42: caller JS array unchanged");
    assertDeepEqual(Array.from(rawTyped), [10, 12, 8], "Case 42: caller TypedArray unchanged");
});

/** 43. Multi-column projection via col(["a", "b"]).ge(10) */
test("43. Multi-column projection via col([\"a\", \"b\"]).ge(10)", () => {
    const dfMulti = $df.dataFrame([
        { a: 5, b: 15 },
        { a: 10, b: 10 }
    ]);
    const res = dfMulti.select([$df.col(["a", "b"]).ge(10)]).toDicts() as any[];
    assertEqual(res[0].a, false, "Case 43: row 0 col a");
    assertEqual(res[0].b, true, "Case 43: row 0 col b");
    assertEqual(res[1].a, true, "Case 43: row 1 col a");
    assertEqual(res[1].b, true, "Case 43: row 1 col b");
});

/** 44. Chaining after ge() */
test("44. Chaining after ge()", () => {
    const res = dfCol.select([$df.col("a").ge(10).not().alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true], "Case 44: chaining .not()");
});

/** 45. Large 10k-row loop verification */
test("45. Large 10k-row loop verification", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const dfLarge = $df.dataFrame({ a: vals });
    const res = dfLarge.select([$df.col("a").ge(5000).alias("g")]).toDicts() as any[];
    assertEqual(res.length, n, "Case 45: row count 10k");
    for (let i = 0; i < n; i++) {
        assertEqual(res[i].g, i >= 5000, `Case 45: mismatch at row ${i}`);
    }
});

/** 46. $df.lit() on LHS */
test("46. $df.lit() on LHS", () => {
    const df = $df.dataFrame({ a: [3, 5, 8, null] });
    const res = df.select([$df.lit(5).ge($df.col("a")).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, true, "Case 46: 5 >= 3");
    assertEqual(res[1].g, true, "Case 46: 5 >= 5");
    assertEqual(res[2].g, false, "Case 46: 5 >= 8");
    assert(Object.is(res[3].g, null), "Case 46: 5 >= null should be strictly null");
});

/** 47. Number.MIN_VALUE vs 0 and -Number.MIN_VALUE */
test("47. Number.MIN_VALUE vs 0 and -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [-Number.MIN_VALUE, 0, Number.MIN_VALUE] });
    const res = df.select([$df.col("a").ge(0).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true], "Case 47: subnormals vs 0");
});

/** 48. Floating-point 0.1 + 0.2 vs 0.3 */
test("48. Floating-point 0.1 + 0.2 vs 0.3", () => {
    const df = $df.dataFrame({ a: [0.1 + 0.2, 0.3] });
    const res1 = df.select([$df.col("a").ge(0.3).alias("g")]).toDicts() as any[];
    const res2 = df.select([$df.col("a").ge(0.1 + 0.2).alias("g")]).toDicts() as any[];
    assertDeepEqual(res1.map(r => r.g), [true, true], "Case 48: vs 0.3");
    assertDeepEqual(res2.map(r => r.g), [true, false], "Case 48: vs 0.1 + 0.2");
});

/** 49. Prototype property names as string values */
test("49. Prototype property names as string values", () => {
    const df = $df.dataFrame({ s: ["__proto__", "constructor", "toString", "hasOwnProperty", "valueOf"] });
    const res = df.select([$df.col("s").ge("hasOwnProperty").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true, true, true], "Case 49: proto names");
});

/** 50. null vs "null" vs "" group keys */
test("50. null vs \"null\" vs \"\" group keys", () => {
    const df = $df.dataFrame({
        g: [null, "null", "", null, "null", ""],
        a: [1, 10, 5, 2, 15, 2]
    });
    const res = df.groupBy("g")
        .agg([$df.col("a").ge(10).any().alias("any_ge10")])
        .toDicts() as any[];
    assertEqual(res.length, 3, "Case 50: 3 distinct group keys");
    assertEqual(res.find(r => r.g === null).any_ge10, false, "Case 50: null group");
    assertEqual(res.find(r => r.g === "null").any_ge10, true, "Case 50: 'null' string group");
    assertEqual(res.find(r => r.g === "").any_ge10, false, "Case 50: empty string group");
});

/** 51. Empty slice(2, 2) */
test("51. Empty slice(2, 2)", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4] });
    const res = df.slice(2, 2).select([$df.col("a").ge(2).alias("g")]);
    assertEqual(res.height, 0, "Case 51: slice(2, 2) height");
    assertEqual(res.schema.g, DataTypeRegistry.Boolean, "Case 51: slice(2, 2) schema");
});

/** 52. 0-row over("g") */
test("52. 0-row over(\"g\")", () => {
    const dfEmpty = $df.dataFrame({ g: [], a: [] }, { g: DataTypeRegistry.Utf8, a: DataTypeRegistry.Int32 });
    const res = dfEmpty.select([$df.col("a").ge(10).any().over("g").alias("ge10")]);
    assertEqual(res.height, 0, "Case 52: 0-row over height");
    assertEqual(res.schema.ge10, DataTypeRegistry.Boolean, "Case 52: 0-row over schema");
});

/** 53. Aliased RHS precedence */
test("53. Aliased RHS precedence", () => {
    const res = dfCol.select([$df.col("a").ge($df.col("b").alias("ignored_rhs"))]).toDicts() as any[];
    assert(Object.prototype.hasOwnProperty.call(res[0], "a"), "Case 53: LHS name takes precedence");
    assert(!Object.prototype.hasOwnProperty.call(res[0], "ignored_rhs"), "Case 53: RHS alias ignored");
    assertDeepEqual(res.map(r => r.a), [true, true, false], "Case 53: values");
});

/** 54. Multiple ge() calls in one select */
test("54. Multiple ge() calls in one select", () => {
    const res = dfCol.select([
        $df.col("a").ge(10).alias("ge10"),
        $df.col("a").ge(15).alias("ge15"),
        $df.col("b").ge($df.col("a")).alias("b_ge_a")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.ge10), [true, true, false], "Case 54: ge10");
    assertDeepEqual(res.map(r => r.ge15), [false, true, false], "Case 54: ge15");
    assertDeepEqual(res.map(r => r.b_ge_a), [true, false, true], "Case 54: b_ge_a");
});

/** 55. Reversed NaN / null / Infinity pairs and all-null column */
test("55. Reversed NaN / null / Infinity pairs and all-null column", () => {
    const df = $df.dataFrame([
        { a: null, b: NaN },
        { a: Infinity, b: -Infinity },
        { a: Number.MAX_VALUE, b: Infinity },
        { a: Infinity, b: NaN },
        { a: Infinity, b: null }
    ]);
    const res = df.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assert(Object.is(res[0].g, null), "Case 55: null ge NaN should be strictly null");
    assertEqual(res[1].g, true, "Case 55: Infinity ge -Infinity");
    assertEqual(res[2].g, false, "Case 55: MAX_VALUE ge Infinity");
    assertEqual(res[3].g, false, "Case 55: Infinity ge NaN");
    assert(Object.is(res[4].g, null), "Case 55: Infinity ge null should be strictly null");

    const rScalarNaN = dfCol.select([$df.col("a").ge(NaN).alias("g")]).toDicts() as any[];
    assertDeepEqual(rScalarNaN.map(r => r.g), [false, false, false], "Case 55: col ge(NaN)");

    const rLitNaN = dfCol.select([$df.lit(NaN).ge($df.col("a")).alias("g")]).toDicts() as any[];
    assertDeepEqual(rLitNaN.map(r => r.g), [false, false, false], "Case 55: lit(NaN) ge col");

    const dfAllNull = $df.dataFrame({ a: [null, null, null] });
    const rAllNull = dfAllNull.select([$df.col("a").ge(10).alias("g")]).toDicts() as any[];
    for (let i = 0; i < rAllNull.length; i++) {
        assert(Object.is(rAllNull[i].g, null), `Case 55: all-null row ${i} should be strictly null`);
    }
});

/** 56. BigInt precision beyond MAX_SAFE_INTEGER */
test("56. BigInt precision beyond MAX_SAFE_INTEGER", () => {
    const a = 9007199254740993n;
    const b = 9007199254740992n;
    const df = $df.dataFrame({ lhs: [a, b], rhs: [b, a] });
    const res = df.select([$df.col("lhs").ge($df.col("rhs")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, false], "Case 56: BigInt precision beyond MAX_SAFE_INTEGER");
});

/** 57. Date symmetry, invalid Date, null, and distinct equal-timestamp instances */
test("57. Date symmetry, invalid Date, null, and distinct equal-timestamp instances", () => {
    const d1 = new Date("2026-06-01T00:00:00.000Z");
    const d2 = new Date(d1.getTime());
    const invalid = new Date("invalid");
    const df = $df.dataFrame({
        a: [d1, invalid, invalid, null, d1, d1],
        b: [invalid, invalid, null, invalid, null, d2]
    });
    const res = df.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 57: valid ge invalid");
    assertEqual(res[1].g, false, "Case 57: invalid ge invalid");
    assert(Object.is(res[2].g, null), "Case 57: invalid ge null should be strictly null");
    assert(Object.is(res[3].g, null), "Case 57: null ge invalid should be strictly null");
    assert(Object.is(res[4].g, null), "Case 57: Date ge null should be strictly null");
    assertEqual(res[5].g, true, "Case 57: equal-timestamp distinct Date instances");
});

/** 58. Algebraic / Kleene consistency and NaN contrast */
test("58. Algebraic / Kleene consistency and NaN contrast", () => {
    const df = $df.dataFrame({
        a: [5, 10, 15, NaN, null],
        b: [10, 10, 10, 10, 10]
    });
    const res = df.select([
        $df.col("a").ge($df.col("b")).alias("ge"),
        $df.col("a").gt($df.col("b")).or($df.col("a").eq($df.col("b"))).alias("gt_or_eq"),
        $df.col("a").ge(10).not().alias("not_ge10"),
        $df.col("a").lt(10).alias("lt10")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].ge, res[i].gt_or_eq), `Case 58: row ${i} ge === gt.or(eq)`);
    }
    assertEqual(res[3].not_ge10, true, "Case 58: NaN ge(10).not() is true");
    assertEqual(res[3].lt10, false, "Case 58: NaN lt(10) is false");
});

/** 59. String code-unit traps (numeric strings, NFC vs NFD, surrogate pair) */
test("59. String code-unit traps (numeric strings, NFC vs NFD, surrogate pair)", () => {
    const df = $df.dataFrame({
        a: ["10", "\u00e9", "😀"],
        b: ["2", "e\u0301", "\uFFFD"]
    });
    const res = df.select([$df.col("a").ge($df.col("b")).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 59: '10' ge '2' is false");
    assertEqual(res[1].g, true, "Case 59: NFC '\\u00e9' ge NFD 'e\\u0301'");
    assertEqual(res[2].g, false, "Case 59: surrogate pair '😀' ge '\\uFFFD' is false");
});

/** 60. Sparse JS array on LHS column */
test("60. Sparse JS array on LHS column", () => {
    const sparse = [10, , 20] as (number | undefined)[];
    const df = $df.dataFrame({ a: sparse });
    const res = df.select([$df.col("a").ge(10).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, true, "Case 60: sparse LHS row 0");
    assert(Object.is(res[1].g, null), "Case 60: sparse LHS hole should be strictly null");
    assertEqual(res[2].g, true, "Case 60: sparse LHS row 2");
});

/** 61. .arr.eval() with empty inner, null outer, inner null/undefined/NaN */
test("61. .arr.eval() with empty inner, null outer, inner null/undefined/NaN", () => {
    const df = $df.dataFrame({
        arr: [[], null, [null, undefined, NaN, 10, 5]]
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().ge(10)).alias("mask")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].mask, [], "Case 61: empty inner array");
    assert(Object.is(res[1].mask, null), "Case 61: null outer row");
    assert(Object.is(res[2].mask[0], null), "Case 61: inner null");
    assert(Object.is(res[2].mask[1], null), "Case 61: inner undefined");
    assertEqual(res[2].mask[2], false, "Case 61: inner NaN");
    assertEqual(res[2].mask[3], true, "Case 61: inner 10");
    assertEqual(res[2].mask[4], false, "Case 61: inner 5");
});

/** 62. Computed expressions and 1-row reduction broadcast */
test("62. Computed expressions and 1-row reduction broadcast", () => {
    const df = $df.dataFrame({ a: [2, 4, 6, 8], b: [1, 2, 4, 3] });
    const rComp = df.select([
        $df.col("a").add(1).ge($df.col("b").mul(2)).alias("g")
    ]).toDicts() as any[];
    assertDeepEqual(rComp.map(r => r.g), [true, true, false, true], "Case 62: computed expr");

    const rRed = df.select([
        $df.col("a").ge($df.col("a").mean()).alias("g")
    ]).toDicts() as any[];
    assertDeepEqual(rRed.map(r => r.g), [false, false, true, true], "Case 62: 1-row reduction broadcast");
});

/** 63. 0-row groupBy() and $df.lit(5).ge(col("a")) on 0-row DF */
test("63. 0-row groupBy() and $df.lit(5).ge(col(\"a\")) on 0-row DF", () => {
    const dfEmpty = $df.dataFrame({ g: [], a: [] }, { g: DataTypeRegistry.Utf8, a: DataTypeRegistry.Int32 });
    const rGroup = dfEmpty.groupBy("g").agg([$df.col("a").ge(10).any().alias("any_ge10")]);
    assertEqual(rGroup.height, 0, "Case 63: 0-row groupBy height");
    assertEqual(rGroup.schema.any_ge10, DataTypeRegistry.Boolean, "Case 63: 0-row groupBy schema");

    const rLit = dfEmpty.select([$df.lit(5).ge($df.col("a")).alias("g")]);
    assertEqual(rLit.height, 0, "Case 63: 0-row lit ge col height");
    assertEqual(rLit.schema.g, DataTypeRegistry.Boolean, "Case 63: 0-row lit ge col schema");
});

console.log("All ge tests passed!");
