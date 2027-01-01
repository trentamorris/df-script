import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


const dfPerfPos = $df.dataFrame([
    { a: 1, b: 2 },
    { a: 2, b: 20 },
    { a: 3, b: 200 }
]);

test("Perfect positive monotonic correlation (+1.0)", () => {
    const res = dfPerfPos.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].c, 1, 1e-6, "perfect positive monotonic correlation");
});

test("Perfect negative monotonic correlation (-1.0)", () => {
    const df = $df.dataFrame([
        { a: 1, b: 100 },
        { a: 2, b: 50 },
        { a: 3, b: 10 }
    ]);
    const res = df.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].c, -1, 1e-6, "perfect negative monotonic correlation");
});

test("Numeric raw array / vector argument", () => {
    const res = dfPerfPos.select([
        $df.col("a").spearmanCorr([100, 50, 10]).alias("c")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].c, -1, 1e-6, "vector array spearmanCorr");
});

test("Tied ranks (fractional rank assignment)", () => {
    const df = $df.dataFrame([
        { a: 1, b: 10 },
        { a: 2, b: 20 },
        { a: 2, b: 20 },
        { a: 3, b: 30 }
    ]);
    const res = df.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].c, 1, 1e-6, "tied ranks correlation");
});

test("All values tied / zero variance (constant column yields null)", () => {
    const df = $df.dataFrame([
        { a: 5, b: 10 },
        { a: 5, b: 20 },
        { a: 5, b: 30 }
    ]);
    const res = df.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c"),
        $df.col("a").spearmanCorr($df.col("a")).alias("self_const")
    ]).toDicts() as any[];
    assertEqual(res[0].c, null, "constant a yields null");
    assertEqual(res[0].self_const, null, "both constant yields null");
});

test("Null values dropped via pairwise deletion", () => {
    const df = $df.dataFrame([
        { a: 1, b: 10 },
        { a: null, b: 50 },
        { a: 2, b: null },
        { a: 3, b: 30 },
        { a: 4, b: 40 }
    ]);
    const res = df.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].c, 1, 1e-6, "null pair deletion in spearmanCorr");
});

test("All nulls yields null", () => {
    const df = $df.dataFrame([
        { a: null, b: null },
        { a: null, b: null },
        { a: null, b: null }
    ]);
    const res = df.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertEqual(res[0].c, null, "all nulls yield null");
});

test("Fewer than 2 valid pairs (single row, 1 valid pair) yields null", () => {
    const dfSingle = $df.dataFrame([{ a: 1, b: 10 }]);
    const resSingle = dfSingle.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertEqual(resSingle[0].c, null, "single row yields null");

    const dfOneValid = $df.dataFrame([
        { a: 1, b: 10 },
        { a: null, b: 20 }
    ]);
    const resOneValid = dfOneValid.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertEqual(resOneValid[0].c, null, "fewer than 2 valid pairs yields null");
});

test("Exactly 2 distinct valid pairs yields +1 or -1", () => {
    const dfPos = $df.dataFrame([{ a: 1, b: 10 }, { a: 2, b: 20 }]);
    const resPos = dfPos.select([$df.col("a").spearmanCorr($df.col("b")).alias("c")]).toDicts() as any[];
    assertApproxEqual(resPos[0].c, 1, 1e-6, "2 pairs ascending -> +1");

    const dfNeg = $df.dataFrame([{ a: 1, b: 20 }, { a: 2, b: 10 }]);
    const resNeg = dfNeg.select([$df.col("a").spearmanCorr($df.col("b")).alias("c")]).toDicts() as any[];
    assertApproxEqual(resNeg[0].c, -1, 1e-6, "2 pairs descending -> -1");
});

test("NaN and +/-Infinity pairs dropped via pairwise deletion", () => {
    const df = $df.dataFrame([
        { a: 1, b: 10 },
        { a: NaN, b: 20 },
        { a: 2, b: Infinity },
        { a: -Infinity, b: 30 },
        { a: 3, b: 30 },
        { a: 4, b: 40 }
    ]);
    const res = df.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].c, 1, 1e-6, "NaN and +/-Infinity pairs dropped");
});

test("Zero correlation (symmetric non-monotonic)", () => {
    const df = $df.dataFrame({
        a: [-2, -1, 0, 1, 2],
        b: [4, 1, 0, 1, 4]
    });
    const res = df.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].c, 0, 1e-12, "symmetric non-monotonic yields 0");
});

test("GroupBy aggregation with spearmanCorr", () => {
    const df = $df.dataFrame([
        { grp: "pos", a: 1, b: 10 },
        { grp: "pos", a: 2, b: 20 },
        { grp: "pos", a: 3, b: 30 },
        { grp: "neg", a: 1, b: 30 },
        { grp: "neg", a: 2, b: 20 },
        { grp: "neg", a: 3, b: 10 },
        { grp: "const", a: 1, b: 5 },
        { grp: "const", a: 2, b: 5 }
    ]);
    const res = df.groupBy("grp").agg(
        $df.col("a").spearmanCorr($df.col("b")).alias("corr")
    ).sort({ by: "grp" }).toDicts() as any[];
    assertDeepEqual(res.map(r => r.grp), ["const", "neg", "pos"], "group keys");
    assertEqual(res[0].corr, null, "const group corr is null");
    assertApproxEqual(res[1].corr, -1, 1e-6, "neg group corr is -1");
    assertApproxEqual(res[2].corr, 1, 1e-6, "pos group corr is +1");
});

test("Empty DataFrame with schema preserved", () => {
    const dfEmpty = $df.dataFrame([{ a: 1, b: 1 }]).filter($df.col("a").eq(999));
    const res = dfEmpty.select([
        $df.col("a").spearmanCorr($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertEqual(res.length, 1, "empty agg returns 1 row");
    assertEqual(res[0].c, null, "empty DataFrame spearmanCorr yields null");
});

test("Downstream expression chaining and over() window usage", () => {
    const resChained = dfPerfPos.select([
        $df.col("a").spearmanCorr($df.col("b")).mul(100).round().alias("c_pct")
    ]).toDicts() as any[];
    assertEqual(resChained[0].c_pct, 100, "chaining after spearmanCorr");

    const dfWin = $df.dataFrame([
        { g: "p", a: 1, b: 10 },
        { g: "p", a: 2, b: 20 },
        { g: "n", a: 1, b: 20 },
        { g: "n", a: 2, b: 10 }
    ]);
    const resWin = dfWin.select([
        $df.col("a").spearmanCorr($df.col("b")).over("g").alias("corr_over")
    ]).toDicts() as any[];
    assertApproxEqual(resWin[0].corr_over, 1, 1e-6, "over group p is +1");
    assertApproxEqual(resWin[2].corr_over, -1, 1e-6, "over group n is -1");
});
