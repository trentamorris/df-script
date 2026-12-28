import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, assertApproxEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/dot.test.ts...");

/** 1. Basic positive dot product: 1*4 + 2*5 + 3*6 = 32 */
{
    const df = $df.dataFrame({ a: [1, 2, 3], b: [4, 5, 6] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 32, 1e-6, "Case 1: Basic positive dot product");
}

/** 2. Orthogonal vectors evaluate to 0 */
test("2. Orthogonal vectors evaluate to 0", () => {
    const df = $df.dataFrame({ a: [1, 0, -2], b: [0, 5, 0] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, 0, "Case 2: Orthogonal vectors");
    assert(Object.is(res[0].d, 0), "Case 2: Orthogonal vectors is positive 0");
});

/** 3. Parallel vectors evaluate to ||a|| * ||b|| */
{
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 28, 1e-6, "Case 3: Parallel vectors");
}

/** 4. Negative components and cancellation */
test("4. Negative components and cancellation", () => {
    const df = $df.dataFrame({ a: [2, -3, 4], b: [-4, 5, 1] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, -19, 1e-6, "Case 4: Negative components");
});

/** 5. Self dot product computes squared L2 norm */
test("5. Self dot product computes squared L2 norm", () => {
    const df = $df.dataFrame({ a: [3, 4] });
    const res = df.select($df.col("a").dot($df.col("a")).alias("norm_sq")).toDicts() as any[];
    assertApproxEqual(res[0].norm_sq, 25, 1e-6, "Case 5: Self dot product");
});

/** 6. Fractional / floating-point values */
test("6. Fractional / floating-point values", () => {
    const df = $df.dataFrame({ a: [0.1, 0.3], b: [0.2, 0.4] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 0.14, 1e-12, "Case 6: Fractional values");
});

/** 7. Raw array literal as RHS */
test("7. Raw array literal as RHS", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.col("a").dot([10, 20, 30]).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 140, 1e-6, "Case 7: Raw array literal RHS");
});

/** 8. Scalar number as RHS broadcasts sum(a_i * s) */
{
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.col("a").dot(5).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 30, 1e-6, "Case 8: Scalar number RHS");
}

/** 9. $df.lit() as RHS broadcasts sum(a_i * s) */
{
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.col("a").dot($df.lit(5)).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 30, 1e-6, "Case 9: $df.lit() RHS");
}

/** 10. Pairwise null and NaN dropping on LHS */
test("10. Pairwise null and NaN dropping on LHS", () => {
    const df = $df.dataFrame({ a: [1, null, 3, NaN, 5], b: [10, 20, 30, 40, 50] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 350, 1e-6, "Case 10: LHS null/NaN dropped");
});

/** 11. Pairwise null, undefined, and NaN dropping on RHS */
test("11. Pairwise null, undefined, and NaN dropping on RHS", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4, 5], b: [10, null, undefined, NaN, 50] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 260, 1e-6, "Case 11: RHS null/undefined/NaN dropped");
});

/** 12. +Infinity and -Infinity dropped pairwise on LHS */
test("12. +Infinity and -Infinity dropped pairwise on LHS", () => {
    const df = $df.dataFrame({ a: [1, Infinity, 3, -Infinity], b: [10, 20, 30, 40] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 100, 1e-6, "Case 12: LHS ±Infinity dropped");
});

/** 13. +Infinity and -Infinity dropped pairwise on RHS */
test("13. +Infinity and -Infinity dropped pairwise on RHS", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4], b: [10, Infinity, 30, -Infinity] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 100, 1e-6, "Case 13: RHS ±Infinity dropped");
});

/** 14. All pairs null returns null */
test("14. All pairs null returns null", () => {
    const df = $df.dataFrame({ a: [null, null], b: [null, null] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assert(Object.is(res[0].d, null), "Case 14: All null returns null");
});

/** 15. Zero overlapping valid pairs returns null */
test("15. Zero overlapping valid pairs returns null", () => {
    const df = $df.dataFrame({ a: [1, null, 3, null], b: [null, 2, null, 4] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assert(Object.is(res[0].d, null), "Case 15: Zero overlapping valid pairs returns null");
});

/** 16. Non-numeric coercion guards (strings/booleans) */
test("16. Non-numeric coercion guards (strings/booleans)", () => {
    const df = $df.dataFrame({ a: [1, "bad", true, 4] as any[], b: [2, 3, 4, 5] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertEqual(res.length, 1, "Case 16: Produces single agg row");
    assertEqual(res[0].d, 22, "Case 16: Non-numeric values skipped (1*2 + 4*5 = 22)");
});

/** 17. TypedArray: Int32Array */
test("17. TypedArray: Int32Array", () => {
    const a = new Int32Array([1, 2, 3]);
    const b = new Int32Array([4, 5, 6]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 32, 1e-6, "Case 17: Int32Array");
});

/** 18. TypedArray: Float64Array */
test("18. TypedArray: Float64Array", () => {
    const a = new Float64Array([1.5, 2.5, 3.5]);
    const b = new Float64Array([2, 4, 6]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 34, 1e-9, "Case 18: Float64Array");
});

/** 19. TypedArray: Float32Array (including non-dyadic values) */
test("19. TypedArray: Float32Array (including non-dyadic values)", () => {
    const a = new Float32Array([1, 2, 3]);
    const b = new Float32Array([4, 5, 6]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 32, 1e-5, "Case 19a: Float32Array integer values");

    const dfFrac = $df.dataFrame({
        a: new Float32Array([0.1, 0.2]),
        b: new Float32Array([0.3, 0.4])
    });
    const resFrac = dfFrac.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(resFrac[0].d, 0.11, 1e-6, "Case 19b: Float32Array non-dyadic values");
});

/** 20. TypedArray subarray with non-zero byteOffset does not mutate backing buffer */
test("20. TypedArray subarray with non-zero byteOffset does not mutate backing buffer", () => {
    const bufA = new Float64Array([99, 1, 2, 3, 99]);
    const bufB = new Float64Array([88, 4, 5, 6, 88]);
    const snapA = Array.from(bufA);
    const snapB = Array.from(bufB);
    const subA = bufA.subarray(1, 4);
    const subB = bufB.subarray(1, 4);
    assert(subA.byteOffset > 0 && subB.byteOffset > 0, "Case 20: Non-zero byteOffset");
    const df = $df.dataFrame({ a: subA, b: subB });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 32, 1e-9, "Case 20: Subarray dot product");
    assertDeepEqual(Array.from(bufA), snapA, "Case 20: Backing buffer A unchanged");
    assertDeepEqual(Array.from(bufB), snapB, "Case 20: Backing buffer B unchanged");
});

/** 21. 0-row DataFrame returns null with Float64 schema */
test("21. 0-row DataFrame returns null with Float64 schema", () => {
    const df = $df.dataFrame({ a: [], b: [] }, { a: DataTypeRegistry.Float64, b: DataTypeRegistry.Float64 });
    const out = df.select($df.col("a").dot($df.col("b")).alias("d"));
    assertEqual(out.height, 1, "Case 21: 0-row output height is 1");
    assertEqual(out.schema.d, DataTypeRegistry.Float64, "Case 21: Output schema is Float64");
    const res = out.toDicts() as any[];
    assert(Object.is(res[0].d, null), "Case 21: 0-row returns null");
});

/** 22. 1-row DataFrame */
test("22. 1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [7], b: [8] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 56, 1e-6, "Case 22: 1-row DataFrame");
});

/** 23. slice() (end-exclusive) */
test("23. slice() (end-exclusive)", () => {
    const df = $df.dataFrame({ a: [99, 1, 2, 3, 99], b: [99, 4, 5, 6, 99] });
    const res = df.slice(1, 4).select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 32, 1e-6, "Case 23: slice(1, 4) dot product");
});

/** 24. Empty filter() returns null with Float64 schema */
test("24. Empty filter() returns null with Float64 schema", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [4, 5, 6] });
    const out = df.filter($df.col("a").gt(100)).select($df.col("a").dot($df.col("b")).alias("d"));
    assertEqual(out.height, 1, "Case 24: Empty filter output height is 1");
    assertEqual(out.schema.d, DataTypeRegistry.Float64, "Case 24: Empty filter schema is Float64");
    const res = out.toDicts() as any[];
    assert(Object.is(res[0].d, null), "Case 24: Empty filter returns null");
});

/** 25. Interleaved & null-key groupBy().agg() */
test("25. Interleaved & null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["b", "a", null, "b", "a", null],
        x: [3, 1, 2, 4, 2, 5],
        y: [30, 10, 1, 40, 20, 2]
    });
    const res = df.groupBy("g").agg($df.col("x").dot($df.col("y")).alias("d")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 3, "Case 25: Expected 3 groups");
    const aRow = res.find((r: any) => r.g === "a");
    const bRow = res.find((r: any) => r.g === "b");
    const nRow = res.find((r: any) => r.g === null);
    assert(aRow !== undefined, "Case 25a: Group 'a' exists");
    assert(bRow !== undefined, "Case 25b: Group 'b' exists");
    assert(nRow !== undefined, "Case 25c: Group null exists");
    assertApproxEqual(aRow.d, 50, 1e-6, "Case 25a: Group 'a'");
    assertApproxEqual(bRow.d, 250, 1e-6, "Case 25b: Group 'b'");
    assertApproxEqual(nRow.d, 12, 1e-6, "Case 25c: Group null");
});

/** 26. Interleaved & null-key .over("g") */
test("26. Interleaved & null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["b", "a", null, "b", "a", null],
        x: [3, 1, 2, 4, 2, 5],
        y: [30, 10, 1, 40, 20, 2]
    });
    const res = df.select([$df.col("g"), $df.col("x").dot($df.col("y")).over("g").alias("w")]).toDicts() as any[];
    assertApproxEqual(res[0].w, 250, 1e-6, "Case 26a: row 0 (b)");
    assertApproxEqual(res[1].w, 50, 1e-6, "Case 26b: row 1 (a)");
    assertApproxEqual(res[2].w, 12, 1e-6, "Case 26c: row 2 (null)");
    assertApproxEqual(res[3].w, 250, 1e-6, "Case 26d: row 3 (b)");
    assertApproxEqual(res[4].w, 50, 1e-6, "Case 26e: row 4 (a)");
    assertApproxEqual(res[5].w, 12, 1e-6, "Case 26f: row 5 (null)");
});

/** 27. Multi-column .over(["g1", "g2"]) */
test("27. Multi-column .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        x: [2, 3, 4, 5],
        y: [10, 20, 30, 40]
    });
    const res = df.select([$df.col("x").dot($df.col("y")).over(["g1", "g2"]).alias("w")]).toDicts() as any[];
    assertApproxEqual(res[0].w, 80, 1e-6, "Case 27a: (a, 1) row 0");
    assertApproxEqual(res[1].w, 80, 1e-6, "Case 27b: (a, 1) row 1");
    assertApproxEqual(res[2].w, 120, 1e-6, "Case 27c: (a, 2) row 2");
    assertApproxEqual(res[3].w, 200, 1e-6, "Case 27d: (b, 1) row 3");
});

/** 28. Default unaliased column name matches LHS */
test("28. Default unaliased column name matches LHS", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [4, 5, 6] });
    const out = df.select($df.col("a").dot($df.col("b")));
    assertDeepEqual(out.columns, ["a"], "Case 28: Default output columns are ['a']");
    const res = out.toDicts() as any[];
    assertApproxEqual(res[0].a, 32, 1e-6, "Case 28: Default output value");
});

/** 29. Missing LHS column throws error citing "missing" */
test("29. Missing LHS column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ a: [1, 2], b: [3, 4] });
    let threw = false;
    try {
        df.select($df.col("missing").dot($df.col("b")));
    } catch (e: any) {
        threw = String(e?.message ?? e).toLowerCase().includes("missing");
    }
    assert(threw, "Case 29: Missing LHS column error cites 'missing'");
});

/** 30. Missing RHS column throws error citing "missing" */
test("30. Missing RHS column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ a: [1, 2], b: [3, 4] });
    let threw = false;
    try {
        df.select($df.col("a").dot($df.col("missing")));
    } catch (e: any) {
        threw = String(e?.message ?? e).toLowerCase().includes("missing");
    }
    assert(threw, "Case 30: Missing RHS column error cites 'missing'");
});

/** 31. Cross-DF expression reuse */
test("31. Cross-DF expression reuse", () => {
    const expr = $df.col("a").dot($df.col("b")).alias("d");
    const df1 = $df.dataFrame({ a: [1, 2], b: [3, 4] });
    const df2 = $df.dataFrame({ a: [5, 6], b: [7, 8] });
    assertApproxEqual((df1.select(expr).toDicts() as any[])[0].d, 11, 1e-6, "Case 31a: df1");
    assertApproxEqual((df2.select(expr).toDicts() as any[])[0].d, 83, 1e-6, "Case 31b: df2");
});

/** 32. Materialized source immutability */
test("32. Materialized source immutability", () => {
    const srcA = [1, 2, 3];
    const srcB = [4, 5, 6];
    const df = $df.dataFrame({ a: srcA, b: srcB });
    df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts();
    assertDeepEqual(df.toDicts(), [{ a: 1, b: 4 }, { a: 2, b: 5 }, { a: 3, b: 6 }], "Case 32: Source DF unchanged");
    assertDeepEqual(srcA, [1, 2, 3], "Case 32: srcA unchanged");
    assertDeepEqual(srcB, [4, 5, 6], "Case 32: srcB unchanged");
});

/** 33. Large 10k-row check with varying values */
test("33. Large 10k-row check with varying values", () => {
    const n = 10_000;
    const a = new Float64Array(n);
    const b = new Float64Array(n);
    let expected = 0;
    for (let i = 0; i < n; i++) {
        a[i] = i;
        b[i] = (i % 3) - 1;
        expected += a[i] * b[i];
    }
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, expected, "Case 33: 10k-row dot product with varying values");
});

/** 34. Commutativity: a.dot(b) === b.dot(a) */
test("34. Commutativity: a.dot(b) === b.dot(a)", () => {
    const df = $df.dataFrame({ a: [2, -5, 3.5, 0, 7], b: [-1, 4, 2, 9, -3] });
    const ab = (df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[])[0].d;
    const ba = (df.select($df.col("b").dot($df.col("a")).alias("d")).toDicts() as any[])[0].d;
    assertEqual(ab, ba, "Case 34: Commutativity");
});

/** 35. Bilinearity and Cauchy-Schwarz inequality */
test("35. Bilinearity and Cauchy-Schwarz inequality", () => {
    const df = $df.dataFrame({
        a: [1, -2, 3, 4],
        b: [2, 0, -1, 5],
        c: [-3, 1, 2, -2]
    });
    const ab = (df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[])[0].d;
    const ac = (df.select($df.col("a").dot($df.col("c")).alias("d")).toDicts() as any[])[0].d;
    const aDotBPlusC = (df.select($df.col("a").dot($df.col("b").add($df.col("c"))).alias("d")).toDicts() as any[])[0].d;
    assertApproxEqual(aDotBPlusC, ab + ac, 1e-9, "Case 35a: Distributivity a.(b+c) = a.b + a.c");

    const aa = (df.select($df.col("a").dot($df.col("a")).alias("d")).toDicts() as any[])[0].d;
    const bb = (df.select($df.col("b").dot($df.col("b")).alias("d")).toDicts() as any[])[0].d;
    assert(ab * ab <= aa * bb + 1e-9, "Case 35b: Cauchy-Schwarz (a.b)^2 <= (a.a)*(b.b)");
});

/** 36. 0 * Infinity and 0 * NaN drop the non-finite pair */
{
    const dfInf = $df.dataFrame({ a: [0, 1], b: [Infinity, 5] });
    const resInf = dfInf.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertEqual(resInf[0].d, 5, "Case 36a: [0, 1] . [Infinity, 5] = 5");

    const dfNan = $df.dataFrame({ a: [0, 2], b: [NaN, 3] });
    const resNan = dfNan.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertEqual(resNan[0].d, 6, "Case 36b: [0, 2] . [NaN, 3] = 6");
}

/** 37. Extreme magnitudes (1e200, 1e-200) */
test("37. Extreme magnitudes (1e200, 1e-200)", () => {
    const dfBig = $df.dataFrame({ a: [1e200, 1], b: [1e200, 2] });
    const resBig = dfBig.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertEqual(resBig[0].d, Infinity, "Case 37a: Overflow to Infinity");

    const dfSmall = $df.dataFrame({ a: [1e-200, 1], b: [1e-200, 2] });
    const resSmall = dfSmall.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertEqual(resSmall[0].d, 2, "Case 37b: Underflow contribution drops cleanly");
});

/** 38. Signed zero normalizes to positive 0 */
test("38. Signed zero normalizes to positive 0", () => {
    const df = $df.dataFrame({ a: [-1, 0], b: [0, -1] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assert(Object.is(res[0].d, 0), "Case 38: Signed zero is +0");
});

/** 39. Self-dot with null/NaN/Infinity */
test("39. Self-dot with null/NaN/Infinity", () => {
    const df = $df.dataFrame({ a: [3, null, NaN, Infinity, 4] });
    const res = df.select($df.col("a").dot($df.col("a")).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, 25, "Case 39a: Self-dot skips null/NaN/Infinity");

    const dfAllInvalid = $df.dataFrame({ a: [null, NaN] });
    const resAllInvalid = dfAllInvalid.select($df.col("a").dot($df.col("a")).alias("d")).toDicts() as any[];
    assert(Object.is(resAllInvalid[0].d, null), "Case 39b: Self-dot of [null, NaN] is null");
});

/** 40. Scalar edge values */
test("40. Scalar edge values", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const r0 = (df.select($df.col("a").dot(0).alias("d")).toDicts() as any[])[0].d;
    assert(Object.is(r0, 0), "Case 40a: dot(0) === +0");

    const rNeg = (df.select($df.col("a").dot(-2).alias("d")).toDicts() as any[])[0].d;
    assertEqual(rNeg, -12, "Case 40b: dot(-2) === -12");

    const rNull = (df.select($df.col("a").dot(null as any).alias("d")).toDicts() as any[])[0].d;
    assert(Object.is(rNull, null), "Case 40c: dot(null) === null");

    const rNan = (df.select($df.col("a").dot(NaN).alias("d")).toDicts() as any[])[0].d;
    assert(Object.is(rNan, null), "Case 40d: dot(NaN) === null");

    const rInf = (df.select($df.col("a").dot(Infinity).alias("d")).toDicts() as any[])[0].d;
    assert(Object.is(rInf, null), "Case 40e: dot(Infinity) === null");

    const dfEmpty = $df.dataFrame({ a: [] }, { a: DataTypeRegistry.Float64 });
    const rEmpty = (dfEmpty.select($df.col("a").dot(5).alias("d")).toDicts() as any[])[0].d;
    assert(Object.is(rEmpty, null), "Case 40f: dot(5) on 0-row DF === null");
});

/** 41. Sparse JS array */
test("41. Sparse JS array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const df = $df.dataFrame({ a: [1, , 3] as any[], b: [10, 999, 30] });
    const res = df.select($df.col("a").dot($df.col("b")).alias("d")).toDicts() as any[];
    assertEqual(res[0].d, 100, "Case 41: Sparse JS array hole is skipped");
});

/** 42. withColumns() broadcast and immutability */
test("42. withColumns() broadcast and immutability", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [4, 5, 6] });
    const out = df.withColumns($df.col("a").dot($df.col("b")).alias("d"));
    assertEqual(out.height, 3, "Case 42: withColumns preserves height");
    assertDeepEqual(
        out.toDicts(),
        [
            { a: 1, b: 4, d: 32 },
            { a: 2, b: 5, d: 32 },
            { a: 3, b: 6, d: 32 }
        ],
        "Case 42: withColumns broadcasts dot product"
    );
    assertDeepEqual(out.columns, ["a", "b", "d"], "Case 42: withColumns adds column d");
    assertDeepEqual(df.columns, ["a", "b"], "Case 42: Source DF columns unchanged");
});

/** 43. Multi-column LHS projection */
test("43. Multi-column LHS projection", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [4, 5, 6], c: [10, 20, 30] });
    const out = df.select([$df.col("a").dot($df.col("c")).alias("ac"), $df.col("b").dot($df.col("c")).alias("bc")]);
    assertDeepEqual(out.columns, ["ac", "bc"], "Case 43: Multi-column projection names");
    const res = out.toDicts() as any[];
    assertEqual(res[0].ac, 140, "Case 43a: a.c = 140");
    assertEqual(res[0].bc, 320, "Case 43b: b.c = 320");
});

/** 44. Aliased RHS precedence */
test("44. Aliased RHS precedence", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [4, 5, 6] });
    const out = df.select($df.col("a").dot($df.col("b").alias("rhs_alias")).alias("lhs_alias"));
    assertDeepEqual(out.columns, ["lhs_alias"], "Case 44a: Outer alias takes precedence");
    assertEqual((out.toDicts() as any[])[0].lhs_alias, 32, "Case 44a: Value is 32");

    const outDefault = df.select($df.col("a").dot($df.col("b").alias("rhs_alias")));
    assertDeepEqual(outDefault.columns, ["a"], "Case 44b: LHS name wins when unaliased");
    assertEqual((outDefault.toDicts() as any[])[0].a, 32, "Case 44b: Value is 32");
});

/** 45. Multiple .dot() calls in one select */
test("45. Multiple .dot() calls in one select", () => {
    const df = $df.dataFrame({ a: [1, 2], b: [3, 4], c: [5, 6] });
    const out = df.select([
        $df.col("a").dot($df.col("b")).alias("ab"),
        $df.col("a").dot($df.col("c")).alias("ac"),
        $df.col("b").dot($df.col("c")).alias("bc")
    ]);
    const res = out.toDicts() as any[];
    assertEqual(res.length, 1, "Case 45: Single row");
    assertEqual(res[0].ab, 11, "Case 45a: a.b = 11");
    assertEqual(res[0].ac, 17, "Case 45b: a.c = 17");
    assertEqual(res[0].bc, 39, "Case 45c: b.c = 39");
});

/** 46. Extended cross-DF reuse: 0-row -> all-null -> [1, NaN] -> [1, 2] -> 0-row */
test("46. Extended cross-DF reuse: 0-row -> all-null -> [1, NaN] -> [1, 2] -> 0-row", () => {
    const expr = $df.col("a").dot($df.col("b")).alias("d");
    const df0 = $df.dataFrame({ a: [], b: [] }, { a: DataTypeRegistry.Float64, b: DataTypeRegistry.Float64 });
    const dfNull = $df.dataFrame({ a: [null, null], b: [null, null] });
    const dfPartial = $df.dataFrame({ a: [1, NaN], b: [5, 10] });
    const dfFull = $df.dataFrame({ a: [1, 2], b: [3, 4] });

    assert(Object.is((df0.select(expr).toDicts() as any[])[0].d, null), "Case 46a: 0-row -> null");
    assert(Object.is((dfNull.select(expr).toDicts() as any[])[0].d, null), "Case 46b: all-null -> null");
    assertEqual((dfPartial.select(expr).toDicts() as any[])[0].d, 5, "Case 46c: [1, NaN] . [5, 10] -> 5");
    assertEqual((dfFull.select(expr).toDicts() as any[])[0].d, 11, "Case 46d: [1, 2] . [3, 4] -> 11");
    assert(Object.is((df0.select(expr).toDicts() as any[])[0].d, null), "Case 46e: 0-row again -> null");
});

console.log("columnExpressions/mixins/standardExpr/dot.test.ts passed!");
