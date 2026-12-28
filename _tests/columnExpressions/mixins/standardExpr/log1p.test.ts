import { $df } from "df-script";
import { assert, assertApproxEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/log1p.test.ts...");

/** 1. log1p basic behavior */
test("1. log1p basic behavior", () => {
    const df = $df.dataFrame([{ val: 0 }, { val: 2 }, { val: null }]);
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 0, "log1p(0)");
    assertApproxEqual(res[1].l, Math.log1p(2), 1e-6, "log1p(2)");
    assertEqual(res[2].l, null, "log1p(null)");
});

/** 2. Non-numeric coercion guards */
test("2. Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), null] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, null, `log1p coercion guard ${i} should be null`);
    }
});

/** 3. IEEE-754 special floats */
test("3. IEEE-754 special floats", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(res[0].l === null || Number.isNaN(res[0].l), `log1p(NaN) unexpected: ${res[0].l}`);
    assert(res[1].l === null || res[1].l === Infinity, `log1p(Infinity) unexpected: ${res[1].l}`);
    assert(Number.isNaN(res[2].l), `log1p(-Infinity) should be NaN, got ${res[2].l}`);
    assert(res[3].l === 0, `log1p(-0) should be 0, got ${res[3].l}`);
    assertEqual(res[4].l, null, "log1p(null) should be null");
});

/** 4. Domain edge cases: log1p(-1) -> -Infinity, log1p(< -1) -> NaN */
test("4. Domain edge cases: log1p(-1) -> -Infinity, log1p(< -1) -> NaN", () => {
    const df = $df.dataFrame({ val: [-1, -2, -100] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -Infinity, "log1p(-1) should be -Infinity");
    for (let i = 1; i < res.length; i++) {
        assert(Number.isNaN(res[i].l), `log1p(<-1) at ${i} should be NaN, got ${res[i].l}`);
    }
});

/** 5. TypedArray inputs & source buffer immutability */
test("5. TypedArray inputs & source buffer immutability", () => {
    const f64 = new Float64Array([0, 2]);
    const i32 = new Int32Array([0, 2]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([
        $df.col("f64").log1p().alias("l_f64"),
        $df.col("i32").log1p().alias("l_i32")
    ]).toDicts() as any[];
    assertEqual(res[0].l_f64, 0, "log1p Float64Array [0]");
    assertApproxEqual(res[1].l_f64, Math.log1p(2), 1e-6, "log1p Float64Array [1]");
    assertEqual(res[0].l_i32, 0, "log1p Int32Array [0]");
    assertApproxEqual(res[1].l_i32, Math.log1p(2), 1e-6, "log1p Int32Array [1]");
    assertEqual(f64[0], 0, "source f64[0] unchanged");
    assertEqual(f64[1], 2, "source f64[1] unchanged");
    assertEqual(i32[0], 0, "source i32[0] unchanged");
    assertEqual(i32[1], 2, "source i32[1] unchanged");
});

/** 6. Empty DataFrame */
test("6. Empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 0, "log1p on empty DataFrame should return empty array");
});

/** 7. Nested array evaluation with arr.eval() */
test("7. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 2], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().log1p()).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l[0], 0, "log1p arr.eval [0][0]");
    assertApproxEqual(res[0].l[1], Math.log1p(2), 1e-6, "log1p arr.eval [0][1]");
    assert(Array.isArray(res[1].l) && res[1].l.length === 0, "log1p arr.eval empty array failed");
    assertEqual(res[2].l, null, "log1p arr.eval null failed");
});

/** 8. Missing column throws */
test("8. Missing column throws", () => {
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").log1p()]);
    } catch {
        threw = true;
    }
    assert(threw, "log1p on missing column should throw");
});

/** 9. High-precision values near 0 (avoid catastrophic cancellation) */
test("9. High-precision values near 0 (avoid catastrophic cancellation)", () => {
    const inputs = [1e-16, -1e-16, Number.EPSILON, -Number.EPSILON, 1e-100, Number.MIN_VALUE];
    const df = $df.dataFrame({ val: inputs });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    for (let i = 0; i < inputs.length; i++) {
        const expected = Math.log1p(inputs[i]);
        assertApproxEqual(res[i].l, expected, Math.abs(expected) * 1e-12 + 1e-320, `log1p(${inputs[i]}) precision mismatch`);
    }
});

/** 10. Known mathematical identities */
test("10. Known mathematical identities", () => {
    const inputs = [Math.E - 1, Math.E * Math.E - 1, 1, 9, 0.5];
    const expected = [1, 2, Math.LN2, Math.LN10, Math.log1p(0.5)];
    const df = $df.dataFrame({ val: inputs });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    for (let i = 0; i < inputs.length; i++) {
        assertApproxEqual(res[i].l, expected[i], 1e-12, `log1p identity ${i} failed`);
    }
});

/** 11. Very large finite numbers */
test("11. Very large finite numbers", () => {
    const inputs = [1e100, 1e308, Number.MAX_VALUE];
    const df = $df.dataFrame({ val: inputs });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    for (let i = 0; i < inputs.length; i++) {
        const expected = Math.log1p(inputs[i]);
        assertApproxEqual(res[i].l, expected, 1e-12, `log1p(${inputs[i]}) failed`);
    }
});

/** 12. Undefined and mixed null/undefined/numeric values */
test("12. Undefined and mixed null/undefined/numeric values", () => {
    const df = $df.dataFrame({ val: [undefined, 0, null, Math.E - 1, undefined] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null, "log1p(undefined) should be null");
    assertEqual(res[1].l, 0, "log1p(0) should be 0");
    assertEqual(res[2].l, null, "log1p(null) should be null");
    assertApproxEqual(res[3].l, 1, 1e-12, "log1p(e-1) should be 1");
    assertEqual(res[4].l, null, "log1p(undefined) should be null");
});

/** 13. Single-row DataFrame */
test("13. Single-row DataFrame", () => {
    const df = $df.dataFrame({ val: [Math.E - 1] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 1, "log1p single row length");
    assertApproxEqual(res[0].l, 1, 1e-12, "log1p single row value");
});

/** 14. Chaining roundtrip with expm1() */
test("14. Chaining roundtrip with expm1()", () => {
    const inputs = [0, 1e-10, 0.5, 1, 10, 100];
    const df = $df.dataFrame({ val: inputs });
    const res = df.select([$df.col("val").log1p().expm1().alias("rt")]).toDicts() as any[];
    for (let i = 0; i < inputs.length; i++) {
        assertApproxEqual(res[i].rt, inputs[i], Math.abs(inputs[i]) * 1e-12 + 1e-15, `log1p().expm1() roundtrip failed at ${inputs[i]}`);
    }
});

/** 15. Contexts: withColumns, filter, groupBy.agg, over */
test("15. Contexts: withColumns, filter, groupBy.agg, over", () => {
    const df = $df.dataFrame({
        grp: ["a", "a", "b", "b"],
        val: [0, Math.E - 1, Math.E - 1, Math.E - 1]
    });
    const wc = df.withColumns($df.col("val").log1p().alias("l")).toDicts() as any[];
    assertEqual(wc[0].l, 0, "log1p withColumns [0]");
    assertApproxEqual(wc[1].l, 1, 1e-12, "log1p withColumns [1]");

    const flt = df.filter($df.col("val").log1p().gt(0.5)).toDicts() as any[];
    assertEqual(flt.length, 3, "log1p filter failed, expected 3 rows");

    const grp = df.groupBy("grp").agg($df.col("val").log1p().sum().alias("s")).sort({ by: "grp" }).toDicts() as any[];
    assertApproxEqual(grp[0].s, 1, 1e-12, "log1p groupBy.agg [0]");
    assertApproxEqual(grp[1].s, 2, 1e-12, "log1p groupBy.agg [1]");

    const ov = df.withColumns($df.col("val").log1p().sum().over("grp").alias("ws")).toDicts() as any[];
    assertApproxEqual(ov[0].ws, 1, 1e-12, "log1p over() [0]");
    assertApproxEqual(ov[2].ws, 2, 1e-12, "log1p over() [2]");
});

/** 16. Unaliased log1p preserves original column name and supports multiple columns */
test("16. Unaliased log1p preserves original column name and supports multiple columns", () => {
    const df = $df.dataFrame({ a: [0, 1], b: [Math.E - 1, 0] });
    const res = df.select([$df.col("a").log1p(), $df.col("b").log1p()]).toDicts() as any[];
    assertEqual(res[0].a, 0, "log1p unaliased col a [0]");
    assertApproxEqual(res[1].a, Math.LN2, 1e-12, "log1p unaliased col a [1]");
    assertApproxEqual(res[0].b, 1, 1e-12, "log1p unaliased col b [0]");
    assertEqual(res[1].b, 0, "log1p unaliased col b [1]");
});

/** 17. log1p(+0) preserves positive zero (+0) */
test("17. log1p(+0) preserves positive zero (+0)", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Object.is(res[0].l, +0), `log1p(+0) should be +0, got ${res[0].l}`);
});

/** 18. log1p(-0) preserves negative zero (-0) */
test("18. log1p(-0) preserves negative zero (-0)", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Object.is(res[0].l, -0), `log1p(-0) should be -0, got ${res[0].l}`);
});

/** 19. log1p(-1) returns -Infinity */
test("19. log1p(-1) returns -Infinity", () => {
    const df = $df.dataFrame({ val: [-1] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -Infinity, "log1p(-1) should be -Infinity");
});

/** 20. log1p(-1 - Number.EPSILON) returns NaN */
test("20. log1p(-1 - Number.EPSILON) returns NaN", () => {
    const df = $df.dataFrame({ val: [-1 - Number.EPSILON] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), `log1p(-1 - Number.EPSILON) should be NaN, got ${res[0].l}`);
});

/** 21. log1p(-Infinity) returns NaN */
test("21. log1p(-Infinity) returns NaN", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), `log1p(-Infinity) should be NaN, got ${res[0].l}`);
});

/** 22. log1p(Infinity) returns Infinity */
test("22. log1p(Infinity) returns Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Infinity, "log1p(Infinity) should be Infinity");
});

/** 23. log1p(NaN) returns NaN */
test("23. log1p(NaN) returns NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), `log1p(NaN) should be NaN, got ${res[0].l}`);
});

/** 24. log1p(Number.MIN_VALUE) matches Math.log1p(Number.MIN_VALUE) */
test("24. log1p(Number.MIN_VALUE) matches Math.log1p(Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Math.log1p(Number.MIN_VALUE), "log1p(Number.MIN_VALUE)");
});

/** 25. log1p(-Number.MIN_VALUE) matches Math.log1p(-Number.MIN_VALUE) */
test("25. log1p(-Number.MIN_VALUE) matches Math.log1p(-Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Math.log1p(-Number.MIN_VALUE), "log1p(-Number.MIN_VALUE)");
});

/** 26. log1p(Number.EPSILON) matches Math.log1p(Number.EPSILON) */
test("26. log1p(Number.EPSILON) matches Math.log1p(Number.EPSILON)", () => {
    const df = $df.dataFrame({ val: [Number.EPSILON] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log1p(Number.EPSILON), 1e-30, "log1p(Number.EPSILON)");
});

/** 27. log1p(-Number.EPSILON) matches Math.log1p(-Number.EPSILON) */
test("27. log1p(-Number.EPSILON) matches Math.log1p(-Number.EPSILON)", () => {
    const df = $df.dataFrame({ val: [-Number.EPSILON] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log1p(-Number.EPSILON), 1e-30, "log1p(-Number.EPSILON)");
});

/** 28. log1p(Number.MAX_VALUE) matches Math.log1p(Number.MAX_VALUE) */
test("28. log1p(Number.MAX_VALUE) matches Math.log1p(Number.MAX_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log1p(Number.MAX_VALUE), 1e-12, "log1p(Number.MAX_VALUE)");
});

/** 29. log1p(1e-300) matches Math.log1p(1e-300) */
test("29. log1p(1e-300) matches Math.log1p(1e-300)", () => {
    const df = $df.dataFrame({ val: [1e-300] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Math.log1p(1e-300), "log1p(1e-300)");
});

/** 30. log1p(-1e-300) matches Math.log1p(-1e-300) */
test("30. log1p(-1e-300) matches Math.log1p(-1e-300)", () => {
    const df = $df.dataFrame({ val: [-1e-300] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Math.log1p(-1e-300), "log1p(-1e-300)");
});

/** 31. withColumns immutability leaves source DataFrame unchanged */
test("31. withColumns immutability leaves source DataFrame unchanged", () => {
    const df = $df.dataFrame({ val: [0, Math.E - 1] });
    const out = df.withColumns($df.col("val").log1p().alias("l"));
    const origDicts = df.toDicts() as any[];
    const outDicts = out.toDicts() as any[];
    assertEqual(df.width, 1, "original DataFrame width should remain 1");
    assertEqual(origDicts[0].val, 0, "original row 0 unchanged");
    assertEqual(origDicts[1].val, Math.E - 1, "original row 1 unchanged");
    assertEqual(out.width, 2, "new DataFrame width should be 2");
    assertApproxEqual(outDicts[1].l, 1, 1e-12, "new DataFrame computed column value");
});

/** 32. alias() preserves custom output column name */
test("32. alias() preserves custom output column name", () => {
    const df = $df.dataFrame({ val: [0, Math.E - 1] });
    const res = df.select([$df.col("val").log1p().alias("custom_log1p")]).toDicts() as any[];
    assert("custom_log1p" in res[0], "output should contain custom_log1p key");
    assert(!("val" in res[0]), "output should not contain original val key when aliased");
    assertEqual(res[0].custom_log1p, 0, "custom_log1p[0]");
    assertApproxEqual(res[1].custom_log1p, 1, 1e-12, "custom_log1p[1]");
});

/** 33. Agreement with log(1 + x) for moderate x = 1.5 */
test("33. Agreement with log(1 + x) for moderate x = 1.5", () => {
    const x = 1.5;
    const df = $df.dataFrame({ val: [x] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, Math.log(1 + x), 1e-15, "log1p(1.5) should agree with Math.log(2.5)");
});

/** 34. Superior accuracy vs Math.log(1 + x) for tiny x = 1e-17 */
test("34. Superior accuracy vs Math.log(1 + x) for tiny x = 1e-17", () => {
    const x = 1e-17;
    assertEqual(Math.log(1 + x), 0, "sanity: 1 + 1e-17 underflows to 1 in IEEE-754");
    const df = $df.dataFrame({ val: [x] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, x, "log1p(1e-17) should equal 1e-17 without cancellation");
});

/** 35. Inverse identity with expm1: log1p(expm1(x)) ≈ x for negative small x */
test("35. Inverse identity with expm1: log1p(expm1(x)) ≈ x for negative small x", () => {
    const x = -1e-12;
    const df = $df.dataFrame({ val: [x] });
    const res = df.select([$df.col("val").expm1().log1p().alias("rt")]).toDicts() as any[];
    assertApproxEqual(res[0].rt, x, 1e-24, "log1p(expm1(-1e-12)) should roundtrip to -1e-12");
});

/** 36. log1p(-0.9999999999999999) just above -1 yields large negative finite value */
test("36. log1p(-0.9999999999999999) just above -1 yields large negative finite value", () => {
    const x = -0.9999999999999999;
    const df = $df.dataFrame({ val: [x] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Number.isFinite(res[0].l), `log1p(${x}) should be finite, got ${res[0].l}`);
    assertApproxEqual(res[0].l, Math.log1p(x), 1e-12, "log1p(-0.9999999999999999)");
});

/** 37. log1p(-1.0000000000000002) just below -1 yields NaN */
test("37. log1p(-1.0000000000000002) just below -1 yields NaN", () => {
    const x = -1.0000000000000002;
    const df = $df.dataFrame({ val: [x] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), `log1p(${x}) should be NaN, got ${res[0].l}`);
});

/** 38. log1p(-2) returns NaN */
test("38. log1p(-2) returns NaN", () => {
    const df = $df.dataFrame({ val: [-2] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), `log1p(-2) should be NaN, got ${res[0].l}`);
});

/** 39. log1p(-Number.MAX_VALUE) returns NaN */
test("39. log1p(-Number.MAX_VALUE) returns NaN", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), `log1p(-Number.MAX_VALUE) should be NaN, got ${res[0].l}`);
});

/** 40. log1p(1e150) handles huge finite positive input */
test("40. log1p(1e150) handles huge finite positive input", () => {
    const x = 1e150;
    const df = $df.dataFrame({ val: [x] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assert(Number.isFinite(res[0].l), `log1p(1e150) should be finite, got ${res[0].l}`);
    assertApproxEqual(res[0].l, Math.log1p(x), 1e-12, "log1p(1e150)");
});

/** 41. log1p(Math.E - 1) equals 1 */
test("41. log1p(Math.E - 1) equals 1", () => {
    const df = $df.dataFrame({ val: [Math.E - 1] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, 1, 1e-15, "log1p(Math.E - 1) should be 1");
});

/** 42. log1p(1 / Math.E - 1) equals -1 */
test("42. log1p(1 / Math.E - 1) equals -1", () => {
    const df = $df.dataFrame({ val: [1 / Math.E - 1] });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertApproxEqual(res[0].l, -1, 1e-15, "log1p(1 / Math.E - 1) should be -1");
});

/** 43. Large dataset (10,000 rows) spot checks */
test("43. Large dataset (10,000 rows) spot checks", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i * 0.001;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    assertEqual(res.length, n, "large dataset length should be 10000");
    assertEqual(res[0].l, 0, "large dataset row 0");
    assertApproxEqual(res[5000].l, Math.log1p(5), 1e-12, "large dataset row 5000");
    assertApproxEqual(res[9999].l, Math.log1p(9.999), 1e-12, "large dataset row 9999");
});

/** 44. Re-evaluating the exact same log1p expression twice yields identical results (idempotency) */
test("44. Re-evaluating the exact same log1p expression twice yields identical results (idempotency)", () => {
    const df = $df.dataFrame({ val: [0, 1e-16, 2, Math.E - 1] });
    const expr = $df.col("val").log1p().alias("l");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    for (let i = 0; i < r1.length; i++) {
        assertEqual(r1[i].l, r2[i].l, `idempotency mismatch at row ${i}`);
    }
});

/** 45. log1p() inside withColumns alongside multiple other expressions */
test("45. log1p() inside withColumns alongside multiple other expressions", () => {
    const df = $df.dataFrame({ val: [0, 1, Math.E - 1] });
    const res = df.withColumns([
        $df.col("val").log1p().alias("l"),
        $df.col("val").add(1).alias("plus1"),
        $df.col("val").mul(2).alias("times2")
    ]).toDicts() as any[];
    assertEqual(res[0].l, 0, "multi withColumns log1p [0]");
    assertEqual(res[0].plus1, 1, "multi withColumns plus1 [0]");
    assertEqual(res[0].times2, 0, "multi withColumns times2 [0]");
    assertApproxEqual(res[2].l, 1, 1e-12, "multi withColumns log1p [2]");
    assertEqual(res[2].plus1, Math.E, "multi withColumns plus1 [2]");
    assertEqual(res[2].times2, 2 * (Math.E - 1), "multi withColumns times2 [2]");
});

/** 46. log1p() on column with special name (spaces and symbols) */
test("46. log1p() on column with special name (spaces and symbols)", () => {
    const colName = "val (x) [%] #1";
    const df = $df.dataFrame({ [colName]: [0, Math.E - 1] });
    const res = df.select([$df.col(colName).log1p().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 0, "special column name log1p [0]");
    assertApproxEqual(res[1].l, 1, 1e-12, "special column name log1p [1]");
});

/** 47. Coercion guards for values that Number() silently turns into finite numbers */
test("47. Coercion guards for values that Number() silently turns into finite numbers", () => {
    const df = $df.dataFrame({
        val: ["0", "1", " 2 ", "1e3", "Infinity", new Date(1000), [], [1], {}, { valueOf: () => 2 }] as any[],
    });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, null, `log1p coercion leak at row ${i}: got ${res[i].l}`);
    }
});

/** 48. Symmetric cancellation near 0 + mid-range crossover values */
test("48. Symmetric cancellation near 0 + mid-range crossover values", () => {
    const inputs = [-1e-17, -Number.EPSILON / 2, Number.EPSILON / 2, -1e-12, 1e-12, -1e-8, 1e-8, -1e-4, 1e-4];
    const df = $df.dataFrame({ val: inputs });
    const res = df.select([$df.col("val").log1p().alias("l")]).toDicts() as any[];
    for (let i = 0; i < inputs.length; i++) {
        const expected = Math.log1p(inputs[i]);
        assertApproxEqual(res[i].l, expected, Math.abs(expected) * 1e-14, `log1p(${inputs[i]}) accuracy`);
    }
});

/** 49. Negative values (including -1e-16) in log1p().expm1() roundtrip with relative tolerance */
test("49. Negative values (including -1e-16) in log1p().expm1() roundtrip with relative tolerance", () => {
    const inputs = [-0.99, -0.5, -1e-10, -1e-16, 1e-10, 1e-16];
    const df = $df.dataFrame({ val: inputs });
    const res = df.select([$df.col("val").log1p().expm1().alias("rt")]).toDicts() as any[];
    for (let i = 0; i < inputs.length; i++) {
        assertApproxEqual(res[i].rt, inputs[i], Math.abs(inputs[i]) * 1e-12, `roundtrip at ${inputs[i]}`);
    }
});

/** 50. TypedArray negatives and Float32Array (no integer truncation, source untouched) */
test("50. TypedArray negatives and Float32Array (no integer truncation, source untouched)", () => {
    const i32 = new Int32Array([0, -1, -2]);
    const f32 = new Float32Array([0, -0, 1]);
    const df = $df.dataFrame({ i32, f32 });
    const res = df.select([
        $df.col("i32").log1p().alias("li32"),
        $df.col("f32").log1p().alias("lf32"),
    ]).toDicts() as any[];
    assertEqual(res[0].li32, 0, "i32[0]");
    assertEqual(res[1].li32, -Infinity, "i32[-1]");
    assert(Number.isNaN(res[2].li32), "i32[-2] should be NaN");
    assert(Object.is(res[1].lf32, -0), "f32[-0] should preserve -0");
    assertApproxEqual(res[2].lf32, Math.LN2, 1e-12, "f32[1]");
    assert(i32[1] === -1 && i32[2] === -2, "i32 source buffer mutated");
});

/** 51. arr.eval() with nulls, -1, <-1, -0, and tiny cancellation value */
test("51. arr.eval() with nulls, -1, <-1, -0, and tiny cancellation value", () => {
    const src = [0, -0, null, -1, -2, 1e-17];
    const df = $df.dataFrame({ arr: [src] as (number | null)[][] });
    const res = df.select([$df.col("arr").arr.eval($df.element().log1p()).alias("l")]).toDicts() as any[];
    const out = res[0].l;
    assert(Object.is(out[0], +0), "arr.eval(+0)");
    assert(Object.is(out[1], -0), "arr.eval(-0)");
    assertEqual(out[2], null, "arr.eval(null)");
    assertEqual(out[3], -Infinity, "arr.eval(-1)");
    assert(Number.isNaN(out[4]), "arr.eval(-2)");
    assertEqual(out[5], 1e-17, "arr.eval(1e-17)");
    assertEqual(src[5], 1e-17, "source array mutated");
});

/** 52. Direct element-wise .log1p().over() checking every row + null/negative handling */
test("52. Direct element-wise .log1p().over() checking every row + null/negative handling", () => {
    const df = $df.dataFrame({
        grp: ["a", "b", "a", null, "b"] as (string | null)[],
        val: [0, -1, null, Math.E - 1, -2] as (number | null)[],
    });
    const res = df.withColumns($df.col("val").log1p().over("grp").alias("lo")).toDicts() as any[];
    assertEqual(res[0].lo, 0, "over row 0");
    assertEqual(res[1].lo, -Infinity, "over row 1");
    assertEqual(res[2].lo, null, "over row 2");
    assertApproxEqual(res[3].lo, 1, 1e-12, "over row 3 (null key)");
    assert(Number.isNaN(res[4].lo), "over row 4");
});
