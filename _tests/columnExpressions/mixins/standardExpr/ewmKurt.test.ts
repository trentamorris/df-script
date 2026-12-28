import { $df, DataTypeRegistry, InvalidArgumentError } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/ewmKurt.test.ts...");

/** 1. Basic EWM kurtosis returns null for count < 2 and number thereafter */
test("1. Basic EWM kurtosis returns null for count < 2 and number thereafter", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4, 5] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertEqual(res[0].kt, null, "count < 2 must return null");
    assert(typeof res[1].kt === "number" && Number.isFinite(res[1].kt), "count == 2 with variance returns finite number");
    assert(typeof res[4].kt === "number" && Number.isFinite(res[4].kt), "row 4 returns finite number");
});

/** 2. alpha = 1 only weights the current observation (variance = 0 -> all null) */
test("2. alpha = 1 only weights the current observation (variance = 0 -> all null)", () => {
    const df = $df.dataFrame({ a: [1, 5, 2, 10] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 1 }).alias("kt")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.kt), [null, null, null, null], "alpha=1 must produce all nulls");
});

/** 3. span parameter computes equivalent decay to alpha = 2 / (span + 1) */
test("3. span parameter computes equivalent decay to alpha = 2 / (span + 1)", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10, 2, 1] });
    const rSpan = df.select($df.col("a").ewmKurt({ span: 3 }).alias("kt")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    for (let i = 0; i < rSpan.length; i++) {
        if (rAlpha[i].kt === null) {
            assertEqual(rSpan[i].kt, null, `span=3 row ${i} matches alpha=0.5`);
        } else {
            assertApproxEqual(rSpan[i].kt, rAlpha[i].kt, 1e-12, `span=3 row ${i} matches alpha=0.5`);
        }
    }
});

/** 4. com parameter computes equivalent decay to alpha = 1 / (1 + com) */
test("4. com parameter computes equivalent decay to alpha = 1 / (1 + com)", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10, 2, 1] });
    const rCom = df.select($df.col("a").ewmKurt({ com: 1 }).alias("kt")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    for (let i = 0; i < rCom.length; i++) {
        if (rAlpha[i].kt === null) {
            assertEqual(rCom[i].kt, null, `com=1 row ${i} matches alpha=0.5`);
        } else {
            assertApproxEqual(rCom[i].kt, rAlpha[i].kt, 1e-12, `com=1 row ${i} matches alpha=0.5`);
        }
    }
});

/** 5. halfLife numeric parameter */
test("5. halfLife numeric parameter", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10, 2, 1] });
    const alpha = 1 - Math.exp(-Math.LN2 / 2);
    const rHl = df.select($df.col("a").ewmKurt({ halfLife: 2 }).alias("kt")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmKurt({ alpha }).alias("kt")).toDicts() as any[];
    for (let i = 0; i < rHl.length; i++) {
        if (rAlpha[i].kt === null) {
            assertEqual(rHl[i].kt, null, `halfLife=2 row ${i} matches alpha`);
        } else {
            assertApproxEqual(rHl[i].kt, rAlpha[i].kt, 1e-12, `halfLife=2 row ${i} matches alpha`);
        }
    }
});

/** 6. halfLife duration string with by column (non-uniform vs uniform timestamps) */
test("6. halfLife duration string with by column (non-uniform vs uniform timestamps)", () => {
    const dfNonUniform = $df.dataFrame({
        t: [0, 1000, 2000, 5000, 10000],
        a: [1, 2, 3, 10, 2]
    });
    const dfUniform = $df.dataFrame({
        t: [0, 1000, 2000, 3000, 4000],
        a: [1, 2, 3, 10, 2]
    });
    const rNon = dfNonUniform.select($df.col("a").ewmKurt({ halfLife: "2s", by: "t" }).alias("kt")).toDicts() as any[];
    const rUni = dfUniform.select($df.col("a").ewmKurt({ halfLife: "2s", by: "t" }).alias("kt")).toDicts() as any[];
    assertEqual(rNon[0].kt, null, "first row null");
    assert(typeof rNon[4].kt === "number" && Number.isFinite(rNon[4].kt), "last row finite number");
    assert(Math.abs(rNon[4].kt - rUni[4].kt) > 1e-9, "non-uniform timestamps produce different kurtosis than uniform");
});

/** 7. adjust: true vs adjust: false */
test("7. adjust: true vs adjust: false", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10, 2, 1] });
    const rTrue = df.select($df.col("a").ewmKurt({ alpha: 0.5, adjust: true }).alias("kt")).toDicts() as any[];
    const rFalse = df.select($df.col("a").ewmKurt({ alpha: 0.5, adjust: false }).alias("kt")).toDicts() as any[];
    assertEqual(rTrue[0].kt, null, "adjust=true row 0 null");
    assertEqual(rFalse[0].kt, null, "adjust=false row 0 null");
    assert(typeof rTrue[5].kt === "number" && typeof rFalse[5].kt === "number", "both produce finite numbers");
    assertApproxEqual(rTrue[5].kt, rFalse[5].kt, 1e-12, "adjust=true and adjust=false match current contract");
});

/** 8. ignoreNulls: true vs false */
test("8. ignoreNulls: true vs false", () => {
    const df = $df.dataFrame({ a: [1, null, 3, null, 10, 2] });
    const rFalse = df.select($df.col("a").ewmKurt({ alpha: 0.5, ignoreNulls: false }).alias("kt")).toDicts() as any[];
    const rTrue = df.select($df.col("a").ewmKurt({ alpha: 0.5, ignoreNulls: true }).alias("kt")).toDicts() as any[];
    assertEqual(rFalse[0].kt, null, "ignoreNulls=false row 0 null");
    assertEqual(rTrue[0].kt, null, "ignoreNulls=true row 0 null");
    assert(typeof rFalse[5].kt === "number" && typeof rTrue[5].kt === "number", "both produce numbers on row 5");
    assert(Math.abs(rFalse[5].kt - rTrue[5].kt) > 1e-9, "ignoreNulls=true and false produce different values");
});

/** 9. minSamples constraint */
test("9. minSamples constraint", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40, 50] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5, minSamples: 4 }).alias("kt")).toDicts() as any[];
    assertEqual(res[0].kt, null, "row 0 < minSamples");
    assertEqual(res[1].kt, null, "row 1 < minSamples");
    assertEqual(res[2].kt, null, "row 2 < minSamples");
    assert(typeof res[3].kt === "number", "row 3 meets minSamples=4");
});

/** 10. Constant sequence (zero variance) returns null */
test("10. Constant sequence (zero variance) returns null", () => {
    const df = $df.dataFrame({ a: [10, 10, 10, 10] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.kt), [null, null, null, null], "zero variance must produce null");
});

/** 11. Leptokurtic (heavy tails) vs platykurtic (flat) series */
test("11. Leptokurtic (heavy tails) vs platykurtic (flat) series", () => {
    const heavy = $df.dataFrame({ a: [0, 0, 0, 0, 0, 100] });
    const flat = $df.dataFrame({ a: [1, 2, 3, 4, 5, 6] });
    const rHeavy = heavy.select($df.col("a").ewmKurt({ alpha: 0.2 }).alias("kt")).toDicts() as any[];
    const rFlat = flat.select($df.col("a").ewmKurt({ alpha: 0.2 }).alias("kt")).toDicts() as any[];
    assert(typeof rHeavy[5].kt === "number" && typeof rFlat[5].kt === "number", "both finite");
    assert(rHeavy[5].kt > rFlat[5].kt, "heavy-tailed series has higher kurtosis than flat series");
});

/** 12. Leading, internal, and trailing nulls */
test("12. Leading, internal, and trailing nulls", () => {
    const df = $df.dataFrame({ a: [null, null, 1, 5, null, 2, 10, null] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertEqual(res[0].kt, null, "leading null 0");
    assertEqual(res[1].kt, null, "leading null 1");
    assertEqual(res[2].kt, null, "first valid value count=1 -> null");
    assert(typeof res[3].kt === "number", "second valid value produces kurtosis");
    assert(typeof res[7].kt === "number" && Number.isFinite(res[7].kt), "trailing null carries forward finite kurtosis");
});

/** 13. All-null column */
test("13. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null, null] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.kt), [null, null, null, null], "all nulls produce all nulls");
});

/** 14. Single valid value surrounded by nulls */
test("14. Single valid value surrounded by nulls", () => {
    const df = $df.dataFrame({ a: [null, 42, null] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.kt), [null, null, null], "single valid value cannot compute kurtosis");
});

/** 15. Empty DataFrame (0 rows) */
test("15. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt"));
    assertEqual(res.height, 0, "0-row DF produces 0 rows");
    assertEqual(res.schema.kt, DataTypeRegistry.Float64, "schema dtype is Float64");
});

/** 16. Special float values: NaN, Infinity, -Infinity, -0 */
test("16. Special float values: NaN, Infinity, -Infinity, -0", () => {
    const df = $df.dataFrame({ a: [1, NaN, 2, Infinity, -Infinity, -0, 3] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertEqual(res.length, 7, "length preserved");
    for (let i = 0; i < res.length; i++) {
        assert(res[i].kt === null || Number.isFinite(res[i].kt), `row ${i} is null or finite`);
    }
});

/** 17. Translation invariance: kurt(X + c) == kurt(X) */
test("17. Translation invariance: kurt(X + c) == kurt(X)", () => {
    const df1 = $df.dataFrame({ a: [1, 5, 2, 8, 3] });
    const df2 = $df.dataFrame({ a: [101, 105, 102, 108, 103] });
    const res1 = df1.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    const res2 = df2.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertApproxEqual(res1[4].kt, res2[4].kt, 1e-6, "translation invariance");
});

/** 18. Scale invariance: kurt(c * X) == kurt(X) */
{
    const df1 = $df.dataFrame({ a: [1, 5, 2, 8, 3] });
    const df2 = $df.dataFrame({ a: [10, 50, 20, 80, 30] });
    const res1 = df1.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    const res2 = df2.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertApproxEqual(res1[4].kt, res2[4].kt, 1e-6, "scale invariance");
}

/** 19. TypedArray input including non-zero byteOffset subarray */
test("19. TypedArray input including non-zero byteOffset subarray", () => {
    const buf = new Float64Array([99, 99, 1, 2, 3, 10, 2, 99]);
    const sub = buf.subarray(2, 7);
    assert(sub.byteOffset > 0, "subarray has non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertEqual(res.length, 5, "subarray height preserved");
    assertEqual(res[0].kt, null, "row 0 null");
    assert(typeof res[4].kt === "number" && Number.isFinite(res[4].kt), "row 4 finite number");
});

/** 20. Invalid options: null options throws InvalidArgumentError */
test("20. Invalid options: null options throws InvalidArgumentError", () => {
    let caught = false;
    try {
        $df.col("a").ewmKurt(null as any);
    } catch (e) {
        caught = e instanceof InvalidArgumentError;
    }
    assert(caught, "null options throws InvalidArgumentError");
});

/** 21. Invalid options: missing decay parameter throws InvalidArgumentError */
test("21. Invalid options: missing decay parameter throws InvalidArgumentError", () => {
    let caught = false;
    try {
        $df.col("a").ewmKurt({} as any);
    } catch (e) {
        caught = e instanceof InvalidArgumentError;
    }
    assert(caught, "missing decay throws InvalidArgumentError");
});

/** 22. Invalid options: multiple decay parameters throws InvalidArgumentError */
test("22. Invalid options: multiple decay parameters throws InvalidArgumentError", () => {
    let caught = false;
    try {
        $df.col("a").ewmKurt({ alpha: 0.5, span: 3 } as any);
    } catch (e) {
        caught = e instanceof InvalidArgumentError;
    }
    assert(caught, "multiple decay params throw InvalidArgumentError");
});

/** 23. Invalid options: out-of-range alpha (0, -0.5, 1.5, NaN) */
test("23. Invalid options: out-of-range alpha (0, -0.5, 1.5, NaN)", () => {
    for (const bad of [0, -0.5, 1.5, NaN]) {
        let caught = false;
        try {
            $df.col("a").ewmKurt({ alpha: bad });
        } catch (e) {
            caught = e instanceof InvalidArgumentError;
        }
        assert(caught, `alpha=${bad} throws InvalidArgumentError`);
    }
});

/** 24. Invalid options: out-of-range span (< 1) and com (< 0) and halfLife (<= 0) */
test("24. Invalid options: out-of-range span (< 1) and com (< 0) and halfLife (<= 0)", () => {
    for (const opts of [{ span: 0.5 }, { com: -1 }, { halfLife: 0 }, { halfLife: -2 }] as any[]) {
        let caught = false;
        try {
            $df.col("a").ewmKurt(opts);
        } catch (e) {
            caught = e instanceof InvalidArgumentError;
        }
        assert(caught, `invalid options ${JSON.stringify(opts)} throw InvalidArgumentError`);
    }
});

/** 25. Schema dtype is Float64 and default unaliased name matches source column */
test("25. Schema dtype is Float64 and default unaliased name matches source column", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }));
    assertEqual(res.columns[0], "a", "default unaliased name is 'a'");
    assertEqual(res.schema.a, DataTypeRegistry.Float64, "schema dtype is Float64");
});

/** 26. Sliced DataFrame df.slice(1, 4) */
test("26. Sliced DataFrame df.slice(1, 4)", () => {
    const df = $df.dataFrame({ a: [100, 1, 2, 10, 200] }).slice(1, 4);
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertEqual(res.length, 3, "sliced height is 3");
    assertEqual(res[0].kt, null, "sliced row 0 null");
    assert(typeof res[2].kt === "number", "sliced row 2 finite number");
});

/** 27. Empty slice and empty filter */
test("27. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const rSlice = df.slice(1, 0).select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt"));
    const rFilter = df.filter($df.col("a").gt(100)).select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt"));
    assertEqual(rSlice.height, 0, "empty slice height 0");
    assertEqual(rFilter.height, 0, "empty filter height 0");
});

/** 28. Window .over("g") with interleaved groups */
test("28. Window .over(\"g\") with interleaved groups", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A", "B", "A", "B"],
        a: [1, 10, 2, 10, 10, 10]
    });
    const res = df.withColumns($df.col("a").ewmKurt({ alpha: 0.5 }).over("g").alias("kt")).toDicts() as any[];
    assertEqual(res[0].kt, null, "group A row 0 null");
    assertEqual(res[1].kt, null, "group B row 0 null");
    assertEqual(res[3].kt, null, "group B constant -> null");
    assertEqual(res[5].kt, null, "group B constant -> null");
    assert(typeof res[4].kt === "number", "group A row 2 has kurtosis");
});

/** 29. withColumns() immutability */
test("29. withColumns() immutability", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4] });
    const out = df.withColumns($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt"));
    assertEqual(df.columns.length, 1, "original df unchanged");
    assertEqual(out.columns.length, 2, "new df has added column");
});

/** 30. Cross-DF expression reuse */
test("30. Cross-DF expression reuse", () => {
    const expr = $df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt");
    const df1 = $df.dataFrame({ a: [1, 2, 3, 10] });
    const df2 = $df.dataFrame({ a: [5, 5, 5, 5] });
    const r1 = df1.select(expr).toDicts() as any[];
    const r2 = df2.select(expr).toDicts() as any[];
    assert(typeof r1[3].kt === "number", "df1 row 3 finite");
    assertEqual(r2[3].kt, null, "df2 constant -> null");
});

/** 31. Missing column error */
test("31. Missing column error", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let caught = false;
    try {
        df.select($df.col("missing").ewmKurt({ alpha: 0.5 }));
    } catch {
        caught = true;
    }
    assert(caught, "missing column throws error");
});

/** 32. 500 rows sanity test */
test("32. 500 rows sanity test", () => {
    const n = 500;
    const arr = new Float64Array(n);
    for (let i = 0; i < n; i++) arr[i] = Math.sin(i * 0.3) + (i % 17 === 0 ? 5 : 0);
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.2 }).alias("kt")).toDicts() as any[];
    assertEqual(res.length, n, "large series height preserved");
    assert(typeof res[n - 1].kt === "number" && Number.isFinite(res[n - 1].kt), "last row finite number");
});

/** 33. 1-row DataFrame */
test("33. 1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.kt), [null], "1-row DF returns [null]");
});

/** 34. 2-row DataFrame (distinct and identical) */
test("34. 2-row DataFrame (distinct and identical)", () => {
    const dfDistinct = $df.dataFrame({ a: [1, 5] });
    const dfSame = $df.dataFrame({ a: [5, 5] });
    const rDistinct = dfDistinct.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    const rSame = dfSame.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertEqual(rDistinct[0].kt, null, "2-row distinct row 0 null");
    assert(typeof rDistinct[1].kt === "number" && Number.isFinite(rDistinct[1].kt), "2-row distinct row 1 finite");
    assertDeepEqual(rSame.map(r => r.kt), [null, null], "2-row identical returns [null, null]");
});

/** 35. Invalid minSamples: 0, negative, non-integer */
test("35. Invalid minSamples: 0, negative, non-integer", () => {
    for (const bad of [0, -1, 1.5]) {
        let caught = false;
        try {
            $df.col("a").ewmKurt({ alpha: 0.5, minSamples: bad });
        } catch (e) {
            caught = e instanceof InvalidArgumentError;
        }
        assert(caught, `minSamples=${bad} throws InvalidArgumentError`);
    }
});

/** 36. Int32Array and Float32Array inputs */
test("36. Int32Array and Float32Array inputs", () => {
    const i32 = new Int32Array([1, 2, 3, 10, 2]);
    const f32 = new Float32Array([1, 2, 3, 10, 2]);
    const rI32 = $df.dataFrame({ a: i32 }).select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    const rF32 = $df.dataFrame({ a: f32 }).select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertEqual(rI32[0].kt, null, "Int32Array row 0 null");
    assertEqual(rF32[0].kt, null, "Float32Array row 0 null");
    assertApproxEqual(rI32[4].kt, rF32[4].kt, 1e-6, "Int32Array and Float32Array match");
});

/** 37. Invalid halfLife string or missing by column */
test("37. Invalid halfLife string or missing by column", () => {
    let caughtInvalidHl = false;
    try {
        $df.col("a").ewmKurt({ halfLife: "bad" as any, by: "t" });
    } catch (e) {
        caughtInvalidHl = e instanceof InvalidArgumentError;
    }
    assert(caughtInvalidHl, "invalid halfLife string throws InvalidArgumentError");

    let caughtMissingBy = false;
    try {
        $df.col("a").ewmKurt({ halfLife: "2s" } as any);
    } catch (e) {
        caughtMissingBy = e instanceof InvalidArgumentError;
    }
    assert(caughtMissingBy, "halfLife duration string without by throws InvalidArgumentError");
});

/** 38. Negative scale invariance: kurt(-10 * X) == kurt(X) */
{
    const df1 = $df.dataFrame({ a: [1, 5, 2, 8, 3] });
    const df2 = $df.dataFrame({ a: [-10, -50, -20, -80, -30] });
    const res1 = df1.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    const res2 = df2.select($df.col("a").ewmKurt({ alpha: 0.5 }).alias("kt")).toDicts() as any[];
    assertApproxEqual(res1[4].kt, res2[4].kt, 1e-6, "negative scale invariance c=-10");
}

/** 39. Non-numeric column yields all nulls */
test("39. Non-numeric column yields all nulls", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const res = df.select($df.col("s").ewmKurt({ alpha: 0.5 }).alias("kt")).toDict()["kt"];
    assertDeepEqual(res, [null, null, null], "non-numeric column returns all nulls");
});

console.log("ewmKurt.test.ts passed!");
