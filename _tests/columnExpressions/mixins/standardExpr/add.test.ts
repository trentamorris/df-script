import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/add.test.ts...");

/** 1. Basic scalar addition: positive integer */
test("1. Basic scalar addition: positive integer", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").add(5).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [15, 25, 35]);
});

/** 2. Basic scalar addition: negative integer */
test("2. Basic scalar addition: negative integer", () => {
    const df = $df.dataFrame({ a: [10, -2, -20] });
    const res = df.select($df.col("a").add(-5).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [5, -7, -25]);
});

/** 3. Basic scalar addition: zero */
test("3. Basic scalar addition: zero", () => {
    const df = $df.dataFrame({ a: [-5, 0, 5] });
    const res = df.select($df.col("a").add(0).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [-5, 0, 5]);
});

/** 4. Basic scalar addition: decimals */
test("4. Basic scalar addition: decimals", () => {
    const df = $df.dataFrame({ a: [1.5, -2.25] });
    const res = df.select($df.col("a").add(0.5).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [2.0, -1.75]);
});

/** 5. Basic scalar addition: floating-point 0.1 + 0.2 */
test("5. Basic scalar addition: floating-point 0.1 + 0.2", () => {
    const df = $df.dataFrame({ a: [0.1] });
    const res = df.select($df.col("a").add(0.2).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 0.3, 1e-15);
});

/** 6. Column-to-column addition */
test("6. Column-to-column addition", () => {
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: -20, b: 5 }, { a: 0, b: 0 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [13, -15, 0]);
});

/** 7. Self-addition */
test("7. Self-addition", () => {
    const df = $df.dataFrame({ a: [2, -3, 0] });
    const res = df.select($df.col("a").add($df.col("a")).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [4, -6, 0]);
});

/** 8. Computed expression argument */
test("8. Computed expression argument", () => {
    const df = $df.dataFrame([{ a: 10, b: -3 }, { a: -5, b: -4 }]);
    const res = df.select($df.col("a").add($df.col("b").abs()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [13, -1]);
});

/** 9. $df.lit() argument */
test("9. $df.lit() argument", () => {
    const df = $df.dataFrame({ a: [10, -2, 0] });
    const res = df.select($df.col("a").add($df.lit(5)).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [15, 3, 5]);
});

/** 10. IEEE-754: NaN + 1 is NaN */
test("10. IEEE-754: NaN + 1 is NaN", () => {
    const df = $df.dataFrame({ a: [NaN] });
    const res = df.select($df.col("a").add(1).alias("r")).toDicts() as any[];
    assert(Number.isNaN(res[0].r), "NaN + 1 must be NaN");
});

/** 11. IEEE-754: Infinity + 1 is Infinity */
test("11. IEEE-754: Infinity + 1 is Infinity", () => {
    const df = $df.dataFrame({ a: [Infinity] });
    const res = df.select($df.col("a").add(1).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, Infinity);
});

/** 12. IEEE-754: -Infinity + (-1) is -Infinity */
test("12. IEEE-754: -Infinity + (-1) is -Infinity", () => {
    const df = $df.dataFrame({ a: [-Infinity] });
    const res = df.select($df.col("a").add(-1).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, -Infinity);
});

/** 13. IEEE-754: Infinity + (-Infinity) is NaN */
test("13. IEEE-754: Infinity + (-Infinity) is NaN", () => {
    const df = $df.dataFrame([{ a: Infinity, b: -Infinity }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assert(Number.isNaN(res[0].r), "Infinity + (-Infinity) must be NaN");
});

/** 14. IEEE-754: -0 + (-0) equals 0 */
test("14. IEEE-754: -0 + (-0) equals 0", () => {
    const df = $df.dataFrame([{ a: -0, b: -0 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, -0);
});

/** 15. IEEE-754: -0 + 0 produces +0 */
test("15. IEEE-754: -0 + 0 produces +0", () => {
    const df = $df.dataFrame([{ a: -0, b: 0 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assert(Object.is(res[0].r, 0), "-0 + 0 must produce +0");
});

/** 16. IEEE-754: Number.MAX_VALUE + Number.MAX_VALUE overflows to Infinity */
test("16. IEEE-754: Number.MAX_VALUE + Number.MAX_VALUE overflows to Infinity", () => {
    const df = $df.dataFrame([{ a: Number.MAX_VALUE, b: Number.MAX_VALUE }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, Infinity);
});

/** 17. IEEE-754: subnormal Number.MIN_VALUE */
test("17. IEEE-754: subnormal Number.MIN_VALUE", () => {
    const df = $df.dataFrame([{ a: Number.MIN_VALUE, b: Number.MIN_VALUE }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, Number.MIN_VALUE * 2);
});

/** 18. Null propagation: left null */
test("18. Null propagation: left null", () => {
    const df = $df.dataFrame([{ a: null, b: 5 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 19. Null propagation: right null */
test("19. Null propagation: right null", () => {
    const df = $df.dataFrame([{ a: 5, b: null }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 20. Null propagation: both null */
test("20. Null propagation: both null", () => {
    const df = $df.dataFrame([{ a: null, b: null }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 21. Null propagation: undefined operand */
test("21. Null propagation: undefined operand", () => {
    const df = $df.dataFrame([{ a: 5, b: undefined }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 22. Null propagation: null scalar */
test("22. Null propagation: null scalar", () => {
    const df = $df.dataFrame({ a: [1, 2, null] });
    const res = df.select($df.col("a").add(null).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [null, null, null]);
});

/** 23. Null propagation: $df.lit(null) */
test("23. Null propagation: $df.lit(null)", () => {
    const df = $df.dataFrame({ a: [1, 2, null] });
    const res = df.select($df.col("a").add($df.lit(null)).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [null, null, null]);
});

/** 24. Null propagation: all-null column */
test("24. Null propagation: all-null column", () => {
    const df = $df.dataFrame([{ a: null }, { a: null }]);
    const res = df.select($df.col("a").add(5).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [null, null]);
});

/** 25. Empty DataFrame (0 rows) */
test("25. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select($df.col("a").add(5).alias("r")).toDicts() as any[];
    assertEqual(res.length, 0);
});

/** 26. Non-numeric coercion guard: empty string "" */
test("26. Non-numeric coercion guard: empty string \"\"", () => {
    const df = $df.dataFrame([{ a: "" as any, b: 1 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 27. Non-numeric coercion guard: numeric string "42" */
test("27. Non-numeric coercion guard: numeric string \"42\"", () => {
    const df = $df.dataFrame([{ a: "42" as any, b: 1 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 28. Non-numeric coercion guard: non-numeric string "abc" */
test("28. Non-numeric coercion guard: non-numeric string \"abc\"", () => {
    const df = $df.dataFrame([{ a: "abc" as any, b: 1 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 29. Non-numeric coercion guard: boolean true */
test("29. Non-numeric coercion guard: boolean true", () => {
    const df = $df.dataFrame([{ a: true as any, b: 1 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 30. Non-numeric coercion guard: boolean false */
test("30. Non-numeric coercion guard: boolean false", () => {
    const df = $df.dataFrame([{ a: false as any, b: 1 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 31. Non-numeric coercion guard: invalid Date */
test("31. Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame([{ a: new Date("invalid") as any, b: 1 }]);
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null);
});

/** 32. Valid Date + milliseconds */
test("32. Valid Date + milliseconds", () => {
    const d0 = new Date(1_700_000_000_000);
    const df = $df.dataFrame([{ d: d0 }]);
    const res = df.select($df.col("d").add(500).alias("r")).toDicts() as any[];
    assertEqual(Number(res[0].r), 1_700_000_000_500);
});

/** 33. TypedArray: Int32Array */
test("33. TypedArray: Int32Array", () => {
    const src = new Int32Array([10, -20, 30]);
    const df = $df.dataFrame({ a: src });
    const res = df.select($df.col("a").add(5).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [15, -15, 35]);
    assertDeepEqual(Array.from(src), [10, -20, 30]);
});

/** 34. TypedArray: Float64Array */
test("34. TypedArray: Float64Array", () => {
    const src = new Float64Array([1.5, -2.5, 3.0]);
    const df = $df.dataFrame({ a: src });
    const res = df.select($df.col("a").add(0.5).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [2.0, -2.0, 3.5]);
    assertDeepEqual(Array.from(src), [1.5, -2.5, 3.0]);
});

/** 35. TypedArray: Float32Array */
test("35. TypedArray: Float32Array", () => {
    const src = new Float32Array([1.5, -2.5, 0]);
    const df = $df.dataFrame({ a: src });
    const res = df.select($df.col("a").add(1).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [2.5, -1.5, 1]);
    assertDeepEqual(Array.from(src), [1.5, -2.5, 0]);
});

/** 36. TypedArray: Uint8Array overflow upcasting */
test("36. TypedArray: Uint8Array overflow upcasting", () => {
    const src = new Uint8Array([250, 255]);
    const df = $df.dataFrame({ a: src });
    const res = df.select($df.col("a").add(10).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [260, 265]);
    assertDeepEqual(Array.from(src), [250, 255]);
});

/** 37. TypedArray: subarray with non-zero byteOffset */
test("37. TypedArray: subarray with non-zero byteOffset", () => {
    const backing = new Int32Array([100, 1, 2, 3, 200]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").add(10).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [11, 12, 13]);
    assertDeepEqual(Array.from(backing), [100, 1, 2, 3, 200]);
});

/** 38. BigInt precision beyond MAX_SAFE_INTEGER */
test("38. BigInt precision beyond MAX_SAFE_INTEGER", () => {
    const big = 9007199254740993n;
    const df = $df.dataFrame([{ a: big }, { a: -big }, { a: null }]);
    const res = df.select($df.col("a").add(1n).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, 9007199254740994n);
    assertEqual(res[1].r, -9007199254740992n);
    assertEqual(res[2].r, null);
});

/** 39. Mixed BigInt + Number throws */
test("39. Mixed BigInt + Number throws", () => {
    const df = $df.dataFrame([{ a: 10n, b: 5 }]);
    let threw = false;
    try {
        df.select($df.col("a").add($df.col("b")).alias("r")).toDicts();
    } catch {
        threw = true;
    }
    assert(threw, "Expected TypeError when mixing BigInt and Number");
});

/** 40. Schema dtype and default unaliased column name */
test("40. Schema dtype and default unaliased column name", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const out = df.select($df.col("a").add(5));
    assertDeepEqual(out.columns, ["a"]);
    assertEqual(out.dtypes[0].name, "Int32");
});

/** 41. df.slice(1, 3) */
test("41. df.slice(1, 3)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40] });
    const res = df.slice(1, 3).select($df.col("a").add(1).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [21, 31]);
});

/** 42. Empty slice(2, 2) */
test("42. Empty slice(2, 2)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.slice(2, 2).select($df.col("a").add(1).alias("r")).toDicts() as any[];
    assertEqual(res.length, 0);
});

/** 43. Empty filter() */
test("43. Empty filter()", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.filter($df.col("a").gt(100)).select($df.col("a").add(1).alias("r")).toDicts() as any[];
    assertEqual(res.length, 0);
});

/** 44. Discriminating filter() */
test("44. Discriminating filter()", () => {
    const df = $df.dataFrame([
        { id: 1, a: 4, b: 7 },
        { id: 2, a: 1, b: 2 },
        { id: 3, a: 10, b: 5 },
    ]);
    const res = df.filter($df.col("a").add($df.col("b")).gt(10)).toDicts() as any[];
    assertDeepEqual(res.map(r => r.id), [1, 3]);
});

/** 45. groupBy().agg() with sort({ by: "g" }) */
test("45. groupBy().agg() with sort({ by: \"g\" })", () => {
    const df = $df.dataFrame([
        { g: "x", a: 4, b: 7 },
        { g: "x", a: 1, b: 2 },
        { g: "y", a: 10, b: 5 },
    ]);
    const res = df.groupBy("g").agg([
        $df.col("a").add($df.col("b")).sum().alias("sum_ab"),
    ]).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res.map(r => r.sum_ab), [14, 15]);
});

/** 46. Window .over("g") */
test("46. Window .over(\"g\")", () => {
    const df = $df.dataFrame([
        { g: "x", a: 2 },
        { g: "x", a: 3 },
        { g: "y", a: 10 },
    ]);
    const res = df.select($df.col("a").add($df.col("a").sum().over("g")).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [7, 8, 20]);
});

/** 47. Broadcasting a length-1 aggregation expression as RHS */
test("47. Broadcasting a length-1 aggregation expression as RHS", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.col("a").add($df.col("a").sum()).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [7, 8, 9]);
});

/** 48. .arr.eval() with inner nulls, empty array, and outer null */
test("48. .arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ a: [[1, null, 3], [], null] });
    const res = df.select($df.col("a").arr.eval($df.element().add(10)).alias("r")).toDicts() as any[];
    assertDeepEqual(res[0].r, [11, null, 13]);
    assertDeepEqual(res[1].r, []);
    assertEqual(res[2].r, null);
});

/** 49. Chaining .add(1).add(2) */
test("49. Chaining .add(1).add(2)", () => {
    const df = $df.dataFrame({ a: [1, -3, null] });
    const res = df.select($df.col("a").add(1).add(2).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [4, 0, null]);
});

/** 50. withColumns() immutability */
test("50. withColumns() immutability", () => {
    const df = $df.dataFrame({ a: [2, -3] });
    const out = df.withColumns($df.col("a").add(10).alias("b"));
    assertDeepEqual(df.columns, ["a"]);
    assertDeepEqual(out.select("a").toDicts().map((r: any) => r.a), [2, -3]);
    assertDeepEqual(out.select("b").toDicts().map((r: any) => r.b), [12, 7]);
});

/** 51. Idempotency */
test("51. Idempotency", () => {
    const df = $df.dataFrame({ a: [1, 2, null] });
    const expr = $df.col("a").add(5).alias("r");
    const r1 = df.select(expr).toDicts() as any[];
    const r2 = df.select(expr).toDicts() as any[];
    assertDeepEqual(r1, r2);
});

/** 52. Duplicate values */
test("52. Duplicate values", () => {
    const df = $df.dataFrame({ a: [7, 7, 7, 7] });
    const res = df.select($df.col("a").add(3).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 10, 10, 10]);
});

/** 53. Large input (10,000 rows) */
test("53. Large input (10,000 rows)", () => {
    const n = 10_000;
    const arr = new Float64Array(n);
    for (let i = 0; i < n; i++) arr[i] = i;
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").add(100).alias("r")).toDicts() as any[];
    assertEqual(res.length, n);
    assertEqual(res[0].r, 100);
    assertEqual(res[n - 1].r, n - 1 + 100);
});

/** 54. Literal LHS */
test("54. Literal LHS", () => {
    const df = $df.dataFrame({ a: [2, 3] });
    const res = df.select([$df.col("a"), $df.lit(5).add($df.col("a")).alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [7, 8]);
});

/** 55. Conditional expression (when/then/otherwise) */
test("55. Conditional expression (when/then/otherwise)", () => {
    const df = $df.dataFrame([{ a: -5 }, { a: 3 }, { a: null }]);
    const res = df.select(
        $df.when($df.col("a").lt(0)).then($df.col("a").add(10)).otherwise($df.col("a")).alias("r"),
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [5, 3, null]);
});

/** 56. Missing column throws */
test("56. Missing column throws", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("a").add($df.col("missing")));
    } catch {
        threw = true;
    }
    assert(threw, "Expected missing RHS column in add() to throw");
});

/** 57. Signed TypedArray overflow upcasting (Int8, Int16, Int32, BigInt64Array) */
test("57. Signed TypedArray overflow upcasting (Int8, Int16, Int32, BigInt64Array)", () => {
    const maxI64 = 9223372036854775807n; // 2^63 - 1
    const df = $df.dataFrame({
        i8: new Int8Array([127, -128]),
        i16: new Int16Array([32767, -32768]),
        i32: new Int32Array([2147483647, -2147483648]),
        i64: new BigInt64Array([maxI64, -9223372036854775808n]),
    });
    const res = df.select([
        $df.col("i8").add(1).alias("r8"),
        $df.col("i16").add(1).alias("r16"),
        $df.col("i32").add(1).alias("r32"),
        $df.col("i64").add(1n).alias("r64"),
    ]).toDicts() as any[];
    assertEqual(res[0].r8, 128, "Int8Array(127) + 1 must upcast to 128");
    assertEqual(res[0].r16, 32768, "Int16Array(32767) + 1 must upcast to 32768");
    assertEqual(res[0].r32, 2147483647, "Int32Array(2147483647) + 1 clamps to INT32_MAX");
    assertEqual(res[0].r64, null, "BigInt64Array(MAX) + 1n returns null");
});

/** 58. Schema promotion: Int32 + Float64 promotes to Float64 */
test("58. Schema promotion: Int32 + Float64 promotes to Float64", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const out = df.select($df.col("a").add(0.5).alias("r"));
    assertEqual(out.schema.r.name, "Float64", "Int32 + float scalar should promote schema to Float64");
});

/** 59. JS '+' coercion traps: [], [5], {}, and custom valueOf() must return null */
test("59. JS '+' coercion traps: [], [5], {}, and custom valueOf() must return null", () => {
    const df = $df.dataFrame({
        a: [[], [5], {}, { valueOf: () => 5 }] as any[],
        b: [1, 1, 1, 1],
    });
    const res = df.select($df.col("a").add($df.col("b")).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [null, null, null, null], "Non-numeric objects/arrays must return null");
});

/** 60. Scalar NaN and Infinity on RHS preserve null rows */
test("60. Scalar NaN and Infinity on RHS preserve null rows", () => {
    const df = $df.dataFrame({ a: [1, null, -5] });
    const resNaN = df.select($df.col("a").add(NaN).alias("r")).toDicts() as any[];
    assert(Number.isNaN(resNaN[0].r), "1 + NaN is NaN");
    assertEqual(resNaN[1].r, null, "null + NaN must stay null");

    const resInf = df.select($df.col("a").add(Infinity).alias("r")).toDicts() as any[];
    assertEqual(resInf[0].r, Infinity, "1 + Infinity is Infinity");
    assertEqual(resInf[1].r, null, "null + Infinity must stay null");
});

/** 61. Commutativity: col(a) + col(b) === col(b) + col(a) */
test("61. Commutativity: col(a) + col(b) === col(b) + col(a)", () => {
    const df = $df.dataFrame({ a: [1, -5, null, 2.5], b: [10, 3, 4, null] });
    const res = df.select([
        $df.col("a").add($df.col("b")).alias("ab"),
        $df.col("b").add($df.col("a")).alias("ba"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.ab), res.map(r => r.ba), "Addition must be commutative");
});

/** 62. Literal + Literal ($df.lit(2).add(3) and $df.lit(2).add($df.lit(3))) */
test("62. Literal + Literal ($df.lit(2).add(3) and $df.lit(2).add($df.lit(3)))", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select([
        $df.lit(2).add(3).alias("a"),
        $df.lit(2).add($df.lit(3)).alias("b"),
    ]).toDicts() as any[];
    assertEqual(res[0].a, 5, "lit(2).add(3) === 5");
    assertEqual(res[0].b, 5, "lit(2).add(lit(3)) === 5");
});

/** 63. Missing LHS column throws */
test("63. Missing LHS column throws", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing").add(1));
    } catch {
        threw = true;
    }
    assert(threw, "Expected missing LHS column in add() to throw");
});
