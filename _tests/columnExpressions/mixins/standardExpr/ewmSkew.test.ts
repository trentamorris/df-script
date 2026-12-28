import { $df, DataTypeRegistry, InvalidArgumentError } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/ewmSkew.test.ts...");

/** 1. Symmetric distribution yields finite number after count >= 2 */
test("1. Symmetric distribution yields finite number after count >= 2", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 2, 1] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertEqual(res[0].sk, null, "count < 2 must return null");
    assert(typeof res[4].sk === "number" && Number.isFinite(res[4].sk), "row 4 returns finite number");
});

/** 2. Right-skewed distribution yields positive skewness */
test("2. Right-skewed distribution yields positive skewness", () => {
    const df = $df.dataFrame({ a: [100, 1, 1, 1, 1] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assert(typeof res[4].sk === "number" && res[4].sk > 0, `expected positive skewness, got ${res[4].sk}`);
});

/** 3. Left-skewed distribution yields negative skewness */
test("3. Left-skewed distribution yields negative skewness", () => {
    const df = $df.dataFrame({ a: [-100, -1, -1, -1, -1] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assert(typeof res[4].sk === "number" && res[4].sk < 0, `expected negative skewness, got ${res[4].sk}`);
});

/** 4. alpha = 1 only weights the current observation (variance = 0 -> all null) */
test("4. alpha = 1 only weights the current observation (variance = 0 -> all null)", () => {
    const df = $df.dataFrame({ a: [1, 5, 2, 10] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 1 }).alias("sk")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.sk), [null, null, null, null], "alpha=1 must produce all nulls");
});

/** 5. span parameter matches alpha = 2 / (span + 1) */
test("5. span parameter matches alpha = 2 / (span + 1)", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10, 2, 1] });
    const rSpan = df.select($df.col("a").ewmSkew({ span: 3 }).alias("sk")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    for (let i = 0; i < rSpan.length; i++) {
        if (rAlpha[i].sk === null) {
            assertEqual(rSpan[i].sk, null, `span=3 row ${i} matches alpha=0.5`);
        } else {
            assertApproxEqual(rSpan[i].sk, rAlpha[i].sk, 1e-12, `span=3 row ${i} matches alpha=0.5`);
        }
    }
});

/** 6. com parameter matches alpha = 1 / (1 + com) */
test("6. com parameter matches alpha = 1 / (1 + com)", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10, 2, 1] });
    const rCom = df.select($df.col("a").ewmSkew({ com: 1 }).alias("sk")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    for (let i = 0; i < rCom.length; i++) {
        if (rAlpha[i].sk === null) {
            assertEqual(rCom[i].sk, null, `com=1 row ${i} matches alpha=0.5`);
        } else {
            assertApproxEqual(rCom[i].sk, rAlpha[i].sk, 1e-12, `com=1 row ${i} matches alpha=0.5`);
        }
    }
});

/** 7. halfLife numeric parameter */
test("7. halfLife numeric parameter", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10, 2, 1] });
    const alpha = 1 - Math.exp(-Math.LN2 / 2);
    const rHl = df.select($df.col("a").ewmSkew({ halfLife: 2 }).alias("sk")).toDicts() as any[];
    const rAlpha = df.select($df.col("a").ewmSkew({ alpha }).alias("sk")).toDicts() as any[];
    for (let i = 0; i < rHl.length; i++) {
        if (rAlpha[i].sk === null) {
            assertEqual(rHl[i].sk, null, `halfLife=2 row ${i} matches alpha`);
        } else {
            assertApproxEqual(rHl[i].sk, rAlpha[i].sk, 1e-12, `halfLife=2 row ${i} matches alpha`);
        }
    }
});

/** 8. halfLife duration string with by column (non-uniform vs uniform timestamps) */
test("8. halfLife duration string with by column (non-uniform vs uniform timestamps)", () => {
    const dfNonUniform = $df.dataFrame({
        t: [0, 1000, 2000, 5000, 10000],
        a: [1, 2, 3, 10, 2]
    });
    const dfUniform = $df.dataFrame({
        t: [0, 1000, 2000, 3000, 4000],
        a: [1, 2, 3, 10, 2]
    });
    const rNon = dfNonUniform.select($df.col("a").ewmSkew({ halfLife: "2s", by: "t" }).alias("sk")).toDicts() as any[];
    const rUni = dfUniform.select($df.col("a").ewmSkew({ halfLife: "2s", by: "t" }).alias("sk")).toDicts() as any[];
    assertEqual(rNon[0].sk, null, "first row null");
    assert(typeof rNon[4].sk === "number" && Number.isFinite(rNon[4].sk), "last row finite number");
    assert(Math.abs(rNon[4].sk - rUni[4].sk) > 1e-9, "non-uniform timestamps produce different skewness than uniform");
});

/** 9. adjust: true vs adjust: false */
test("9. adjust: true vs adjust: false", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10, 2, 1] });
    const rTrue = df.select($df.col("a").ewmSkew({ alpha: 0.5, adjust: true }).alias("sk")).toDicts() as any[];
    const rFalse = df.select($df.col("a").ewmSkew({ alpha: 0.5, adjust: false }).alias("sk")).toDicts() as any[];
    assertEqual(rTrue[0].sk, null, "adjust=true row 0 null");
    assertEqual(rFalse[0].sk, null, "adjust=false row 0 null");
    assert(typeof rTrue[5].sk === "number" && typeof rFalse[5].sk === "number", "both produce finite numbers");
    assertApproxEqual(rTrue[5].sk, rFalse[5].sk, 1e-12, "adjust=true and adjust=false match current contract");
});

/** 10. ignoreNulls: true vs false */
test("10. ignoreNulls: true vs false", () => {
    const df = $df.dataFrame({ a: [1, null, 3, null, 10, 2] });
    const rFalse = df.select($df.col("a").ewmSkew({ alpha: 0.5, ignoreNulls: false }).alias("sk")).toDicts() as any[];
    const rTrue = df.select($df.col("a").ewmSkew({ alpha: 0.5, ignoreNulls: true }).alias("sk")).toDicts() as any[];
    assertEqual(rFalse[0].sk, null, "ignoreNulls=false row 0 null");
    assertEqual(rTrue[0].sk, null, "ignoreNulls=true row 0 null");
    assert(typeof rFalse[5].sk === "number" && typeof rTrue[5].sk === "number", "both produce numbers on row 5");
    assert(Math.abs(rFalse[5].sk - rTrue[5].sk) > 1e-9, "ignoreNulls=true and false produce different values");
});

/** 11. minSamples constraint */
test("11. minSamples constraint", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40, 50] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5, minSamples: 4 }).alias("sk")).toDicts() as any[];
    assertEqual(res[0].sk, null, "row 0 < minSamples");
    assertEqual(res[1].sk, null, "row 1 < minSamples");
    assertEqual(res[2].sk, null, "row 2 < minSamples");
    assert(typeof res[3].sk === "number", "row 3 meets minSamples=4");
});

/** 12. Constant sequence (zero variance) returns null */
test("12. Constant sequence (zero variance) returns null", () => {
    const df = $df.dataFrame({ a: [5, 5, 5, 5] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.sk), [null, null, null, null], "zero variance must produce null");
});

/** 13. Leading, internal, and trailing nulls */
test("13. Leading, internal, and trailing nulls", () => {
    const df = $df.dataFrame({ a: [null, null, 1, 5, null, 2, 10, null] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertEqual(res[0].sk, null, "leading null 0");
    assertEqual(res[1].sk, null, "leading null 1");
    assertEqual(res[2].sk, null, "first valid value count=1 -> null");
    assert(typeof res[3].sk === "number", "second valid value produces skewness");
    assert(typeof res[7].sk === "number" && Number.isFinite(res[7].sk), "trailing null carries forward finite skewness");
});

/** 14. All-null column */
test("14. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null, null] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.sk), [null, null, null, null], "all nulls produce all nulls");
});

/** 15. Single valid value surrounded by nulls */
test("15. Single valid value surrounded by nulls", () => {
    const df = $df.dataFrame({ a: [null, 42, null] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.sk), [null, null, null], "single valid value cannot compute skewness");
});

/** 16. Empty DataFrame (0 rows) */
test("16. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk"));
    assertEqual(res.height, 0, "0-row DF produces 0 rows");
    assertEqual(res.schema.sk, DataTypeRegistry.Float64, "schema dtype is Float64");
});

/** 17. Special float values: NaN, Infinity, -Infinity, -0 */
test("17. Special float values: NaN, Infinity, -Infinity, -0", () => {
    const df = $df.dataFrame({ a: [1, NaN, 2, Infinity, -Infinity, -0, 3] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertEqual(res.length, 7, "length preserved");
    for (let i = 0; i < res.length; i++) {
        assert(res[i].sk === null || Number.isFinite(res[i].sk), `row ${i} is null or finite`);
    }
});

/** 18. Translation invariance: skew(X + c) == skew(X) */
test("18. Translation invariance: skew(X + c) == skew(X)", () => {
    const df1 = $df.dataFrame({ a: [1, 2, 5, 2, 1] });
    const df2 = $df.dataFrame({ a: [1001, 1002, 1005, 1002, 1001] });
    const res1 = df1.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    const res2 = df2.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertApproxEqual(res1[4].sk, res2[4].sk, 1e-6, "translation invariance");
});

/** 19. Scale sign preservation: skew(-X) == -skew(X) */
test("19. Scale sign preservation: skew(-X) == -skew(X)", () => {
    const dfPos = $df.dataFrame({ a: [10, 2, 2, 2] });
    const dfNeg = $df.dataFrame({ a: [-10, -2, -2, -2] });
    const resPos = dfPos.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    const resNeg = dfNeg.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertApproxEqual(resPos[3].sk, -resNeg[3].sk, 1e-6, "skew(-X) == -skew(X)");
});

/** 20. TypedArray input including non-zero byteOffset subarray */
test("20. TypedArray input including non-zero byteOffset subarray", () => {
    const buf = new Float64Array([99, 99, 1, 2, 3, 10, 2, 99]);
    const sub = buf.subarray(2, 7);
    assert(sub.byteOffset > 0, "subarray has non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertEqual(res.length, 5, "subarray height preserved");
    assertEqual(res[0].sk, null, "row 0 null");
    assert(typeof res[4].sk === "number" && Number.isFinite(res[4].sk), "row 4 finite number");
});

/** 21. Invalid options: null options throws InvalidArgumentError */
test("21. Invalid options: null options throws InvalidArgumentError", () => {
    let caught = false;
    try {
        $df.col("a").ewmSkew(null as any);
    } catch (e) {
        caught = e instanceof InvalidArgumentError;
    }
    assert(caught, "null options throws InvalidArgumentError");
});

/** 22. Invalid options: missing decay parameter throws InvalidArgumentError */
test("22. Invalid options: missing decay parameter throws InvalidArgumentError", () => {
    let caught = false;
    try {
        $df.col("a").ewmSkew({} as any);
    } catch (e) {
        caught = e instanceof InvalidArgumentError;
    }
    assert(caught, "missing decay throws InvalidArgumentError");
});

/** 23. Invalid options: multiple decay parameters throws InvalidArgumentError */
test("23. Invalid options: multiple decay parameters throws InvalidArgumentError", () => {
    let caught = false;
    try {
        $df.col("a").ewmSkew({ alpha: 0.5, span: 3 } as any);
    } catch (e) {
        caught = e instanceof InvalidArgumentError;
    }
    assert(caught, "multiple decay params throw InvalidArgumentError");
});

/** 24. Invalid options: out-of-range alpha (0, -0.5, 1.5, NaN) */
test("24. Invalid options: out-of-range alpha (0, -0.5, 1.5, NaN)", () => {
    for (const bad of [0, -0.5, 1.5, NaN]) {
        let caught = false;
        try {
            $df.col("a").ewmSkew({ alpha: bad });
        } catch (e) {
            caught = e instanceof InvalidArgumentError;
        }
        assert(caught, `alpha=${bad} throws InvalidArgumentError`);
    }
});

/** 25. Invalid options: out-of-range span (< 1), com (< 0), halfLife (<= 0) */
test("25. Invalid options: out-of-range span (< 1), com (< 0), halfLife (<= 0)", () => {
    for (const opts of [{ span: 0.5 }, { com: -1 }, { halfLife: 0 }, { halfLife: -2 }] as any[]) {
        let caught = false;
        try {
            $df.col("a").ewmSkew(opts);
        } catch (e) {
            caught = e instanceof InvalidArgumentError;
        }
        assert(caught, `invalid options ${JSON.stringify(opts)} throw InvalidArgumentError`);
    }
});

/** 26. Schema dtype is Float64 and default unaliased name matches source column */
test("26. Schema dtype is Float64 and default unaliased name matches source column", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 10] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }));
    assertEqual(res.columns[0], "a", "default unaliased name is 'a'");
    assertEqual(res.schema.a, DataTypeRegistry.Float64, "schema dtype is Float64");
});

/** 27. Sliced DataFrame df.slice(1, 4) */
test("27. Sliced DataFrame df.slice(1, 4)", () => {
    const df = $df.dataFrame({ a: [100, 1, 2, 10, 200] }).slice(1, 4);
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertEqual(res.length, 3, "sliced height is 3");
    assertEqual(res[0].sk, null, "sliced row 0 null");
    assert(typeof res[2].sk === "number", "sliced row 2 finite number");
});

/** 28. Empty slice and empty filter */
test("28. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const rSlice = df.slice(1, 0).select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk"));
    const rFilter = df.filter($df.col("a").gt(100)).select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk"));
    assertEqual(rSlice.height, 0, "empty slice height 0");
    assertEqual(rFilter.height, 0, "empty filter height 0");
});

/** 29. Window .over("g") with interleaved groups */
test("29. Window .over(\"g\") with interleaved groups", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A", "B", "A", "B"],
        a: [1, 10, 2, 10, 10, 10]
    });
    const res = df.withColumns($df.col("a").ewmSkew({ alpha: 0.5 }).over("g").alias("sk")).toDicts() as any[];
    assertEqual(res[0].sk, null, "group A row 0 null");
    assertEqual(res[1].sk, null, "group B row 0 null");
    assertEqual(res[3].sk, null, "group B constant -> null");
    assertEqual(res[5].sk, null, "group B constant -> null");
    assert(typeof res[4].sk === "number", "group A row 2 has skewness");
});

/** 30. withColumns() immutability */
test("30. withColumns() immutability", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4] });
    const out = df.withColumns($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk"));
    assertEqual(df.columns.length, 1, "original df unchanged");
    assertEqual(out.columns.length, 2, "new df has added column");
});

/** 31. Cross-DF expression reuse */
test("31. Cross-DF expression reuse", () => {
    const expr = $df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk");
    const df1 = $df.dataFrame({ a: [1, 2, 3, 10] });
    const df2 = $df.dataFrame({ a: [5, 5, 5, 5] });
    const r1 = df1.select(expr).toDicts() as any[];
    const r2 = df2.select(expr).toDicts() as any[];
    assert(typeof r1[3].sk === "number", "df1 row 3 finite");
    assertEqual(r2[3].sk, null, "df2 constant -> null");
});

/** 32. Missing column error */
test("32. Missing column error", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let caught = false;
    try {
        df.select($df.col("missing").ewmSkew({ alpha: 0.5 }));
    } catch {
        caught = true;
    }
    assert(caught, "missing column throws error");
});

/** 33. Large series sanity test (500 rows) */
test("33. Large series sanity test (500 rows)", () => {
    const n = 500;
    const arr = new Float64Array(n);
    for (let i = 0; i < n; i++) arr[i] = Math.sin(i * 0.3) + (i % 17 === 0 ? 5 : 0);
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.2 }).alias("sk")).toDicts() as any[];
    assertEqual(res.length, n, "large series height preserved");
    assert(typeof res[n - 1].sk === "number" && Number.isFinite(res[n - 1].sk), "last row finite number");
});

/** 34. 1-row DataFrame */
test("34. 1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.sk), [null], "1-row DF returns [null]");
});

/** 35. 2-row DataFrame (distinct and identical) */
test("35. 2-row DataFrame (distinct and identical)", () => {
    const dfDistinct = $df.dataFrame({ a: [1, 5] });
    const dfSame = $df.dataFrame({ a: [5, 5] });
    const rDistinct = dfDistinct.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    const rSame = dfSame.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertEqual(rDistinct[0].sk, null, "2-row distinct row 0 null");
    assert(typeof rDistinct[1].sk === "number" && Number.isFinite(rDistinct[1].sk), "2-row distinct row 1 finite");
    assertDeepEqual(rSame.map(r => r.sk), [null, null], "2-row identical returns [null, null]");
});

/** 36. Invalid minSamples: 0, negative, non-integer */
test("36. Invalid minSamples: 0, negative, non-integer", () => {
    for (const bad of [0, -1, 1.5]) {
        let caught = false;
        try {
            $df.col("a").ewmSkew({ alpha: 0.5, minSamples: bad });
        } catch (e) {
            caught = e instanceof InvalidArgumentError;
        }
        assert(caught, `minSamples=${bad} throws InvalidArgumentError`);
    }
});

/** 37. Int32Array and Float32Array inputs */
test("37. Int32Array and Float32Array inputs", () => {
    const i32 = new Int32Array([1, 2, 3, 10, 2]);
    const f32 = new Float32Array([1, 2, 3, 10, 2]);
    const rI32 = $df.dataFrame({ a: i32 }).select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    const rF32 = $df.dataFrame({ a: f32 }).select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertEqual(rI32[0].sk, null, "Int32Array row 0 null");
    assertEqual(rF32[0].sk, null, "Float32Array row 0 null");
    assertApproxEqual(rI32[4].sk, rF32[4].sk, 1e-6, "Int32Array and Float32Array match");
});

/** 38. Invalid halfLife string or missing by column */
test("38. Invalid halfLife string or missing by column", () => {
    let caughtInvalidHl = false;
    try {
        $df.col("a").ewmSkew({ halfLife: "bad" as any, by: "t" });
    } catch (e) {
        caughtInvalidHl = e instanceof InvalidArgumentError;
    }
    assert(caughtInvalidHl, "invalid halfLife string throws InvalidArgumentError");

    let caughtMissingBy = false;
    try {
        $df.col("a").ewmSkew({ halfLife: "2s" } as any);
    } catch (e) {
        caughtMissingBy = e instanceof InvalidArgumentError;
    }
    assert(caughtMissingBy, "halfLife duration string without by throws InvalidArgumentError");
});

/** 39. Positive scale invariance: skew(10 * X) == skew(X) */
{
    const dfPos = $df.dataFrame({ a: [10, 2, 2, 2] });
    const dfScaled = $df.dataFrame({ a: [100, 20, 20, 20] });
    const resPos = dfPos.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    const resScaled = dfScaled.select($df.col("a").ewmSkew({ alpha: 0.5 }).alias("sk")).toDicts() as any[];
    assertApproxEqual(resPos[3].sk, resScaled[3].sk, 1e-6, "positive scale invariance c=10");
}

/** 40. Non-numeric column yields all nulls */
test("40. Non-numeric column yields all nulls", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const res = df.select($df.col("s").ewmSkew({ alpha: 0.5 }).alias("sk")).toDict()["sk"];
    assertDeepEqual(res, [null, null, null], "non-numeric column returns all nulls");
});

console.log("ewmSkew.test.ts passed!");
