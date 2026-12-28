import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/floorDiv.test.ts...");

/** 1. Positive integer exact floor division */
test("1. Positive integer exact floor division", () => {
    const df = $df.dataFrame({ a: [10], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 5, "10 // 2 should be 5");
});

/** 2. Positive integer floor division with remainder */
test("2. Positive integer floor division with remainder", () => {
    const df = $df.dataFrame({ a: [7], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "7 // 2 should be 3");
});

/** 3. Negative dividend floor division rounds towards -Infinity */
test("3. Negative dividend floor division rounds towards -Infinity", () => {
    const df = $df.dataFrame({ a: [-7], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -4, "-7 // 2 should be -4");
});

/** 4. Negative divisor floor division rounds towards -Infinity */
test("4. Negative divisor floor division rounds towards -Infinity", () => {
    const df = $df.dataFrame({ a: [7], b: [-2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -4, "7 // -2 should be -4");
});

/** 5. Both negative operands floor division */
test("5. Both negative operands floor division", () => {
    const df = $df.dataFrame({ a: [-7], b: [-2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "-7 // -2 should be 3");
});

/** 6. Negative exact floor division */
test("6. Negative exact floor division", () => {
    const df = $df.dataFrame({ a: [-20], b: [5] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -4, "-20 // 5 should be -4");
});

/** 7. Positive fractional floor division */
test("7. Positive fractional floor division", () => {
    const df = $df.dataFrame({ a: [7.5], b: [2.0] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "7.5 // 2.0 should be 3");
});

/** 8. Negative fractional floor division */
test("8. Negative fractional floor division", () => {
    const df = $df.dataFrame({ a: [-7.5], b: [2.0] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -4, "-7.5 // 2.0 should be -4");
});

/** 9. Fractional divisor */
test("9. Fractional divisor", () => {
    const df = $df.dataFrame({ a: [1.0], b: [0.3] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "1.0 // 0.3 should be 3");
});

/** 10. Division by zero returns null */
test("10. Division by zero returns null", () => {
    const df = $df.dataFrame({ a: [10], b: [0] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "10 // 0 should be null");
});

/** 11. Division by negative zero returns null */
test("11. Division by negative zero returns null", () => {
    const df = $df.dataFrame({ a: [10], b: [-0] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "10 // -0 should be null");
});

/** 12. Zero divided by zero returns null */
test("12. Zero divided by zero returns null", () => {
    const df = $df.dataFrame({ a: [0], b: [0] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "0 // 0 should be null");
});

/** 13. Negative zero dividend preserves -0 */
test("13. Negative zero dividend preserves -0", () => {
    const df = $df.dataFrame({ a: [-0], b: [2] }, { a: DataTypeRegistry.Float64, b: DataTypeRegistry.Float64 });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assert(Object.is(res[0].f, -0), "-0 // 2 should be -0");
});

/** 14. NaN dividend returns NaN */
test("14. NaN dividend returns NaN", () => {
    const df = $df.dataFrame({ a: [NaN], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assert(Number.isNaN(res[0].f), "NaN // 2 should be NaN");
});

/** 15. NaN divisor returns NaN */
test("15. NaN divisor returns NaN", () => {
    const df = $df.dataFrame({ a: [2], b: [NaN] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assert(Number.isNaN(res[0].f), "2 // NaN should be NaN");
});

/** 16. Positive Infinity dividend returns Infinity */
test("16. Positive Infinity dividend returns Infinity", () => {
    const df = $df.dataFrame({ a: [Infinity], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, Infinity, "Infinity // 2 should be Infinity");
});

/** 17. Negative Infinity dividend returns -Infinity */
test("17. Negative Infinity dividend returns -Infinity", () => {
    const df = $df.dataFrame({ a: [-Infinity], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -Infinity, "-Infinity // 2 should be -Infinity");
});

/** 18. Finite dividend divided by Infinity returns 0 */
test("18. Finite dividend divided by Infinity returns 0", () => {
    const df = $df.dataFrame({ a: [5], b: [Infinity] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 0, "5 // Infinity should be 0");
});

/** 19. Infinity divided by Infinity returns NaN */
test("19. Infinity divided by Infinity returns NaN", () => {
    const df = $df.dataFrame({ a: [Infinity], b: [Infinity] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assert(Number.isNaN(res[0].f), "Infinity // Infinity should be NaN");
});

/** 20. Null dividend returns null */
test("20. Null dividend returns null", () => {
    const df = $df.dataFrame({ a: [null], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "null // 2 should be null");
});

/** 21. Null divisor returns null */
test("21. Null divisor returns null", () => {
    const df = $df.dataFrame({ a: [5], b: [null] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "5 // null should be null");
});

/** 22. Undefined dividend returns null */
test("22. Undefined dividend returns null", () => {
    const df = $df.dataFrame({ a: [undefined as any], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "undefined // 2 should be null");
});

/** 23. Undefined divisor returns null */
test("23. Undefined divisor returns null", () => {
    const df = $df.dataFrame({ a: [5], b: [undefined as any] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "5 // undefined should be null");
});

/** 24. Scalar number argument */
test("24. Scalar number argument", () => {
    const df = $df.dataFrame({ a: [7, -7, 8] });
    const res = df.select([$df.col("a").floorDiv(2).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "7 // 2 should be 3");
    assertEqual(res[1].f, -4, "-7 // 2 should be -4");
    assertEqual(res[2].f, 4, "8 // 2 should be 4");
});

/** 25. Scalar literal via $df.lit() */
test("25. Scalar literal via $df.lit()", () => {
    const df = $df.dataFrame({ a: [7, -7, 8] });
    const res = df.select([$df.col("a").floorDiv($df.lit(2)).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "7 // lit(2) should be 3");
    assertEqual(res[1].f, -4, "-7 // lit(2) should be -4");
    assertEqual(res[2].f, 4, "8 // lit(2) should be 4");
});

/** 26. Scalar null literal via $df.lit(null) */
test("26. Scalar null literal via $df.lit(null)", () => {
    const df = $df.dataFrame({ a: [7, -7] });
    const res = df.select([$df.col("a").floorDiv($df.lit(null)).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "7 // lit(null) should be null");
    assertEqual(res[1].f, null, "-7 // lit(null) should be null");
});

/** 27. BigInt divisor with number column */
test("27. BigInt divisor with number column", () => {
    const df = $df.dataFrame({ a: [7, -7] });
    const res = df.select([$df.col("a").floorDiv(2n).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3n, "7 // 2n should be 3n");
    assertEqual(res[1].f, -4n, "-7 // 2n should be -4n");
});

/** 28. Non-numeric coercion guard: empty string LHS */
test("28. Non-numeric coercion guard: empty string LHS", () => {
    const df = $df.dataFrame({ a: ["" as any], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "'' // 2 should be null");
});

/** 29. Non-numeric coercion guard: numeric string LHS */
test("29. Non-numeric coercion guard: numeric string LHS", () => {
    const df = $df.dataFrame({ a: ["-42" as any], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "'-42' // 2 should be null");
});

/** 30. Non-numeric coercion guard: boolean LHS */
test("30. Non-numeric coercion guard: boolean LHS", () => {
    const df = $df.dataFrame({ a: [false as any, true as any], b: [2, 2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "false // 2 should be null");
    assertEqual(res[1].f, null, "true // 2 should be null");
});

/** 31. Non-numeric coercion guard: invalid Date LHS */
test("31. Non-numeric coercion guard: invalid Date LHS", () => {
    const df = $df.dataFrame({ a: [new Date("invalid") as any], b: [2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "invalid Date // 2 should be null");
});

/** 32. Non-numeric coercion guard: string/boolean/invalid Date RHS */
test("32. Non-numeric coercion guard: string/boolean/invalid Date RHS", () => {
    const df = $df.dataFrame({
        a: [10, 10, 10, 10, 10],
        b: ["" as any, "2" as any, false as any, true as any, new Date("invalid") as any],
    });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].f, null, `non-numeric RHS guard failed at index ${i}`);
    }
});

/** 33. Sparse array input */
test("33. Sparse array input", () => {
    const a: (number | undefined)[] = new Array(3);
    a[0] = 7;
    a[2] = -7;
    const df = $df.dataFrame({ a });
    const res = df.select([$df.col("a").floorDiv(2).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "sparse[0] should be 3");
    assertEqual(res[1].f, null, "sparse[1] hole should be null");
    assertEqual(res[2].f, -4, "sparse[2] should be -4");
});

/** 34. Int32Array input */
test("34. Int32Array input", () => {
    const i32 = new Int32Array([7, -7, 10]);
    const df = $df.dataFrame({ a: i32 });
    const out = df.select([$df.col("a").floorDiv(2).alias("f")]);
    assertEqual(out.schema.f, DataTypeRegistry.Int32, "Int32 floorDiv should report Int32 dtype");
    const res = out.toDicts() as any[];
    assertEqual(res[0].f, 3, "i32[0] // 2 should be 3");
    assertEqual(res[1].f, -4, "i32[1] // 2 should be -4");
    assertEqual(res[2].f, 5, "i32[2] // 2 should be 5");
});

/** 35. Float64Array input */
test("35. Float64Array input", () => {
    const f64 = new Float64Array([7.5, -7.5]);
    const df = $df.dataFrame({ a: f64 });
    const out = df.select([$df.col("a").floorDiv(2).alias("f")]);
    assertEqual(out.schema.f, DataTypeRegistry.Float64, "Float64 floorDiv should report Float64 dtype");
    const res = out.toDicts() as any[];
    assertEqual(res[0].f, 3, "f64[0] // 2 should be 3");
    assertEqual(res[1].f, -4, "f64[1] // 2 should be -4");
});

/** 36. Float32Array input */
test("36. Float32Array input", () => {
    const f32 = new Float32Array([7.5, -7.5]);
    const df = $df.dataFrame({ a: f32 });
    const out = df.select([$df.col("a").floorDiv(2).alias("f")]);
    assertEqual(out.schema.f, DataTypeRegistry.Float64, "Float32 floorDiv should report Float64 dtype");
    const res = out.toDicts() as any[];
    assertEqual(res[0].f, 3, "f32[0] // 2 should be 3");
    assertEqual(res[1].f, -4, "f32[1] // 2 should be -4");
});

/** 37. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("37. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Int32Array([99, 7, -7, 88]);
    const sub = backing.subarray(1, 3);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select([$df.col("a").floorDiv(2).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3, "sub[0] // 2 should be 3");
    assertEqual(res[1].f, -4, "sub[1] // 2 should be -4");
    assertDeepEqual(Array.from(backing), [99, 7, -7, 88], "backing buffer must not be mutated");
});

/** 38. 0-row DataFrame preserves schema */
test("38. 0-row DataFrame preserves schema", () => {
    const df = $df.dataFrame({ a: [], b: [] }, { a: DataTypeRegistry.Float64, b: DataTypeRegistry.Float64 });
    const out = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]);
    assertEqual(out.height, 0, "0-row DF should have height 0");
    assertDeepEqual(out.columns, ["f"], "0-row DF should preserve output column name");
    assertEqual(out.schema.f, DataTypeRegistry.Float64, "0-row DF should preserve Float64 dtype on 'f'");
});

/** 39. 1-row DataFrame */
test("39. 1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [9] });
    const res = df.select([$df.col("a").floorDiv(4).alias("f")]).toDicts() as any[];
    assertEqual(res.length, 1, "1-row DF should have length 1");
    assertEqual(res[0].f, 2, "9 // 4 should be 2");
});

/** 40. slice() end-exclusive */
test("40. slice() end-exclusive", () => {
    const df = $df.dataFrame({ a: [1, 5, 7, 9, 11] });
    const res = df.slice(1, 4).select([$df.col("a").floorDiv(2).alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [2, 3, 4], "slice(1, 4) floorDiv should be [2, 3, 4]");
});

/** 41. Empty filter() result */
test("41. Empty filter() result", () => {
    const df = $df.dataFrame({ a: [7, -7] });
    const res = df.filter($df.col("a").gt(100)).select([$df.col("a").floorDiv(2).alias("f")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty filter should return 0 rows");
});

/** 42. Interleaved and null-key groupBy().agg() */
test("42. Interleaved and null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["b", "a", null, "b", "a", null],
        a: [7, 5, 9, -7, 3, -1],
    });
    const out = df.groupBy("g").agg([$df.col("a").floorDiv(2).sum().alias("s")]).sort({ by: "g" });
    const res = out.toDicts() as any[];
    assertEqual(res.length, 3, "groupBy should have 3 groups");
    assertEqual(res[0].g, "a", "first sorted group should be 'a'");
    assertEqual(res[0].s, 3, "group 'a': (5//2)+(3//2) = 2+1 = 3");
    assertEqual(res[1].g, "b", "second sorted group should be 'b'");
    assertEqual(res[1].s, -1, "group 'b': (7//2)+(-7//2) = 3+(-4) = -1");
    assertEqual(res[2].g, null, "null group should sort last");
    assertEqual(res[2].s, 3, "group null: (9//2)+(-1//2) = 4+(-1) = 3");
});

/** 43. Single-column .over("g") */
test("43. Single-column .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b"],
        a: [7, 5, -7, 9],
    });
    const out = df.withColumns($df.col("a").floorDiv(2).sum().over("g").alias("gs"));
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.gs), [-1, 6, -1, 6], "over('g') floorDiv sum failed");
});

/** 44. Multi-column .over(["g1", "g2"]) */
test("44. Multi-column .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 2, 1, 1],
        a: [7, 5, -7, 9],
    });
    const out = df.withColumns($df.col("a").floorDiv(2).sum().over(["g1", "g2"]).alias("gs"));
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.gs), [-1, 2, -1, 4], "over(['g1', 'g2']) floorDiv sum failed");
});

/** 45. Nested array evaluation with arr.eval() */
test("45. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[7, -7], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().floorDiv(2)).alias("f")]).toDicts() as any[];
    assertDeepEqual(res[0].f, [3, -4], "arr.eval floorDiv on [7, -7] should be [3, -4]");
    assertDeepEqual(res[1].f, [], "arr.eval floorDiv on [] should be []");
    assertEqual(res[2].f, null, "arr.eval floorDiv on null should be null");
});

/** 46. withColumns() overwrite existing column */
test("46. withColumns() overwrite existing column", () => {
    const df = $df.dataFrame({ a: [7, -7], b: [10, 20] });
    const out = df.withColumns($df.col("a").floorDiv(2).alias("a"));
    assertDeepEqual(out.columns, ["a", "b"], "withColumns overwrite should preserve column order");
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [3, -4], "withColumns overwrite should replace 'a'");
    assertDeepEqual(res.map(r => r.b), [10, 20], "withColumns overwrite should leave sibling 'b' immutable");
});

/** 47. withColumns() append new column */
test("47. withColumns() append new column", () => {
    const df = $df.dataFrame({ a: [7, -7] });
    const res = df.withColumns($df.col("a").floorDiv(2).alias("f")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [7, -7], "withColumns append should preserve 'a'");
    assertDeepEqual(res.map(r => r.f), [3, -4], "withColumns append should add 'f'");
});

/** 48. Default unaliased column name */
test("48. Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [7] });
    const out = df.select([$df.col("a").floorDiv(2)]);
    assertDeepEqual(out.columns, ["a"], "unaliased floorDiv should keep LHS column name 'a'");
    assertEqual((out.toDicts() as any[])[0].a, 3, "unaliased floorDiv value should be 3");
});

/** 49. Missing LHS column throws error citing 'missing' */
test("49. Missing LHS column throws error citing 'missing'", () => {
    const df = $df.dataFrame({ a: [1] });
    let msg = "";
    try {
        df.select([$df.col("missing").floorDiv(2)]);
    } catch (e: any) {
        msg = String(e?.message ?? e);
    }
    assert(msg.includes("missing"), `missing LHS error should cite 'missing', got: ${msg}`);
});

/** 50. Missing RHS column throws error citing 'missing' */
test("50. Missing RHS column throws error citing 'missing'", () => {
    const df = $df.dataFrame({ a: [1] });
    let msg = "";
    try {
        df.select([$df.col("a").floorDiv($df.col("missing"))]);
    } catch (e: any) {
        msg = String(e?.message ?? e);
    }
    assert(msg.includes("missing"), `missing RHS error should cite 'missing', got: ${msg}`);
});

/** 51. Cross-DataFrame expression reuse */
test("51. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("a").floorDiv(2).alias("f");
    const df1 = $df.dataFrame({ a: [7, 9] });
    const df2 = $df.dataFrame({ a: [-7, -9] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.f), [3, 4], "reused expr on df1 should be [3, 4]");
    assertDeepEqual(r2.map(r => r.f), [-4, -5], "reused expr on df2 should be [-4, -5]");
});

/** 52. Materialized source immutability */
test("52. Materialized source immutability", () => {
    const src = [7, -7, 10];
    const df = $df.dataFrame({ a: src });
    df.select([$df.col("a").floorDiv(2).alias("f")]).toDicts();
    assertDeepEqual(src, [7, -7, 10], "source array must remain unchanged");
});

/** 53. 10,000-row full-loop verification */
test("53. 10,000-row full-loop verification", () => {
    const n = 10_000;
    const a = new Array<number>(n);
    for (let i = 0; i < n; i++) a[i] = i - 5000;
    const df = $df.dataFrame({ a });
    const res = df.select([$df.col("a").floorDiv(3).alias("f")]).toDicts() as any[];
    assertEqual(res.length, n, "10k row result length mismatch");
    for (let i = 0; i < n; i++) {
        assertEqual(res[i].f, Math.floor((i - 5000) / 3), `10k mismatch at row ${i}`);
    }
});

/** 54. NaN // 0 and 0 // NaN edge cases */
test("54. NaN // 0 and 0 // NaN edge cases", () => {
    const df = $df.dataFrame({ a: [NaN, 0], b: [0, NaN] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "NaN // 0 should be null (division by zero guard)");
    assert(Number.isNaN(res[1].f), "0 // NaN should be NaN");
});

/** 55. Extreme ratios: MAX_VALUE // MIN_VALUE and MIN_VALUE // MAX_VALUE */
test("55. Extreme ratios: MAX_VALUE // MIN_VALUE and MIN_VALUE // MAX_VALUE", () => {
    const df = $df.dataFrame({
        a: [Number.MAX_VALUE, Number.MIN_VALUE],
        b: [Number.MIN_VALUE, Number.MAX_VALUE],
    });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, Infinity, "MAX_VALUE // MIN_VALUE should overflow to Infinity");
    assertEqual(res[1].f, 0, "MIN_VALUE // MAX_VALUE should floor to 0");
});

/** 56. Self-division: col("a").floorDiv(col("a")) */
test("56. Self-division: col(\"a\").floorDiv(col(\"a\"))", () => {
    const df = $df.dataFrame({ a: [5, -5, 0, -0, null, NaN, Infinity, -Infinity] });
    const res = df.select([$df.col("a").floorDiv($df.col("a")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 1, "5 // 5 should be 1");
    assertEqual(res[1].f, 1, "-5 // -5 should be 1");
    assertEqual(res[2].f, null, "0 // 0 should be null");
    assertEqual(res[3].f, null, "-0 // -0 should be null");
    assertEqual(res[4].f, null, "null // null should be null");
    assert(Number.isNaN(res[5].f), "NaN // NaN should be NaN");
    assert(Number.isNaN(res[6].f), "Infinity // Infinity should be NaN");
    assert(Number.isNaN(res[7].f), "-Infinity // -Infinity should be NaN");
});

/** 57. Aliased RHS precedence keeps LHS column name */
test("57. Aliased RHS precedence keeps LHS column name", () => {
    const df = $df.dataFrame({ a: [7], b: [2] });
    const out = df.select([$df.col("a").floorDiv($df.col("b").alias("rhs"))]);
    assertDeepEqual(out.columns, ["a"], "unaliased floorDiv with aliased RHS should keep LHS name 'a'");
    assertEqual((out.toDicts() as any[])[0].a, 3, "7 // 2 should be 3");
});

/** 58. Multiple floorDiv() calls in one select */
test("58. Multiple floorDiv() calls in one select", () => {
    const df = $df.dataFrame({ a: [7, -7], b: [2, 3] });
    const out = df.select([
        $df.col("a").floorDiv(2).alias("by2"),
        $df.col("a").floorDiv($df.col("b")).alias("byB"),
        $df.col("b").floorDiv(2).alias("bBy2"),
    ]);
    assertDeepEqual(out.columns, ["by2", "byB", "bBy2"], "all three columns should be present");
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.by2), [3, -4], "by2 mismatch");
    assertDeepEqual(res.map(r => r.byB), [3, -3], "byB mismatch");
    assertDeepEqual(res.map(r => r.bBy2), [1, 1], "bBy2 mismatch");
});

/** 59. Empty slice(2, 2) preserves schema */
test("59. Empty slice(2, 2) preserves schema", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4] });
    const out = df.slice(2, 2).select([$df.col("a").floorDiv(2).alias("f")]);
    assertEqual(out.height, 0, "slice(2, 2) should have height 0");
    assertDeepEqual(out.columns, ["f"], "slice(2, 2) should preserve column name 'f'");
    assertEqual(out.schema.f, DataTypeRegistry.Int32, "slice(2, 2) should preserve Int32 dtype on 'f'");
});

/** 60. 0-row DataFrame with .over("g") */
test("60. 0-row DataFrame with .over(\"g\")", () => {
    const df = $df.dataFrame(
        { g: [], a: [] },
        { g: DataTypeRegistry.Utf8, a: DataTypeRegistry.Float64 },
    );
    const out = df.withColumns($df.col("a").floorDiv(2).sum().over("g").alias("gs"));
    assertEqual(out.height, 0, "0-row over('g') should have height 0");
    assertDeepEqual(out.columns, ["g", "a", "gs"], "0-row over('g') should preserve schema");
    assertEqual(out.schema.gs, DataTypeRegistry.Float64, "0-row over('g') should preserve Float64 dtype on 'gs'");
});

/** 61. Group keys distinguish null vs "null" vs "" */
test("61. Group keys distinguish null vs \"null\" vs \"\"", () => {
    const df = $df.dataFrame({
        g: [null, "null", "", null, "null", ""],
        a: [7, 5, 9, -7, 3, 1],
    });
    const out = df.groupBy("g").agg([$df.col("a").floorDiv(2).sum().alias("s")]);
    const res = out.toDicts() as any[];
    assertEqual(res.length, 3, "null, 'null', and '' must be 3 distinct groups");
    const byKey = new Map<any, number>(res.map(r => [r.g, r.s]));
    assertEqual(byKey.get(null), -1, "group null: (7//2)+(-7//2) = 3+(-4) = -1");
    assertEqual(byKey.get("null"), 3, "group 'null': (5//2)+(3//2) = 2+1 = 3");
    assertEqual(byKey.get(""), 4, "group '': (9//2)+(1//2) = 4+0 = 4");
});

/** 62. filter() on floorDiv() result */
test("62. filter() on floorDiv() result", () => {
    const df = $df.dataFrame({ a: [-7, -2, 0, 3, 7, 10, null, NaN], b: [2, 2, 2, 2, 2, 2, 2, 2] });
    const dfZero = $df.dataFrame({ a: [7], b: [0] });
    const res = df.filter($df.col("a").floorDiv($df.col("b")).gt(1)).toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [7, 10], "filter where a // b > 1 should drop null/NaN and keep [7, 10]");
    const resZero = dfZero.filter($df.col("a").floorDiv($df.col("b")).gt(1)).toDicts() as any[];
    assertEqual(resZero.length, 0, "filter where divisor is 0 should drop the row");
});

/** 63. Extended cross-DF reuse with column RHS and differing row counts */
test("63. Extended cross-DF reuse with column RHS and differing row counts", () => {
    const expr = $df.col("a").floorDiv($df.col("b")).alias("f");
    const df1 = $df.dataFrame({ a: [7, 9, 11], b: [2, 3, 4] });
    const df2 = $df.dataFrame({ a: [-7], b: [2] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.f), [3, 3, 2], "extended reuse on df1 should be [3, 3, 2]");
    assertDeepEqual(r2.map(r => r.f), [-4], "extended reuse on df2 should be [-4]");
});

/** 64. Float division rounding just below an integer */
test("64. Float division rounding just below an integer", () => {
    const df = $df.dataFrame({ a: [0.3, 0.6], b: [0.1, 0.2] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 2, "0.3 // 0.1 should be 2");
    assertEqual(res[1].f, 2, "0.6 // 0.2 should be 2");
});

/** 65. Tiny negative quotient flooring to -1 */
test("65. Tiny negative quotient flooring to -1", () => {
    const df = $df.dataFrame({ a: [-1, -Number.MIN_VALUE], b: [1e308, 1] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, -1, "(-1) // 1e308 should floor to -1");
    assertEqual(res[1].f, -1, "(-Number.MIN_VALUE) // 1 should floor to -1");
});

/** 66. Complete ±Infinity / ±0 matrix */
test("66. Complete ±Infinity / ±0 matrix", () => {
    const df = $df.dataFrame({
        a: [Infinity, -Infinity, Infinity, Infinity, -Infinity, 0, -Number.MAX_VALUE],
        b: [0, 0, -Infinity, -2, -2, Infinity, Number.MIN_VALUE],
    });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, null, "Infinity // 0 should be null");
    assertEqual(res[1].f, null, "-Infinity // 0 should be null");
    assert(Number.isNaN(res[2].f), "Infinity // -Infinity should be NaN");
    assertEqual(res[3].f, -Infinity, "Infinity // -2 should be -Infinity");
    assertEqual(res[4].f, Infinity, "-Infinity // -2 should be Infinity");
    assertEqual(res[5].f, 0, "0 // Infinity should be 0");
    assertEqual(res[6].f, -Infinity, "(-Number.MAX_VALUE) // Number.MIN_VALUE should be -Infinity");
});

/** 67. Int32 overflow on floorDiv (currently clamps to INT32_MAX 2147483647) */
test("67. Int32 overflow on floorDiv (currently clamps to INT32_MAX 2147483647)", () => {
    const df = $df.dataFrame({ a: new Int32Array([-2147483648]) });
    const res = df.select([$df.col("a").floorDiv(-1).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 2147483647, "Int32(-2147483648) // -1 currently clamps to 2147483647");
});

/** 68. BigInt // BigInt */
test("68. BigInt // BigInt", () => {
    const df = $df.dataFrame({ a: [7n, -7n, 7n, -7n, 10n], b: [2n, 2n, -2n, -2n, 0n] });
    const res = df.select([$df.col("a").floorDiv($df.col("b")).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 3n, "7n // 2n");
    assertEqual(res[1].f, -4n, "-7n // 2n");
    assertEqual(res[2].f, -4n, "7n // -2n");
    assertEqual(res[3].f, 3n, "-7n // -2n");
    assertEqual(res[4].f, null, "10n // 0n");
});

/** 69. Scalar RHS special values and lit() on LHS */
test("69. Scalar RHS special values and lit() on LHS", () => {
    const df = $df.dataFrame({ a: [7, -7], b: [2, -2] });
    const out = df.select([
        $df.col("a").floorDiv(0).alias("z"),
        $df.col("a").floorDiv(-0).alias("nz"),
        $df.col("a").floorDiv(null as any).alias("nul"),
        $df.col("a").floorDiv(NaN).alias("nan"),
        $df.col("a").floorDiv(Infinity).alias("inf"),
        $df.col("a").floorDiv(-Infinity).alias("ninf"),
        $df.lit(7).floorDiv($df.col("b")).alias("litLhs"),
    ]);
    const res = out.toDicts() as any[];
    assertEqual(res[0].z, null, "7 // 0 should be null");
    assertEqual(res[0].nz, null, "7 // -0 should be null");
    assertEqual(res[0].nul, null, "7 // null should be null");
    assert(Number.isNaN(res[0].nan), "7 // NaN should be NaN");
    assertEqual(res[0].inf, 0, "7 // Infinity should be 0");
    assertEqual(res[1].inf, -0, "-7 // Infinity should be -0");
    assertEqual(res[0].ninf, -0, "7 // -Infinity should be -0");
    assertEqual(res[1].ninf, 0, "-7 // -Infinity should be 0");
    assertEqual(res[0].litLhs, 3, "lit(7) // 2 should be 3");
    assertEqual(res[1].litLhs, -4, "lit(7) // -2 should be -4");
});

/** 70. Left-to-right non-associativity: (100 // 5) // 2 === 10 */
test("70. Left-to-right non-associativity: (100 // 5) // 2 === 10", () => {
    const df = $df.dataFrame({ a: [100] });
    const res = df.select([$df.col("a").floorDiv(5).floorDiv(2).alias("f")]).toDicts() as any[];
    assertEqual(res[0].f, 10, "(100 // 5) // 2 should be 10");
});

/** 71. .arr.eval() with inner 0 divisor, null, undefined, NaN */
test("71. .arr.eval() with inner 0 divisor, null, undefined, NaN", () => {
    const df = $df.dataFrame({
        arr: [[7, 0, null, undefined, NaN] as (number | null | undefined)[]],
    });
    const res = df.select([$df.col("arr").arr.eval($df.element().floorDiv(0)).alias("f0")]).toDicts() as any[];
    assertEqual(res[0].f0[0], null, "7 // 0 inside arr.eval should be null");
    assertEqual(res[0].f0[1], null, "0 // 0 inside arr.eval should be null");
    assertEqual(res[0].f0[2], null, "null // 0 inside arr.eval should be null");
    assertEqual(res[0].f0[3], null, "undefined // 0 inside arr.eval should be null");
    assertEqual(res[0].f0[4], null, "NaN // 0 inside arr.eval should be null");
});

/** 72. null key in .over("g"), all-null/all-div-by-0 group, and 0-row groupBy */
test("72. null key in .over(\"g\"), all-null/all-div-by-0 group, and 0-row groupBy", () => {
    const df = $df.dataFrame({
        g: [null, null, "x", "x"],
        a: [7, -7, null, 5],
        b: [2, 2, 2, 0],
    });
    const out = df.withColumns($df.col("a").floorDiv($df.col("b")).sum().over("g").alias("gs"));
    const res = out.toDicts() as any[];
    assertEqual(res[0].gs, -1, "null group sum should be (7//2)+(-7//2) = -1");
    assertEqual(res[1].gs, -1, "null group sum should be (7//2)+(-7//2) = -1");
    assertEqual(res[2].gs, null, "all-null/div-by-0 group sum should be null");
    assertEqual(res[3].gs, null, "all-null/div-by-0 group sum should be null");

    const empty = $df.dataFrame(
        { g: [], a: [] },
        { g: DataTypeRegistry.Utf8, a: DataTypeRegistry.Float64 },
    );
    const gbEmpty = empty.groupBy("g").agg([$df.col("a").floorDiv(2).sum().alias("s")]);
    assertEqual(gbEmpty.height, 0, "0-row groupBy should have height 0");
    assertDeepEqual(gbEmpty.columns, ["g", "s"], "0-row groupBy should preserve columns");
});

console.log("All 72 columnExpressions/mixins/standardExpr/floorDiv.test.ts tests passed!");
