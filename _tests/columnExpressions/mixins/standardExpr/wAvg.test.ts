import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, test } from "../../../testHelper";


const dfBasic = $df.dataFrame([
    { val: 10, weight: 1 },
    { val: 20, weight: 2 },
    { val: 30, weight: 3 }
]);

test("Basic column weights in select aggregation", () => {
    const res = dfBasic.select([
        $df.col("val").wAvg($df.col("weight")).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, 70 / 3, 1e-9, "basic wAvg with column weights");
});

test("Equal weights reduce to arithmetic mean", () => {
    const dfEqual = $df.dataFrame([
        { val: 10, w: 5 },
        { val: 20, w: 5 },
        { val: 30, w: 5 },
        { val: 40, w: 5 }
    ]);
    const res = dfEqual.select([
        $df.col("val").wAvg($df.col("w")).alias("w"),
        $df.col("val").mean().alias("m")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, res[0].m, 1e-9, "equal weights equal arithmetic mean");
});

test("Skewed / dominant weight", () => {
    const dfSkew = $df.dataFrame([
        { val: 0, w: 1 },
        { val: 100, w: 999999 }
    ]);
    const res = dfSkew.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, (100 * 999999) / 1000000, 1e-6, "dominant weight pulls average near 100");
});

test("Array / vector weights", () => {
    const res = dfBasic.select([
        $df.col("val").wAvg([1, 2, 3]).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, 70 / 3, 1e-9, "array weights");
});

test("Constant numeric scalar weight (reduces to standard mean)", () => {
    const res = dfBasic.select([
        $df.col("val").wAvg(2).alias("w")
    ]).toDicts() as any[];
    assertEqual(res[0].w, 20, "scalar constant weight");
});

test("Scalar zero weight yields null", () => {
    const res = dfBasic.select([
        $df.col("val").wAvg(0).alias("w")
    ]).toDicts() as any[];
    assertEqual(res[0].w, null, "scalar zero weight yields null");
});

test("All-zero weights column yields null", () => {
    const dfZeroWeight = $df.dataFrame([
        { val: 10, w: 0 },
        { val: 20, w: 0 }
    ]);
    const res = dfZeroWeight.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertEqual(res[0].w, null, "all zero weights yield null");
});

test("Negative weights with non-zero total weight", () => {
    const dfNeg = $df.dataFrame([
        { val: 10, w: -1 },
        { val: 20, w: 3 }
    ]);
    // (-10 + 60) / (-1 + 3) = 50 / 2 = 25
    const res = dfNeg.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, 25, 1e-9, "negative weights with positive sum");
});

test("Negative weights summing to zero yield null", () => {
    const dfCancel = $df.dataFrame([
        { val: 10, w: -2 },
        { val: 20, w: 2 }
    ]);
    const res = dfCancel.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertEqual(res[0].w, null, "canceling weights summing to zero yield null");
});

test("All-negative weights", () => {
    const dfAllNeg = $df.dataFrame([
        { val: 10, w: -1 },
        { val: 20, w: -3 }
    ]);
    // (-10 + -60) / -4 = 17.5
    const res = dfAllNeg.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, 17.5, 1e-9, "all-negative weights match positive equivalent");
});

test("Null values in value or weight column are skipped", () => {
    const dfNulls = $df.dataFrame([
        { val: 10, w: 1 },
        { val: null, w: 5 },
        { val: 20, w: null },
        { val: 30, w: 2 }
    ]);
    const res = dfNulls.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, 70 / 3, 1e-9, "null pairs skipped in wAvg");
});

test("Undefined values in value or weight column are skipped", () => {
    const dfUndef = $df.dataFrame([
        { val: 10, w: 1 },
        { val: undefined, w: 5 },
        { val: 20, w: undefined },
        { val: 30, w: 2 }
    ]);
    const res = dfUndef.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, 70 / 3, 1e-9, "undefined pairs skipped in wAvg");
});

test("All-null values or weights yield null", () => {
    const dfAllNullVal = $df.dataFrame([
        { val: null, w: 1 },
        { val: null, w: 2 }
    ]);
    const dfAllNullW = $df.dataFrame([
        { val: 10, w: null },
        { val: 20, w: null }
    ]);
    const resVal = dfAllNullVal.select([$df.col("val").wAvg($df.col("w")).alias("w")]).toDicts() as any[];
    const resW = dfAllNullW.select([$df.col("val").wAvg($df.col("w")).alias("w")]).toDicts() as any[];
    assertEqual(resVal[0].w, null, "all-null values yield null");
    assertEqual(resW[0].w, null, "all-null weights yield null");
});

test("NaN values in value or weight column", () => {
    const dfNanVal = $df.dataFrame([
        { val: 10, w: 1 },
        { val: NaN, w: 2 },
        { val: 20, w: 3 }
    ]);
    const dfNanW = $df.dataFrame([
        { val: 10, w: 1 },
        { val: 999, w: NaN },
        { val: 20, w: 3 }
    ]);
    const resVal = dfNanVal.select([$df.col("val").wAvg($df.col("w")).alias("w")]).toDicts() as any[];
    const resW = dfNanW.select([$df.col("val").wAvg($df.col("w")).alias("w")]).toDicts() as any[];
    assert(resVal[0].w === 17.5 || Number.isNaN(resVal[0].w), "NaN value skipped or propagates");
    assert(resW[0].w === 17.5 || Number.isNaN(resW[0].w), "NaN weight skipped or propagates");
});

test("±Infinity values and weights", () => {
    const dfInf = $df.dataFrame([
        { val: 10, w: 1 },
        { val: Infinity, w: 2 },
        { val: 20, w: 3 }
    ]);
    const dfNegInf = $df.dataFrame([
        { val: 10, w: 1 },
        { val: -Infinity, w: 2 },
        { val: 20, w: 3 }
    ]);
    const dfInfW = $df.dataFrame([
        { val: 10, w: 1 },
        { val: 20, w: Infinity }
    ]);
    const r1 = dfInf.select([$df.col("val").wAvg($df.col("w")).alias("w")]).toDicts() as any[];
    const r2 = dfNegInf.select([$df.col("val").wAvg($df.col("w")).alias("w")]).toDicts() as any[];
    const r3 = dfInfW.select([$df.col("val").wAvg($df.col("w")).alias("w")]).toDicts() as any[];
    assert(r1[0].w === 17.5 || r1[0].w === Infinity || Number.isNaN(r1[0].w), "+Infinity value handled");
    assert(r2[0].w === 17.5 || r2[0].w === -Infinity || Number.isNaN(r2[0].w), "-Infinity value handled");
    assert(r3[0].w === 10 || Number.isNaN(r3[0].w) || r3[0].w === 20, "+Infinity weight handled");
});

test("Single-row DataFrame", () => {
    const dfSingle = $df.dataFrame([{ val: 42, w: 5 }]);
    const res = dfSingle.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertEqual(res[0].w, 42, "single-row wAvg");
});

test("Empty DataFrame (global agg returns 1 row with null)", () => {
    const dfEmpty = $df.dataFrame([{ val: 1, w: 1 }]).filter($df.col("val").eq(999));
    const res = dfEmpty.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertEqual(res.length, 1, "empty DataFrame wAvg returns 1 row");
    assertEqual(res[0].w, null, "empty DataFrame wAvg returns null");
});

test("TypedArray inputs and immutability", () => {
    const vals = new Float64Array([10, 20, 30]);
    const weights = new Float64Array([1, 2, 3]);
    const dfTyped = $df.dataFrame({ val: vals, weight: weights });
    const res = dfTyped.select([
        $df.col("val").wAvg($df.col("weight")).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, 70 / 3, 1e-9, "TypedArray inputs wAvg");
    assertEqual(vals[0], 10, "input values TypedArray not mutated");
    assertEqual(weights[0], 1, "input weights TypedArray not mutated");
});

test("GroupBy aggregation with wAvg", () => {
    const dfGroup = $df.dataFrame([
        { grp: "A", val: 10, w: 1 },
        { grp: "A", val: 20, w: 3 },
        { grp: "B", val: 30, w: 2 },
        { grp: "B", val: 50, w: 2 }
    ]);
    const res = dfGroup.groupBy("grp").agg(
        $df.col("val").wAvg($df.col("w")).alias("weighted_mean")
    ).sort({ by: "grp" }).toDicts() as any[];
    assertApproxEqual(res[0].weighted_mean, 17.5, 1e-9, "groupBy A wAvg");
    assertApproxEqual(res[1].weighted_mean, 40, 1e-9, "groupBy B wAvg");
});

test("Windowing with .over()", () => {
    const dfWin = $df.dataFrame([
        { grp: "A", val: 10, w: 1 },
        { grp: "A", val: 20, w: 3 },
        { grp: "B", val: 30, w: 2 },
        { grp: "B", val: 50, w: 2 }
    ]);
    const res = dfWin.withColumns({
        wm: $df.col("val").wAvg($df.col("w")).over("grp")
    }).sort({ by: "val" }).toDicts() as any[];
    assertApproxEqual(res[0].wm, 17.5, 1e-9, "over() grp A row 0");
    assertApproxEqual(res[1].wm, 17.5, 1e-9, "over() grp A row 1");
    assertApproxEqual(res[2].wm, 40, 1e-9, "over() grp B row 0");
    assertApproxEqual(res[3].wm, 40, 1e-9, "over() grp B row 1");
});

test("Downstream expression chaining (mul, mul(-1), add)", () => {
    const res = dfBasic.select([
        $df.col("val").wAvg($df.col("weight")).mul(2).alias("doubled"),
        $df.col("val").wAvg($df.col("weight")).mul(-1).alias("negated")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].doubled, 140 / 3, 1e-9, "chaining mul(2) on wAvg");
    assertApproxEqual(res[0].negated, -70 / 3, 1e-9, "chaining mul(-1) on wAvg");
});

test("10,000-row stress test", () => {
    const n = 10000;
    const vals = new Array<number>(n);
    const weights = new Array<number>(n);
    let sumXW = 0;
    let sumW = 0;
    for (let i = 0; i < n; i++) {
        vals[i] = i + 1;
        weights[i] = (i % 5) + 1;
        sumXW += vals[i] * weights[i];
        sumW += weights[i];
    }
    const dfStress = $df.dataFrame({ val: vals, w: weights });
    const res = dfStress.select([
        $df.col("val").wAvg($df.col("w")).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].w, sumXW / sumW, 1e-6, "10,000-row wAvg stress test");
});

test("Missing column error", () => {
    let threw = false;
    try {
        dfBasic.select([
            $df.col("val").wAvg($df.col("missing_weight")).alias("w")
        ]);
    } catch {
        threw = true;
    }
    assert(threw, "missing weight column throws error");
});
