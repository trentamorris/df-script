import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/round.test.ts...");

const dfBasic = $df.dataFrame([
    { val: 4.2 },
    { val: 4.88 },
    { val: -5.5 },
    { val: -5.2 }
]);
const dfSingle = $df.dataFrame([{ val: 3.14159 }]);

/** 1. Default scale (0 decimal places) */
test("1. Default scale (0 decimal places)", () => {
    const res0 = dfBasic.select([
        $df.col("val").round().alias("r0")
    ]).toDicts() as any[];
    assertDeepEqual(res0.map(r => r.r0), [4, 5, -5, -5], "Case 1 failed: default round(0)");
});

/** 2. Positive decimal places */
test("2. Positive decimal places", () => {
    const resPos = dfBasic.select([
        $df.col("val").round(1).alias("r1")
    ]).toDicts() as any[];
    assertDeepEqual(resPos.map(r => r.r1), [4.2, 4.9, -5.5, -5.2], "Case 2 failed: round(1)");
});

/** 3. Negative decimal places */
test("3. Negative decimal places", () => {
    const dfLargeNums = $df.dataFrame([
        { val: 1234.56 },
        { val: 1289.10 },
        { val: 55 }
    ]);
    const resNeg = dfLargeNums.select([
        $df.col("val").round(-1).alias("r_tens"),
        $df.col("val").round(-2).alias("r_hundreds")
    ]).toDicts() as any[];
    assertDeepEqual(resNeg.map(r => r.r_tens), [1230, 1290, 60], "Case 3 failed: round(-1) tens");
    assertDeepEqual(resNeg.map(r => r.r_hundreds), [1200, 1300, 100], "Case 3 failed: round(-2) hundreds");
});

/** 4. Null and NaN preservation */
test("4. Null and NaN preservation", () => {
    const dfMissing = $df.dataFrame([
        { val: null },
        { val: NaN }
    ]);
    const resMissing = dfMissing.select([
        $df.col("val").round(2).alias("r")
    ]).toDicts() as any[];
    assertEqual(resMissing[0].r, null, "Case 4 failed: round on null should return null");
    assert(Number.isNaN(resMissing[1].r), "Case 4 failed: round on NaN should return NaN");
});

/** 5. Signed zero and zero preservation */
test("5. Signed zero and zero preservation", () => {
    const dfZeros = $df.dataFrame([
        { val: 0 },
        { val: -0 },
        { val: 0.00001 }
    ]);
    const resZeros = dfZeros.select([
        $df.col("val").round(2).alias("r")
    ]).toDicts() as any[];
    assertDeepEqual(resZeros.map(r => r.r), [0, 0, 0], "Case 5 failed: zero handling");
});

/** 6. Precision edge cases with floating point representation */
test("6. Precision edge cases with floating point representation", () => {
    const dfFloat = $df.dataFrame([
        { val: 1.005 },
        { val: 2.175 }
    ]);
    const resFloat = dfFloat.select([
        $df.col("val").round(2).alias("r")
    ]).toDicts() as any[];
    assertApproxEqual(resFloat[0].r, 1.01, 1e-6, "Case 6 row 0");
    assertApproxEqual(resFloat[1].r, 2.18, 1e-6, "Case 6 row 1");
});

/** 7. Multi-column projection */
test("7. Multi-column projection", () => {
    const dfMulti = $df.dataFrame([
        { a: 1.25, b: 9.84 },
        { a: 3.44, b: 5.67 }
    ]);
    const resMulti = dfMulti.select([
        $df.col(["a", "b"]).round(1)
    ]).toDicts() as any[];
    assertEqual(resMulti[0].a, 1.3, "row 0 a");
    assertEqual(resMulti[0].b, 9.8, "row 0 b");
    assertEqual(resMulti[1].a, 3.4, "row 1 a");
    assertEqual(resMulti[1].b, 5.7, "row 1 b");
});

/** 8. Single-row DataFrame */
test("8. Single-row DataFrame", () => {
    const resSingle = dfSingle.select([
        $df.col("val").round(4).alias("pi")
    ]).toDicts() as any[];
    assertEqual(resSingle[0].pi, 3.1416, "Case 8 failed: single row round");
});

/** 9. Empty DataFrame with schema preserved */
test("9. Empty DataFrame with schema preserved", () => {
    const dfEmpty = $df.dataFrame([{ val: 1.1 }]).filter($df.col("val").eq(999));
    const resEmpty = dfEmpty.select([
        $df.col("val").round(2).alias("r")
    ]).toDicts();
    assertEqual(resEmpty.length, 0, "Case 9 failed: empty DataFrame round");
});

/** 10. Downstream expression chaining */
test("10. Downstream expression chaining", () => {
    const resChain = dfSingle.select([
        $df.col("val").round(2).mul(10).add(1).alias("calc")
    ]).toDicts() as any[];
    assertApproxEqual(resChain[0].calc, 32.4, 1e-6, "Case 10 failed: downstream expression chaining after round");
});

/** 11. Non-numeric coercion guards */
test("11. Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").round(2).alias("r")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].r, null, `round non-numeric ${i} should be null`);
    }
});

/** 12. IEEE-754 special floats */
test("12. IEEE-754 special floats", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").round(2).alias("r")]).toDicts() as any[];
    assert(Number.isNaN(res[0].r), "NaN preserved");
    assertEqual(res[1].r, Infinity, "Infinity preserved");
    assertEqual(res[2].r, -Infinity, "-Infinity preserved");
    assertEqual(res[3].r, 0, "-0 normalized to 0");
    assertEqual(res[4].r, null, "null preserved");
});

/** 13. TypedArray inputs and source buffer immutability */
test("13. TypedArray inputs and source buffer immutability", () => {
    const f64 = new Float64Array([1.234, -3.789]);
    const i32 = new Int32Array([4, -5]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").round(2).alias("f"), $df.col("i32").round(2).alias("i")]).toDicts() as any[];
    assertEqual(res[0].f, 1.23, "f64 row 0");
    assertEqual(res[1].f, -3.79, "f64 row 1");
    assertEqual(res[0].i, 4, "i32 row 0");
    assertEqual(res[1].i, -5, "i32 row 1");
    assertEqual(f64[0], 1.234, "f64 immutability 0");
    assertEqual(f64[1], -3.789, "f64 immutability 1");
    assertEqual(i32[0], 4, "i32 immutability 0");
    assertEqual(i32[1], -5, "i32 immutability 1");
});

/** 14. Nested array evaluation with arr.eval() */
test("14. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1.234, -3.789], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().round(2)).alias("r")]).toDicts() as any[];
    assertDeepEqual(res[0].r, [1.23, -3.79], "arr.eval row 0");
    assertDeepEqual(res[1].r, [], "arr.eval empty array");
    assertEqual(res[2].r, null, "arr.eval null");
});

/** 15. Missing column throws */
test("15. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").round(2)]);
    } catch {
        threw = true;
    }
    assert(threw, "round missing column should throw");
});

/** 16. Scientific notation inputs */
test("16. Scientific notation inputs", () => {
    const df = $df.dataFrame({ val: [1.234e-7, 1.234e5] });
    const res = df.select([
        $df.col("val").round(8).alias("small"),
        $df.col("val").round(-3).alias("large")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].small, 1.2e-7, 1e-12, "scientific small");
    assertEqual(res[1].large, 123000, "scientific large");
});

/** 17. Rounding with sort ordering */
test("17. Rounding with sort ordering", () => {
    const df = $df.dataFrame({ k: [2, 1], val: [3.6, 1.4] });
    const res = df.sort({ by: "k" }).select([$df.col("val").round(0).alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [1, 4], "round after sort");
});

/** 18. Large negative scale reduces values to 0 */
test("18. Large negative scale reduces values to 0", () => {
    const df = $df.dataFrame({ val: [499, 500, -499] });
    const res = df.select([$df.col("val").round(-4).alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [0, 0, 0], "round(-4) small magnitudes");
});

/** 19. Boundary half values (JS Math.round semantics: half toward +Infinity) */
test("19. Boundary half values (JS Math.round semantics: half toward +Infinity)", () => {
    const df = $df.dataFrame({ val: [0.5, 1.5, 2.5, -0.5, -1.5, -2.5] });
    const res = df.select([$df.col("val").round(0).alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [1, 2, 3, 0, -1, -2], "half boundary values");
});

/** 20. Negative decimal places with negative values and half boundaries */
test("20. Negative decimal places with negative values and half boundaries", () => {
    const df = $df.dataFrame({ val: [-1234.56, -55, -150, -49] });
    const res = df.select([
        $df.col("val").round(-1).alias("r1"),
        $df.col("val").round(-2).alias("r2")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r1), [-1230, -50, -150, -50], "negative round(-1)");
    assertDeepEqual(res.map(r => r.r2), [-1200, -100, -100, 0], "negative round(-2)");
});

/** 21. Extreme finite values (Number.MAX_VALUE and Number.MIN_VALUE) */
test("21. Extreme finite values (Number.MAX_VALUE and Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, -Number.MAX_VALUE, Number.MIN_VALUE, -Number.MIN_VALUE] });
    const res = df.select([$df.col("val").round(0).alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, Number.MAX_VALUE, "MAX_VALUE round(0)");
    assertEqual(res[1].r, -Number.MAX_VALUE, "-MAX_VALUE round(0)");
    assertEqual(res[2].r, 0, "MIN_VALUE round(0)");
    assertEqual(res[3].r, -0, "-MIN_VALUE round(0)");
});

/** 22. round after slice() and filter() */
test("22. round after slice() and filter()", () => {
    const df = $df.dataFrame({ val: [1.11, 2.26, 3.34, 4.49, 5.55] });
    const sliced = df.slice(1, 3).select([$df.col("val").round(1).alias("r")]).toDicts() as any[];
    assertDeepEqual(sliced.map(r => r.r), [2.3, 3.3], "round after slice");
    const filtered = df.filter($df.col("val").gt(3)).select([$df.col("val").round(1).alias("r")]).toDicts() as any[];
    assertDeepEqual(filtered.map(r => r.r), [3.3, 4.5, 5.6], "round after filter");
});

/** 23. round with interleaved, null-key, and multi-column .over() */
test("23. round with interleaved, null-key, and multi-column .over()", () => {
    const df = $df.dataFrame({
        g1: ["a", "b", "a", null, "b", null],
        g2: [1, 1, 2, 1, 1, 2],
        val: [1.24, 2.76, 3.45, 4.55, 5.12, 6.89]
    });
    const res = df.select([
        $df.col("val").round(1).over("g1").alias("byG1"),
        $df.col("val").round(1).over(["g1", "g2"]).alias("byBoth")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.byG1), [1.2, 2.8, 3.5, 4.6, 5.1, 6.9], "round over single col with null key");
    assertDeepEqual(res.map(r => r.byBoth), [1.2, 2.8, 3.5, 4.6, 5.1, 6.9], "round over multi col with null key");
});

/** 24. Expr reuse across DataFrames of different sizes */
test("24. Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").round(1).alias("r");
    const dfSmall = $df.dataFrame({ val: [1.26, 2.34] });
    const dfLarge = $df.dataFrame({ val: [3.45, 4.55, 5.64, 6.76] });
    assertDeepEqual((dfSmall.select([expr]).toDicts() as any[]).map(r => r.r), [1.3, 2.3], "reused expr small df");
    assertDeepEqual((dfLarge.select([expr]).toDicts() as any[]).map(r => r.r), [3.5, 4.6, 5.6, 6.8], "reused expr large df");
});

/** 25. round idempotency and special column names */
test("25. round idempotency and special column names", () => {
    const colName = "price.usd (net)";
    const df = $df.dataFrame({ [colName]: [1.234, 5.678, -9.876] });
    const res = df.select([
        $df.col(colName).round(2).round(2).alias("idem"),
        $df.col(colName).round(2).alias("once")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.idem), [1.23, 5.68, -9.88], "round(2) idempotent");
    assertDeepEqual(res.map(r => r.once), [1.23, 5.68, -9.88], "round(2) special column name");
});

/** 26. Missing column throws with descriptive error message */
test("26. Missing column throws with descriptive error message", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let message = "";
    try {
        df.select([$df.col("nonexistent_col").round(2)]);
    } catch (err: any) {
        message = String(err?.message ?? err);
    }
    assert(message.length > 0 && /nonexistent_col|not found|missing/i.test(message), `unexpected error message: ${message}`);
});

/** 27. Large 10k-row dataset correctness */
test("27. Large 10k-row dataset correctness", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i + 0.256;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").round(2).alias("r")]).toDicts() as any[];
    assertEqual(res.length, n, "10k row count");
    assertEqual(res[0].r, 0.26, "10k row 0");
    assertEqual(res[n - 1].r, n - 1 + 0.26, "10k last row");
});
