import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/gt.test.ts...");

const dfCol = $df.dataFrame([
    { a: 10, b: 10 },
    { a: 15, b: 10 },
    { a: 5, b: 10 }
]);

/** 1. Column vs Column comparison */
test("1. Column vs Column comparison", () => {
    const res = dfCol.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, false], "Case 1: col vs col");
});

/** 2. Numeric scalar comparison */
test("2. Numeric scalar comparison", () => {
    const res = dfCol.select([$df.col("a").gt(10).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, false], "Case 2: numeric scalar");
});

/** 3. Negative numbers comparison */
test("3. Negative numbers comparison", () => {
    const df = $df.dataFrame({ a: [-10, -5, -1, 0] });
    const res = df.select([$df.col("a").gt(-5).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true, true], "Case 3: negative numbers");
});

/** 4. Subnormal numbers comparison */
test("4. Subnormal numbers comparison", () => {
    const df = $df.dataFrame({ a: [0, Number.MIN_VALUE, Number.MIN_VALUE * 2, -Number.MIN_VALUE] });
    const res = df.select([$df.col("a").gt(Number.MIN_VALUE).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true, false], "Case 4: subnormal numbers");
});

/** 5. MAX_SAFE_INTEGER boundary comparison */
test("5. MAX_SAFE_INTEGER boundary comparison", () => {
    const max = Number.MAX_SAFE_INTEGER;
    const df = $df.dataFrame({ a: [max - 1, max, max] });
    const res = df.select([$df.col("a").gt(max - 1).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true], "Case 5: MAX_SAFE_INTEGER");
});

/** 6. -0 vs 0 comparison */
test("6. -0 vs 0 comparison", () => {
    const df = $df.dataFrame({ a: [-0, 0, -0], b: [0, -0, -0] });
    const res = df.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, false], "Case 6: -0 vs 0");
});

/** 7. NaN edge cases */
test("7. NaN edge cases", () => {
    const df = $df.dataFrame([
        { a: NaN, b: 10 },
        { a: 10, b: NaN },
        { a: NaN, b: NaN },
        { a: NaN, b: null }
    ]);
    const res = df.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 7: NaN gt 10");
    assertEqual(res[1].g, false, "Case 7: 10 gt NaN");
    assertEqual(res[2].g, false, "Case 7: NaN gt NaN");
    assert(Object.is(res[3].g, null), "Case 7: NaN gt null should be strictly null");
});

/** 8. Infinity and -Infinity comparisons */
test("8. Infinity and -Infinity comparisons", () => {
    const df = $df.dataFrame({
        a: [Infinity, Infinity, -Infinity, -Infinity, 0],
        b: [Infinity, 100, -Infinity, -100, -Infinity]
    });
    const res = df.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, false, false, true], "Case 8: Infinity/-Infinity");
});

/** 9. null and undefined in column (strict Object.is null) */
test("9. null and undefined in column (strict Object.is null)", () => {
    const df = $df.dataFrame({ a: [10, null, undefined, 20] });
    const res = df.select([$df.col("a").gt(15).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 9: 10 gt 15");
    assert(Object.is(res[1].g, null), "Case 9: null gt 15 should be strictly null");
    assert(Object.is(res[2].g, null), "Case 9: undefined gt 15 should be strictly null");
    assertEqual(res[3].g, true, "Case 9: 20 gt 15");
});

/** 10. gt(null) scalar comparison */
test("10. gt(null) scalar comparison", () => {
    const df = $df.dataFrame({ a: [10, null, 20] });
    const res = df.select([$df.col("a").gt(null).alias("g")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].g, null), `Case 10: row ${i} gt(null) should be strictly null`);
    }
});

/** 11. gt(undefined) scalar comparison */
test("11. gt(undefined) scalar comparison", () => {
    const df = $df.dataFrame({ a: [10, null, 20] });
    const res = df.select([$df.col("a").gt(undefined as any).alias("g")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].g, null), `Case 11: row ${i} gt(undefined) should be strictly null`);
    }
});

/** 12. Strings lexicographical comparison */
test("12. Strings lexicographical comparison", () => {
    const df = $df.dataFrame({ s: ["apple", "banana", "cherry"] });
    const res = df.select([$df.col("s").gt("banana").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true], "Case 12: strings lexicographical");
});

/** 13. Strings empty string comparison */
test("13. Strings empty string comparison", () => {
    const df = $df.dataFrame({ s: ["", "a", ""] });
    const res = df.select([$df.col("s").gt("").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, false], "Case 13: non-empty gt empty");
});

/** 14. Strings case sensitivity */
test("14. Strings case sensitivity", () => {
    const df = $df.dataFrame({ s: ["A", "Z", "a", "z"] });
    const res = df.select([$df.col("s").gt("a").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, false, true], "Case 14: case sensitivity");
});

/** 15. Strings Unicode comparison */
test("15. Strings Unicode comparison", () => {
    const df = $df.dataFrame({ s: ["e", "é", "α", "β"] });
    const res = df.select([$df.col("s").gt("é").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true, true], "Case 15: Unicode strings");
});

/** 16. Booleans comparison */
test("16. Booleans comparison", () => {
    const df = $df.dataFrame({ a: [true, true, false, false], b: [true, false, true, false] });
    const res = df.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, false, false], "Case 16: booleans");
});

/** 17. BigInt comparison */
test("17. BigInt comparison", () => {
    const df = $df.dataFrame({ n: [-5n, 0n, 10n, 20n] });
    const res = df.select([$df.col("n").gt(10n).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, false, true], "Case 17: BigInt");
});

/** 18. Date objects comparison including 1ms boundary */
test("18. Date objects comparison including 1ms boundary", () => {
    const base = new Date("2026-06-01T00:00:00.000Z");
    const before = new Date(base.getTime() - 1);
    const after = new Date(base.getTime() + 1);
    const df = $df.dataFrame({ d: [before, base, after] });
    const res = df.select([$df.col("d").gt(base).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true], "Case 18: Date 1ms boundary");
});

/** 19. Invalid Date comparison */
test("19. Invalid Date comparison", () => {
    const valid = new Date("2026-06-01T00:00:00.000Z");
    const invalid = new Date("invalid");
    const df = $df.dataFrame({ d: [invalid, valid] });
    const res = df.select([$df.col("d").gt(valid).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 19: invalid Date gt valid Date");
    assertEqual(res[1].g, false, "Case 19: valid Date gt valid Date");
});

/** 20. $df.lit() comparison */
test("20. $df.lit() comparison", () => {
    const res = dfCol.select([$df.col("a").gt($df.lit(10)).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, false], "Case 20: $df.lit()");
});

/** 21. Array literal comparison */
test("21. Array literal comparison", () => {
    const res = dfCol.select([$df.col("a").gt([10, 20, 0]).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true], "Case 21: array literal");
});

/** 22. Sparse array literal comparison */
test("22. Sparse array literal comparison", () => {
    const sparse = [10, , 0] as (number | undefined)[];
    const res = dfCol.select([$df.col("a").gt(sparse).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 22: sparse[0]");
    assert(Object.is(res[1].g, null), "Case 22: sparse hole should be strictly null");
    assertEqual(res[2].g, true, "Case 22: sparse[2]");
});

/** 23. TypedArray Int32Array comparison */
test("23. TypedArray Int32Array comparison", () => {
    const rhs = new Int32Array([10, 20, 0]);
    const res = dfCol.select([$df.col("a").gt(rhs).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true], "Case 23: Int32Array");
});

/** 24. TypedArray Float64Array comparison */
test("24. TypedArray Float64Array comparison", () => {
    const rhs = new Float64Array([10.5, 14.9, 4.9]);
    const res = dfCol.select([$df.col("a").gt(rhs).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, true], "Case 24: Float64Array");
});

/** 25. TypedArray Float32Array comparison */
test("25. TypedArray Float32Array comparison", () => {
    const rhs = new Float32Array([10.0, 14.5, 5.0]);
    const res = dfCol.select([$df.col("a").gt(rhs).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, true, false], "Case 25: Float32Array");
});

/** 26. TypedArray subarray with non-zero byteOffset + backing buffer check */
test("26. TypedArray subarray with non-zero byteOffset + backing buffer check", () => {
    const backing = new Float64Array([999, 1000, 10, 20, 0, 888]);
    const sub = backing.subarray(2, 5);
    assert(sub.byteOffset > 0, "Case 26: subarray should have non-zero byteOffset");
    const res = dfCol.select([$df.col("a").gt(sub).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true], "Case 26: subarray values");
    assertDeepEqual(Array.from(backing), [999, 1000, 10, 20, 0, 888], "Case 26: backing buffer untouched");
});

/** 27. 0-row DataFrame schema check */
test("27. 0-row DataFrame schema check", () => {
    const dfEmpty = $df.dataFrame({ a: [] }, { a: DataTypeRegistry.Int32 });
    const res = dfEmpty.select([$df.col("a").gt(10).alias("g")]);
    assertEqual(res.height, 0, "Case 27: height 0");
    assertEqual(res.schema.g, DataTypeRegistry.Boolean, "Case 27: schema is Boolean");
});

/** 28. 1-row DataFrame comparison */
test("28. 1-row DataFrame comparison", () => {
    const dfOne = $df.dataFrame({ a: [42] });
    const res = dfOne.select([$df.col("a").gt(41).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true], "Case 28: 1-row DF");
});

/** 29. slice(start, end) end-exclusive view */
test("29. slice(start, end) end-exclusive view", () => {
    const df = $df.dataFrame({ a: [1, 5, 10, 15, 20] });
    const res = df.slice(1, 4).select([$df.col("a").gt(10).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true], "Case 29: slice(1, 4)");
});

/** 30. Empty filter() result preserving schema */
test("30. Empty filter() result preserving schema", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.filter($df.col("a").gt(100)).select([$df.col("a").gt(2).alias("g")]);
    assertEqual(res.height, 0, "Case 30: empty filter height");
    assertEqual(res.schema.g, DataTypeRegistry.Boolean, "Case 30: empty filter schema");
});

/** 31. filter() with gt() dropping null, undefined, and NaN */
test("31. filter() with gt() dropping null, undefined, and NaN", () => {
    const df = $df.dataFrame({ a: [5, null, 10, undefined, 15, NaN, 20] });
    const res = df.filter($df.col("a").gt(10)).toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [15, 20], "Case 31: filter with gt drops null/undefined/NaN");
});

/** 32. Interleaved and null-key groupBy().agg() */
test("32. Interleaved and null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a"],
        a: [1, 10, 5, 20, 2, 15]
    });
    const res = df.groupBy("g")
        .agg([$df.col("a").gt(10).any().alias("any_gt10")])
        .toDicts() as any[];
    assertEqual(res.length, 3, "Case 32: 3 groups");
    assertEqual(res.find(r => r.g === "a").any_gt10, true, "Case 32: group a");
    assertEqual(res.find(r => r.g === "b").any_gt10, true, "Case 32: group b");
    assertEqual(res.find(r => r.g === null).any_gt10, false, "Case 32: group null");
});

/** 33. Interleaved and null-key .over("g") */
test("33. Interleaved and null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a"],
        a: [1, 10, 5, 20, 2, 15]
    });
    const res = df.select([
        $df.col("g"),
        $df.col("a").gt(10).any().over("g").alias("gt10")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.gt10), [true, false, true, true, false, true], "Case 33: over('g')");
});

/** 34. Multi-col .over(["g1", "g2"]) */
test("34. Multi-col .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["x", "x", "x", "y", "y"],
        g2: [1, 2, 1, 1, 2],
        a: [5, 2, 12, 3, 4]
    });
    const res = df.select([
        $df.col("a").gt(10).any().over(["g1", "g2"]).alias("gt10")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.gt10), [true, false, true, false, false], "Case 34: over(['g1', 'g2'])");
});

/** 35. .arr.eval() with gt() */
test("35. .arr.eval() with gt()", () => {
    const df = $df.dataFrame({ arr: [[1, 10, 20], [5, 9, 10]] });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().gt(10)).alias("mask")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].mask, [false, false, true], "Case 35: arr.eval row 0");
    assertDeepEqual(res[1].mask, [false, false, false], "Case 35: arr.eval row 1");
});

/** 36. withColumns() overwrite existing column */
test("36. withColumns() overwrite existing column", () => {
    const out = dfCol.withColumns([$df.col("a").gt(10).alias("a")]);
    assertDeepEqual(out.columns, ["a", "b"], "Case 36: column order preserved");
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [false, true, false], "Case 36: withColumns overwrite");
    assertDeepEqual(res.map(r => r.b), [10, 10, 10], "Case 36: sibling b untouched");
    assertDeepEqual((dfCol.toDicts() as any[]).map(r => r.a), [10, 15, 5], "Case 36: source dfCol unmutated");
});

/** 37. withColumns() append new column */
test("37. withColumns() append new column", () => {
    const out = dfCol.withColumns([$df.col("a").gt(10).alias("flag")]);
    assertDeepEqual(out.columns, ["a", "b", "flag"], "Case 37: column order");
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.flag), [false, true, false], "Case 37: withColumns append");
    assertDeepEqual(res.map(r => r.a), [10, 15, 5], "Case 37: original column intact");
    assertDeepEqual(res.map(r => r.b), [10, 10, 10], "Case 37: sibling b untouched");
    assertDeepEqual((dfCol.toDicts() as any[]).map(r => r.a), [10, 15, 5], "Case 37: source dfCol unmutated");
});

/** 38. Default unaliased column name */
test("38. Default unaliased column name", () => {
    const out = dfCol.select([$df.col("a").gt(10)]);
    assertDeepEqual(out.columns, ["a"], "Case 38: default unaliased column name");
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [false, true, false], "Case 38: default unaliased values");
});

/** 39. Missing column error on LHS citing "missing_lhs" */
test("39. Missing column error on LHS citing \"missing_lhs\"", () => {
    let threw = false;
    try {
        dfCol.select([$df.col("missing_lhs").gt(10)]);
    } catch (err) {
        threw = true;
        const msg = err instanceof Error ? err.message : String(err);
        assert(msg.includes("missing_lhs"), `Case 39: error should cite "missing_lhs", got: ${msg}`);
    }
    assert(threw, "Case 39: should throw for missing LHS column");
});

/** 40. Missing column error on RHS citing "missing_rhs" */
test("40. Missing column error on RHS citing \"missing_rhs\"", () => {
    let threw = false;
    try {
        dfCol.select([$df.col("a").gt($df.col("missing_rhs"))]);
    } catch (err) {
        threw = true;
        const msg = err instanceof Error ? err.message : String(err);
        assert(msg.includes("missing_rhs"), `Case 40: error should cite "missing_rhs", got: ${msg}`);
    }
    assert(threw, "Case 40: should throw for missing RHS column");
});

/** 41. Extended cross-DF expression reuse */
test("41. Extended cross-DF expression reuse", () => {
    const expr = $df.col("a").gt(10).alias("g");
    const df1 = $df.dataFrame({ a: [5, 10] });
    const df2 = $df.dataFrame({ a: [15, 2, 11] });
    const df3 = $df.dataFrame({ a: [null, 10, 11] });
    assertDeepEqual((df1.select([expr]).toDicts() as any[]).map(r => r.g), [false, false], "Case 41: df1");
    assertDeepEqual((df2.select([expr]).toDicts() as any[]).map(r => r.g), [true, false, true], "Case 41: df2");
    const r3 = df3.select([expr]).toDicts() as any[];
    assert(Object.is(r3[0].g, null), "Case 41: df3 null row should be strictly null");
    assertEqual(r3[1].g, false, "Case 41: df3 row 1");
    assertEqual(r3[2].g, true, "Case 41: df3 row 2");
});

/** 42. Materialized source immutability */
test("42. Materialized source immutability", () => {
    const srcArr = [10, 15, 5];
    const srcTyped = new Float64Array([10, 10, 10]);
    const dfSrc = $df.dataFrame({ a: srcArr, b: srcTyped });
    const before = dfSrc.toDicts() as any[];
    const out = dfSrc.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(out.map(r => r.g), [false, true, false], "Case 42: materialized result");
    assertDeepEqual(dfSrc.toDicts() as any[], before, "Case 42: source DF unchanged");
    assertDeepEqual(srcArr, [10, 15, 5], "Case 42: original JS array unchanged");
    assertDeepEqual(Array.from(srcTyped), [10, 10, 10], "Case 42: original Float64Array unchanged");
});

/** 43. Multi-column projection via col(["a", "b"]).gt(10) */
test("43. Multi-column projection via col([\"a\", \"b\"]).gt(10)", () => {
    const dfMulti = $df.dataFrame([
        { a: 5, b: 15 },
        { a: 10, b: 10 }
    ]);
    const res = dfMulti.select([$df.col(["a", "b"]).gt(10)]).toDicts() as any[];
    assertEqual(res[0].a, false, "Case 43: row 0 col a");
    assertEqual(res[0].b, true, "Case 43: row 0 col b");
    assertEqual(res[1].a, false, "Case 43: row 1 col a");
    assertEqual(res[1].b, false, "Case 43: row 1 col b");
});

/** 44. Chaining after gt() */
test("44. Chaining after gt()", () => {
    const res = dfCol.select([$df.col("a").gt(10).not().alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, false, true], "Case 44: chaining .not()");
});

/** 45. Large 10k-row loop verification */
test("45. Large 10k-row loop verification", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const dfLarge = $df.dataFrame({ a: vals });
    const res = dfLarge.select([$df.col("a").gt(5000).alias("g")]).toDicts() as any[];
    assertEqual(res.length, n, "Case 45: row count 10k");
    for (let i = 0; i < n; i++) {
        assertEqual(res[i].g, i > 5000, `Case 45: mismatch at row ${i}`);
    }
});

/** 46. $df.lit() on LHS */
test("46. $df.lit() on LHS", () => {
    const df = $df.dataFrame({ a: [3, 5, 8, null] });
    const res = df.select([$df.lit(5).gt($df.col("a")).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, true, "Case 46: 5 > 3");
    assertEqual(res[1].g, false, "Case 46: 5 > 5");
    assertEqual(res[2].g, false, "Case 46: 5 > 8");
    assert(Object.is(res[3].g, null), "Case 46: 5 > null should be strictly null");
});

/** 47. Number.MIN_VALUE vs 0 and -Number.MIN_VALUE */
test("47. Number.MIN_VALUE vs 0 and -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [-Number.MIN_VALUE, 0, Number.MIN_VALUE] });
    const res = df.select([$df.col("a").gt(0).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true], "Case 47: subnormals vs 0");
});

/** 48. Floating-point 0.1 + 0.2 vs 0.3 */
test("48. Floating-point 0.1 + 0.2 vs 0.3", () => {
    const df = $df.dataFrame({ a: [0.1 + 0.2, 0.3] });
    const res1 = df.select([$df.col("a").gt(0.3).alias("g")]).toDicts() as any[];
    const res2 = df.select([$df.col("a").gt(0.1 + 0.2).alias("g")]).toDicts() as any[];
    assertDeepEqual(res1.map(r => r.g), [true, false], "Case 48: vs 0.3");
    assertDeepEqual(res2.map(r => r.g), [false, false], "Case 48: vs 0.1 + 0.2");
});

/** 49. Prototype property names as string values */
test("49. Prototype property names as string values", () => {
    const df = $df.dataFrame({ s: ["__proto__", "constructor", "toString", "hasOwnProperty", "valueOf"] });
    const res = df.select([$df.col("s").gt("hasOwnProperty").alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [false, false, true, false, true], "Case 49: proto names");
});

/** 50. null vs "null" vs "" group keys */
test("50. null vs \"null\" vs \"\" group keys", () => {
    const df = $df.dataFrame({
        g: [null, "null", "", null, "null", ""],
        a: [1, 10, 5, 2, 15, 2]
    });
    const res = df.groupBy("g")
        .agg([$df.col("a").gt(10).any().alias("any_gt10")])
        .toDicts() as any[];
    assertEqual(res.length, 3, "Case 50: 3 distinct group keys");
    assertEqual(res.find(r => r.g === null).any_gt10, false, "Case 50: null group");
    assertEqual(res.find(r => r.g === "null").any_gt10, true, "Case 50: 'null' string group");
    assertEqual(res.find(r => r.g === "").any_gt10, false, "Case 50: empty string group");
});

/** 51. Empty slice(2, 2) */
test("51. Empty slice(2, 2)", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4] });
    const res = df.slice(2, 2).select([$df.col("a").gt(2).alias("g")]);
    assertEqual(res.height, 0, "Case 51: slice(2, 2) height");
    assertEqual(res.schema.g, DataTypeRegistry.Boolean, "Case 51: slice(2, 2) schema");
});

/** 52. 0-row over("g") */
test("52. 0-row over(\"g\")", () => {
    const dfEmpty = $df.dataFrame({ g: [], a: [] }, { g: DataTypeRegistry.Utf8, a: DataTypeRegistry.Int32 });
    const res = dfEmpty.select([$df.col("a").gt(10).any().over("g").alias("gt10")]);
    assertEqual(res.height, 0, "Case 52: 0-row over height");
    assertEqual(res.schema.gt10, DataTypeRegistry.Boolean, "Case 52: 0-row over schema");
});

/** 53. Aliased RHS precedence */
test("53. Aliased RHS precedence", () => {
    const res = dfCol.select([$df.col("a").gt($df.col("b").alias("ignored_rhs"))]).toDicts() as any[];
    assert(Object.prototype.hasOwnProperty.call(res[0], "a"), "Case 53: LHS name takes precedence");
    assert(!Object.prototype.hasOwnProperty.call(res[0], "ignored_rhs"), "Case 53: RHS alias ignored");
    assertDeepEqual(res.map(r => r.a), [false, true, false], "Case 53: values");
});

/** 54. Multiple gt() calls in one select */
test("54. Multiple gt() calls in one select", () => {
    const res = dfCol.select([
        $df.col("a").gt(10).alias("gt10"),
        $df.col("a").gt(5).alias("gt5"),
        $df.col("b").gt($df.col("a")).alias("b_gt_a")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.gt10), [false, true, false], "Case 54: gt10");
    assertDeepEqual(res.map(r => r.gt5), [true, true, false], "Case 54: gt5");
    assertDeepEqual(res.map(r => r.b_gt_a), [false, false, true], "Case 54: b_gt_a");
});

/** 55. Self-comparison (col.gt(col)) across types */
test("55. Self-comparison (col.gt(col)) across types", () => {
    const dfNum = $df.dataFrame({ x: [0, -0, 42, -42, Infinity, -Infinity, NaN, null, undefined] });
    const rNum = dfNum.select([$df.col("x").gt($df.col("x")).alias("g")]).toDicts() as any[];
    for (let i = 0; i <= 6; i++) {
        assertEqual(rNum[i].g, false, `Case 55: numeric row ${i}`);
    }
    assert(Object.is(rNum[7].g, null), "Case 55: null self-compare should be strictly null");
    assert(Object.is(rNum[8].g, null), "Case 55: undefined self-compare should be strictly null");

    const dfStr = $df.dataFrame({ s: ["", "abc", "😀", null] });
    const rStr = dfStr.select([$df.col("s").gt($df.col("s")).alias("g")]).toDicts() as any[];
    assertDeepEqual(rStr.slice(0, 3).map(r => r.g), [false, false, false], "Case 55: string self-compare");
    assert(Object.is(rStr[3].g, null), "Case 55: string null self-compare");

    const dfDate = $df.dataFrame({ d: [new Date(0), new Date("invalid"), null] });
    const rDate = dfDate.select([$df.col("d").gt($df.col("d")).alias("g")]).toDicts() as any[];
    assertEqual(rDate[0].g, false, "Case 55: valid Date self-compare");
    assertEqual(rDate[1].g, false, "Case 55: invalid Date self-compare");
    assert(Object.is(rDate[2].g, null), "Case 55: null Date self-compare");

    const dfBig = $df.dataFrame({ n: [0n, 9007199254740993n, null] });
    const rBig = dfBig.select([$df.col("n").gt($df.col("n")).alias("g")]).toDicts() as any[];
    assertEqual(rBig[0].g, false, "Case 55: BigInt 0n self-compare");
    assertEqual(rBig[1].g, false, "Case 55: BigInt large self-compare");
    assert(Object.is(rBig[2].g, null), "Case 55: BigInt null self-compare");

    const dfBool = $df.dataFrame({ b: [true, false, null] });
    const rBool = dfBool.select([$df.col("b").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertEqual(rBool[0].g, false, "Case 55: true self-compare");
    assertEqual(rBool[1].g, false, "Case 55: false self-compare");
    assert(Object.is(rBool[2].g, null), "Case 55: bool null self-compare");
});

/** 56. Strict asymmetry and Kleene consistency on NaN */
test("56. Strict asymmetry and Kleene consistency on NaN", () => {
    const df = $df.dataFrame({ a: [1, 10, 20, NaN], b: [2, 10, 5, 10] });
    const res = df.select([
        $df.col("a").gt($df.col("b")).alias("a_gt_b"),
        $df.col("b").gt($df.col("a")).alias("b_gt_a"),
        $df.col("a").gt(10).not().alias("not_gt10"),
        $df.col("a").le(10).alias("le10")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].a_gt_b === true) {
            assertEqual(res[i].b_gt_a, false, `Case 56: asymmetry violated at row ${i}`);
        }
    }
    assertEqual(res[3].not_gt10, true, "Case 56: NaN.gt(10).not() should be true");
    assertEqual(res[3].le10, false, "Case 56: NaN.le(10) should be false");
});

/** 57. Date edge cases: distinct instances, valid/invalid/null, pre-epoch */
test("57. Date edge cases: distinct instances, valid/invalid/null, pre-epoch", () => {
    const d1 = new Date("2026-06-01T00:00:00.000Z");
    const d2 = new Date(d1.getTime());
    const invalid = new Date("invalid");
    const preEpoch = new Date(-1);
    const epoch = new Date(0);
    const df = $df.dataFrame({
        a: [d1, d1, invalid, invalid, null, d1, preEpoch, epoch],
        b: [d2, invalid, invalid, null, invalid, null, epoch, preEpoch]
    });
    const res = df.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 57: distinct Date same ts");
    assertEqual(res[1].g, false, "Case 57: valid > invalid");
    assertEqual(res[2].g, false, "Case 57: invalid > invalid");
    assert(Object.is(res[3].g, null), "Case 57: invalid > null");
    assert(Object.is(res[4].g, null), "Case 57: null > invalid");
    assert(Object.is(res[5].g, null), "Case 57: Date > null");
    assertEqual(res[6].g, false, "Case 57: pre-epoch > epoch");
    assertEqual(res[7].g, true, "Case 57: epoch > pre-epoch");
});

/** 58. BigInt precision beyond MAX_SAFE_INTEGER */
test("58. BigInt precision beyond MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame({
        a: [9007199254740993n, 9007199254740992n],
        b: [9007199254740992n, 9007199254740993n]
    });
    const res = df.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), [true, false], "Case 58: BigInt precision beyond MAX_SAFE_INTEGER");
});

/** 59. Reversed NaN, null, Infinity pairs and all-null column */
test("59. Reversed NaN, null, Infinity pairs and all-null column", () => {
    const df = $df.dataFrame({
        a: [null, Infinity, Number.MAX_VALUE, Infinity, Infinity],
        b: [NaN, -Infinity, Infinity, NaN, null]
    });
    const res = df.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assert(Object.is(res[0].g, null), "Case 59: null > NaN");
    assertEqual(res[1].g, true, "Case 59: Infinity > -Infinity");
    assertEqual(res[2].g, false, "Case 59: MAX_VALUE > Infinity");
    assertEqual(res[3].g, false, "Case 59: Infinity > NaN");
    assert(Object.is(res[4].g, null), "Case 59: Infinity > null");

    const dfScalar = $df.dataFrame({ x: [1, NaN, null] });
    const rScalar = dfScalar.select([
        $df.col("x").gt(NaN).alias("col_gt_nan"),
        $df.lit(NaN).gt($df.col("x")).alias("nan_gt_col")
    ]).toDicts() as any[];
    assertEqual(rScalar[0].col_gt_nan, false, "Case 59: 1 > scalar NaN");
    assertEqual(rScalar[1].col_gt_nan, false, "Case 59: NaN > scalar NaN");
    assert(Object.is(rScalar[2].col_gt_nan, null), "Case 59: null > scalar NaN");
    assertEqual(rScalar[0].nan_gt_col, false, "Case 59: lit(NaN) > 1");
    assertEqual(rScalar[1].nan_gt_col, false, "Case 59: lit(NaN) > NaN");
    assert(Object.is(rScalar[2].nan_gt_col, null), "Case 59: lit(NaN) > null");

    const dfAllNull = $df.dataFrame({ x: [null, null, null] });
    const rAllNull = dfAllNull.select([$df.col("x").gt(5).alias("g")]).toDicts() as any[];
    for (let i = 0; i < rAllNull.length; i++) {
        assert(Object.is(rAllNull[i].g, null), `Case 59: all-null row ${i}`);
    }
});

/** 60. String code-unit traps */
test("60. String code-unit traps", () => {
    const nfc = "\u00E9";
    const nfd = "e\u0301";
    const df = $df.dataFrame({
        a: ["10", nfc, "😀"],
        b: ["2", nfd, "\uFFFD"]
    });
    const res = df.select([$df.col("a").gt($df.col("b")).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 60: '10' > '2' is false");
    assertEqual(res[1].g, nfc > nfd, "Case 60: NFC vs NFD code-unit order");
    assertEqual(res[2].g, "😀" > "\uFFFD", "Case 60: surrogate pair vs U+FFFD");
});

/** 61. Sparse JS array on LHS column */
test("61. Sparse JS array on LHS column", () => {
    const sparse = [10, , 20] as (number | undefined)[];
    const df = $df.dataFrame({ a: sparse });
    const res = df.select([$df.col("a").gt(15).alias("g")]).toDicts() as any[];
    assertEqual(res[0].g, false, "Case 61: sparse[0]");
    assert(Object.is(res[1].g, null), "Case 61: sparse hole on LHS should be strictly null");
    assertEqual(res[2].g, true, "Case 61: sparse[2]");
});

/** 62. .arr.eval() with empty inner, null outer, inner null/undefined/NaN */
test("62. .arr.eval() with empty inner, null outer, inner null/undefined/NaN", () => {
    const df = $df.dataFrame({
        arr: [[], null, [null, undefined, NaN, 15]]
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().gt(10)).alias("mask")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].mask, [], "Case 62: empty inner array");
    assert(Object.is(res[1].mask, null), "Case 62: null outer row");
    assert(Object.is(res[2].mask[0], null), "Case 62: inner null");
    assert(Object.is(res[2].mask[1], null), "Case 62: inner undefined");
    assertEqual(res[2].mask[2], false, "Case 62: inner NaN");
    assertEqual(res[2].mask[3], true, "Case 62: inner 15 > 10");
});

/** 63. Computed expression and 1-row broadcast */
test("63. Computed expression and 1-row broadcast", () => {
    const df = $df.dataFrame({ a: [2, 4, 6, 8] });
    const res = df.select([
        $df.col("a").gt($df.col("a").mean()).alias("above_mean")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.above_mean), [false, false, true, true], "Case 63: col > col.mean()");
});

/** 64. 0-row groupBy() and $df.lit(5).gt(col('a')) on 0-row DF */
test("64. 0-row groupBy() and $df.lit(5).gt(col('a')) on 0-row DF", () => {
    const dfEmpty = $df.dataFrame({ g: [], a: [] }, { g: DataTypeRegistry.Utf8, a: DataTypeRegistry.Int32 });
    const rGroup = dfEmpty.groupBy("g").agg([$df.col("a").gt(10).any().alias("any_gt10")]);
    assertEqual(rGroup.height, 0, "Case 64: 0-row groupBy height");
    const rLit = dfEmpty.select([$df.lit(5).gt($df.col("a")).alias("g")]);
    assertEqual(rLit.height, 0, "Case 64: 0-row lit.gt(col) height");
    assertEqual(rLit.schema.g, DataTypeRegistry.Boolean, "Case 64: 0-row lit.gt(col) schema");
});

console.log("All gt tests passed!");
