import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/bitwiseXor.test.ts...");

/** 1. Basic bit patterns */
test("1. Basic bit patterns", () => {
    const df = $df.dataFrame({ a: [6, 3] }); // 110 ^ 011 = 101 (5)
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 5, "6 ^ 3 should equal 5");
});

/** 2. Multiple values cancel duplicate pairs */
test("2. Multiple values cancel duplicate pairs", () => {
    const df = $df.dataFrame({ a: [7, 13, 7, 13, 42] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 42, "pairs should cancel leaving 42");
});

/** 3. Zero acts as identity */
test("3. Zero acts as identity", () => {
    const df = $df.dataFrame({ a: [0, 42, 0] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 42, "XOR with 0 should act as identity");
});

/** 4. -1 (all 1s) flips all bits */
test("4. -1 (all 1s) flips all bits", () => {
    const df = $df.dataFrame({ a: [0, -1] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], -1, "0 ^ -1 should equal -1");
});

/** 5. Self-inverse: x ^ x === 0 */
test("5. Self-inverse: x ^ x === 0", () => {
    const df = $df.dataFrame({ a: [12345, 12345] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 0, "x ^ x should equal 0");
});

/** 6. 32-bit signed int boundary: max Int32 (2147483647) */
test("6. 32-bit signed int boundary: max Int32 (2147483647)", () => {
    const df = $df.dataFrame({ a: [2147483647, -1] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], -2147483648, "2147483647 ^ -1 should equal -2147483648");
});

/** 7. 32-bit signed int boundary: min Int32 (-2147483648) */
test("7. 32-bit signed int boundary: min Int32 (-2147483648)", () => {
    const df = $df.dataFrame({ a: [-2147483648, -1] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 2147483647, "-2147483648 ^ -1 should equal 2147483647");
});

/** 8. Beyond 32-bit signed int (2147483648) preserved via Int64 BigInt */
test("8. Beyond 32-bit signed int (2147483648) preserved via Int64 BigInt", () => {
    const df = $df.dataFrame({ a: [2147483648, 3] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 2147483651, "2147483648 ^ 3 should equal 2147483651");
});

/** 9. Floats are truncated or skipped according to toValidBigInt */
test("9. Floats are truncated or skipped according to toValidBigInt", () => {
    const df = $df.dataFrame({ a: [6.9, 3.1] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assert(res[0] === 5 || res[0] === null, "floats should truncate to 5 or return null");
});

/** 10. Negative zero (-0) */
test("10. Negative zero (-0)", () => {
    const df = $df.dataFrame({ a: [-0, 5] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 5, "-0 ^ 5 should equal 5");
});

/** 11. NaN is ignored when valid values exist */
test("11. NaN is ignored when valid values exist", () => {
    const df = $df.dataFrame({ a: [6, NaN, 3] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 5, "NaN should be skipped in bitwiseXor");
});

/** 12. Infinity and -Infinity are ignored */
test("12. Infinity and -Infinity are ignored", () => {
    const df = $df.dataFrame({ a: [Infinity, 6, -Infinity, 3] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 5, "Infinity/-Infinity should be skipped in bitwiseXor");
});

/** 13. null and undefined are skipped */
test("13. null and undefined are skipped", () => {
    const df = $df.dataFrame({ a: [6, null, undefined, 3] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 5, "null/undefined should be skipped in bitwiseXor");
});

/** 14. All nulls returns null */
test("14. All nulls returns null", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], null, "all-null column should return null");
});

/** 15. $df.lit() scalar expression */
test("15. $df.lit() scalar expression", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.lit(11).bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 11, "lit(11).bitwiseXor() should return 11");
});

/** 16. BigInt values within safe range return number */
test("16. BigInt values within safe range return number", () => {
    const df = $df.dataFrame({ a: [6n, 3n] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 5, "BigInt 6n ^ 3n within safe range should return 5");
});

/** 17. BigInt values beyond safe range return bigint */
test("17. BigInt values beyond safe range return bigint", () => {
    const a = (1n << 60n) | 5n;
    const b = 3n;
    const df = $df.dataFrame({ a: [a, b] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], (1n << 60n) | 6n, "60-bit BigInt XOR should return bigint");
});

/** 18. Booleans */
test("18. Booleans", () => {
    const df = $df.dataFrame({ a: [true, true, true] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 1, "true ^ true ^ true should equal 1");
});

/** 19. Strings (numeric strings vs non-numeric) */
test("19. Strings (numeric strings vs non-numeric)", () => {
    const df = $df.dataFrame({ a: ["6", "invalid", "3"] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assert(res[0] === 5 || res[0] === null, "strings should either coerce numeric entries or skip");
});

/** 20. TypedArray: Int32Array */
test("20. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ a: new Int32Array([0b1100, 0b1010]) });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 0b0110, "Int32Array bitwiseXor should return 6");
});

/** 21. TypedArray: Uint32Array */
test("21. TypedArray: Uint32Array", () => {
    const df = $df.dataFrame({ a: new Uint32Array([0b1111, 0b1010]) });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 0b0101, "Uint32Array bitwiseXor should return 5");
});

/** 22. TypedArray: Float64Array */
test("22. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ a: new Float64Array([12, 10]) });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 6, "Float64Array bitwiseXor should return 6");
});

/** 23. TypedArray subarray with non-zero byteOffset */
test("23. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([0, 99, 6, 3, 0]);
    const sub = backing.subarray(2, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 5, "subarray with non-zero byteOffset should return 5");
});

/** 24. Algebraic law: commutativity (order independence) */
test("24. Algebraic law: commutativity (order independence)", () => {
    const df1 = $df.dataFrame({ a: [13, 7, 11] });
    const df2 = $df.dataFrame({ a: [11, 13, 7] });
    const r1 = df1.select($df.col("a").bitwiseXor().alias("r")).toDict().r[0];
    const r2 = df2.select($df.col("a").bitwiseXor().alias("r")).toDict().r[0];
    assertEqual(r1, r2, "bitwiseXor should be commutative");
});

/** 25. 0-row DataFrame returns null */
test("25. 0-row DataFrame returns null", () => {
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0] ?? null, null, "0-row DF should return null");
});

/** 26. 1-row DataFrame returns that value */
test("26. 1-row DataFrame returns that value", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 42, "1-row DF should return the single value");
});

/** 27. slice() before bitwiseXor() */
test("27. slice() before bitwiseXor()", () => {
    const df = $df.dataFrame({ a: [99, 6, 3, 99] });
    const res = df.slice(1, 3).select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 5, "sliced DF bitwiseXor should return 5");
});

/** 28. empty filter() before bitwiseXor() */
test("28. empty filter() before bitwiseXor()", () => {
    const df = $df.dataFrame({ a: [6, 3] });
    const res = df.filter($df.col("a").gt(100)).select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0] ?? null, null, "empty filtered DF should return null");
});

/** 29. groupBy().agg() */
test("29. groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y", "y"],
        a: [6, 3, 12, 10],
    });
    const res = df.groupBy("g").agg($df.col("a").bitwiseXor().alias("res")).sort("g");
    assertDeepEqual(res.toDict().res, [5, 6], "groupBy agg bitwiseXor should return [5, 6]");
});

/** 30. Interleaved & null-key .over("g") */
test("30. Interleaved & null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", null, "a", null],
        v: [6, 12, 3, 10],
    });
    const res = df.withColumns($df.col("v").bitwiseXor().over("g").alias("res")).toDict().res;
    assertDeepEqual(res, [5, 6, 5, 6], "over('g') with interleaved & null keys should match");
});

/** 31. .arr.eval() */
test("31. .arr.eval()", () => {
    const df = $df.dataFrame({
        lists: [[6, 3], [12, 10], []],
    });
    const res = df.select($df.col("lists").arr.eval($df.element().bitwiseXor()).alias("res")).toDict().res;
    assertDeepEqual(res, [[5], [6], [null]], "arr.eval bitwiseXor should reduce each sublist");
});

/** 32. Default unaliased column name preserved */
test("32. Default unaliased column name preserved", () => {
    const df = $df.dataFrame({ a: [6, 3] });
    const out = df.select($df.col("a").bitwiseXor());
    assertDeepEqual(out.columns, ["a"], "unaliased bitwiseXor should keep column name 'a'");
});

/** 33. Missing column throws error */
test("33. Missing column throws error", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("nonexistent").bitwiseXor());
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 34. Cross-DF expression reuse */
test("34. Cross-DF expression reuse", () => {
    const expr = $df.col("a").bitwiseXor().alias("res");
    const df1 = $df.dataFrame({ a: [6, 3] });
    const df2 = $df.dataFrame({ a: [12, 10] });
    assertEqual(df1.select(expr).toDict().res[0], 5, "reused expr on df1 should equal 5");
    assertEqual(df2.select(expr).toDict().res[0], 6, "reused expr on df2 should equal 6");
});

/** 35. Source DataFrame immutability */
test("35. Source DataFrame immutability", () => {
    const df = $df.dataFrame({ a: [6, 3, 7] });
    df.select($df.col("a").bitwiseXor().alias("res"));
    assertDeepEqual(df.toDict().a, [6, 3, 7], "source DF should remain unchanged");
});

/** 36. 10k-row exhaustive check */
test("36. 10k-row exhaustive check", () => {
    const n = 10000;
    const arr = new Int32Array(n);
    for (let i = 0; i < n; i++) arr[i] = 77;
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").bitwiseXor().alias("res")).toDict().res;
    assertEqual(res[0], 0, "10k identical values XORed should equal 0");
});
