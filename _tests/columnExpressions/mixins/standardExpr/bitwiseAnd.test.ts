import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/bitwiseAnd.test.ts...");

/** 1. Basic bit patterns */
test("1. Basic bit patterns", () => {
    const df = $df.dataFrame({ a: [6, 3] }); // 110 & 011 = 010 (2)
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2, "6 & 3 should equal 2");
});

/** 2. Multiple values narrow bits down */
test("2. Multiple values narrow bits down", () => {
    const df = $df.dataFrame({ a: [0b1111, 0b1101, 0b0111] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 0b0101, "15 & 13 & 7 should equal 5");
});

/** 3. Zero annihilates all bits */
test("3. Zero annihilates all bits", () => {
    const df = $df.dataFrame({ a: [255, 127, 0, 63] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 0, "AND with 0 should equal 0");
});

/** 4. -1 (all 1s) acts as identity */
test("4. -1 (all 1s) acts as identity", () => {
    const df = $df.dataFrame({ a: [-1, 42, -1] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 42, "AND with -1 should act as identity");
});

/** 5. All -1s remain -1 */
test("5. All -1s remain -1", () => {
    const df = $df.dataFrame({ a: [-1, -1, -1] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], -1, "-1 & -1 & -1 should equal -1");
});

/** 6. 32-bit signed int boundary: max Int32 (2147483647) */
test("6. 32-bit signed int boundary: max Int32 (2147483647)", () => {
    const df = $df.dataFrame({ a: [2147483647, -1] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2147483647, "2147483647 & -1 should equal 2147483647");
});

/** 7. 32-bit signed int boundary: min Int32 (-2147483648) */
test("7. 32-bit signed int boundary: min Int32 (-2147483648)", () => {
    const df = $df.dataFrame({ a: [-2147483648, -1] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], -2147483648, "-2147483648 & -1 should equal -2147483648");
});

/** 8. Beyond 32-bit signed int (2147483648) preserved via Int64 BigInt */
test("8. Beyond 32-bit signed int (2147483648) preserved via Int64 BigInt", () => {
    const df = $df.dataFrame({ a: [2147483648, 2147483648] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2147483648, "2147483648 & 2147483648 should preserve 2147483648");
});

/** 9. Floats are truncated or skipped according to toValidBigInt */
test("9. Floats are truncated or skipped according to toValidBigInt", () => {
    const df = $df.dataFrame({ a: [6.9, 3.1] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assert(res[0] === 2 || res[0] === null, "floats should truncate to 2 or return null");
});

/** 10. Negative zero (-0) */
test("10. Negative zero (-0)", () => {
    const df = $df.dataFrame({ a: [-0, 7] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 0, "-0 & 7 should equal 0");
});

/** 11. NaN is ignored when valid values exist */
test("11. NaN is ignored when valid values exist", () => {
    const df = $df.dataFrame({ a: [6, NaN, 3] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2, "NaN should be skipped in bitwiseAnd");
});

/** 12. Infinity and -Infinity are ignored */
test("12. Infinity and -Infinity are ignored", () => {
    const df = $df.dataFrame({ a: [Infinity, 6, -Infinity, 3] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2, "Infinity/-Infinity should be skipped in bitwiseAnd");
});

/** 13. null and undefined are skipped */
test("13. null and undefined are skipped", () => {
    const df = $df.dataFrame({ a: [6, null, undefined, 3] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2, "null/undefined should be skipped in bitwiseAnd");
});

/** 14. All nulls returns null */
test("14. All nulls returns null", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], null, "all-null column should return null");
});

/** 15. $df.lit() scalar expression */
test("15. $df.lit() scalar expression", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.lit(12).bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 12, "lit(12).bitwiseAnd() should return 12");
});

/** 16. BigInt values within safe range return number */
test("16. BigInt values within safe range return number", () => {
    const df = $df.dataFrame({ a: [6n, 3n] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2, "BigInt 6n & 3n within safe range should return 2");
});

/** 17. BigInt values beyond safe range return bigint */
test("17. BigInt values beyond safe range return bigint", () => {
    const big = (1n << 60n) | 5n;
    const mask = (1n << 60n) | 3n;
    const df = $df.dataFrame({ a: [big, mask] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], (1n << 60n) | 1n, "60-bit BigInt AND should return bigint");
});

/** 18. Booleans */
test("18. Booleans", () => {
    const df = $df.dataFrame({ a: [true, true] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 1, "true & true should equal 1");
});

/** 19. Strings (numeric strings vs non-numeric) */
test("19. Strings (numeric strings vs non-numeric)", () => {
    const df = $df.dataFrame({ a: ["6", "invalid", "3"] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assert(res[0] === 2 || res[0] === null, "strings should either coerce numeric entries or skip");
});

/** 20. TypedArray: Int32Array */
test("20. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ a: new Int32Array([0b1110, 0b1011, 0b1010]) });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 0b1010, "Int32Array bitwiseAnd should return 10");
});

/** 21. TypedArray: Uint32Array */
test("21. TypedArray: Uint32Array", () => {
    const df = $df.dataFrame({ a: new Uint32Array([0b1100, 0b1010]) });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 0b1000, "Uint32Array bitwiseAnd should return 8");
});

/** 22. TypedArray: Float64Array */
test("22. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ a: new Float64Array([14, 7]) });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 6, "Float64Array bitwiseAnd should return 6");
});

/** 23. TypedArray subarray with non-zero byteOffset */
test("23. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([0, 99, 6, 3, 0]);
    const sub = backing.subarray(2, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2, "subarray with non-zero byteOffset should return 2");
});

/** 24. Algebraic law: commutativity (order independence) */
test("24. Algebraic law: commutativity (order independence)", () => {
    const df1 = $df.dataFrame({ a: [13, 7, 11] });
    const df2 = $df.dataFrame({ a: [11, 13, 7] });
    const r1 = df1.select($df.col("a").bitwiseAnd().alias("r")).toDict().r[0];
    const r2 = df2.select($df.col("a").bitwiseAnd().alias("r")).toDict().r[0];
    assertEqual(r1, r2, "bitwiseAnd should be commutative");
});

/** 25. Algebraic law: idempotence (x & x === x) */
test("25. Algebraic law: idempotence (x & x === x)", () => {
    const df = $df.dataFrame({ a: [12345, 12345] });
    const res = df.select($df.col("a").bitwiseAnd().alias("r")).toDict().r[0];
    assertEqual(res, 12345, "bitwiseAnd should be idempotent");
});

/** 26. 0-row DataFrame returns null */
test("26. 0-row DataFrame returns null", () => {
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0] ?? null, null, "0-row DF should return null");
});

/** 27. 1-row DataFrame returns that value */
test("27. 1-row DataFrame returns that value", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 42, "1-row DF should return the single value");
});

/** 28. slice() before bitwiseAnd() */
test("28. slice() before bitwiseAnd()", () => {
    const df = $df.dataFrame({ a: [0, 6, 3, 0] });
    const res = df.slice(1, 3).select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 2, "sliced DF bitwiseAnd should return 2");
});

/** 29. empty filter() before bitwiseAnd() */
test("29. empty filter() before bitwiseAnd()", () => {
    const df = $df.dataFrame({ a: [6, 3] });
    const res = df.filter($df.col("a").gt(100)).select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0] ?? null, null, "empty filtered DF should return null");
});

/** 30. groupBy().agg() */
test("30. groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y", "y"],
        a: [6, 3, 12, 10],
    });
    const res = df.groupBy("g").agg($df.col("a").bitwiseAnd().alias("res")).sort("g");
    assertDeepEqual(res.toDict().res, [2, 8], "groupBy agg bitwiseAnd should return [2, 8]");
});

/** 31. Interleaved & null-key .over("g") */
test("31. Interleaved & null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", null, "a", null],
        v: [6, 12, 3, 10],
    });
    const res = df.withColumns($df.col("v").bitwiseAnd().over("g").alias("res")).toDict().res;
    assertDeepEqual(res, [2, 8, 2, 8], "over('g') with interleaved & null keys should match");
});

/** 32. .arr.eval() */
test("32. .arr.eval()", () => {
    const df = $df.dataFrame({
        lists: [[6, 3], [12, 10], []],
    });
    const res = df.select($df.col("lists").arr.eval($df.element().bitwiseAnd()).alias("res")).toDict().res;
    assertDeepEqual(res, [[2], [8], [null]], "arr.eval bitwiseAnd should reduce each sublist");
});

/** 33. Default unaliased column name preserved */
test("33. Default unaliased column name preserved", () => {
    const df = $df.dataFrame({ a: [6, 3] });
    const out = df.select($df.col("a").bitwiseAnd());
    assertDeepEqual(out.columns, ["a"], "unaliased bitwiseAnd should keep column name 'a'");
});

/** 34. Missing column throws error */
test("34. Missing column throws error", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("nonexistent").bitwiseAnd());
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 35. Cross-DF expression reuse */
test("35. Cross-DF expression reuse", () => {
    const expr = $df.col("a").bitwiseAnd().alias("res");
    const df1 = $df.dataFrame({ a: [6, 3] });
    const df2 = $df.dataFrame({ a: [12, 10] });
    assertEqual(df1.select(expr).toDict().res[0], 2, "reused expr on df1 should equal 2");
    assertEqual(df2.select(expr).toDict().res[0], 8, "reused expr on df2 should equal 8");
});

/** 36. Source DataFrame immutability */
test("36. Source DataFrame immutability", () => {
    const df = $df.dataFrame({ a: [6, 3, 7] });
    df.select($df.col("a").bitwiseAnd().alias("res"));
    assertDeepEqual(df.toDict().a, [6, 3, 7], "source DF should remain unchanged");
});

/** 37. 10k-row exhaustive check */
test("37. 10k-row exhaustive check", () => {
    const n = 10000;
    const arr = new Int32Array(n);
    for (let i = 0; i < n; i++) arr[i] = 0b1010 | (i & 0b0101);
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").bitwiseAnd().alias("res")).toDict().res;
    assertEqual(res[0], 0b1010, "10k-row bitwiseAnd should return 0b1010");
});
