import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/bitwiseOr.test.ts...");

/** 1. Basic bit patterns */
test("1. Basic bit patterns", () => {
    const df = $df.dataFrame({ a: [6, 3] }); // 110 | 011 = 111 (7)
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 7, "6 | 3 should equal 7");
});

/** 2. Multiple values accumulate bits */
test("2. Multiple values accumulate bits", () => {
    const df = $df.dataFrame({ a: [0b0001, 0b0100, 0b1000] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 0b1101, "1 | 4 | 8 should equal 13");
});

/** 3. Zero acts as identity */
test("3. Zero acts as identity", () => {
    const df = $df.dataFrame({ a: [0, 42, 0] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 42, "OR with 0 should act as identity");
});

/** 4. -1 (all 1s) annihilates to -1 */
test("4. -1 (all 1s) annihilates to -1", () => {
    const df = $df.dataFrame({ a: [42, -1, 7] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], -1, "OR with -1 should equal -1");
});

/** 5. All zeros remain 0 */
test("5. All zeros remain 0", () => {
    const df = $df.dataFrame({ a: [0, 0, 0] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 0, "0 | 0 | 0 should equal 0");
});

/** 6. 32-bit signed int boundary: max Int32 (2147483647) */
test("6. 32-bit signed int boundary: max Int32 (2147483647)", () => {
    const df = $df.dataFrame({ a: [2147483647, 0] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 2147483647, "2147483647 | 0 should equal 2147483647");
});

/** 7. 32-bit signed int boundary: min Int32 (-2147483648) */
test("7. 32-bit signed int boundary: min Int32 (-2147483648)", () => {
    const df = $df.dataFrame({ a: [-2147483648, 0] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], -2147483648, "-2147483648 | 0 should equal -2147483648");
});

/** 8. Beyond 32-bit signed int (2147483648) preserved via Int64 BigInt */
test("8. Beyond 32-bit signed int (2147483648) preserved via Int64 BigInt", () => {
    const df = $df.dataFrame({ a: [2147483648, 1] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 2147483649, "2147483648 | 1 should equal 2147483649");
});

/** 9. Floats are truncated or skipped according to toValidBigInt */
test("9. Floats are truncated or skipped according to toValidBigInt", () => {
    const df = $df.dataFrame({ a: [6.9, 3.1] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assert(res[0] === 7 || res[0] === null, "floats should truncate to 7 or return null");
});

/** 10. Negative zero (-0) */
test("10. Negative zero (-0)", () => {
    const df = $df.dataFrame({ a: [-0, 5] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 5, "-0 | 5 should equal 5");
});

/** 11. NaN is ignored when valid values exist */
test("11. NaN is ignored when valid values exist", () => {
    const df = $df.dataFrame({ a: [6, NaN, 3] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 7, "NaN should be skipped in bitwiseOr");
});

/** 12. Infinity and -Infinity are ignored */
test("12. Infinity and -Infinity are ignored", () => {
    const df = $df.dataFrame({ a: [Infinity, 6, -Infinity, 3] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 7, "Infinity/-Infinity should be skipped in bitwiseOr");
});

/** 13. null and undefined are skipped */
test("13. null and undefined are skipped", () => {
    const df = $df.dataFrame({ a: [6, null, undefined, 3] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 7, "null/undefined should be skipped in bitwiseOr");
});

/** 14. All nulls returns null */
test("14. All nulls returns null", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], null, "all-null column should return null");
});

/** 15. $df.lit() scalar expression */
test("15. $df.lit() scalar expression", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.lit(9).bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 9, "lit(9).bitwiseOr() should return 9");
});

/** 16. BigInt values within safe range return number */
test("16. BigInt values within safe range return number", () => {
    const df = $df.dataFrame({ a: [6n, 3n] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 7, "BigInt 6n | 3n within safe range should return 7");
});

/** 17. BigInt values beyond safe range return bigint */
test("17. BigInt values beyond safe range return bigint", () => {
    const a = (1n << 60n) | 4n;
    const b = (1n << 60n) | 2n;
    const df = $df.dataFrame({ a: [a, b] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], (1n << 60n) | 6n, "60-bit BigInt OR should return bigint");
});

/** 18. Booleans */
test("18. Booleans", () => {
    const df = $df.dataFrame({ a: [false, true] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 1, "false | true should equal 1");
});

/** 19. Strings (numeric strings vs non-numeric) */
test("19. Strings (numeric strings vs non-numeric)", () => {
    const df = $df.dataFrame({ a: ["6", "invalid", "3"] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assert(res[0] === 7 || res[0] === null, "strings should either coerce numeric entries or skip");
});

/** 20. TypedArray: Int32Array */
test("20. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ a: new Int32Array([0b1000, 0b0010, 0b0001]) });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 0b1011, "Int32Array bitwiseOr should return 11");
});

/** 21. TypedArray: Uint32Array */
test("21. TypedArray: Uint32Array", () => {
    const df = $df.dataFrame({ a: new Uint32Array([0b1100, 0b0011]) });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 0b1111, "Uint32Array bitwiseOr should return 15");
});

/** 22. TypedArray: Float64Array */
test("22. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ a: new Float64Array([8, 4]) });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 12, "Float64Array bitwiseOr should return 12");
});

/** 23. TypedArray subarray with non-zero byteOffset */
test("23. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([0, 99, 6, 3, 0]);
    const sub = backing.subarray(2, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 7, "subarray with non-zero byteOffset should return 7");
});

/** 24. Algebraic law: commutativity (order independence) */
test("24. Algebraic law: commutativity (order independence)", () => {
    const df1 = $df.dataFrame({ a: [13, 2, 8] });
    const df2 = $df.dataFrame({ a: [8, 13, 2] });
    const r1 = df1.select($df.col("a").bitwiseOr().alias("r")).toDict().r[0];
    const r2 = df2.select($df.col("a").bitwiseOr().alias("r")).toDict().r[0];
    assertEqual(r1, r2, "bitwiseOr should be commutative");
});

/** 25. Algebraic law: idempotence (x | x === x) */
test("25. Algebraic law: idempotence (x | x === x)", () => {
    const df = $df.dataFrame({ a: [12345, 12345] });
    const res = df.select($df.col("a").bitwiseOr().alias("r")).toDict().r[0];
    assertEqual(res, 12345, "bitwiseOr should be idempotent");
});

/** 26. 0-row DataFrame returns null */
test("26. 0-row DataFrame returns null", () => {
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0] ?? null, null, "0-row DF should return null");
});

/** 27. 1-row DataFrame returns that value */
test("27. 1-row DataFrame returns that value", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 42, "1-row DF should return the single value");
});

/** 28. slice() before bitwiseOr() */
test("28. slice() before bitwiseOr()", () => {
    const df = $df.dataFrame({ a: [-1, 6, 3, -1] });
    const res = df.slice(1, 3).select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 7, "sliced DF bitwiseOr should return 7");
});

/** 29. empty filter() before bitwiseOr() */
test("29. empty filter() before bitwiseOr()", () => {
    const df = $df.dataFrame({ a: [6, 3] });
    const res = df.filter($df.col("a").gt(100)).select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0] ?? null, null, "empty filtered DF should return null");
});

/** 30. groupBy().agg() */
test("30. groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y", "y"],
        a: [6, 3, 8, 4],
    });
    const res = df.groupBy("g").agg($df.col("a").bitwiseOr().alias("res")).sort("g");
    assertDeepEqual(res.toDict().res, [7, 12], "groupBy agg bitwiseOr should return [7, 12]");
});

/** 31. Interleaved & null-key .over("g") */
test("31. Interleaved & null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", null, "a", null],
        v: [6, 8, 3, 4],
    });
    const res = df.withColumns($df.col("v").bitwiseOr().over("g").alias("res")).toDict().res;
    assertDeepEqual(res, [7, 12, 7, 12], "over('g') with interleaved & null keys should match");
});

/** 32. .arr.eval() */
test("32. .arr.eval()", () => {
    const df = $df.dataFrame({
        lists: [[6, 3], [8, 4], []],
    });
    const res = df.select($df.col("lists").arr.eval($df.element().bitwiseOr()).alias("res")).toDict().res;
    assertDeepEqual(res, [[7], [12], [null]], "arr.eval bitwiseOr should reduce each sublist");
});

/** 33. Default unaliased column name preserved */
test("33. Default unaliased column name preserved", () => {
    const df = $df.dataFrame({ a: [6, 3] });
    const out = df.select($df.col("a").bitwiseOr());
    assertDeepEqual(out.columns, ["a"], "unaliased bitwiseOr should keep column name 'a'");
});

/** 34. Missing column throws error */
test("34. Missing column throws error", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("nonexistent").bitwiseOr());
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 35. Cross-DF expression reuse */
test("35. Cross-DF expression reuse", () => {
    const expr = $df.col("a").bitwiseOr().alias("res");
    const df1 = $df.dataFrame({ a: [6, 3] });
    const df2 = $df.dataFrame({ a: [8, 4] });
    assertEqual(df1.select(expr).toDict().res[0], 7, "reused expr on df1 should equal 7");
    assertEqual(df2.select(expr).toDict().res[0], 12, "reused expr on df2 should equal 12");
});

/** 36. Source DataFrame immutability */
test("36. Source DataFrame immutability", () => {
    const df = $df.dataFrame({ a: [6, 3, 7] });
    df.select($df.col("a").bitwiseOr().alias("res"));
    assertDeepEqual(df.toDict().a, [6, 3, 7], "source DF should remain unchanged");
});

/** 37. 10k-row exhaustive check */
test("37. 10k-row exhaustive check", () => {
    const n = 10000;
    const arr = new Int32Array(n);
    for (let i = 0; i < n; i++) arr[i] = i & 0b0101;
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").bitwiseOr().alias("res")).toDict().res;
    assertEqual(res[0], 0b0101, "10k-row bitwiseOr should return 0b0101");
});
