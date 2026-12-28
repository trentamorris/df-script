import { test } from "../testHelper";
import { $df } from "df-script";

console.log("Running dataframe/fill.test.ts...");

const df = $df.dataFrame([
    { a: 1, b: null },
    { a: null, b: 20 },
    { a: NaN, b: NaN },
    { a: 4, b: 40 }
]);

/** 1. Fill null across all columns */
test("1. Fill null across all columns", () => {
    const filledNull = df.fill("null", { value: 0 }).toDicts() as any[];
    if (filledNull[0].b !== 0) throw new Error("df.fill null failed for row 0 col b");
    if (filledNull[1].a !== 0) throw new Error("df.fill null failed for row 1 col a");
    if (!Number.isNaN(filledNull[2].a)) throw new Error("df.fill null should leave NaN intact");
});

/** 2. Fill nan across all columns */
test("2. Fill nan across all columns", () => {
    const filledNan = df.fill("nan", { value: 999 }).toDicts() as any[];
    if (filledNan[2].a !== 999 || filledNan[2].b !== 999) throw new Error("df.fill nan failed for row 2");
    if (filledNan[0].b !== null) throw new Error("df.fill nan should leave null intact");
});

/** 3. Fill all across all columns */
test("3. Fill all across all columns", () => {
    const filledAll = df.fill("all", { value: -1 }).toDicts() as any[];
    if (filledAll[0].b !== -1 || filledAll[1].a !== -1 || filledAll[2].a !== -1 || filledAll[2].b !== -1) {
        throw new Error("df.fill all failed");
    }
});

/** 4. Fill using expression options across DataFrame */
test("4. Fill using expression options across DataFrame", () => {
    const dfExpr = $df.dataFrame([
        { a: null, b: 10 },
        { a: null, b: 20 },
        { a: 5, b: 30 }
    ]);
    const filledWithCol = dfExpr.fill("null", { value: $df.col("b").mul(10) }).toDicts() as any[];
    if (filledWithCol[0].a !== 100) throw new Error("df.fill with expression row 0 failed");
    if (filledWithCol[1].a !== 200) throw new Error("df.fill with expression row 1 failed");
    if (filledWithCol[2].a !== 5) throw new Error("df.fill preserved value row 2 failed");
});

/** 5. Fill using forward strategy across all DataFrame columns */
test("5. Fill using forward strategy across all DataFrame columns", () => {
    const dfFwdAll = $df.dataFrame([
        { a: 1, b: null },
        { a: null, b: "hello" },
        { a: null, b: null },
        { a: 4, b: "world" }
    ]);
    const filledFwdAll = dfFwdAll.fill("null", { strategy: "forward" }).toDicts() as any[];
    if (filledFwdAll[1].a !== 1 || filledFwdAll[2].a !== 1) throw new Error("df.fill forward col a failed");
    if (filledFwdAll[0].b !== null) throw new Error("df.fill leading null col b must remain null");
    if (filledFwdAll[2].b !== "hello") throw new Error("df.fill forward col b failed");
});

/** 6. Fill with consecutive limit across all columns */
test("6. Fill with consecutive limit across all columns", () => {
    const dfFwdAll = $df.dataFrame([
        { a: 1, b: null },
        { a: null, b: "hello" },
        { a: null, b: null },
        { a: 4, b: "world" }
    ]);
    const filledFwdLimit = dfFwdAll.fill("null", { strategy: "forward", limit: 1 }).toDicts() as any[];
    if (filledFwdLimit[1].a !== 1) throw new Error("df.fill limit 1 row 1 failed");
    if (filledFwdLimit[2].a !== null) throw new Error("df.fill limit 1 row 2 must be null");
});

/** 7. Empty DataFrame fill */
test("7. Empty DataFrame fill", () => {
    const emptyDf = $df.dataFrame([] as { a: number }[]);
    const resEmpty = emptyDf.fill("null", { value: 0 }).toDicts();
    if (resEmpty.length !== 0) throw new Error("df.fill empty DataFrame failed");
});

/** 8. Fill with ScalarArg string */
test("8. Fill with ScalarArg string", () => {
    const dfScalar = $df.dataFrame([
        { s: null as string | null },
        { s: "ok" }
    ]);
    const filledStr = dfScalar.fill("null", { value: "N/A" }).toDicts() as any[];
    if (filledStr[0].s !== "N/A") throw new Error("df.fill ScalarArg string failed");
});

/** 9. Fill with ScalarArg boolean false */
test("9. Fill with ScalarArg boolean false", () => {
    const dfScalar = $df.dataFrame([
        { flag: null as boolean | null },
        { flag: true }
    ]);
    const filledBool = dfScalar.fill("null", { value: false }).toDicts() as any[];
    if (filledBool[0].flag !== false) throw new Error("df.fill ScalarArg boolean false failed");
});

/** 10. Fill with backward strategy */
test("10. Fill with backward strategy", () => {
    const dfStrat = $df.dataFrame([
        { a: null as number | null },
        { a: 10 },
        { a: null },
        { a: 20 }
    ]);
    const bwd = dfStrat.fill("null", { strategy: "backward" }).toDicts() as any[];
    if (bwd[0].a !== 10 || bwd[2].a !== 20) throw new Error("df.fill backward failed");
});

/** 11. Fill with min strategy */
test("11. Fill with min strategy", () => {
    const dfStrat = $df.dataFrame([
        { a: null as number | null },
        { a: 10 },
        { a: null },
        { a: 20 }
    ]);
    const minFill = dfStrat.fill("null", { strategy: "min" }).toDicts() as any[];
    if (minFill[0].a !== 10 || minFill[2].a !== 10) throw new Error("df.fill min failed");
});

/** 12. Fill with max strategy */
test("12. Fill with max strategy", () => {
    const dfStrat = $df.dataFrame([
        { a: null as number | null },
        { a: 10 },
        { a: null },
        { a: 20 }
    ]);
    const maxFill = dfStrat.fill("null", { strategy: "max" }).toDicts() as any[];
    if (maxFill[0].a !== 20 || maxFill[2].a !== 20) throw new Error("df.fill max failed");
});

/** 13. Fill with mean strategy */
test("13. Fill with mean strategy", () => {
    const dfStrat = $df.dataFrame([
        { a: null as number | null },
        { a: 10 },
        { a: null },
        { a: 20 }
    ]);
    const meanFill = dfStrat.fill("null", { strategy: "mean" }).toDicts() as any[];
    if (meanFill[0].a !== 15 || meanFill[2].a !== 15) throw new Error("df.fill mean failed");
});

/** 14. Fill with zero strategy */
test("14. Fill with zero strategy", () => {
    const dfStrat = $df.dataFrame([
        { a: null as number | null },
        { a: 10 },
        { a: null },
        { a: 20 }
    ]);
    const zeroFill = dfStrat.fill("null", { strategy: "zero" }).toDicts() as any[];
    if (zeroFill[0].a !== 0) throw new Error("df.fill zero failed");
});

/** 15. Fill with one strategy */
test("15. Fill with one strategy", () => {
    const dfStrat = $df.dataFrame([
        { a: null as number | null },
        { a: 10 },
        { a: null },
        { a: 20 }
    ]);
    const oneFill = dfStrat.fill("null", { strategy: "one" }).toDicts() as any[];
    if (oneFill[0].a !== 1) throw new Error("df.fill one failed");
});

/** 16. Fill with limit: 0 (no fills applied) */
test("16. Fill with limit: 0 (no fills applied)", () => {
    const dfFwdAll = $df.dataFrame([
        { a: 1, b: null },
        { a: null, b: "hello" },
        { a: null, b: null },
        { a: 4, b: "world" }
    ]);
    const limitZero = dfFwdAll.fill("null", { strategy: "forward", limit: 0 }).toDicts() as any[];
    if (limitZero[1].a !== null || limitZero[2].a !== null) throw new Error("df.fill limit 0 should not fill");
});

/** 17. All-null column with strategy: "forward" remains all-null */
test("17. All-null column with strategy: \"forward\" remains all-null", () => {
    const allNullDf = $df.dataFrame([{ a: null as number | null }, { a: null }]);
    const allNullFwd = allNullDf.fill("null", { strategy: "forward" }).toDicts() as any[];
    if (allNullFwd[0].a !== null || allNullFwd[1].a !== null) throw new Error("df.fill all-null forward should stay null");
});

/** 18. No missing values (no-op) */
test("18. No missing values (no-op)", () => {
    const cleanDf = $df.dataFrame([{ a: 1 }, { a: 2 }]);
    const cleanRes = cleanDf.fill("all", { value: 99 }).toDicts() as any[];
    if (cleanRes[0].a !== 1 || cleanRes[1].a !== 2) throw new Error("df.fill clean DataFrame should be unchanged");
});

/** 19. Fill with ScalarArg as target (sentinel number) */
test("19. Fill with ScalarArg as target (sentinel number)", () => {
    const dfSentinel = $df.dataFrame([
        { a: 1, b: -999, s: "ok" },
        { a: -999, b: 2, s: "N/A" }
    ]);
    const filledSentinelNum = dfSentinel.fill(-999, { value: 0 }).toDicts() as any[];
    if (filledSentinelNum[0].b !== 0 || filledSentinelNum[1].a !== 0) throw new Error("df.fill ScalarArg target number failed");
});

/** 20. Fill with ScalarArg as target (sentinel string) */
test("20. Fill with ScalarArg as target (sentinel string)", () => {
    const dfSentinel = $df.dataFrame([
        { a: 1, b: -999, s: "ok" },
        { a: -999, b: 2, s: "N/A" }
    ]);
    const filledSentinelStr = dfSentinel.fill("N/A", { value: null }).toDicts() as any[];
    if (filledSentinelStr[1].s !== null || filledSentinelStr[0].s !== "ok") throw new Error("df.fill ScalarArg target string failed");
});

/** 21. Backward strategy with consecutive limit */
test("21. Backward strategy with consecutive limit", () => {
    const dfBwdLimit = $df.dataFrame([
        { a: null as number | null },
        { a: null },
        { a: 10 },
        { a: null }
    ]);
    const bwdLimit1 = dfBwdLimit.fill("null", { strategy: "backward", limit: 1 }).toDicts() as any[];
    if (bwdLimit1[1].a !== 10 || bwdLimit1[0].a !== null || bwdLimit1[3].a !== null) {
        throw new Error("df.fill backward limit 1 failed");
    }
});

/** 22. Special numeric targets: Infinity and -Infinity */
test("22. Special numeric targets: Infinity and -Infinity", () => {
    const dfSpecial = $df.dataFrame([
        { x: Infinity, y: -Infinity, b: false },
        { x: 1, y: 2, b: true }
    ]);
    const noInf = dfSpecial.fill(Infinity, { value: 0 }).fill(-Infinity, { value: 0 }).toDicts() as any[];
    if (noInf[0].x !== 0 || noInf[0].y !== 0) throw new Error("df.fill Infinity/-Infinity failed");
});

/** 23. Special target: boolean false */
test("23. Special target: boolean false", () => {
    const dfSpecial = $df.dataFrame([
        { x: Infinity, y: -Infinity, b: false },
        { x: 1, y: 2, b: true }
    ]);
    const flipFalse = dfSpecial.fill(false, { value: true }).toDicts() as any[];
    if (flipFalse[0].b !== true) throw new Error("df.fill boolean false target failed");
});

/** 24. Negative zero (-0) target */
test("24. Negative zero (-0) target", () => {
    const dfNegZero = $df.dataFrame([{ a: -0 }, { a: 1 }]);
    const negZeroRes = dfNegZero.fill(-0, { value: 99 }).toDicts() as any[];
    if (negZeroRes[0].a !== 99 || negZeroRes[1].a !== 1) throw new Error("df.fill -0 target failed");
});

/** 25. TypedArray columns (Float64Array with NaN, Int32Array with sentinel) */
test("25. TypedArray columns (Float64Array with NaN, Int32Array with sentinel)", () => {
    const dfTyped = $df.dataFrame({
        f: new Float64Array([1.5, NaN, 3.5]),
        i: new Int32Array([10, -1, 30])
    });
    const typedRes = dfTyped.fill("nan", { value: 0 }).fill(-1, { value: 20 }).toDicts() as any[];
    if (typedRes[0].f !== 1.5 || typedRes[1].f !== 0 || typedRes[1].i !== 20) throw new Error("df.fill TypedArray failed");
});

/** 26. Date column with null */
test("26. Date column with null", () => {
    const d1 = new Date("2026-01-01T00:00:00Z");
    const d2 = new Date("2026-01-02T00:00:00Z");
    const dfDate = $df.dataFrame([{ d: d1 as Date | null }, { d: null }]);
    const dateRes = dfDate.fill("null", { value: d2 }).toDicts() as any[];
    if (!(dateRes[1].d instanceof Date) || dateRes[1].d.getTime() !== d2.getTime()) throw new Error("df.fill Date failed");
});

/** 27. BigInt column with null */
test("27. BigInt column with null", () => {
    const dfBigInt = $df.dataFrame([{ b: 10n as bigint | null }, { b: null }]);
    const bigIntRes = dfBigInt.fill("null", { value: 0n }).toDicts() as any[];
    if (bigIntRes[1].b !== 0n) throw new Error("df.fill BigInt failed");
});

/** 28. fill("nan", { strategy: "mean" }) ignores NaN when computing mean */
test("28. fill(\"nan\", { strategy: \"mean\" }) ignores NaN when computing mean", () => {
    const dfNanMean = $df.dataFrame([{ a: 10 }, { a: NaN }, { a: 20 }]);
    const nanMeanRes = dfNanMean.fill("nan", { strategy: "mean" }).toDicts() as any[];
    if (nanMeanRes[1].a !== 15) throw new Error("df.fill nan mean failed");
});

/** 29. fill("all", { strategy: "forward" }) fills both null and NaN */
test("29. fill(\"all\", { strategy: \"forward\" }) fills both null and NaN", () => {
    const dfAllFwd = $df.dataFrame([{ a: 5 as number | null }, { a: null }, { a: NaN }, { a: 10 }]);
    const allFwdRes = dfAllFwd.fill("all", { strategy: "forward" }).toDicts() as any[];
    if (allFwdRes[1].a !== 5 || allFwdRes[2].a !== 5 || allFwdRes[3].a !== 10) {
        throw new Error("df.fill all forward failed");
    }
});

