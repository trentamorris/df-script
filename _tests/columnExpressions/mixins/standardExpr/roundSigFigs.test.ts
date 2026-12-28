import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/roundSigFigs.test.ts...");

/** 1. Basic behavior with positive, negative, and null values */
test("1. Basic behavior with positive, negative, and null values", () => {
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([
        $df.col("val").roundSigFigs(2).alias("r2"),
        $df.col("val").roundSigFigs(1).alias("r1"),
    ]).toDicts() as any[];
    assertEqual(res[0].r2, -5.5, "roundSigFigs(2) on -5.5");
    assertEqual(res[0].r1, -6, "roundSigFigs(1) on -5.5");
    assertEqual(res[1].r2, 4.9, "roundSigFigs(2) on 4.88");
    assertEqual(res[1].r1, 5, "roundSigFigs(1) on 4.88");
    assertEqual(res[2].r2, null, "roundSigFigs(2) on null");
});

/** 2. Zero and negative zero */
test("2. Zero and negative zero", () => {
    const df = $df.dataFrame({ val: [0, -0] });
    const res = df.select([$df.col("val").roundSigFigs(3).alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 0, "roundSigFigs on 0");
    assertEqual(res[1].r, 0, "roundSigFigs on -0");
});

/** 3. Very small floating-point numbers (scientific notation) */
test("3. Very small floating-point numbers (scientific notation)", () => {
    const df = $df.dataFrame({ val: [0.000123456, -0.00098765] });
    const res = df.select([
        $df.col("val").roundSigFigs(2).alias("r2"),
        $df.col("val").roundSigFigs(3).alias("r3"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].r2, 0.00012, 1e-12, "roundSigFigs(2) small positive");
    assertApproxEqual(res[0].r3, 0.000123, 1e-12, "roundSigFigs(3) small positive");
    assertApproxEqual(res[1].r2, -0.00099, 1e-12, "roundSigFigs(2) small negative");
    assertApproxEqual(res[1].r3, -0.000988, 1e-12, "roundSigFigs(3) small negative");
});

/** 4. Very large numbers */
test("4. Very large numbers", () => {
    const df = $df.dataFrame({ val: [1234567, -9876543] });
    const res = df.select([
        $df.col("val").roundSigFigs(2).alias("r2"),
        $df.col("val").roundSigFigs(3).alias("r3"),
    ]).toDicts() as any[];
    assertEqual(res[0].r2, 1200000, "roundSigFigs(2) large positive");
    assertEqual(res[0].r3, 1230000, "roundSigFigs(3) large positive");
    assertEqual(res[1].r2, -9900000, "roundSigFigs(2) large negative");
    assertEqual(res[1].r3, -9880000, "roundSigFigs(3) large negative");
});

/** 5. High sigFigs preserves full precision */
test("5. High sigFigs preserves full precision", () => {
    const df = $df.dataFrame({ val: [3.14159265] });
    const res = df.select([$df.col("val").roundSigFigs(9).alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, 3.14159265, 1e-12, "roundSigFigs(9) preserves precision");
});

/** 6. Non-numeric coercion guards */
test("6. Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").roundSigFigs(2).alias("r")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].r, null, `roundSigFigs non-numeric index ${i} should be null`);
    }
});

/** 7. IEEE-754 special floats */
test("7. IEEE-754 special floats", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").roundSigFigs(2).alias("r")]).toDicts() as any[];
    assert(Number.isNaN(res[0].r), "roundSigFigs(NaN) should be NaN");
    assertEqual(res[1].r, Infinity, "roundSigFigs(Infinity) should be Infinity");
    assertEqual(res[2].r, -Infinity, "roundSigFigs(-Infinity) should be -Infinity");
    assertEqual(res[3].r, 0, "roundSigFigs(-0) should be 0");
    assertEqual(res[4].r, null, "roundSigFigs(null) should be null");
});

/** 8. TypedArray inputs and source buffer immutability */
test("8. TypedArray inputs and source buffer immutability", () => {
    const f64 = new Float64Array([12.34, -3.789]);
    const i32 = new Int32Array([42, -55]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").roundSigFigs(2).alias("f"),
        $df.col("i32").roundSigFigs(2).alias("i"),
    ]).toDicts() as any[];
    assertEqual(res[0].f, 12, "roundSigFigs Float64Array[0]");
    assertEqual(res[1].f, -3.8, "roundSigFigs Float64Array[1]");
    assertEqual(res[0].i, 42, "roundSigFigs Int32Array[0]");
    assertEqual(res[1].i, -55, "roundSigFigs Int32Array[1]");
    assertEqual(f64[0], 12.34, "f64[0] immutable");
    assertEqual(f64[1], -3.789, "f64[1] immutable");
    assertEqual(i32[0], 42, "i32[0] immutable");
    assertEqual(i32[1], -55, "i32[1] immutable");
});

/** 9. Empty DataFrame */
test("9. Empty DataFrame", () => {
    const df = $df.dataFrame([{ val: 1.5 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").roundSigFigs(2).alias("r")]).toDicts();
    assertEqual(res.length, 0, "roundSigFigs empty DataFrame length");
});

/** 10. Nested array evaluation with arr.eval() */
test("10. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ a: [[12.34, -3.789], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().roundSigFigs(2)).alias("r")]).toDicts() as any[];
    assertDeepEqual(res[0].r, [12, -3.8], "roundSigFigs arr.eval values");
    assertDeepEqual(res[1].r, [], "roundSigFigs arr.eval empty array");
    assertEqual(res[2].r, null, "roundSigFigs arr.eval null");
});

/** 11. Invalid sigFigs throws RangeError */
test("11. Invalid sigFigs throws RangeError", () => {
    const df = $df.dataFrame({ val: [1.23] });
    let threw = false;
    try {
        df.select([$df.col("val").roundSigFigs(0).alias("r")]);
    } catch {
        threw = true;
    }
    assert(threw, "roundSigFigs(0) should throw");
});

/** 12. Missing column throws */
test("12. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").roundSigFigs(2)]);
    } catch {
        threw = true;
    }
    assert(threw, "roundSigFigs missing column should throw");
});

/** 13. Chained with df.sort({ by }) and withColumns */
test("13. Chained with df.sort({ by }) and withColumns", () => {
    const df = $df.dataFrame({ id: [2, 1], val: [123.4, 5.678] });
    const res = df
        .sort({ by: "id" })
        .withColumns([$df.col("val").roundSigFigs(2).alias("r")])
        .toDicts() as any[];
    assertEqual(res[0].id, 1, "sorted id[0]");
    assertEqual(res[0].r, 5.7, "sorted roundSigFigs[0]");
    assertEqual(res[1].id, 2, "sorted id[1]");
    assertEqual(res[1].r, 120, "sorted roundSigFigs[1]");
});

/** 14. Number.MAX_VALUE and Number.MIN_VALUE */
test("14. Number.MAX_VALUE and Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, -Number.MAX_VALUE, Number.MIN_VALUE] });
    const res = df.select([$df.col("val").roundSigFigs(3).alias("r")]).toDicts() as any[];
    assertEqual(typeof res[0].r, "number", "MAX_VALUE result is number");
    assert(res[0].r === Infinity || Number.isFinite(res[0].r), "MAX_VALUE does not produce NaN");
    assert(res[1].r === -Infinity || Number.isFinite(res[1].r), "-MAX_VALUE does not produce NaN");
    assertApproxEqual(res[2].r, Number.MIN_VALUE, 1e-324, "MIN_VALUE roundSigFigs(3)");
});

/** 15. Negative sigFigs throws */
test("15. Negative sigFigs throws", () => {
    const df = $df.dataFrame({ val: [1.23] });
    let threw = false;
    try {
        df.select([$df.col("val").roundSigFigs(-2).alias("r")]);
    } catch {
        threw = true;
    }
    assert(threw, "roundSigFigs(-2) should throw");
});

/** 16. Non-integer sigFigs (2.5) matches truncated precision or throws */
test("16. Non-integer sigFigs (2.5) matches truncated precision or throws", () => {
    const df = $df.dataFrame({ val: [123.456] });
    let threw = false;
    let val: number | undefined;
    try {
        const res = df.select([$df.col("val").roundSigFigs(2.5).alias("r")]).toDicts() as any[];
        val = res[0].r;
    } catch {
        threw = true;
    }
    assert(threw || val === 120, "roundSigFigs(2.5) either throws or rounds to 2 sig figs");
});

/** 17. High sigFigs (16 and 21) boundary */
test("17. High sigFigs (16 and 21) boundary", () => {
    const df = $df.dataFrame({ val: [1.234567890123456] });
    const res = df.select([
        $df.col("val").roundSigFigs(16).alias("r16"),
        $df.col("val").roundSigFigs(21).alias("r21"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].r16, 1.234567890123456, 1e-15, "roundSigFigs(16)");
    assertApproxEqual(res[0].r21, 1.234567890123456, 1e-15, "roundSigFigs(21)");
});

/** 18. Idempotency: applying roundSigFigs(n) twice yields the same result */
test("18. Idempotency: applying roundSigFigs(n) twice yields the same result", () => {
    const df = $df.dataFrame({ val: [0.00456789, 12345.67, -9.8765, 0] });
    const once = df.select([$df.col("val").roundSigFigs(3).alias("val")]);
    const twice = once.select([$df.col("val").roundSigFigs(3).alias("val")]);
    assertDeepEqual(twice.toDicts(), once.toDicts(), "roundSigFigs(3) is idempotent");
});

/** 19. Expr reuse across DataFrames of different sizes */
test("19. Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").roundSigFigs(2).alias("r");
    const df1 = $df.dataFrame({ val: [3.14159] });
    const df3 = $df.dataFrame({ val: [12.34, 56.78, 9.012] });
    const df0 = df1.filter($df.col("val").eq(-1));
    assertDeepEqual(df1.select([expr]).toDicts(), [{ r: 3.1 }], "Expr reuse 1-row");
    assertDeepEqual(df3.select([expr]).toDicts(), [{ r: 12 }, { r: 57 }, { r: 9 }], "Expr reuse 3-row");
    assertEqual(df0.select([expr]).toDicts().length, 0, "Expr reuse 0-row");
});

/** 20. Chained with filter() and slice() */
test("20. Chained with filter() and slice()", () => {
    const df = $df.dataFrame({ val: [1.234, 99.87, 0.04567, 567.89, 12.34] });
    const res = df
        .filter($df.col("val").gt(1))
        .slice(1, 3)
        .select([$df.col("val").roundSigFigs(2).alias("r")])
        .toDicts() as any[];
    assertDeepEqual(res, [{ r: 100 }, { r: 570 }], "filter + slice + roundSigFigs");
});

/** 21. Special column names (spaces, dots, unicode, brackets) */
test("21. Special column names (spaces, dots, unicode, brackets)", () => {
    const name = "val. [μm] #1";
    const df = $df.dataFrame({ [name]: [1.2345, 98.765] });
    const res = df.select([$df.col(name).roundSigFigs(3).alias("r")]).toDicts() as any[];
    assertDeepEqual(res, [{ r: 1.23 }, { r: 98.8 }], "roundSigFigs special column name");
});

/** 22. Missing column error message contains missing column name */
test("22. Missing column error message contains missing column name", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let message = "";
    try {
        df.select([$df.col("no_such_col_xyz").roundSigFigs(2)]);
    } catch (e: any) {
        message = String(e?.message ?? e);
    }
    assert(message.includes("no_such_col_xyz"), `missing column error should mention name, got: ${message}`);
});

/** 23. Large 10,000-row dataset */
test("23. Large 10,000-row dataset", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = (i + 1) * 1.234567;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").roundSigFigs(3).alias("r")]).toDicts() as any[];
    assertEqual(res.length, n, "10k-row length");
    assertApproxEqual(res[0].r, 1.23, 1e-12, "10k-row first");
    assertEqual(res[n - 1].r, 12300, "10k-row last");
});
