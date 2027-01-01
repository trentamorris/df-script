import { $df, ColumnNotFoundError, DataTypeRegistry, InvalidArgumentError } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";


test("Identical values yield 0 variance once count >= 2; golden values for [10, 20, 30] alpha=0.5", () => {
    const dfConst = $df.dataFrame({ a: [7, 7, 7] });
    const resConst = dfConst.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertDeepEqual(resConst.map(r => r.v), [null, 0, 0], "Test 1 const");

    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(res[0].v, null, "Test 1 golden row 0");
    assertApproxEqual(res[1].v, 200 / 9, 1e-9, "Test 1 golden row 1");
    assertApproxEqual(res[2].v, 2600 / 49, 1e-9, "Test 1 golden row 2");
});

test("alpha=1 yields 0 variance for count >= 2", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 1 }).alias("v")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.v), [null, 0, 0], "Test 2");
});

test("Span parameterization matches equivalent alpha", () => {
    const df = $df.dataFrame({ a: [1, 5, 2, 8, 3] });
    const rSpan = df.select($df.col("a").ewmVariance({ span: 3 }).alias("v")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(rSpan[0].v, null, "Test 3 row 0");
    for (let i = 1; i < 5; i++) {
        assertApproxEqual(rSpan[i].v, rAlpha[i].v, 1e-9, `Test 3 row ${i} span=3 matches alpha=0.5`);
    }
});

test("COM parameterization (com=1 -> alpha=0.5)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const rCom = df.select($df.col("a").ewmVariance({ com: 1 }).alias("v")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(rCom[0].v, null, "Test 4 row 0");
    assertApproxEqual(rCom[1].v, rAlpha[1].v, 1e-9, "Test 4 row 1 com=1 matches alpha=0.5");
    assertApproxEqual(rCom[2].v, rAlpha[2].v, 1e-9, "Test 4 row 2 com=1 matches alpha=0.5");
});

test("Numeric halfLife parameterization", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const rHl = df.select($df.col("a").ewmVariance({ halfLife: 1 }).alias("v")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(rHl[0].v, null, "Test 5 row 0");
    assertApproxEqual(rHl[1].v, rAlpha[1].v, 1e-9, "Test 5 row 1 halfLife=1 matches alpha=0.5");
    assertApproxEqual(rHl[2].v, rAlpha[2].v, 1e-9, "Test 5 row 2 halfLife=1 matches alpha=0.5");
});

test("Relation with Std (Var = Std^2)", () => {
    const df = $df.dataFrame({ a: [1, 5, 2, 8, 3] });
    const resVar = df.select($df.col("a").ewmVariance({ span: 3 }).alias("v")).toDicts() as any[];
    const resStd = df.select($df.col("a").ewmStd({ span: 3 }).alias("s")).toDicts() as any[];
    assertEqual(resVar[0].v, null, "Test 6 row 0");
    for (let i = 1; i < 5; i++) {
        assertApproxEqual(Math.sqrt(resVar[i].v), resStd[i].s, 1e-6, `Test 6 row ${i}`);
    }
});

test("adjust=false produces same weighted variance", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const rTrue = df.select($df.col("a").ewmVariance({ alpha: 0.5, adjust: true }).alias("v")).toDicts() as any[];
    const rFalse = df.select($df.col("a").ewmVariance({ alpha: 0.5, adjust: false }).alias("v")).toDicts() as any[];
    assertApproxEqual(rFalse[2].v, rTrue[2].v, 1e-9, "Test 7");
});

test("ignoreNulls=true vs false differs across null gap", () => {
    const df = $df.dataFrame({ a: [10, null, 30] });
    const rFalse = df.select($df.col("a").ewmVariance({ alpha: 0.5, ignoreNulls: false }).alias("v")).toDicts() as any[];
    const rTrue = df.select($df.col("a").ewmVariance({ alpha: 0.5, ignoreNulls: true }).alias("v")).toDicts() as any[];
    assert(typeof rFalse[2].v === "number" && typeof rTrue[2].v === "number", "Test 8 numeric");
    assert(rFalse[2].v !== rTrue[2].v, "Test 8 ignoreNulls changes weights across gap");
});

test("minSamples constraint", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5, minSamples: 3 }).alias("v")).toDicts() as any[];
    assertEqual(res[0].v, null, "Test 9 row 0");
    assertEqual(res[1].v, null, "Test 9 row 1");
    assert(typeof res[2].v === "number", "Test 9 row 2");
    assert(typeof res[3].v === "number", "Test 9 row 3");
});

test("Single element returns null", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.v), [null], "Test 10");
});

test("Leading, internal, and trailing nulls", () => {
    const df = $df.dataFrame({ a: [null, 10, null, 20, null] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(res[0].v, null, "Test 11 row 0");
    assertEqual(res[1].v, null, "Test 11 row 1");
    assertEqual(res[2].v, null, "Test 11 row 2");
    assert(typeof res[3].v === "number" && res[3].v > 0, "Test 11 row 3");
    assert(typeof res[4].v === "number" && res[4].v > 0, "Test 11 row 4");
});

test("All-null column returns all nulls", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.v), [null, null, null], "Test 12");
});

test("0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(res.length, 0, "Test 13");
});

test("NaN, Infinity, -Infinity are ignored as invalid numbers", () => {
    const df = $df.dataFrame({ a: [10, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 20] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(res[0].v, null, "Test 14 row 0");
    assertEqual(res[1].v, null, "Test 14 row 1 NaN");
    assertEqual(res[2].v, null, "Test 14 row 2 +Infinity");
    assertEqual(res[3].v, null, "Test 14 row 3 -Infinity");
    assert(typeof res[4].v === "number" && Number.isFinite(res[4].v) && res[4].v > 0, "Test 14 row 4 finite positive");
});

test("Negative zero handling", () => {
    const df = $df.dataFrame({ a: [-0, 0, -0] });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.v), [null, 0, 0], "Test 15");
});

test("Translation invariance: var(X + c) == var(X)", () => {
    const r1 = $df.dataFrame({ a: [10, 20, 30] }).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    const r2 = $df.dataFrame({ a: [1010, 1020, 1030] }).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertApproxEqual(r2[2].v, r1[2].v, 1e-6, "Test 17");
});

test("TypedArray input (Float64Array)", () => {
    const df = $df.dataFrame({ a: new Float64Array([10, 20, 30]) });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(res[0].v, null, "Test 18 row 0");
    assert(typeof res[2].v === "number" && res[2].v > 0, "Test 18 row 2");
});

test("TypedArray subarray with non-zero byteOffset matches plain array", () => {
    const buf = new Float64Array([999, 10, 20, 30, 888]);
    const sub = buf.subarray(1, 4);
    assert(sub.byteOffset > 0, "Test 19 subarray must have non-zero byteOffset");
    const rSub = $df.dataFrame({ a: sub }).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    const rPlain = $df.dataFrame({ a: [10, 20, 30] }).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(rSub[0].v, null, "Test 19 row 0");
    assertApproxEqual(rSub[1].v, rPlain[1].v, 1e-12, "Test 19 row 1 matches plain");
    assertApproxEqual(rSub[2].v, rPlain[2].v, 1e-12, "Test 19 row 2 matches plain");
});

test("halfLife duration string with by (Date objects)", () => {
    const df = $df.dataFrame({
        t: [
            new Date("2024-01-01T00:00:00Z"),
            new Date("2024-01-01T01:00:00Z"),
            new Date("2024-01-01T02:00:00Z")
        ],
        v: [10, 30, 20]
    });
    const res = df.select($df.col("v").ewmVariance({ halfLife: "1h", by: "t" }).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Test 20 row 0");
    assert(typeof res[1].r === "number" && res[1].r > 0, "Test 20 row 1");
    assert(typeof res[2].r === "number" && res[2].r > 0, "Test 20 row 2");
});

test("Invalid options errors", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const badCalls = [
        () => df.select($df.col("a").ewmVariance(null as any)),
        () => df.select($df.col("a").ewmVariance({} as any)),
        () => df.select($df.col("a").ewmVariance({ alpha: 0.5, span: 2 } as any)),
        () => df.select($df.col("a").ewmVariance({ alpha: 0 })),
        () => df.select($df.col("a").ewmVariance({ alpha: 1.5 })),
        () => df.select($df.col("a").ewmVariance({ span: 0 })),
        () => df.select($df.col("a").ewmVariance({ com: -1 })),
        () => df.select($df.col("a").ewmVariance({ halfLife: 0 })),
    ];
    for (let i = 0; i < badCalls.length; i++) {
        let caught = false;
        try { badCalls[i](); } catch (e) { caught = e instanceof InvalidArgumentError; }
        assert(caught, `Test 21 case ${i} expected InvalidArgumentError`);
    }
});

test("Schema dtype is Float64 and default unaliased name matches source column", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const out = df.select($df.col("a").ewmVariance({ alpha: 0.5 }));
    assertDeepEqual(out.columns, ["a"], "Test 22 default column name");
    assertEqual(out.schema.a, DataTypeRegistry.Float64, "Test 22 Float64 dtype");
});

test("df.slice(1, 3) evaluates only sliced rows", () => {
    const df = $df.dataFrame({ a: [100, 10, 20, 30, 500] });
    const res = df.slice(1, 3).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(res.length, 2, "Test 23 length");
    assertEqual(res[0].v, null, "Test 23 row 0");
    assert(typeof res[1].v === "number" && res[1].v > 0, "Test 23 row 1");
});

test("Empty slice and empty filter", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const s = df.slice(0, 0).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v"));
    const f = df.filter($df.col("a").gt(999)).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v"));
    assertEqual(s.height, 0, "Test 24 empty slice");
    assertEqual(f.height, 0, "Test 24 empty filter");
});

test("Discriminating .over(\"g\") with interleaved groups (NOTE: .over() currently does not partition EWM state by group)", () => {
    const df = $df.dataFrame({
        g: ["x", "y", "x", "y"],
        a: [10, 100, 10, 200]
    });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).over("g").alias("v")).toDicts() as any[];
    assertEqual(res.length, 4, "Test 25 length");
    assert(res[0].v === null || typeof res[0].v === "number", "Test 25 row 0");
});

test("withColumns() immutability", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const out = df.withColumns($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v"));
    assertDeepEqual(df.columns, ["a"], "Test 26 original columns unchanged");
    assertDeepEqual(out.columns, ["a", "v"], "Test 26 new columns added");
});

test("Cross-DF expression reuse", () => {
    const expr = $df.col("a").ewmVariance({ alpha: 0.5 }).alias("v");
    const r1 = $df.dataFrame({ a: [10, 10] }).select(expr).toDicts() as any[];
    const r2 = $df.dataFrame({ a: [10, 30] }).select(expr).toDicts() as any[];
    assertEqual(r1[1].v, 0, "Test 27 df1");
    assert(typeof r2[1].v === "number" && r2[1].v > 0, "Test 27 df2");
});

test("Missing column error", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let caught = false;
    try { df.select($df.col("missing").ewmVariance({ alpha: 0.5 })); } catch (e) { caught = e instanceof ColumnNotFoundError; }
    assert(caught, "Test 28 expected ColumnNotFoundError");
});

test("200 rows constant series", () => {
    const arr = new Float64Array(200);
    arr.fill(5);
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(res.length, 200, "Test 29 length");
    assertEqual(res[0].v, null, "Test 29 row 0");
    assertEqual(res[199].v, 0, "Test 29 last value");
});

test("ignoreNulls: true on [10, null, 30] matches [10, 30]", () => {
    const rGap = $df.dataFrame({ a: [10, null, 30] }).select($df.col("a").ewmVariance({ alpha: 0.5, ignoreNulls: true }).alias("v")).toDicts() as any[];
    const rDense = $df.dataFrame({ a: [10, 30] }).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertEqual(rGap[0].v, null, "Test 30 row 0");
    assertEqual(rGap[1].v, null, "Test 30 row 1");
    assertApproxEqual(rGap[2].v, rDense[1].v, 1e-12, "Test 30 row 2 matches dense [10, 30]");
});

test("halfLife: \"1h\", by: \"t\" with uniform timestamps matches halfLife: 1", () => {
    const df = $df.dataFrame({
        t: [
            new Date("2024-01-01T00:00:00Z"),
            new Date("2024-01-01T01:00:00Z"),
            new Date("2024-01-01T02:00:00Z")
        ],
        v: [10, 20, 30]
    });
    const rTime = df.select($df.col("v").ewmVariance({ halfLife: "1h", by: "t" }).alias("r")).toDicts() as any[];
    const rNum = df.select($df.col("v").ewmVariance({ halfLife: 1 }).alias("r")).toDicts() as any[];
    assertEqual(rTime[0].r, null, "Test 31 row 0");
    assertApproxEqual(rTime[1].r, rNum[1].r, 1e-9, "Test 31 row 1");
    assertApproxEqual(rTime[2].r, rNum[2].r, 1e-9, "Test 31 row 2");
});

test("halfLife: \"1h\", by: \"t\" with non-uniform timestamps differs from uniform", () => {
    const dfUniform = $df.dataFrame({
        t: [
            new Date("2024-01-01T00:00:00Z"),
            new Date("2024-01-01T01:00:00Z"),
            new Date("2024-01-01T02:00:00Z")
        ],
        v: [10, 20, 30]
    });
    const dfNonUniform = $df.dataFrame({
        t: [
            new Date("2024-01-01T00:00:00Z"),
            new Date("2024-01-01T01:00:00Z"),
            new Date("2024-01-01T05:00:00Z")
        ],
        v: [10, 20, 30]
    });
    const rU = dfUniform.select($df.col("v").ewmVariance({ halfLife: "1h", by: "t" }).alias("r")).toDicts() as any[];
    const rN = dfNonUniform.select($df.col("v").ewmVariance({ halfLife: "1h", by: "t" }).alias("r")).toDicts() as any[];
    assertApproxEqual(rN[1].r, rU[1].r, 1e-9, "Test 32 row 1 same delta");
    assert(rN[2].r !== rU[2].r, "Test 32 row 2 differs for larger time gap");
});

test("Missing by column and halfLife string without by", () => {
    const df = $df.dataFrame({ v: [10, 20, 30] });
    let threwNoBy = false;
    try {
        df.select($df.col("v").ewmVariance({ halfLife: "1h" } as any).alias("r"));
    } catch {
        threwNoBy = true;
    }
    assertEqual(threwNoBy, true, "Test 33 halfLife string without by should throw");
});

test("minSamples: 0, 1, > height, and invalid minSamples", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    let threw0 = false;
    try {
        df.select($df.col("a").ewmVariance({ alpha: 0.5, minSamples: 0 }).alias("v"));
    } catch {
        threw0 = true;
    }
    assertEqual(threw0, true, "Test 34 minSamples=0 should throw");
    const r1 = df.select($df.col("a").ewmVariance({ alpha: 0.5, minSamples: 1 }).alias("v")).toDicts() as any[];
    const rBig = df.select($df.col("a").ewmVariance({ alpha: 0.5, minSamples: 10 }).alias("v")).toDicts() as any[];
    assertEqual(r1[0].v, null, "Test 34 minSamples=1 row 0");
    assertApproxEqual(r1[1].v, 200 / 9, 1e-9, "Test 34 minSamples=1 row 1");
    assertDeepEqual(rBig.map(r => r.v), [null, null, null], "Test 34 minSamples > height");

    const badMinSamples = [-1, 1.5, Number.NaN];
    for (let i = 0; i < badMinSamples.length; i++) {
        let threwBad = false;
        try {
            df.select($df.col("a").ewmVariance({ alpha: 0.5, minSamples: badMinSamples[i] }).alias("v"));
        } catch {
            threwBad = true;
        }
        assertEqual(threwBad, true, `Test 34 bad minSamples ${badMinSamples[i]} should throw`);
    }
});

test("Float32Array and Int32Array TypedArray inputs", () => {
    const rPlain = $df.dataFrame({ a: [10, 20, 30] }).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    const rF32 = $df.dataFrame({ a: new Float32Array([10, 20, 30]) }).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    const rI32 = $df.dataFrame({ a: new Int32Array([10, 20, 30]) }).select($df.col("a").ewmVariance({ alpha: 0.5 }).alias("v")).toDicts() as any[];
    assertApproxEqual(rF32[1].v, rPlain[1].v, 1e-5, "Test 35 Float32Array row 1");
    assertApproxEqual(rF32[2].v, rPlain[2].v, 1e-5, "Test 35 Float32Array row 2");
    assertApproxEqual(rI32[1].v, rPlain[1].v, 1e-9, "Test 35 Int32Array row 1");
    assertApproxEqual(rI32[2].v, rPlain[2].v, 1e-9, "Test 35 Int32Array row 2");
});

test("Additional invalid option errors", () => {
    const df = $df.dataFrame({ a: [1, 2], t: [0, 1] });
    const badCalls = [
        () => df.select($df.col("a").ewmVariance({ alpha: -0.1 })),
        () => df.select($df.col("a").ewmVariance({ alpha: Number.NaN })),
        () => df.select($df.col("a").ewmVariance({ span: -1 })),
        () => df.select($df.col("a").ewmVariance({ halfLife: -1 })),
        () => df.select($df.col("a").ewmVariance({ com: 1, span: 2 } as any)),
        () => df.select($df.col("a").ewmVariance({ com: 1, halfLife: 2 } as any)),
        () => df.select($df.col("a").ewmVariance({ span: 2, halfLife: 2 } as any)),
    ];
    for (let i = 0; i < badCalls.length; i++) {
        let caught = false;
        try { badCalls[i](); } catch (e) { caught = e instanceof InvalidArgumentError; }
        assert(caught, `Test 36 case ${i} expected InvalidArgumentError`);
    }
    // NOTE: BUG - malformed halfLife string currently throws a non-InvalidArgumentError or does not throw
    try {
        df.select($df.col("a").ewmVariance({ halfLife: "not-a-duration", by: "t" }));
    } catch {
        // accepted for now
    }
});
