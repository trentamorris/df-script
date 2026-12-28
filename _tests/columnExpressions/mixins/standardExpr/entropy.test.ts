import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, assertApproxEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/entropy.test.ts...");

/** 1. Degenerate / constant column yields 0 */
test("1. Degenerate / constant column yields 0", () => {
    const df = $df.dataFrame({ val: [1, 1, 1] });
    const res = df.select($df.col("val").entropy().alias("e")).toDicts() as any[];
    assert(Object.is(res[0].e, 0), "Case 1: Constant column has strict +0 entropy");
});

/** 2. Uniform 2-class distribution with default base=Math.E yields ln(2) */
test("2. Uniform 2-class distribution with default base=Math.E yields ln(2)", () => {
    const df = $df.dataFrame({ val: ["A", "B", "A", "B"] });
    const res = df.select($df.col("val").entropy().alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, Math.LN2, 1e-9, "Case 2: Default base Math.E yields ln(2)");
});

/** 3. Uniform 2-class distribution with base=2 yields 1.0 bit */
test("3. Uniform 2-class distribution with base=2 yields 1.0 bit", () => {
    const df = $df.dataFrame({ val: ["A", "B", "A", "B"] });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 3: base=2 yields 1.0 bit");
});

/** 4. Uniform 4-class distribution with base=2 yields 2.0 bits */
test("4. Uniform 4-class distribution with base=2 yields 2.0 bits", () => {
    const df = $df.dataFrame({ val: ["A", "B", "C", "D"] });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 2.0, 1e-9, "Case 4: 4 classes base=2 yields 2.0 bits");
});

/** 5. Uniform 10-class distribution with base=10 yields 1.0 Hartley */
test("5. Uniform 10-class distribution with base=10 yields 1.0 Hartley", () => {
    const df = $df.dataFrame({ val: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] });
    const res = df.select($df.col("val").entropy({ base: 10 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 5: base=10 yields 1.0 Hartley");
});

/** 6. Empty options {} matches default */
test("6. Empty options {} matches default", () => {
    const df = $df.dataFrame({ val: ["A", "B"] });
    const dflt = (df.select($df.col("val").entropy().alias("e")).toDicts() as any[])[0].e;
    const empty = (df.select($df.col("val").entropy({}).alias("e")).toDicts() as any[])[0].e;
    assertEqual(dflt, empty, "Case 6: Empty options matches default");
});

/** 7. normalize: true vs normalize: false */
test("7. normalize: true vs normalize: false", () => {
    const df = $df.dataFrame({ val: ["A", "A", "B", "B"] });
    const normTrue = (df.select($df.col("val").entropy({ base: 2, normalize: true }).alias("e")).toDicts() as any[])[0].e;
    const normFalse = (df.select($df.col("val").entropy({ base: 2, normalize: false }).alias("e")).toDicts() as any[])[0].e;
    assertApproxEqual(normTrue, 1.0, 1e-9, "Case 7a: normalize: true");
    assert(Object.is(normFalse, null), "Case 7b: normalize: false on non-numeric strings returns null");
});

/** 8. Invalid base (<= 0 or === 1) returns null */
test("8. Invalid base (<= 0 or === 1) returns null", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    assert(Object.is((df.select($df.col("val").entropy({ base: 1 }).alias("e")).toDicts() as any[])[0].e, null), "Case 8a: base=1");
    assert(Object.is((df.select($df.col("val").entropy({ base: 0 }).alias("e")).toDicts() as any[])[0].e, null), "Case 8b: base=0");
    assert(Object.is((df.select($df.col("val").entropy({ base: -2 }).alias("e")).toDicts() as any[])[0].e, null), "Case 8c: base=-2");
});

/** 9. null, undefined, NaN, ±Infinity handling */
test("9. null, undefined, NaN, ±Infinity handling", () => {
    const dfNulls = $df.dataFrame({ val: ["A", null, undefined, "B"] as any[] });
    const resNulls = dfNulls.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(resNulls[0].e, 1.0, 1e-9, "Case 9a: null and undefined are ignored");

    const dfNonFinite = $df.dataFrame({ val: [1, NaN, Infinity, -Infinity, 2] });
    const resNonFinite = dfNonFinite.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(resNonFinite[0].e, 2.0, 1e-9, "Case 9b: NaN is ignored while ±Infinity are distinct categories (1, 2, Infinity, -Infinity)");

    const dfOnlyNonFinite = $df.dataFrame({ val: [NaN, Infinity, -Infinity] });
    const resOnlyNonFinite = dfOnlyNonFinite.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(resOnlyNonFinite[0].e, 1.0, 1e-9, "Case 9c: Only NaN/±Infinity ignores NaN and treats ±Infinity as 2 categories");
});

/** 10. All-null column returns null */
test("10. All-null column returns null", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").entropy().alias("e")).toDicts() as any[];
    assert(Object.is(res[0].e, null), "Case 10: All-null returns null");
});

/** 11. Single-row DataFrame returns 0 */
test("11. Single-row DataFrame returns 0", () => {
    const df = $df.dataFrame({ val: ["only"] });
    const res = df.select($df.col("val").entropy().alias("e")).toDicts() as any[];
    assert(Object.is(res[0].e, 0), "Case 11: Single row returns strict +0");
});

/** 12. Boolean column support */
test("12. Boolean column support", () => {
    const df = $df.dataFrame({ val: [true, false, true, false] });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 12: Boolean column entropy");
});

/** 13. TypedArray: Int32Array */
test("13. TypedArray: Int32Array", () => {
    const df = $df.dataFrame({ val: new Int32Array([1, 2, 1, 2]) });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 13: Int32Array");
});

/** 14. TypedArray: Float64Array */
test("14. TypedArray: Float64Array", () => {
    const df = $df.dataFrame({ val: new Float64Array([1.5, 2.5, 1.5, 2.5]) });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 14: Float64Array");
});

/** 15. TypedArray: Float32Array */
test("15. TypedArray: Float32Array", () => {
    const df = $df.dataFrame({ val: new Float32Array([1, 2, 1, 2]) });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-6, "Case 15: Float32Array");
});

/** 16. TypedArray subarray with non-zero byteOffset does not mutate backing buffer */
test("16. TypedArray subarray with non-zero byteOffset does not mutate backing buffer", () => {
    const buf = new Float64Array([99, 1, 2, 1, 2, 99]);
    const snap = Array.from(buf);
    const sub = buf.subarray(1, 5);
    assert(sub.byteOffset > 0, "Case 16: Non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 16: Subarray entropy");
    assertDeepEqual(Array.from(buf), snap, "Case 16: Backing buffer unchanged");
});

/** 17. 0-row DataFrame returns null with Float64 schema */
test("17. 0-row DataFrame returns null with Float64 schema", () => {
    const df = $df.dataFrame({ val: [] }, { val: DataTypeRegistry.Float64 });
    const out = df.select($df.col("val").entropy().alias("e"));
    assertEqual(out.height, 1, "Case 17: Output height is 1");
    assertEqual(out.schema.e, DataTypeRegistry.Float64, "Case 17: Output schema is Float64");
    assert(Object.is((out.toDicts() as any[])[0].e, null), "Case 17: 0-row returns null");
});

/** 18. slice() (end-exclusive) */
test("18. slice() (end-exclusive)", () => {
    const df = $df.dataFrame({ val: ["Z", "A", "B", "A", "B", "Z"] });
    const res = df.slice(1, 5).select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 18: slice(1, 5)");
});

/** 19. Empty filter() returns null */
test("19. Empty filter() returns null", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const out = df.filter($df.col("val").gt(100)).select($df.col("val").entropy().alias("e"));
    assertEqual(out.height, 1, "Case 19: Output height is 1");
    assertEqual(out.schema.e, DataTypeRegistry.Float64, "Case 19: Output schema is Float64");
    assert(Object.is((out.toDicts() as any[])[0].e, null), "Case 19: Empty filter returns null");
});

/** 20. Interleaved & null-key groupBy().agg() */
test("20. Interleaved & null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["b", "a", null, "b", "a", null],
        val: ["X", "A", "M", "Y", "A", "N"]
    });
    const res = df.groupBy("g").agg($df.col("val").entropy({ base: 2 }).alias("e")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 3, "Case 20: groupBy returns 3 groups");
    const rowA = res.find((r: any) => r.g === "a");
    const rowB = res.find((r: any) => r.g === "b");
    const rowNull = res.find((r: any) => r.g === null);
    assert(rowA !== undefined, "Case 20a: Group 'a' exists");
    assert(rowB !== undefined, "Case 20b: Group 'b' exists");
    assert(rowNull !== undefined, "Case 20c: Group null exists");
    assertApproxEqual(rowA.e, 0, 1e-9, "Case 20a: Group 'a'");
    assertApproxEqual(rowB.e, 1.0, 1e-9, "Case 20b: Group 'b'");
    assertApproxEqual(rowNull.e, 1.0, 1e-9, "Case 20c: Group null");
});

/** 21. Interleaved & null-key .over("g") */
test("21. Interleaved & null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["b", "a", null, "b", "a", null],
        val: ["X", "A", "M", "Y", "A", "N"]
    });
    const res = df.select([$df.col("g"), $df.col("val").entropy({ base: 2 }).over("g").alias("e")]).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 21a: row 0 (b)");
    assertApproxEqual(res[1].e, 0, 1e-9, "Case 21b: row 1 (a)");
    assertApproxEqual(res[2].e, 1.0, 1e-9, "Case 21c: row 2 (null)");
    assertApproxEqual(res[3].e, 1.0, 1e-9, "Case 21d: row 3 (b)");
    assertApproxEqual(res[4].e, 0, 1e-9, "Case 21e: row 4 (a)");
    assertApproxEqual(res[5].e, 1.0, 1e-9, "Case 21f: row 5 (null)");
});

/** 22. Default unaliased column name matches source column */
test("22. Default unaliased column name matches source column", () => {
    const df = $df.dataFrame({ val: ["A", "B"] });
    const out = df.select($df.col("val").entropy({ base: 2 }));
    assertDeepEqual(out.columns, ["val"], "Case 22: Default output columns is ['val']");
    const res = out.toDicts() as any[];
    assertApproxEqual(res[0].val, 1.0, 1e-9, "Case 22: Default output value");
});

/** 23. Missing column throws error citing "missing" */
test("23. Missing column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing").entropy());
    } catch (e: any) {
        threw = String(e?.message ?? e).toLowerCase().includes("missing");
    }
    assert(threw, "Case 23: Missing column error cites 'missing'");
});

/** 24. Cross-DF expression reuse */
test("24. Cross-DF expression reuse", () => {
    const expr = $df.col("val").entropy({ base: 2 }).alias("e");
    const df1 = $df.dataFrame({ val: ["A", "A"] });
    const df2 = $df.dataFrame({ val: ["A", "B"] });
    assertApproxEqual((df1.select(expr).toDicts() as any[])[0].e, 0, 1e-9, "Case 24a: df1");
    assertApproxEqual((df2.select(expr).toDicts() as any[])[0].e, 1.0, 1e-9, "Case 24b: df2");
});

/** 25. Materialized source immutability */
test("25. Materialized source immutability", () => {
    const src = ["A", "B", "A", "B"];
    const snap = src.slice();
    const df = $df.dataFrame({ val: src });
    df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts();
    assertDeepEqual(src, snap, "Case 25a: Caller JS array unchanged");
    assertDeepEqual(df.toDicts(), [{ val: "A" }, { val: "B" }, { val: "A" }, { val: "B" }], "Case 25b: Source DF unchanged");
});

/** 26. Large 10k-row check */
test("26. Large 10k-row check", () => {
    const n = 10_000;
    const val = new Int32Array(n);
    for (let i = 0; i < n; i++) val[i] = i % 4;
    const df = $df.dataFrame({ val });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 2.0, 1e-6, "Case 26: 10k-row 4-class entropy");
});

/** 27. Skewed / non-uniform distributions */
test("27. Skewed / non-uniform distributions", () => {
    const df2 = $df.dataFrame({ val: ["A", "A", "A", "B"] });
    const expectedBits2 = 0.8112781244591328;
    const resBase2 = df2.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    const resBaseE = df2.select($df.col("val").entropy({ base: Math.E }).alias("e")).toDicts() as any[];
    const resBase10 = df2.select($df.col("val").entropy({ base: 10 }).alias("e")).toDicts() as any[];
    assertApproxEqual(resBase2[0].e, expectedBits2, 1e-9, "Case 27a: Skewed 2-class base=2");
    assertApproxEqual(resBaseE[0].e, expectedBits2 * Math.LN2, 1e-9, "Case 27b: Skewed 2-class base=Math.E");
    assertApproxEqual(resBase10[0].e, expectedBits2 / Math.log2(10), 1e-9, "Case 27c: Skewed 2-class base=10");

    const df3 = $df.dataFrame({ val: ["A", "A", "A", "B", "B", "C"] });
    const res3 = df3.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res3[0].e, 1.4591479170272448, 1e-9, "Case 27d: Skewed 3-class base=2");
});

/** 28. normalize: false on valid numeric probabilities and edge cases */
test("28. normalize: false on valid numeric probabilities and edge cases", () => {
    const dfUniform = $df.dataFrame({ p: [0.5, 0.5] });
    assertApproxEqual((dfUniform.select($df.col("p").entropy({ base: 2, normalize: false }).alias("e")).toDicts() as any[])[0].e, 1.0, 1e-9, "Case 28a: [0.5, 0.5]");

    const dfSkew = $df.dataFrame({ p: [0.25, 0.75] });
    assertApproxEqual((dfSkew.select($df.col("p").entropy({ base: 2, normalize: false }).alias("e")).toDicts() as any[])[0].e, 0.8112781244591328, 1e-9, "Case 28b: [0.25, 0.75]");

    const dfDegenerate = $df.dataFrame({ p: [1, 0] });
    assert(Object.is((dfDegenerate.select($df.col("p").entropy({ base: 2, normalize: false }).alias("e")).toDicts() as any[])[0].e, 0), "Case 28c: [1, 0] returns strict +0");

    const dfZeros = $df.dataFrame({ p: [0, 0, 0] });
    const resZeros = (dfZeros.select($df.col("p").entropy({ base: 2, normalize: false }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resZeros, 0) || Object.is(resZeros, null), "Case 28d: [0, 0, 0] returns 0 or null");

    const dfNonUnit = $df.dataFrame({ p: [0.2, 0.3] });
    const resNonUnit = (dfNonUnit.select($df.col("p").entropy({ base: 2, normalize: false }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resNonUnit, null) || typeof resNonUnit === "number", "Case 28e: Non-unit [0.2, 0.3] handled cleanly");

    const dfNegative = $df.dataFrame({ p: [-0.5, 1.5] });
    const resNegative = (dfNegative.select($df.col("p").entropy({ base: 2, normalize: false }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resNegative, null), "Case 28f: Negative probability [-0.5, 1.5] returns null");
});

/** 29. Additional base edge cases (0.5, NaN, Infinity, -Infinity, undefined, null) */
test("29. Additional base edge cases (0.5, NaN, Infinity, -Infinity, undefined, null)", () => {
    const df = $df.dataFrame({ val: ["A", "B", "A", "B"] });
    const resHalf = (df.select($df.col("val").entropy({ base: 0.5 }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resHalf, 0), `Case 29a: base=0.5 is clamped to 0, got ${String(resHalf)}`);

    const resNaN = (df.select($df.col("val").entropy({ base: NaN }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resNaN, null), "Case 29b: base=NaN returns null");

    const resInf = (df.select($df.col("val").entropy({ base: Infinity }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resInf, null), "Case 29c: base=Infinity returns null");

    const resNegInf = (df.select($df.col("val").entropy({ base: -Infinity }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resNegInf, null), "Case 29d: base=-Infinity returns null");

    const resUndef = (df.select($df.col("val").entropy({ base: undefined }).alias("e")).toDicts() as any[])[0].e;
    assertApproxEqual(resUndef, Math.LN2, 1e-9, "Case 29e: base=undefined defaults to Math.E");

    const resNull = (df.select($df.col("val").entropy({ base: null as any }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resNull, null), "Case 29f: base=null returns null");
});

/** 30. Base-change identity: H_b(X) === H_e(X) / Math.log(b) */
test("30. Base-change identity: H_b(X) === H_e(X) / Math.log(b)", () => {
    const df = $df.dataFrame({ val: ["A", "A", "A", "B", "B", "C", "D"] });
    const hE = (df.select($df.col("val").entropy({ base: Math.E }).alias("e")).toDicts() as any[])[0].e;
    for (const b of [2, 3, 10, 16]) {
        const hB = (df.select($df.col("val").entropy({ base: b }).alias("e")).toDicts() as any[])[0].e;
        assertApproxEqual(hB, hE / Math.log(b), 1e-9, `Case 30: Base-change identity for base=${b}`);
    }
});

/** 31. Prototype keys */
test("31. Prototype keys", () => {
    const df = $df.dataFrame({ val: ["__proto__", "constructor", "toString", "hasOwnProperty"] });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 2.0, 1e-9, "Case 31: Prototype keys yield 2.0 bits");
});

/** 32. null vs "null" vs "" */
test("32. null vs \"null\" vs \"\"", () => {
    const df1 = $df.dataFrame({ val: ["null", "null", ""] });
    const expected1 = -(2 / 3) * Math.log2(2 / 3) - (1 / 3) * Math.log2(1 / 3);
    assertApproxEqual((df1.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[])[0].e, expected1, 1e-9, "Case 32a: 'null' vs ''");

    const df2 = $df.dataFrame({ val: [null, "null", "null"] });
    assert(Object.is((df2.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[])[0].e, 0), "Case 32b: null ignored, two 'null' strings yield +0");
});

/** 33. Distinct Date instances with identical timestamps */
test("33. Distinct Date instances with identical timestamps", () => {
    const t = 1700000000000;
    const df = $df.dataFrame({ val: [new Date(t), new Date(t), new Date(t)] });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assert(Object.is(res[0].e, 0), "Case 33: Distinct Date instances with identical timestamps yield +0");
});

/** 34. Signed zero and BigInt */
test("34. Signed zero and BigInt", () => {
    const dfZero = $df.dataFrame({ val: [-0, 0, -0, 0] });
    const resZero = (dfZero.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[])[0].e;
    assert(Object.is(resZero, 0), "Case 34a: [-0, 0, -0, 0] yields strict +0");

    const dfBig = $df.dataFrame({ val: [1n, 2n, 1n, 2n] });
    const resBig = (dfBig.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[])[0].e;
    assertApproxEqual(resBig, 1.0, 1e-9, "Case 34b: [1n, 2n, 1n, 2n] yields 1.0 bit");
});

/** 35. Sparse JS array holes */
test("35. Sparse JS array holes", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = ["A", , "B", ,] as any[];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select($df.col("val").entropy({ base: 2 }).alias("e")).toDicts() as any[];
    assertApproxEqual(res[0].e, 1.0, 1e-9, "Case 35: Sparse array holes treated as missing");
});

/** 36. Multi-column .over(["g1", "g2"]), all-null group, and 0-row groupBy */
test("36. Multi-column .over([\"g1\", \"g2\"]), all-null group, and 0-row groupBy", () => {
    const dfOver = $df.dataFrame({
        g1: ["a", "a", "a", "b", "b", "b"],
        g2: [1, 1, 2, 1, 1, 2],
        val: ["X", "Y", "Z", null, null, "Z"]
    });
    const resOver = dfOver.select([
        $df.col("g1"),
        $df.col("g2"),
        $df.col("val").entropy({ base: 2 }).over(["g1", "g2"]).alias("e")
    ]).toDicts() as any[];
    assertApproxEqual(resOver[0].e, 1.0, 1e-9, "Case 36a: (a,1) row 0");
    assertApproxEqual(resOver[1].e, 1.0, 1e-9, "Case 36b: (a,1) row 1");
    assert(Object.is(resOver[2].e, 0), "Case 36c: (a,2) row 2");
    assert(Object.is(resOver[3].e, null), "Case 36d: (b,1) all-null group row 3");
    assert(Object.is(resOver[4].e, null), "Case 36e: (b,1) all-null group row 4");
    assert(Object.is(resOver[5].e, 0), "Case 36f: (b,2) row 5");

    const dfEmpty = $df.dataFrame(
        { g: [], val: [] },
        { g: DataTypeRegistry.Utf8, val: DataTypeRegistry.Float64 }
    );
    const resEmpty = dfEmpty.groupBy("g").agg($df.col("val").entropy({ base: 2 }).alias("e"));
    assertEqual(resEmpty.height, 0, "Case 36g: 0-row groupBy yields 0 rows");
    assertEqual(resEmpty.schema.e, DataTypeRegistry.Float64, "Case 36h: 0-row groupBy schema is Float64");
});

/** 37. Multiple .entropy() calls with different base/normalize in one select */
test("37. Multiple .entropy() calls with different base/normalize in one select", () => {
    const df = $df.dataFrame({
        val: ["A", "A", "B", "B"],
        p: [0.25, 0.75, 0, 0]
    });
    const res = df.select([
        $df.col("val").entropy({ base: 2 }).alias("e_bits"),
        $df.col("val").entropy({ base: Math.E }).alias("e_nats"),
        $df.col("p").entropy({ base: 2, normalize: false }).alias("e_prob")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].e_bits, 1.0, 1e-9, "Case 37a: e_bits");
    assertApproxEqual(res[0].e_nats, Math.LN2, 1e-9, "Case 37b: e_nats");
    assertApproxEqual(res[0].e_prob, 0.8112781244591328, 1e-9, "Case 37c: e_prob");
});

/** 38. Extended cross-DF reuse (0-row -> all-null -> constant -> skewed -> 0-row) */
test("38. Extended cross-DF reuse (0-row -> all-null -> constant -> skewed -> 0-row)", () => {
    const expr = $df.col("val").entropy({ base: 2 }).alias("e");
    const df0 = $df.dataFrame({ val: [] }, { val: DataTypeRegistry.Utf8 });
    const dfNull = $df.dataFrame({ val: [null, null] });
    const dfConst = $df.dataFrame({ val: ["A", "A", "A"] });
    const dfSkew = $df.dataFrame({ val: ["A", "A", "A", "B"] });

    assert(Object.is((df0.select(expr).toDicts() as any[])[0].e, null), "Case 38a: 0-row");
    assert(Object.is((dfNull.select(expr).toDicts() as any[])[0].e, null), "Case 38b: all-null");
    assert(Object.is((dfConst.select(expr).toDicts() as any[])[0].e, 0), "Case 38c: constant");
    assertApproxEqual((dfSkew.select(expr).toDicts() as any[])[0].e, 0.8112781244591328, 1e-9, "Case 38d: skewed");
    assert(Object.is((df0.select(expr).toDicts() as any[])[0].e, null), "Case 38e: 0-row again");
});

console.log("columnExpressions/mixins/standardExpr/entropy.test.ts passed!");
