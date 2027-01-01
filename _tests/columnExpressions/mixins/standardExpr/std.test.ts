import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("std basic behavior (verified against exact sample std formula)", () => {
    const vals = [10, 20, 30];
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 10, 1e-6, "std basic behavior");

    // Two-element case: [a, b] -> |b - a| / sqrt(2)
    const df2 = $df.dataFrame({ val: [4, 10] });
    const res2 = df2.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertApproxEqual(res2[0].s, 6 / Math.SQRT2, 1e-12, "std two-element case");

    // Three-element asymmetric case
    const vals3 = [2, 5, 11];
    const mean3 = (2 + 5 + 11) / 3;
    const expected3 = Math.sqrt(((2 - mean3) ** 2 + (5 - mean3) ** 2 + (11 - mean3) ** 2) / 2);
    const df3 = $df.dataFrame({ val: vals3 });
    const res3 = df3.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertApproxEqual(res3[0].s, expected3, 1e-12, "std three-element asymmetric case");
    assert(vals.length === 3, "sanity check");
});

test("std skips NaN, null, and undefined when valid values exist", () => {
    const dfNaN = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 20 }, { val: null }, { val: undefined }, { val: 30 }]);
    const resNaN = dfNaN.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertApproxEqual(resNaN[0].s, 10, 1e-6, "std with NaN, null, and undefined");
});

test("std with single non-NaN element and NaNs/nulls/undefined returns 0", () => {
    const dfSingleValid = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: null }, { val: undefined }]);
    const resSingleValid = dfSingleValid.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertEqual(resSingleValid[0].s, 0, "std with single valid item should be 0");
});

test("std with all NaNs, all undefined, all nulls", () => {
    const dfAllNaN = $df.dataFrame([{ val: NaN }, { val: NaN }]);
    const resAllNaN = dfAllNaN.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertEqual(resAllNaN[0].s, 0, "std with all NaNs should be 0");

    const dfAllUndef = $df.dataFrame({ val: [undefined, undefined, undefined] });
    const resAllUndef = dfAllUndef.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assert(resAllUndef[0].s === 0 || resAllUndef[0].s === null, `std all undefined unexpected: ${resAllUndef[0].s}`);

    const dfAllNull = $df.dataFrame({ val: [null, null, null] });
    const resAllNull = dfAllNull.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assert(resAllNull[0].s === null || resAllNull[0].s === 0, `std all nulls unexpected: ${resAllNull[0].s}`);
});

test("Grouped std (single key, multi-key, single-row group, all-null/NaN group, unsorted groups, empty DF)", () => {
    const dfGroupNaN = $df.dataFrame([
        { group: "B", val: NaN },
        { group: "A", val: 10 },
        { group: "C", val: null },
        { group: "A", val: NaN },
        { group: "C", val: NaN },
        { group: "A", val: 30 },
        { group: "B", val: 5 },
    ]);
    const resGroupNaN = dfGroupNaN.groupBy("group").agg($df.col("val").std().alias("s")).toDicts() as any[];
    const aRow = resGroupNaN.find(r => r.group === "A");
    const bRow = resGroupNaN.find(r => r.group === "B");
    const cRow = resGroupNaN.find(r => r.group === "C");
    assertApproxEqual(aRow.s, Math.SQRT2 * 10, 1e-4, "grouped std with NaN");
    assertEqual(bRow.s, 0, "grouped std with single valid and NaN should be 0");
    assert(cRow.s === 0 || cRow.s === null, `grouped std all-null/NaN unexpected: ${cRow.s}`);

    // Multi-key groupBy
    const dfMulti = $df.dataFrame([
        { g1: "X", g2: 1, v: 10 },
        { g1: "X", g2: 1, v: 20 },
        { g1: "X", g2: 2, v: 5 },
        { g1: "Y", g2: 1, v: 0 },
        { g1: "Y", g2: 1, v: 10 },
    ]);
    const resMulti = dfMulti.groupBy(["g1", "g2"]).agg($df.col("v").std().alias("s")).toDicts() as any[];
    const x1 = resMulti.find(r => r.g1 === "X" && r.g2 === 1);
    const x2 = resMulti.find(r => r.g1 === "X" && r.g2 === 2);
    const y1 = resMulti.find(r => r.g1 === "Y" && r.g2 === 1);
    assertApproxEqual(x1.s, 10 / Math.SQRT2, 1e-12, "multi-key group X,1");
    assertEqual(x2.s, 0, "multi-key single-row group X,2");
    assertApproxEqual(y1.s, 10 / Math.SQRT2, 1e-12, "multi-key group Y,1");

    // Empty DataFrame groupBy
    const dfEmpty = $df.dataFrame({ g: [] as string[], v: [] as number[] });
    const resEmpty = dfEmpty.groupBy("g").agg($df.col("v").std().alias("s")).toDicts() as any[];
    assertEqual(resEmpty.length, 0, "grouped std on empty DF should return 0 rows");
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, 0, "std single row should be 0");
});

test("Constant values (zero variance), negative constants, all zeros, signed zeros", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7, 7] });
    assertEqual((df.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s, 0, "std constant values should be 0");

    const dfNegConst = $df.dataFrame({ val: [-5, -5, -5] });
    assertEqual((dfNegConst.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s, 0, "std negative constants should be 0");

    const dfZeros = $df.dataFrame({ val: [0, 0, 0] });
    assertEqual((dfZeros.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s, 0, "std all zeros should be 0");

    const dfSignedZeros = $df.dataFrame({ val: [-0, +0, -0, +0] });
    assertEqual((dfSignedZeros.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s, 0, "std signed zeros should be 0");
});

test("Negative numbers and mixed signs", () => {
    const df = $df.dataFrame({ val: [-10, 0, 10] });
    const res = df.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 10, 1e-6, "std negative and mixed signs");
});

test("Extreme magnitudes & numerical stability", () => {
    // Small numbers
    const dfSmall = $df.dataFrame({ val: [1e-6, 2e-6, 3e-6] });
    assertApproxEqual((dfSmall.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s, 1e-6, 1e-12, "std very small numbers");

    // 1e-100
    const dfTiny = $df.dataFrame({ val: [1e-100, 2e-100, 3e-100] });
    const tinyVal = (dfTiny.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assert(Number.isFinite(tinyVal), `std 1e-100 should be finite, got ${tinyVal}`);

    // 1e100
    const dfHuge = $df.dataFrame({ val: [1e100, 2e100, 3e100] });
    const hugeVal = (dfHuge.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assert(Number.isFinite(hugeVal) || hugeVal === Infinity, `std 1e100 unexpected: ${hugeVal}`);

    // Shift invariance: 1e9 + [1, 2, 3]
    const dfShift = $df.dataFrame({ val: [1e9 + 1, 1e9 + 2, 1e9 + 3] });
    const shiftVal = (dfShift.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assertApproxEqual(shiftVal, 1, 1e-3, "std shift invariance 1e9 + [1,2,3]");

    // Number.MAX_VALUE, Number.MIN_VALUE, Number.EPSILON
    const dfEps = $df.dataFrame({ val: [0, Number.EPSILON, 2 * Number.EPSILON] });
    const epsVal = (dfEps.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assertApproxEqual(epsVal, Number.EPSILON, 1e-20, "std Number.EPSILON");

    const dfMin = $df.dataFrame({ val: [Number.MIN_VALUE, Number.MIN_VALUE] });
    assertEqual((dfMin.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s, 0, "std Number.MIN_VALUE constant");

    const dfMax = $df.dataFrame({ val: [Number.MAX_VALUE, Number.MAX_VALUE] });
    const maxVal = (dfMax.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assert(maxVal === 0 || Number.isNaN(maxVal), `std Number.MAX_VALUE constant unexpected: ${maxVal}`);
});

test("Non-finite values (+Infinity, -Infinity, mixed) are skipped", () => {
    const dfPosInf = $df.dataFrame({ val: [1, Infinity, 3] });
    const posInfVal = (dfPosInf.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assertApproxEqual(posInfVal, Math.SQRT2, 1e-12, "std skips +Infinity");

    const dfNegInf = $df.dataFrame({ val: [1, -Infinity, 3] });
    const negInfVal = (dfNegInf.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assertApproxEqual(negInfVal, Math.SQRT2, 1e-12, "std skips -Infinity");

    const dfMixedInf = $df.dataFrame({ val: [Infinity, -Infinity] });
    const mixedInfVal = (dfMixedInf.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assertEqual(mixedInfVal, 0, "std with only +Inf/-Inf returns 0");
});

test("Non-numeric coercion guards (strings, booleans, mixed)", () => {
    const dfStr = $df.dataFrame({ val: ["a", "b", "c"] });
    const strVal = (dfStr.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assert(strVal === 0 || Number.isNaN(strVal) || strVal === null, `std strings unexpected: ${strVal}`);

    const dfBool = $df.dataFrame({ val: [true, false, true] });
    const boolVal = (dfBool.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assert(typeof boolVal === "number", `std booleans should return number, got ${typeof boolVal}`);

    const dfMixed = $df.dataFrame({ val: [10, "bad", 20, null, 30] as any[] });
    const mixedVal = (dfMixed.select([$df.col("val").std().alias("s")]).toDicts() as any[])[0].s;
    assertApproxEqual(mixedVal, 10, 1e-6, "std mixed numeric and string");
});

test("All TypedArray types + source buffer immutability", () => {
    const typedArrays: [string, any][] = [
        ["Int8Array", new Int8Array([10, 20, 30])],
        ["Uint8Array", new Uint8Array([10, 20, 30])],
        ["Int16Array", new Int16Array([10, 20, 30])],
        ["Uint16Array", new Uint16Array([10, 20, 30])],
        ["Int32Array", new Int32Array([10, 20, 30])],
        ["Uint32Array", new Uint32Array([10, 20, 30])],
        ["Float32Array", new Float32Array([10, 20, 30])],
        ["Float64Array", new Float64Array([10, 20, 30])],
    ];
    for (const [name, arr] of typedArrays) {
        const snapshot = Array.from(arr);
        const df = $df.dataFrame({ val: arr });
        const res = df.select([$df.col("val").std().alias("s")]).toDicts() as any[];
        assertApproxEqual(res[0].s, 10, 1e-5, `std on ${name}`);
        assertDeepEqual(Array.from(arr), snapshot, `${name} source buffer immutability`);
    }
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assert(res.length === 0 || res[0].s === null || res[0].s === 0, "std empty DataFrame");
});

test("Window function .over() (single partition, multi-partition, null keys, z-score, empty partition list)", () => {
    const df = $df.dataFrame([
        { g: "A", g2: 1, v: 10 },
        { g: "A", g2: 1, v: 20 },
        { g: "A", g2: 1, v: 30 },
        { g: "B", g2: 2, v: 5 },
        { g: "B", g2: 2, v: 5 },
        { g: null, g2: 3, v: 0 },
        { g: null, g2: 3, v: 10 },
    ]);
    const res = df.withColumns({ s: $df.col("v").std().over("g") }).toDicts() as any[];
    assertApproxEqual(res[0].s, 10, 1e-6, "std over group A row 0");
    assertApproxEqual(res[1].s, 10, 1e-6, "std over group A row 1");
    assertApproxEqual(res[2].s, 10, 1e-6, "std over group A row 2");
    assertDeepEqual(res.slice(3, 5).map(r => r.s), [0, 0], "std over group B");
    assertApproxEqual(res[5].s, 10 / Math.SQRT2, 1e-6, "std over null group row 5");
    assertApproxEqual(res[6].s, 10 / Math.SQRT2, 1e-6, "std over null group row 6");

    // Multi-partition .over(["g", "g2"])
    const resMulti = df.withColumns({ s: $df.col("v").std().over(["g", "g2"]) }).toDicts() as any[];
    assertApproxEqual(resMulti[0].s, 10, 1e-6, "std over multi-partition A,1");

    // Z-score style: (x - mean) / std
    const dfZ = $df.dataFrame({ g: ["A", "A", "A"], v: [10, 20, 30] });
    const resZ = dfZ.withColumns({
        z: $df.col("v").sub($df.col("v").mean().over("g")).div($df.col("v").std().over("g"))
    }).toDicts() as any[];
    assertApproxEqual(resZ[0].z, -1, 1e-6, "z-score row 0");
    assertApproxEqual(resZ[1].z, 0, 1e-6, "z-score row 1");
    assertApproxEqual(resZ[2].z, 1, 1e-6, "z-score row 2");

    // Empty partition list .over([])
    const resEmptyOver = dfZ.withColumns({ s: $df.col("v").std().over([]) }).toDicts() as any[];
    assertApproxEqual(resEmptyOver[0].s, 10, 1e-6, "std over empty partition list");
});

test("Unaliased column name preservation & chaining before/after std()", () => {
    const df = $df.dataFrame({ val: [2, 4, 4, 4, 5, 5, 7, 9] });
    const unaliased = df.select([$df.col("val").std()]);
    assertDeepEqual(unaliased.columns, ["val"], "std unaliased preserves column name");

    const chained = df.select([
        $df.col("val").mul(2).std().add(1).round(4).alias("s")
    ]).toDicts() as any[];
    assertApproxEqual(chained[0].s, 2 * 2.1380899 + 1, 1e-3, "std chained before and after");
});

test("Large column stress test (10,000 rows)", () => {
    const n = 10000;
    const data = new Float64Array(n);
    for (let i = 0; i < n; i++) data[i] = i;
    const df = $df.dataFrame({ val: data });
    const expected = Math.sqrt((n * (n + 1)) / 12);
    const res = df.select([$df.col("val").std().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, expected, 1e-6, "std 10,000 row stress test");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").std()]);
    } catch {
        threw = true;
    }
    assert(threw, "std on missing column should throw");
});
