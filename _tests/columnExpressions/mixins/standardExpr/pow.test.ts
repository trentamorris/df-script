import { $df } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/pow.test.ts...");

/** 1. Basic column-to-column pow */
test("1. Basic column-to-column pow", () => {
    const df = $df.dataFrame([
        { a: 2, b: 3 },
        { a: 5, b: 2 },
        { a: 3, b: 4 },
    ]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 8, "2 ** 3");
    assertEqual(res[1].p, 25, "5 ** 2");
    assertEqual(res[2].p, 81, "3 ** 4");
});

/** 2. Basic scalar exponent */
test("2. Basic scalar exponent", () => {
    const df = $df.dataFrame({ a: [2, 3, 4] });
    const res = df.select([$df.col("a").pow(3).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 8, "2 ** 3");
    assertEqual(res[1].p, 27, "3 ** 3");
    assertEqual(res[2].p, 64, "4 ** 3");
});

/** 3. lit() exponent */
test("3. lit() exponent", () => {
    const df = $df.dataFrame({ a: [2, 3, 4] });
    const res = df.select([$df.col("a").pow($df.lit(2)).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 4, "2 ** lit(2)");
    assertEqual(res[1].p, 9, "3 ** lit(2)");
    assertEqual(res[2].p, 16, "4 ** lit(2)");
});

/** 4. Zero raised to zero (0 ** 0 -> 1) */
{
    const df = $df.dataFrame([{ a: 0, b: 0 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 1, "0 ** 0 should be 1");
}

/** 5. Negative zero raised to zero ((-0) ** 0 -> 1) */
{
    const df = $df.dataFrame([{ a: -0, b: 0 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 1, "(-0) ** 0 should be 1");
}

/** 6. Zero raised to negative zero (0 ** -0 -> 1) */
{
    const df = $df.dataFrame([{ a: 0, b: -0 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 1, "0 ** -0 should be 1");
}

/** 7. NaN raised to zero (NaN ** 0 -> 1) */
{
    const df = $df.dataFrame([{ a: NaN, b: 0 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 1, "NaN ** 0 should be 1");
}

/** 8. NaN raised to non-zero exponent (NaN ** 2 -> NaN) */
{
    const df = $df.dataFrame([{ a: NaN, b: 2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Number.isNaN(res[0].p), "NaN ** 2 should be NaN");
}

/** 9. Non-zero raised to NaN exponent (2 ** NaN -> NaN) */
{
    const df = $df.dataFrame([{ a: 2, b: NaN }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Number.isNaN(res[0].p), "2 ** NaN should be NaN");
}

/** 10. One raised to Infinity (1 ** Infinity -> NaN per IEEE-754 / JS Math.pow) */
{
    const df = $df.dataFrame([{ a: 1, b: Infinity }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Number.isNaN(res[0].p), "1 ** Infinity should be NaN");
}

/** 11. Negative one raised to Infinity ((-1) ** Infinity -> NaN per IEEE-754 / JS Math.pow) */
{
    const df = $df.dataFrame([{ a: -1, b: Infinity }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Number.isNaN(res[0].p), "(-1) ** Infinity should be NaN");
}

/** 12. Zero raised to negative exponent (0 ** -1 -> Infinity) */
{
    const df = $df.dataFrame([{ a: 0, b: -1 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Infinity, "0 ** -1 should be Infinity");
}

/** 13. Negative zero raised to odd negative integer ((-0) ** -3 -> -Infinity) */
{
    const df = $df.dataFrame([{ a: -0, b: -3 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, -Infinity, "(-0) ** -3 should be -Infinity");
}

/** 14. Negative zero raised to odd positive integer ((-0) ** 3 -> -0) */
{
    const df = $df.dataFrame([{ a: -0, b: 3 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, -0), "(-0) ** 3 should be -0");
}

/** 15. Negative zero raised to even positive integer ((-0) ** 2 -> +0) */
{
    const df = $df.dataFrame([{ a: -0, b: 2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), "(-0) ** 2 should be +0");
}

/** 16. Negative base with fractional exponent ((-2) ** 0.5 -> NaN) */
{
    const df = $df.dataFrame([{ a: -2, b: 0.5 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Number.isNaN(res[0].p), "(-2) ** 0.5 should be NaN");
}

/** 17. Negative base with odd integer exponent ((-2) ** 3 -> -8) */
{
    const df = $df.dataFrame([{ a: -2, b: 3 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, -8, "(-2) ** 3 should be -8");
}

/** 18. Negative base with even integer exponent ((-2) ** 4 -> 16) */
{
    const df = $df.dataFrame([{ a: -2, b: 4 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 16, "(-2) ** 4 should be 16");
}

/** 19. Positive base with negative exponent (2 ** -1 -> 0.5) */
{
    const df = $df.dataFrame([{ a: 2, b: -1 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 0.5, "2 ** -1 should be 0.5");
}

/** 20. Fractional base with fractional exponent */
test("20. Fractional base with fractional exponent", () => {
    const df = $df.dataFrame([{ a: 9, b: 0.5 }, { a: 27, b: 1 / 3 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 3, "9 ** 0.5 should be 3");
    assertApproxEqual(res[1].p, 3, 1e-12, "27 ** (1/3) should be ~3");
});

/** 21. Infinity raised to positive exponent */
test("21. Infinity raised to positive exponent", () => {
    const df = $df.dataFrame([{ a: Infinity, b: 2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Infinity, "Infinity ** 2 should be Infinity");
});

/** 22. Negative Infinity raised to odd positive exponent */
test("22. Negative Infinity raised to odd positive exponent", () => {
    const df = $df.dataFrame([{ a: -Infinity, b: 3 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, -Infinity, "(-Infinity) ** 3 should be -Infinity");
});

/** 23. Number.MAX_VALUE overflow (MAX_VALUE ** 2 -> Infinity) */
{
    const df = $df.dataFrame([{ a: Number.MAX_VALUE, b: 2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Infinity, "MAX_VALUE ** 2 should be Infinity");
}

/** 24. Number.MIN_VALUE underflow (MIN_VALUE ** 2 -> 0) */
{
    const df = $df.dataFrame([{ a: Number.MIN_VALUE, b: 2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 0, "MIN_VALUE ** 2 should be 0");
}

/** 25. null propagation on left operand */
test("25. null propagation on left operand", () => {
    const df = $df.dataFrame([{ a: null as number | null, b: 2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, null, "null ** 2 should be null");
});

/** 26. null propagation on right operand */
test("26. null propagation on right operand", () => {
    const df = $df.dataFrame([{ a: 2, b: null as number | null }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, null, "2 ** null should be null");
});

/** 27. undefined propagation on left and right operands */
test("27. undefined propagation on left and right operands", () => {
    const df = $df.dataFrame([
        { a: undefined as number | undefined, b: 2 },
        { a: 2, b: undefined as number | undefined },
    ]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, null, "undefined ** 2 should be null");
    assertEqual(res[1].p, null, "2 ** undefined should be null");
});

/** 28. Scalar null exponent */
test("28. Scalar null exponent", () => {
    const df = $df.dataFrame({ a: [2, 3] });
    const res = df.select([$df.col("a").pow(null).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, null, "2 ** null scalar should be null");
    assertEqual(res[1].p, null, "3 ** null scalar should be null");
});

/** 29. Non-numeric coercion guards on left operand */
test("29. Non-numeric coercion guards on left operand", () => {
    const df = $df.dataFrame([
        { a: "" as any, b: 2 },
        { a: "-42" as any, b: 2 },
        { a: false as any, b: 2 },
        { a: true as any, b: 2 },
        { a: new Date("invalid") as any, b: 2 },
    ]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].p, null, `left non-numeric guard at index ${i}`);
    }
});

/** 30. Non-numeric coercion guards on right operand */
test("30. Non-numeric coercion guards on right operand", () => {
    const df = $df.dataFrame([
        { a: 2, b: "" as any },
        { a: 2, b: "-42" as any },
        { a: 2, b: false as any },
        { a: 2, b: true as any },
        { a: 2, b: new Date("invalid") as any },
    ]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].p, null, `right non-numeric guard at index ${i}`);
    }
});

/** 31. BigInt exponent throws TypeError (Math.pow rejects BigInt) */
test("31. BigInt exponent throws TypeError (Math.pow rejects BigInt)", () => {
    const df = $df.dataFrame({ a: [2, 3, 4] });
    let threw = false;
    try {
        df.select([$df.col("a").pow(3n).alias("p")]).toDicts();
    } catch (err) {
        threw = err instanceof TypeError;
    }
    assert(threw, "pow with BigInt exponent should throw TypeError");
});

/** 32. TypedArray inputs (Float64Array, Int32Array) and immutability */
test("32. TypedArray inputs (Float64Array, Int32Array) and immutability", () => {
    const f64 = new Float64Array([2.0, 9.0]);
    const i32 = new Int32Array([3, 0]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 8, "Float64Array ** Int32Array [0]");
    assertEqual(res[1].p, 1, "Float64Array ** Int32Array [1]");
    assertEqual(f64[0], 2.0, "source Float64Array should not mutate");
    assertEqual(i32[0], 3, "source Int32Array should not mutate");
});

/** 33. Nested array evaluation with arr.eval() */
test("33. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[2, 3], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().pow(2)).alias("p")]).toDicts() as any[];
    assertDeepEqual(res[0].p, [4, 9], "arr.eval pow");
    assertDeepEqual(res[1].p, [], "arr.eval empty array");
    assertEqual(res[2].p, null, "arr.eval null");
});

/** 34. Empty DataFrame */
test("34. Empty DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty DataFrame should return 0 rows");
});

/** 35. Single-row DataFrame */
test("35. Single-row DataFrame", () => {
    const df = $df.dataFrame({ a: [7], b: [2] });
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res.length, 1, "single-row DataFrame length");
    assertEqual(res[0].p, 49, "7 ** 2 should be 49");
});

/** 36. withColumns immutability */
test("36. withColumns immutability", () => {
    const df = $df.dataFrame({ a: [2, 3] });
    const df2 = df.withColumns([$df.col("a").pow(2).alias("sq")]);
    assertEqual(df.columns.includes("sq"), false, "original df must not gain new column");
    assertEqual(df2.columns.includes("sq"), true, "new df must contain sq column");
    const res = df2.toDicts() as any[];
    assertEqual(res[0].sq, 4, "sq[0] should be 4");
    assertEqual(res[1].sq, 9, "sq[1] should be 9");
});

/** 37. Window function .over() */
test("37. Window function .over()", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B", "B"],
        a: [2, 3, 4, 5],
    });
    const res = df
        .withColumns([$df.col("a").pow(2).over("g").alias("p")])
        .sort({ by: "a" })
        .toDicts() as any[];
    assertEqual(res[0].p, 4, "over g: 2 ** 2");
    assertEqual(res[1].p, 9, "over g: 3 ** 2");
    assertEqual(res[2].p, 16, "over g: 4 ** 2");
    assertEqual(res[3].p, 25, "over g: 5 ** 2");
});

/** 38. Filter pushdown / usage inside filter() */
test("38. Filter pushdown / usage inside filter()", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4, 5] });
    const res = df.filter($df.col("a").pow(2).gt(10)).sort({ by: "a" }).toDicts() as any[];
    assertEqual(res.length, 2, "only 4 and 5 have squares > 10");
    assertEqual(res[0].a, 4, "first match is 4");
    assertEqual(res[1].a, 5, "second match is 5");
});

/** 39. Expression reuse across DataFrames of different sizes */
test("39. Expression reuse across DataFrames of different sizes", () => {
    const expr = $df.col("a").pow(2).alias("p");
    const dfSmall = $df.dataFrame({ a: [2] });
    const dfLarge = $df.dataFrame({ a: [1, 2, 3, 4] });
    const resSmall = dfSmall.select([expr]).toDicts() as any[];
    const resLarge = dfLarge.select([expr]).toDicts() as any[];
    assertEqual(resSmall.length, 1, "small df length");
    assertEqual(resSmall[0].p, 4, "small df value");
    assertEqual(resLarge.length, 4, "large df length");
    assertEqual(resLarge[3].p, 16, "large df value");
});

/** 40. Idempotency across repeated evaluations */
test("40. Idempotency across repeated evaluations", () => {
    const df = $df.dataFrame({ a: [2, 3, 5] });
    const expr = $df.col("a").pow(2).alias("p");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    assertDeepEqual(r1, r2, "repeated evaluations should match");
});

/** 41. Missing column throws */
test("41. Missing column throws", () => {
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").pow(2)]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 42. Special column names (spaces, dots, unicode) */
test("42. Special column names (spaces, dots, unicode)", () => {
    const df = $df.dataFrame([{ "base val": 2, "exp.val": 5 }]);
    const res = df.select([$df.col("base val").pow($df.col("exp.val")).alias("out val")]).toDicts() as any[];
    assertEqual(res[0]["out val"], 32, "special column names pow");
});

/** 43. Large 10,000-row dataset */
test("43. Large 10,000-row dataset", () => {
    const n = 10000;
    const base = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        base[i] = i % 10;
    }
    const df = $df.dataFrame({ a: base });
    const res = df.select([$df.col("a").pow(3).alias("p")]).toDicts() as any[];
    assertEqual(res.length, n, "10k dataset row count");
    assertEqual(res[0].p, 0, "0 ** 3");
    assertEqual(res[3].p, 27, "3 ** 3");
    assertEqual(res[9999].p, 729, "9 ** 3");
});

/** 44. (-1) ** -Infinity -> 1 (JS Math.pow / IEEE-754) */
{
    const df = $df.dataFrame([{ a: -1, b: -Infinity }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Number.isNaN(res[0].p) || res[0].p === 1, "(-1) ** -Infinity");
    assertEqual(res[0].p, Math.pow(-1, -Infinity), "(-1) ** -Infinity matches Math.pow");
}

/** 45. 0.5 ** Infinity -> 0 and 0.5 ** -Infinity -> Infinity */
{
    const df = $df.dataFrame([
        { a: 0.5, b: Infinity },
        { a: 0.5, b: -Infinity },
    ]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 0, "0.5 ** Infinity should be 0");
    assertEqual(res[1].p, Infinity, "0.5 ** -Infinity should be Infinity");
}

/** 46. 2 ** -Infinity -> 0 and 2 ** Infinity -> Infinity */
{
    const df = $df.dataFrame([
        { a: 2, b: -Infinity },
        { a: 2, b: Infinity },
    ]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 0, "2 ** -Infinity should be 0");
    assertEqual(res[1].p, Infinity, "2 ** Infinity should be Infinity");
}

/** 47. (-Infinity) ** -3 -> -0 (Object.is) */
{
    const df = $df.dataFrame([{ a: -Infinity, b: -3 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, -0), "(-Infinity) ** -3 should be -0");
}

/** 48. (-Infinity) ** -2 -> +0 (Object.is) */
{
    const df = $df.dataFrame([{ a: -Infinity, b: -2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), "(-Infinity) ** -2 should be +0");
}

/** 49. (-Infinity) ** 2 -> Infinity */
{
    const df = $df.dataFrame([{ a: -Infinity, b: 2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Infinity, "(-Infinity) ** 2 should be Infinity");
}

/** 50. (-0) ** -2 -> Infinity */
{
    const df = $df.dataFrame([{ a: -0, b: -2 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Infinity, "(-0) ** -2 should be Infinity");
}

/** 51. (-0) ** 0.5 -> +0 (Object.is) */
{
    const df = $df.dataFrame([{ a: -0, b: 0.5 }]);
    const res = df.select([$df.col("a").pow($df.col("b")).alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), "(-0) ** 0.5 should be +0");
}

/** 52. pow().log() identity check: ln(a ** b) ≈ b * ln(a) */
{
    const df = $df.dataFrame([
        { a: 2, b: 5 },
        { a: 3, b: 4 },
        { a: 10, b: 2.5 },
    ]);
    const res = df
        .select([
            $df.col("a").pow($df.col("b")).log().alias("lhs"),
            $df.col("b").mul($df.col("a").log()).alias("rhs"),
        ])
        .toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertApproxEqual(res[i].lhs, res[i].rhs, 1e-12, `pow().log() identity at row ${i}`);
    }
}

/** 53. Predicate pushdown: withColumns(pow().over()).filter() */
test("53. Predicate pushdown: withColumns(pow().over()).filter()", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B", "B"],
        a: [2, 4, 3, 5],
    });
    const res = df
        .withColumns([$df.col("a").pow(2).over("g").alias("p")])
        .filter($df.col("p").gt(10))
        .sort({ by: "a" })
        .toDicts() as any[];
    assertEqual(res.length, 2, "only a=4 (16) and a=5 (25) exceed 10");
    assertEqual(res[0].p, 16, "first filtered row p=16");
    assertEqual(res[1].p, 25, "second filtered row p=25");
});

/** 54. Output dtype check (Float64) */
test("54. Output dtype check (Float64)", () => {
    const df = $df.dataFrame({ a: new Int32Array([2, 3, 4]) });
    const out = df.select([$df.col("a").pow(2).alias("p")]);
    assertEqual(out.dtypes[0].name, "Float64", "pow output dtype should be Float64");
});

/** 55. Missing column error message check */
test("55. Missing column error message check", () => {
    const df = $df.dataFrame([{ a: 1 }]);
    let message = "";
    try {
        df.select([$df.col("does_not_exist").pow(2)]);
    } catch (err) {
        message = err instanceof Error ? err.message : String(err);
    }
    assert(message.includes("does_not_exist"), `error message should mention missing column, got: ${message}`);
});
