import { test } from "../../../testHelper";
import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual } from "../../../testHelper.ts";

console.log("Running columnExpressions/mixins/standardExpr/hypot.test.ts...");

/** 1. hypot basic behavior */
test("1. hypot basic behavior", () => {
    const df = $df.dataFrame([{ a: 3, b: 4 }, { a: null, b: 4 }]);
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertEqual(res[0].h, 5, "hypot(3, 4) should be 5");
    assert(Object.is(res[1].h, null), "hypot(null, 4) should be strictly null");
});

/** 2. Non-numeric coercion guards (LHS and RHS) */
test("2. Non-numeric coercion guards (LHS and RHS)", () => {
    const bad = ["", "-42", false, true, new Date("invalid"), null];
    const dfLhs = $df.dataFrame({ a: bad, b: bad.map(() => 4) });
    const resLhs = dfLhs.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < resLhs.length; i++) {
        assert(Object.is(resLhs[i].h, null), `hypot LHS coercion guard ${i} should be strictly null, got ${resLhs[i].h}`);
    }
    const dfRhs = $df.dataFrame({ a: bad.map(() => 3), b: bad });
    const resRhs = dfRhs.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < resRhs.length; i++) {
        assert(Object.is(resRhs[i].h, null), `hypot RHS coercion guard ${i} should be strictly null, got ${resRhs[i].h}`);
    }
});

/** 3. IEEE-754 special floats */
test("3. IEEE-754 special floats", () => {
    const df = $df.dataFrame({ a: [NaN, Infinity, -Infinity, -0, null], b: [4, 4, 4, -0, 4] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assert(Number.isNaN(res[0].h), `hypot(NaN, 4) should be NaN, got ${res[0].h}`);
    assertEqual(res[1].h, Infinity, "hypot(Infinity, 4) should be Infinity");
    assertEqual(res[2].h, Infinity, "hypot(-Infinity, 4) should be Infinity");
    assert(Object.is(res[3].h, 0), `hypot(-0, -0) should be +0, got ${res[3].h}`);
    assert(Object.is(res[4].h, null), `hypot(null, 4) should be strictly null, got ${res[4].h}`);
});

/** 4. TypedArray inputs & source buffer immutability */
test("4. TypedArray inputs & source buffer immutability", () => {
    const f64 = new Float64Array([3, 5]);
    const i32 = new Int32Array([4, 12]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").hypot($df.col("i32")).alias("h")]).toDicts() as any[];
    assertEqual(res[0].h, 5, "TypedArray hypot row 0");
    assertEqual(res[1].h, 13, "TypedArray hypot row 1");
    assert(f64[0] === 3 && f64[1] === 5 && i32[0] === 4 && i32[1] === 12, "hypot mutated source TypedArray");
});

/** 5. Empty DataFrame */
test("5. Empty DataFrame", () => {
    const df = $df.dataFrame({ a: [], b: [] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertEqual(res.length, 0, "hypot on empty DataFrame should return empty array");
});

/** 6. Nested array evaluation with arr.eval() */
test("6. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[3, 0], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().hypot(4)).alias("h")]).toDicts() as any[];
    assertDeepEqual(res[0].h, [5, 4], "hypot arr.eval row 0");
    assert(Array.isArray(res[1].h) && res[1].h.length === 0, "hypot arr.eval empty array failed");
    assert(Object.is(res[2].h, null), "hypot arr.eval null failed");
});

/** 7. Missing column throws */
test("7. Missing column throws", () => {
    const df = $df.dataFrame({ a: [3] });
    let threw = false;
    try {
        df.select([$df.col("missing").hypot($df.col("a"))]);
    } catch {
        threw = true;
    }
    assert(threw, "hypot on missing column should throw");
});

/** 8. Output dtype is Float64 */
test("8. Output dtype is Float64", () => {
    const df = $df.dataFrame({ a: new Int32Array([3, 5]), b: new Int32Array([4, 12]) });
    const out = df.select([$df.col("a").hypot($df.col("b")).alias("h")]);
    assertEqual(out.dtypes[0], DataTypeRegistry.Float64, "hypot output dtype should be Float64");
});

/** 9. Signed zero normalization (+0 and -0 combinations) */
test("9. Signed zero normalization (+0 and -0 combinations)", () => {
    const df = $df.dataFrame({ a: [0, 0, -0, -0], b: [0, -0, 0, -0] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].h, 0), `signed zero row ${i} should be +0, got ${res[i].h}`);
    }
});

/** 10. BigInt column inputs */
test("10. BigInt column inputs", () => {
    const df = $df.dataFrame({ a: [3n, 5n], b: [4n, 12n] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 13], "BigInt hypot should return [5, 13]");
});

/** 11. Commutativity: hypot(a, b) === hypot(b, a) */
test("11. Commutativity: hypot(a, b) === hypot(b, a)", () => {
    const df = $df.dataFrame({ a: [3, -5, 0, 8, null], b: [4, 12, -7, -15, 4] });
    const res = df.select([
        $df.col("a").hypot($df.col("b")).alias("ab"),
        $df.col("b").hypot($df.col("a")).alias("ba")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].ab, res[i].ba), `commutativity row ${i}`);
    }
});

/** 12. Even symmetry: hypot(-a, b) === hypot(a, b) === hypot(a, -b) */
test("12. Even symmetry: hypot(-a, b) === hypot(a, b) === hypot(a, -b)", () => {
    const df = $df.dataFrame({ a: [3, 5, 8], b: [4, 12, 15] });
    const res = df.select([
        $df.col("a").hypot($df.col("b")).alias("pos"),
        $df.col("a").mul(-1).hypot($df.col("b")).alias("negA"),
        $df.col("a").hypot($df.col("b").mul(-1)).alias("negB")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].negA, res[i].pos, `negA row ${i}`);
        assertEqual(res[i].negB, res[i].pos, `negB row ${i}`);
    }
});

/** 13. Pythagorean triples */
test("13. Pythagorean triples", () => {
    const df = $df.dataFrame({ a: [3, 5, 8, 7, 9], b: [4, 12, 15, 24, 40] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 13, 17, 25, 41], "Pythagorean triples");
});

/** 14. Scalar RHS number */
test("14. Scalar RHS number", () => {
    const df = $df.dataFrame({ a: [0, 3, -3, 4] });
    const res = df.select([$df.col("a").hypot(4).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [4, 5, 5, Math.hypot(4, 4)], "scalar RHS 4");
});

/** 15. Fractional inputs */
test("15. Fractional inputs", () => {
    const df = $df.dataFrame({ a: [0.3, 1.5], b: [0.4, 2.0] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertApproxEqual(res[0].h, 0.5, 1e-12, "hypot(0.3, 0.4)");
    assertApproxEqual(res[1].h, 2.5, 1e-12, "hypot(1.5, 2.0)");
});

/** 16. Negative inputs */
test("16. Negative inputs", () => {
    const df = $df.dataFrame({ a: [-3, -5, -8], b: [-4, 12, -15] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 13, 17], "negative inputs");
});

/** 17. Identity with zero */
test("17. Identity with zero", () => {
    const df = $df.dataFrame({ a: [0, -0, 7, -7, 3.5], b: [0, 0, 0, 0, 0] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [0, 0, 7, 7, 3.5], "identity with zero");
});

/** 18. Both null */
test("18. Both null", () => {
    const df = $df.dataFrame({ a: [null, null], b: [null, null] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assert(Object.is(res[0].h, null) && Object.is(res[1].h, null), "both null should be strictly null");
});

/** 19. Null on RHS only */
test("19. Null on RHS only", () => {
    const df = $df.dataFrame({ a: [3, 5, 0], b: [null, 12, null] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assert(Object.is(res[0].h, null), "RHS null row 0");
    assertEqual(res[1].h, 13, "RHS non-null row 1");
    assert(Object.is(res[2].h, null), "RHS null row 2");
});

/** 20. Undefined coerced to null */
test("20. Undefined coerced to null", () => {
    const df = $df.dataFrame({ a: [undefined, 3], b: [4, undefined] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assert(Object.is(res[0].h, null), "undefined LHS should be strictly null");
    assert(Object.is(res[1].h, null), "undefined RHS should be strictly null");
});

/** 21. NaN propagation on LHS and RHS */
test("21. NaN propagation on LHS and RHS", () => {
    const df = $df.dataFrame({ a: [NaN, 3, NaN], b: [4, NaN, NaN] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Number.isNaN(res[i].h), `NaN propagation row ${i}`);
    }
});

/** 22. Infinity dominates NaN (IEEE-754) */
test("22. Infinity dominates NaN (IEEE-754)", () => {
    const df = $df.dataFrame({ a: [Infinity, -Infinity, NaN, NaN], b: [NaN, NaN, Infinity, -Infinity] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].h, Infinity, `Infinity vs NaN row ${i}`);
    }
});

/** 23. Overflow avoidance for large finite values */
test("23. Overflow avoidance for large finite values", () => {
    const df = $df.dataFrame({ a: [3e200, 5e200], b: [4e200, 12e200] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertApproxEqual(res[0].h, 5e200, 1e188, "large finite row 0");
    assertApproxEqual(res[1].h, 13e200, 1e189, "large finite row 1");
});

/** 24. Underflow avoidance for tiny finite values */
test("24. Underflow avoidance for tiny finite values", () => {
    const df = $df.dataFrame({ a: [3e-200, 5e-200], b: [4e-200, 12e-200] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertApproxEqual(res[0].h, 5e-200, 1e-212, "tiny finite row 0");
    assertApproxEqual(res[1].h, 13e-200, 1e-211, "tiny finite row 1");
});

/** 25. Default output column name preserves LHS name */
test("25. Default output column name preserves LHS name", () => {
    const df = $df.dataFrame({ a: [3], b: [4] });
    const out = df.select([$df.col("a").hypot($df.col("b"))]);
    assertDeepEqual(out.columns, ["a"], "default output column name should be 'a'");
});

/** 26. Alias overrides output column name */
test("26. Alias overrides output column name", () => {
    const df = $df.dataFrame({ a: [3], b: [4] });
    const out = df.select([$df.col("a").hypot($df.col("b")).alias("norm")]);
    assertDeepEqual(out.columns, ["norm"], "aliased output column name should be 'norm'");
});

/** 27. withColumns adds hypot column without mutating original */
test("27. withColumns adds hypot column without mutating original", () => {
    const df = $df.dataFrame({ a: [3, 5], b: [4, 12] });
    const out = df.withColumns([$df.col("a").hypot($df.col("b")).alias("h")]);
    assertDeepEqual(df.columns, ["a", "b"], "original columns unchanged");
    assertDeepEqual(out.columns, ["a", "b", "h"], "withColumns adds h");
    assertDeepEqual((out.toDicts() as any[]).map(r => r.h), [5, 13], "withColumns values");
});

/** 28. Float32Array input */
test("28. Float32Array input", () => {
    const a = new Float32Array([3, 5]);
    const b = new Float32Array([4, 12]);
    const res = $df.dataFrame({ a, b }).select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 13], "Float32Array hypot");
});

/** 29. Int16Array and Uint8Array inputs */
test("29. Int16Array and Uint8Array inputs", () => {
    const a = new Int16Array([-3, 8]);
    const b = new Uint8Array([4, 15]);
    const res = $df.dataFrame({ a, b }).select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 17], "Int16Array/Uint8Array hypot");
});

/** 30. Sliced DataFrame */
test("30. Sliced DataFrame", () => {
    const df = $df.dataFrame({ a: [0, 3, 5, 8], b: [0, 4, 12, 15] }).slice(1, 3);
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 13], "sliced DataFrame hypot");
});

/** 31. Chaining hypot with arithmetic (mul, add) */
test("31. Chaining hypot with arithmetic (mul, add)", () => {
    const df = $df.dataFrame({ a: [3, 5], b: [4, 12] });
    const res = df.select([$df.col("a").hypot($df.col("b")).mul(2).add(1).alias("v")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.v), [11, 27], "chained hypot.mul(2).add(1)");
});

/** 32. Triangle inequality: hypot(a, b) <= |a| + |b| */
test("32. Triangle inequality: hypot(a, b) <= |a| + |b|", () => {
    const df = $df.dataFrame({ a: [3, -5, 1.5, 0], b: [4, 12, -2.5, 7] });
    const res = df.select([
        $df.col("a").hypot($df.col("b")).alias("h"),
        $df.col("a").abs().add($df.col("b").abs()).alias("sumAbs")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(res[i].h <= res[i].sumAbs, `triangle inequality row ${i}`);
    }
});

/** 33. Lower bound: hypot(a, b) >= max(|a|, |b|) */
test("33. Lower bound: hypot(a, b) >= max(|a|, |b|)", () => {
    const df = $df.dataFrame({ a: [3, -5, 0, -8], b: [4, 12, 7, 15] });
    const res = df.select([
        $df.col("a").hypot($df.col("b")).alias("h"),
        $df.col("a").abs().alias("aa"),
        $df.col("b").abs().alias("ab")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(res[i].h >= Math.max(res[i].aa, res[i].ab), `lower bound row ${i}`);
    }
});

/** 34. Single-row DataFrame */
test("34. Single-row DataFrame", () => {
    const df = $df.dataFrame({ a: [8], b: [15] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertEqual(res.length, 1, "single-row length");
    assertEqual(res[0].h, 17, "single-row value");
});

/** 35. Missing RHS column throws */
test("35. Missing RHS column throws", () => {
    const df = $df.dataFrame({ a: [3] });
    let threw = false;
    try {
        df.select([$df.col("a").hypot($df.col("missing"))]);
    } catch {
        threw = true;
    }
    assert(threw, "hypot with missing RHS column should throw");
});

/** 36. Nested expression on RHS */
test("36. Nested expression on RHS", () => {
    const df = $df.dataFrame({ a: [3, 5], b: [2, 6] });
    const res = df.select([$df.col("a").hypot($df.col("b").mul(2)).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 13], "nested expression on RHS");
});

/** 37. Nested expression on LHS */
test("37. Nested expression on LHS", () => {
    const df = $df.dataFrame({ a: [1.5, 2.5], b: [4, 12] });
    const res = df.select([$df.col("a").mul(2).hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 13], "nested expression on LHS");
});

/** 38. Multiple hypot calls in single select */
test("38. Multiple hypot calls in single select", () => {
    const df = $df.dataFrame({ a: [3], b: [4], c: [5], d: [12] });
    const res = df.select([
        $df.col("a").hypot($df.col("b")).alias("h1"),
        $df.col("c").hypot($df.col("d")).alias("h2")
    ]).toDicts() as any[];
    assertEqual(res[0].h1, 5, "multi select h1");
    assertEqual(res[0].h2, 13, "multi select h2");
});

/** 39. groupBy aggregation with hypot and nullsLast sorting */
test("39. groupBy aggregation with hypot and nullsLast sorting", () => {
    const df = $df.dataFrame({
        g: ["B", null, "A", "A"],
        a: [3, 8, 5, 0],
        b: [4, 15, 12, 0]
    });
    const out = df
        .groupBy(["g"])
        .agg([$df.col("a").hypot($df.col("b")).max().alias("maxH")])
        .sort({ by: "g", nullsLast: true });
    const res = out.toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), ["A", "B", null], "groupBy nullsLast key order");
    assertDeepEqual(res.map(r => r.maxH), [13, 5, 17], "groupBy max hypot values");
});

/** 40. 10k-row performance and correctness loop */
test("40. 10k-row performance and correctness loop", () => {
    const n = 10000;
    const a = new Float64Array(n);
    const b = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i % 2 === 0 ? 3 : 5;
        b[i] = i % 2 === 0 ? 4 : 12;
    }
    const res = $df.dataFrame({ a, b }).select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertEqual(res.length, n, "10k-row length");
    for (let i = 0; i < n; i++) {
        const expected = i % 2 === 0 ? 5 : 13;
        assertEqual(res[i].h, expected, `10k-row mismatch at ${i}`);
    }
});

/** 41. String numeric columns are guarded to null */
test("41. String numeric columns are guarded to null", () => {
    const df = $df.dataFrame({ a: ["3", "5"], b: ["4", "12"] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assert(Object.is(res[0].h, null) && Object.is(res[1].h, null), "string numeric columns should be null");
});

/** 42. Mixed numeric and boolean columns */
test("42. Mixed numeric and boolean columns", () => {
    const df = $df.dataFrame({ a: [3, true], b: [false, 4] });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assert(Object.is(res[0].h, null) && Object.is(res[1].h, null), "boolean inputs should be null");
});

/** 43. Sort by hypot result */
test("43. Sort by hypot result", () => {
    const df = $df.dataFrame({ a: [8, 3, 5], b: [15, 4, 12] });
    const res = df
        .withColumns([$df.col("a").hypot($df.col("b")).alias("h")])
        .sort({ by: "h" })
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.h), [5, 13, 17], "sorted hypot values");
});

/** 44. Filter on hypot equality */
test("44. Filter on hypot equality", () => {
    const df = $df.dataFrame({ a: [3, 5, 8], b: [4, 12, 15] });
    const res = df.filter($df.col("a").hypot($df.col("b")).eq(5)).toDicts() as any[];
    assertEqual(res.length, 1, "filter on hypot eq 5 length");
    assertEqual(res[0].a, 3, "filter on hypot eq 5 row a");
    assertEqual(res[0].b, 4, "filter on hypot eq 5 row b");
});

/** 45. Extended cross-DF reuse across different heights, slices, and nullability */
test("45. Extended cross-DF reuse across different heights, slices, and nullability", () => {
    const expr = $df.col("a").hypot($df.col("b")).alias("h");
    const df1 = $df.dataFrame({ a: [3, 5], b: [4, 12] });
    const df2 = $df.dataFrame({ a: [8, null, 0], b: [15, 4, 9] });
    const df3 = $df.dataFrame({ a: [0, 3, 5, 8], b: [0, 4, 12, 15] }).slice(1, 3);
    assertDeepEqual((df1.select([expr]).toDicts() as any[]).map(r => r.h), [5, 13], "cross-DF df1");
    assertDeepEqual((df2.select([expr]).toDicts() as any[]).map(r => r.h), [17, null, 9], "cross-DF df2");
    assertDeepEqual((df3.select([expr]).toDicts() as any[]).map(r => r.h), [5, 13], "cross-DF df3");
});

/** 46. null vs Infinity and NaN */
test("46. null vs Infinity and NaN", () => {
    const df = $df.dataFrame({
        a: [Infinity, null, -Infinity, NaN, null],
        b: [null, Infinity, null, null, NaN]
    });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].h, null), `null vs Inf/NaN row ${i} should be strictly null, got ${res[i].h}`);
    }
});

/** 47. True overflow & subnormal pairs */
test("47. True overflow & subnormal pairs", () => {
    const df = $df.dataFrame({
        a: [Number.MAX_VALUE, Number.MIN_VALUE, -Number.MIN_VALUE, -Number.MAX_VALUE],
        b: [Number.MAX_VALUE, Number.MIN_VALUE, 0, 0]
    });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertEqual(res[0].h, Infinity, "hypot(MAX_VALUE, MAX_VALUE) should be Infinity");
    assertEqual(res[1].h, Math.hypot(Number.MIN_VALUE, Number.MIN_VALUE), "hypot(MIN_VALUE, MIN_VALUE)");
    assertEqual(res[2].h, Number.MIN_VALUE, "hypot(-MIN_VALUE, 0)");
    assertEqual(res[3].h, Number.MAX_VALUE, "hypot(-MAX_VALUE, 0)");
});

/** 48. Remaining Infinity pairs */
test("48. Remaining Infinity pairs", () => {
    const df = $df.dataFrame({
        a: [4, 4, Infinity, -Infinity, Infinity, 0, -0],
        b: [Infinity, -Infinity, Infinity, -Infinity, -Infinity, Infinity, -Infinity]
    });
    const res = df.select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].h, Infinity, `Infinity pair row ${i} should be Infinity`);
    }
});

/** 49. 3D norm via chaining */
test("49. 3D norm via chaining", () => {
    const df = $df.dataFrame({ x: [2], y: [3], z: [6] });
    const res = df.select([$df.col("x").hypot($df.col("y")).hypot($df.col("z")).alias("h")]).toDicts() as any[];
    assertEqual(res[0].h, 7, "3D norm hypot(2, 3, 6) should be 7");
});

/** 50. Self-hypot */
test("50. Self-hypot", () => {
    const df = $df.dataFrame({ a: [0, -0, 3, -3, NaN, Infinity, null] });
    const res = df.select([$df.col("a").hypot($df.col("a")).alias("h")]).toDicts() as any[];
    assert(Object.is(res[0].h, 0), "self-hypot(0) should be +0");
    assert(Object.is(res[1].h, 0), "self-hypot(-0) should be +0");
    assertApproxEqual(res[2].h, 3 * Math.SQRT2, 1e-12, "self-hypot(3)");
    assertApproxEqual(res[3].h, 3 * Math.SQRT2, 1e-12, "self-hypot(-3)");
    assert(Number.isNaN(res[4].h), "self-hypot(NaN) should be NaN");
    assertEqual(res[5].h, Infinity, "self-hypot(Infinity) should be Infinity");
    assert(Object.is(res[6].h, null), "self-hypot(null) should be strictly null");
});

/** 51. Homogeneity: hypot(k*a, k*b) ≈ |k| * hypot(a, b) */
{
    const ks = [-10, 0.01, 1e100];
    const df = $df.dataFrame({ a: [3, -5], b: [4, 12] });
    for (let i = 0; i < ks.length; i++) {
        const k = ks[i];
        const res = df.select([
            $df.col("a").mul(k).hypot($df.col("b").mul(k)).alias("lhs"),
            $df.col("a").hypot($df.col("b")).mul(Math.abs(k)).alias("rhs")
        ]).toDicts() as any[];
        for (let r = 0; r < res.length; r++) {
            const tol = Math.abs(res[r].rhs) * 1e-12;
            assertApproxEqual(res[r].lhs, res[r].rhs, tol, `homogeneity k=${k} row ${r}`);
        }
    }
}

/** 52. Int32(-2147483648) with 0 -> 2147483648 */
test("52. Int32(-2147483648) with 0 -> 2147483648", () => {
    const a = new Int32Array([-2147483648]);
    const b = new Int32Array([0]);
    const res = $df.dataFrame({ a, b }).select([$df.col("a").hypot($df.col("b")).alias("h")]).toDicts() as any[];
    assertEqual(res[0].h, 2147483648, "hypot(INT32_MIN, 0) should be 2147483648");
});

/** 53. Scalar RHS edges and lit() on LHS */
test("53. Scalar RHS edges and lit() on LHS", () => {
    const df = $df.dataFrame({ a: [3, 0, -4], b: [4, 0, -4] });
    assertDeepEqual((df.select([$df.col("a").hypot(0).alias("h")]).toDicts() as any[]).map(r => r.h), [3, 0, 4], "scalar RHS 0");
    assertDeepEqual((df.select([$df.col("a").hypot(-0).alias("h")]).toDicts() as any[]).map(r => r.h), [3, 0, 4], "scalar RHS -0");
    assertDeepEqual((df.select([$df.col("a").hypot(-4).alias("h")]).toDicts() as any[]).map(r => r.h), [5, 4, Math.hypot(-4, -4)], "scalar RHS -4");
    const nullRes = df.select([$df.col("a").hypot(null as any).alias("h")]).toDicts() as any[];
    for (let i = 0; i < nullRes.length; i++) assert(Object.is(nullRes[i].h, null), `scalar RHS null row ${i}`);
    const nanRes = df.select([$df.col("a").hypot(NaN).alias("h")]).toDicts() as any[];
    for (let i = 0; i < nanRes.length; i++) assert(Number.isNaN(nanRes[i].h), `scalar RHS NaN row ${i}`);
    assertDeepEqual((df.select([$df.col("a").hypot(Infinity).alias("h")]).toDicts() as any[]).map(r => r.h), [Infinity, Infinity, Infinity], "scalar RHS Infinity");
    assertDeepEqual((df.select([$df.col("a").hypot(-Infinity).alias("h")]).toDicts() as any[]).map(r => r.h), [Infinity, Infinity, Infinity], "scalar RHS -Infinity");
    assertDeepEqual((df.select([$df.lit(3).hypot($df.col("b")).alias("h")]).toDicts() as any[]).map(r => r.h), [5, 3, 5], "lit(3) on LHS");
});

/** 54. Raw array RHS and sparse array literal RHS */
test("54. Raw array RHS and sparse array literal RHS", () => {
    const df = $df.dataFrame({ a: [3, 5] });
    const rawRes = df.select([$df.col("a").hypot([4, 12] as any).alias("h")]).toDicts() as any[];
    assertDeepEqual(rawRes.map(r => r.h), [5, 13], "raw array RHS");
    const sparseRes = df.select([$df.col("a").hypot([4, , 12] as any).alias("h")]).toDicts() as any[];
    assertEqual(sparseRes[0].h, 5, "sparse array RHS row 0");
    assert(Object.is(sparseRes[1].h, null), `sparse array RHS row 1 should be strictly null, got ${sparseRes[1].h}`);
});

/** 55. Pre-hypot alias keeps alias name */
test("55. Pre-hypot alias keeps alias name", () => {
    const df = $df.dataFrame({ a: [3, 5], b: [4, 12] });
    const out = df.select([$df.col("a").alias("x").hypot($df.col("b"))]);
    assertDeepEqual(out.columns, ["x"], "pre-hypot alias should keep 'x'");
    assertDeepEqual((out.toDicts() as any[]).map(r => r.x), [5, 13], "pre-hypot alias values");
});

console.log("columnExpressions/mixins/standardExpr/hypot.test.ts passed!");
