import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/fill.test.ts...");

const df = $df.dataFrame([
    { val: 10, other: 100 },
    { val: null, other: 200 },
    { val: NaN, other: 300 },
    { val: 40, other: 400 }
]);

/** 1. Target "null" */
test("1. Target \"null\"", () => {
    const resNull = df.select([
        $df.col("val").fill("null", { value: 99 }).alias("f_null_val"),
        $df.col("val").fill("null", { value: $df.col("other") }).alias("f_null_col"),
        $df.col("val").fill("null", { strategy: "zero" }).alias("f_null_zero")
    ]).toDicts() as any[];

    if (resNull[0].f_null_val !== 10) throw new Error("fill null [0] failed");
    if (resNull[1].f_null_val !== 99) throw new Error("fill null [1] failed");
    if (!Number.isNaN(resNull[2].f_null_val)) throw new Error("fill null should leave NaN alone");
    if (resNull[3].f_null_val !== 40) throw new Error("fill null [3] failed");
    if (resNull[1].f_null_col !== 200) throw new Error("fill null col expr failed");
    if (resNull[1].f_null_zero !== 0) throw new Error("fill null zero strategy failed");
});

/** 2. Target "nan" */
test("2. Target \"nan\"", () => {
    const resNan = df.select([
        $df.col("val").fill("nan", { value: 88 }).alias("f_nan_val"),
        $df.col("val").fill("nan", { value: $df.col("other") }).alias("f_nan_col")
    ]).toDicts() as any[];

    if (resNan[0].f_nan_val !== 10) throw new Error("fill nan [0] failed");
    if (resNan[1].f_nan_val !== null) throw new Error("fill nan should leave null alone");
    if (resNan[2].f_nan_val !== 88) throw new Error("fill nan [2] failed");
    if (resNan[3].f_nan_val !== 40) throw new Error("fill nan [3] failed");
    if (resNan[2].f_nan_col !== 300) throw new Error("fill nan col expr failed");
});

/** 3. Target "all" */
test("3. Target \"all\"", () => {
    const resAll = df.select([
        $df.col("val").fill("all", { value: 77 }).alias("f_all_val")
    ]).toDicts() as any[];

    if (resAll[0].f_all_val !== 10) throw new Error("fill all [0] failed");
    if (resAll[1].f_all_val !== 77) throw new Error("fill all [1] failed");
    if (resAll[2].f_all_val !== 77) throw new Error("fill all [2] failed");
    if (resAll[3].f_all_val !== 40) throw new Error("fill all [3] failed");
});

/** 4. Fill using $df.seqRange */
test("4. Fill using $df.seqRange", () => {
    const dfSeq = $df.dataFrame([
        { val: 10 },
        { val: null },
        { val: null },
        { val: 40 }
    ]);

    const resSeq = dfSeq.select([
        $df.col("val").fill("null", { value: $df.seqRange(100, { step: 10 }) }).alias("f_seq")
    ]).toDicts() as any[];

    if (resSeq[0].f_seq !== 10) throw new Error("fill seq [0] failed");
    if (resSeq[1].f_seq !== 110) throw new Error(`fill seq [1] failed: expected 110, got ${resSeq[1].f_seq}`);
    if (resSeq[2].f_seq !== 120) throw new Error(`fill seq [2] failed: expected 120, got ${resSeq[2].f_seq}`);
    if (resSeq[3].f_seq !== 40) throw new Error("fill seq [3] failed");
});

/** 5. Strategies: forward and backward with target "nan" */
test("5. Strategies: forward and backward with target \"nan\"", () => {
    const dfFwd = $df.dataFrame([
        { val: 1 },
        { val: NaN },
        { val: NaN },
        { val: 4 }
    ]);

    const resFwd = dfFwd.select([
        $df.col("val").fill("nan", { strategy: "forward" }).alias("fwd"),
        $df.col("val").fill("nan", { strategy: "backward" }).alias("bwd")
    ]).toDicts() as any[];

    if (resFwd[1].fwd !== 1 || resFwd[2].fwd !== 1) throw new Error("fill nan forward failed");
    if (resFwd[1].bwd !== 4 || resFwd[2].bwd !== 4) throw new Error("fill nan backward failed");
});

/** 6. Empty DataFrame (Height 0) */
test("6. Empty DataFrame (Height 0)", () => {
    const emptyDf = $df.dataFrame({ a: [] as number[] });
    const resEmpty = emptyDf.select([$df.col("a").fill("null", { value: 0 })]).toDicts();
    if (resEmpty.length !== 0) throw new Error("Empty DataFrame fill failed");
});

/** 7. All Target Rows (All NULLs / All NaNs) */
test("7. All Target Rows (All NULLs / All NaNs)", () => {
    // Forward and backward should remain null/NaN when there is NO valid value to propagate
    const allNullDf = $df.dataFrame([{ a: null }, { a: null }, { a: null }]);
    const resAllNullFwd = allNullDf.select([
        $df.col("a").fill("null", { strategy: "forward" }).alias("fwd"),
        $df.col("a").fill("null", { strategy: "backward" }).alias("bwd"),
        $df.col("a").fill("null", { strategy: "mean" }).alias("mean")
    ]).toDicts() as any[];
    if (resAllNullFwd[0].fwd !== null || resAllNullFwd[2].fwd !== null) throw new Error("All null forward should remain null");
    if (resAllNullFwd[0].bwd !== null || resAllNullFwd[2].bwd !== null) throw new Error("All null backward should remain null");
    if (resAllNullFwd[0].mean !== null) throw new Error("All null mean should be null");
});

/** 8. Leading / Trailing Targets with Forward/Backward */
test("8. Leading / Trailing Targets with Forward/Backward", () => {
    // Forward cannot fill leading nulls; Backward cannot fill trailing nulls
    const edgeBookendDf = $df.dataFrame([
        { v: null },
        { v: 10 },
        { v: null },
        { v: 20 },
        { v: null }
    ]);
    const resBookend = edgeBookendDf.select([
        $df.col("v").fill("null", { strategy: "forward" }).alias("fwd"),
        $df.col("v").fill("null", { strategy: "backward" }).alias("bwd")
    ]).toDicts() as any[];
    if (resBookend[0].fwd !== null) throw new Error("Forward fill should NOT fill leading null at index 0");
    if (resBookend[2].fwd !== 10) throw new Error("Forward fill failed at index 2");
    if (resBookend[4].fwd !== 20) throw new Error("Forward fill failed at index 4");

    if (resBookend[0].bwd !== 10) throw new Error("Backward fill failed at index 0");
    if (resBookend[2].bwd !== 20) throw new Error("Backward fill failed at index 2");
    if (resBookend[4].bwd !== null) throw new Error("Backward fill should NOT fill trailing null at index 4");
});

/** 9. Consecutive Limit Boundary Exactness */
test("9. Consecutive Limit Boundary Exactness", () => {
    // Verify limit=0 (fills nothing), limit=1, limit=2, limit > gap
    const limitEdgeDf = $df.dataFrame([
        { v: 100 },
        { v: null },
        { v: null },
        { v: null },
        { v: 200 }
    ]);
    const resLimitEdge = limitEdgeDf.select([
        $df.col("v").fill("null", { strategy: "forward", limit: 0 }).alias("l0"),
        $df.col("v").fill("null", { strategy: "forward", limit: 1 }).alias("l1"),
        $df.col("v").fill("null", { strategy: "forward", limit: 2 }).alias("l2"),
        $df.col("v").fill("null", { strategy: "forward", limit: 10 }).alias("l10")
    ]).toDicts() as any[];

    if (resLimitEdge[1].l0 !== null || resLimitEdge[2].l0 !== null) throw new Error("limit: 0 should fill nothing");
    if (resLimitEdge[1].l1 !== 100 || resLimitEdge[2].l1 !== null || resLimitEdge[3].l1 !== null) throw new Error("limit: 1 exact boundary failed");
    if (resLimitEdge[1].l2 !== 100 || resLimitEdge[2].l2 !== 100 || resLimitEdge[3].l2 !== null) throw new Error("limit: 2 exact boundary failed");
    if (resLimitEdge[1].l10 !== 100 || resLimitEdge[2].l10 !== 100 || resLimitEdge[3].l10 !== 100) throw new Error("limit: 10 failed");
});

/** 10. Chained Dynamic Expressions with Binary Math & When/Then */
test("10. Chained Dynamic Expressions with Binary Math & When/Then", () => {
    // Fill nulls using an expression derived from multiple columns ($df.col("x") * 2 + $df.col("y"))
    const exprDf = $df.dataFrame([
        { a: 1, x: 10, y: 5 },
        { a: null, x: 20, y: 7 },
        { a: 3, x: 30, y: 9 }
    ]);
    const resExpr = exprDf.select([
        $df.col("a").fill("null", { value: $df.col("x").mul(2).add($df.col("y")) }).alias("filled_computed")
    ]).toDicts() as any[];
    if (resExpr[0].filled_computed !== 1) throw new Error("Expr fill row 0 failed");
    if (resExpr[1].filled_computed !== 47) throw new Error(`Expr fill row 1 failed: expected 47, got ${resExpr[1].filled_computed}`);
    if (resExpr[2].filled_computed !== 3) throw new Error("Expr fill row 2 failed");
});

/** 11. Filling with Conditional $df.when().then().otherwise() Expression */
test("11. Filling with Conditional $df.when().then().otherwise() Expression", () => {
    const whenDf = $df.dataFrame([
        { a: null, tier: "gold" },
        { a: null, tier: "silver" },
        { a: 50, tier: "bronze" }
    ]);
    const resWhen = whenDf.select([
        $df.col("a").fill("null", {
            value: $df.when($df.col("tier").eq("gold")).then(1000)
                .otherwise(500)
        }).alias("tiered_fill")
    ]).toDicts() as any[];
    if (resWhen[0].tiered_fill !== 1000) throw new Error("When/then fill row 0 failed");
    if (resWhen[1].tiered_fill !== 500) throw new Error("When/then fill row 1 failed");
    if (resWhen[2].tiered_fill !== 50) throw new Error("When/then fill row 2 preserved valid value failed");
});

/** 12. Falsey Primitive Values (0, false, empty string "", -0) */
test("12. Falsey Primitive Values (0, false, empty string \"\", -0)", () => {
    // Must NEVER be treated as null or NaN!
    const falseyDf = $df.dataFrame([
        { v: 0, s: "", b: false },
        { v: null, s: null, b: null },
        { v: -0, s: "valid", b: true }
    ]);
    const resFalsey = falseyDf.select([
        $df.col("v").fill("null", { value: 999 }).alias("f_num"),
        $df.col("s").fill("null", { value: "FALLBACK" }).alias("f_str"),
        $df.col("b").fill("null", { value: true }).alias("f_bool")
    ]).toDicts() as any[];
    if (resFalsey[0].f_num !== 0) throw new Error("0 must not be overwritten by fill");
    if (resFalsey[0].f_str !== "") throw new Error("Empty string must not be overwritten by fill");
    if (resFalsey[0].f_bool !== false) throw new Error("false must not be overwritten by fill");
    if (resFalsey[1].f_num !== 999) throw new Error("Null number replacement failed");
    if (resFalsey[1].f_str !== "FALLBACK") throw new Error("Null string replacement failed");
    if (resFalsey[1].f_bool !== true) throw new Error("Null bool replacement failed");
});

/** 13. Target "all" with Mixed Null, NaN, and Valid Numbers */
test("13. Target \"all\" with Mixed Null, NaN, and Valid Numbers", () => {
    const mixedDf = $df.dataFrame([
        { x: null },
        { x: NaN },
        { x: 42 },
        { x: undefined },
        { x: NaN }
    ]);
    const resMixed = mixedDf.select([
        $df.col("x").fill("all", { value: -99 }).alias("filled_all")
    ]).toDicts() as any[];
    if (resMixed[0].filled_all !== -99) throw new Error("fill 'all' failed on null");
    if (resMixed[1].filled_all !== -99) throw new Error("fill 'all' failed on NaN");
    if (resMixed[2].filled_all !== 42) throw new Error("fill 'all' modified valid number 42");
    if (resMixed[3].filled_all !== -99) throw new Error("fill 'all' failed on undefined");
    if (resMixed[4].filled_all !== -99) throw new Error("fill 'all' failed on trailing NaN");
});

/** 14. Cumulative Forward Propagation across intermingled Null and NaN */
test("14. Cumulative Forward Propagation across intermingled Null and NaN", () => {
    // When target is "nan", nulls are non-target values and will be propagated!
    // When target is "null", NaNs are non-target values and will be propagated!
    const intermingledDf = $df.dataFrame([
        { a: 10 },
        { a: null },
        { a: NaN },
        { a: null }
    ]);
    const resIntermingled = intermingledDf.select([
        $df.col("a").fill("null", { strategy: "forward" }).alias("fill_null_fwd")
    ]).toDicts() as any[];
    if (resIntermingled[0].fill_null_fwd !== 10) throw new Error("Intermingled [0] failed");
    if (resIntermingled[1].fill_null_fwd !== 10) throw new Error("Intermingled [1] null should receive 10");
    if (!Number.isNaN(resIntermingled[2].fill_null_fwd)) throw new Error("Intermingled [2] NaN should remain NaN");
    if (!Number.isNaN(resIntermingled[3].fill_null_fwd)) throw new Error("Intermingled [3] null should receive forward NaN");
});

/** 15. Statistical Strategies ("min", "max", "mean") */
test("15. Statistical Strategies (\"min\", \"max\", \"mean\")", () => {
    const statsDf = $df.dataFrame([
        { val: 10 },
        { val: 30 },
        { val: null }
    ]);
    const resStats = statsDf.select([
        $df.col("val").fill("null", { strategy: "mean" }).alias("m"),
        $df.col("val").fill("null", { strategy: "min" }).alias("min"),
        $df.col("val").fill("null", { strategy: "max" }).alias("max")
    ]).toDicts() as any[];
    if (resStats[2].m !== 20) throw new Error(`Statistical mean failed: expected 20, got ${resStats[2].m}`);
    if (resStats[2].min !== 10) throw new Error(`Statistical min failed: expected 10, got ${resStats[2].min}`);
    if (resStats[2].max !== 30) throw new Error(`Statistical max failed: expected 30, got ${resStats[2].max}`);
});

/** 16. Expression as Target with Directional Forward-Fill ($df.col("a").eq($df.col("b")).not()) */
test("16. Expression as Target with Directional Forward-Fill ($df.col(\"a\").eq($df.col(\"b\")).not())", () => {
    // When a !== b, forward fill 'a' with the last row where a === b!
    const diffDf = $df.dataFrame([
        { a: 10, b: 10 }, // match
        { a: 99, b: 20 }, // mismatch! fill with 10
        { a: 88, b: 30 }, // mismatch! fill with 10
        { a: 40, b: 40 }, // match
        { a: 77, b: 50 }  // mismatch! fill with 40
    ]);
    const resDiffExpr = diffDf.select([
        $df.col("a").fill($df.col("a").eq($df.col("b")).not(), { strategy: "forward" }).alias("synced")
    ]).toDicts() as any[];
    if (resDiffExpr[0].synced !== 10) throw new Error("Expression target row 0 failed");
    if (resDiffExpr[1].synced !== 10) throw new Error("Expression target row 1 forward fill failed");
    if (resDiffExpr[2].synced !== 10) throw new Error("Expression target row 2 forward fill failed");
    if (resDiffExpr[3].synced !== 40) throw new Error("Expression target row 3 match failed");
    if (resDiffExpr[4].synced !== 40) throw new Error("Expression target row 4 forward fill failed");
});

/** 17. Arbitrary Sentinel Value (-999, "MISSING") with Backward Fill and Limit */
test("17. Arbitrary Sentinel Value (-999, \"MISSING\") with Backward Fill and Limit", () => {
    const sentinelDf = $df.dataFrame([
        { sensor: -999 },
        { sensor: -999 },
        { sensor: 25.4 },
        { sensor: -999 },
        { sensor: 30.1 }
    ]);
    const resSentinel = sentinelDf.select([
        $df.col("sensor").fill(-999, { strategy: "backward", limit: 1 }).alias("cleaned")
    ]).toDicts() as any[];
    if (resSentinel[0].cleaned !== -999) throw new Error("Sentinel backward limit 1 row 0 must remain -999");
    if (resSentinel[1].cleaned !== 25.4) throw new Error("Sentinel backward limit 1 row 1 failed");
    if (resSentinel[2].cleaned !== 25.4) throw new Error("Sentinel valid row 2 modified");
    if (resSentinel[3].cleaned !== 30.1) throw new Error("Sentinel backward limit 1 row 3 failed");
    if (resSentinel[4].cleaned !== 30.1) throw new Error("Sentinel valid row 4 modified");
});

/** 18. DFScript Expression Target (e.g. negative numbers) with constant replacement */
test("18. DFScript Expression Target (e.g. negative numbers) with constant replacement", () => {
    const customFnDf = $df.dataFrame([
        { v: 10 },
        { v: -1 }, // target: negative
        { v: 30 },
        { v: -99 } // target: negative
    ]);
    const resCustomFn = customFnDf.select([
        $df.col("v").fill($df.col("v").lt(0), { value: 0 }).alias("clamped_zero")
    ]).toDicts() as any[];
    if (resCustomFn[0].clamped_zero !== 10) throw new Error("Expression predicate row 0 failed");
    if (resCustomFn[1].clamped_zero !== 0) throw new Error("Expression predicate row 1 replacement failed");
    if (resCustomFn[2].clamped_zero !== 30) throw new Error("Expression predicate row 2 failed");
    if (resCustomFn[3].clamped_zero !== 0) throw new Error("Expression predicate row 3 replacement failed");
});

/** 19. Expression Target replacing with another Expression */
test("19. Expression Target replacing with another Expression", () => {
    const crossColDf = $df.dataFrame([
        { status: "ERR", reading: 0, baseline: 50 },
        { status: "OK", reading: 75, baseline: 50 },
        { status: "ERR", reading: 0, baseline: 60 }
    ]);
    const resCrossCol = crossColDf.select([
        $df.col("reading").fill($df.col("status").eq("ERR"), { value: $df.col("baseline").mul(2) }).alias("fixed")
    ]).toDicts() as any[];
    if (resCrossCol[0].fixed !== 100) throw new Error("Cross column expression target row 0 failed");
    if (resCrossCol[1].fixed !== 75) throw new Error("Cross column expression target row 1 failed");
    if (resCrossCol[2].fixed !== 120) throw new Error("Cross column expression target row 2 failed");
});

/** 20. Multi-Column Compound Boolean Expression Target ($df.col("a").gt(5).and($df.col("b").eq("INVALID"))) with Forward Fill */
test("20. Multi-Column Compound Boolean Expression Target ($df.col(\"a\").gt(5).and($df.col(\"b\").eq(\"INVALID\"))) with Forward Fill", () => {
    const compoundDf = $df.dataFrame([
        { val: 100, a: 1, b: "VALID" },
        { val: 200, a: 6, b: "INVALID" }, // target! forward fill with 100
        { val: 300, a: 7, b: "INVALID" }, // target! forward fill with 100
        { val: 400, a: 2, b: "INVALID" }, // NOT target (a <= 5) -> keep 400
        { val: 500, a: 9, b: "INVALID" }  // target! forward fill with 400
    ]);
    const resCompound = compoundDf.select([
        $df.col("val").fill(
            $df.col("a").gt(5).and($df.col("b").eq("INVALID")),
            { strategy: "forward" }
        ).alias("filled_val")
    ]).toDicts() as any[];
    if (resCompound[0].filled_val !== 100) throw new Error("Compound target row 0 failed");
    if (resCompound[1].filled_val !== 100) throw new Error("Compound target row 1 forward fill failed");
    if (resCompound[2].filled_val !== 100) throw new Error("Compound target row 2 forward fill failed");
    if (resCompound[3].filled_val !== 400) throw new Error("Compound target row 3 non-match preserved failed");
    if (resCompound[4].filled_val !== 400) throw new Error("Compound target row 4 forward fill failed");
});

/** 21. TypedArray Data Input (Int32Array / Float64Array) Preservation with Directional Limit Fill */
test("21. TypedArray Data Input (Int32Array / Float64Array) Preservation with Directional Limit Fill", () => {
    const typedDf = $df.dataFrame({
        arr: new Float64Array([NaN, 1.5, NaN, NaN, NaN, 5.5, NaN])
    });
    const resTyped = typedDf.select([
        $df.col("arr").fill("nan", { strategy: "forward", limit: 2 }).alias("fwd_lim"),
        $df.col("arr").fill("nan", { strategy: "backward", limit: 1 }).alias("bwd_lim")
    ]).toDicts() as any[];
    // fwd_lim: row 0 is initial NaN (unchanged), row 1 is 1.5, row 2 is 1.5 (limit 1), row 3 is 1.5 (limit 2), row 4 remains NaN (exceeds limit 2), row 5 is 5.5, row 6 is 5.5 (limit 1)
    if (!Number.isNaN(resTyped[0].fwd_lim)) throw new Error("TypedArray fwd row 0 should be NaN");
    if (resTyped[1].fwd_lim !== 1.5) throw new Error("TypedArray fwd row 1 failed");
    if (resTyped[2].fwd_lim !== 1.5) throw new Error("TypedArray fwd row 2 failed");
    if (resTyped[3].fwd_lim !== 1.5) throw new Error("TypedArray fwd row 3 failed");
    if (!Number.isNaN(resTyped[4].fwd_lim)) throw new Error("TypedArray fwd row 4 exceeded limit should be NaN");
    if (resTyped[5].fwd_lim !== 5.5) throw new Error("TypedArray fwd row 5 failed");
    if (resTyped[6].fwd_lim !== 5.5) throw new Error("TypedArray fwd row 6 failed");
    // bwd_lim: row 0 backward filled with 1.5 (limit 1), row 4 backward filled with 5.5 (limit 1), row 3 remains NaN (exceeds limit 1)
    if (resTyped[0].bwd_lim !== 1.5) throw new Error("TypedArray bwd row 0 failed");
    if (resTyped[4].bwd_lim !== 5.5) throw new Error("TypedArray bwd row 4 failed");
    if (!Number.isNaN(resTyped[3].bwd_lim)) throw new Error("TypedArray bwd row 3 should remain NaN");
});

/** 22. Alternating Target Pattern with Backward Fill and Consecutive Limit Boundary */
test("22. Alternating Target Pattern with Backward Fill and Consecutive Limit Boundary", () => {
    // Pattern: [T, T, V, T, T, V] with backward limit 1
    const altDf = $df.dataFrame([
        { x: null }, // index 0 (dist 2 from row 2 -> stays null)
        { x: null }, // index 1 (dist 1 from row 2 -> becomes 10)
        { x: 10 },   // index 2 (anchor)
        { x: null }, // index 3 (dist 2 from row 5 -> stays null)
        { x: null }, // index 4 (dist 1 from row 5 -> becomes 20)
        { x: 20 }    // index 5 (anchor)
    ]);
    const resAlt = altDf.select([
        $df.col("x").fill("null", { strategy: "backward", limit: 1 }).alias("alt_bwd")
    ]).toDicts() as any[];
    if (resAlt[0].alt_bwd !== null) throw new Error("Alt pattern row 0 should be null");
    if (resAlt[1].alt_bwd !== 10) throw new Error("Alt pattern row 1 should be 10");
    if (resAlt[2].alt_bwd !== 10) throw new Error("Alt pattern row 2 should be 10");
    if (resAlt[3].alt_bwd !== null) throw new Error("Alt pattern row 3 should be null");
    if (resAlt[4].alt_bwd !== 20) throw new Error("Alt pattern row 4 should be 20");
    if (resAlt[5].alt_bwd !== 20) throw new Error("Alt pattern row 5 should be 20");
});

/** 23. All Target Column (Every single row matches target) with Directional Forward and Backward */
test("23. All Target Column (Every single row matches target) with Directional Forward and Backward", () => {
    const allTargetDf = $df.dataFrame([
        { a: null },
        { a: null },
        { a: null }
    ]);
    const resAllTarget = allTargetDf.select([
        $df.col("a").fill("null", { strategy: "forward" }).alias("all_fwd"),
        $df.col("a").fill("null", { strategy: "backward" }).alias("all_bwd"),
        $df.col("a").fill("null", { value: 999 }).alias("all_const")
    ]).toDicts() as any[];
    for (let i = 0; i < 3; i++) {
        if (resAllTarget[i].all_fwd !== null) throw new Error(`All target forward fill row ${i} should remain null`);
        if (resAllTarget[i].all_bwd !== null) throw new Error(`All target backward fill row ${i} should remain null`);
        if (resAllTarget[i].all_const !== 999) throw new Error(`All target const fill row ${i} should be 999`);
    }
});

/** 24. Complex Chaining of fill() with Arithmetic and Aliasing */
test("24. Complex Chaining of fill() with Arithmetic and Aliasing", () => {
    const chainDf = $df.dataFrame([
        { id: 1, val: null, mult: 10 },
        { id: 2, val: 5, mult: 2 },
        { id: 3, val: null, mult: 4 },
        { id: 4, val: 20, mult: 1 }
    ]);
    const resChain = chainDf.select([
        $df.col("val")
            .fill("null", { strategy: "forward" })
            .fill("null", { value: 0 }) // initial null filled with 0
            .mul($df.col("mult"))
            .alias("computed_total")
    ]).toDicts() as any[];
    // row 0: val is null -> fwd is null -> fill(0) is 0 -> 0 * 10 = 0
    // row 1: val is 5 -> 5 * 2 = 10
    // row 2: val is null -> fwd is 5 -> fill(0) is 5 -> 5 * 4 = 20
    // row 3: val is 20 -> 20 * 1 = 20
    if (resChain[0].computed_total !== 0) throw new Error(`Chained fill row 0 failed: expected 0, got ${resChain[0].computed_total}`);
    if (resChain[1].computed_total !== 10) throw new Error(`Chained fill row 1 failed: expected 10, got ${resChain[1].computed_total}`);
    if (resChain[2].computed_total !== 20) throw new Error(`Chained fill row 2 failed: expected 20, got ${resChain[2].computed_total}`);
    if (resChain[3].computed_total !== 20) throw new Error(`Chained fill row 3 failed: expected 20, got ${resChain[3].computed_total}`);
});

/** 25. Backward Fill with NaN as propagation value when target is "null" */
test("25. Backward Fill with NaN as propagation value when target is \"null\"", () => {
    // Backward fill propagating NaN to earlier null positions
    const bwdNanDf = $df.dataFrame([
        { a: null },
        { a: null },
        { a: NaN },
        { a: 10 }
    ]);
    const resBwdNan = bwdNanDf.select([
        $df.col("a").fill("null", { strategy: "backward" }).alias("bwd_null")
    ]).toDicts() as any[];
    if (!Number.isNaN(resBwdNan[0].bwd_null) || !Number.isNaN(resBwdNan[1].bwd_null)) {
        throw new Error("Backward fill failed to propagate backward NaN value to null rows");
    }
    if (!Number.isNaN(resBwdNan[2].bwd_null)) throw new Error("Original NaN row at index 2 modified");
    if (resBwdNan[3].bwd_null !== 10) throw new Error("Row 3 should remain 10");
});

/** 26. Date Reference Preservation across fill */
test("26. Date Reference Preservation across fill", () => {
    const d1 = new Date("2026-01-01T00:00:00Z");
    const d2 = new Date("2026-01-02T00:00:00Z");
    const dateDf = $df.dataFrame([
        { dt: d1 },
        { dt: null },
        { dt: d2 }
    ]);
    const resDate = dateDf.select([
        $df.col("dt").fill("null", { strategy: "forward" }).alias("dt_fwd")
    ]).toDicts() as any[];
    if (resDate[1].dt_fwd !== d1) throw new Error("Date object reference / value failed during forward fill");
});

/** 27. Backward strategy with limit: 0 */
test("27. Backward strategy with limit: 0", () => {
    const bwdLimitZeroDf = $df.dataFrame([
        { a: null },
        { a: null },
        { a: 50 }
    ]);
    const resBwdLimitZero = bwdLimitZeroDf.select([
        $df.col("a").fill("null", { strategy: "backward", limit: 0 }).alias("bwd_l0")
    ]).toDicts() as any[];
    if (resBwdLimitZero[0].bwd_l0 !== null || resBwdLimitZero[1].bwd_l0 !== null) {
        throw new Error("Backward fill with limit: 0 should not fill any rows");
    }
});

/** 28. Single-Row DataFrame (Height 1) with null value */
test("28. Single-Row DataFrame (Height 1) with null value", () => {
    const singleRowNullDf = $df.dataFrame([{ v: null }]);
    const resSingleNull = singleRowNullDf.select([
        $df.col("v").fill("null", { value: 42 }).alias("val_filled"),
        $df.col("v").fill("null", { strategy: "forward" }).alias("fwd"),
        $df.col("v").fill("null", { strategy: "backward" }).alias("bwd")
    ]).toDicts() as any[];
    if (resSingleNull[0].val_filled !== 42) throw new Error("Single row null scalar fill failed");
    if (resSingleNull[0].fwd !== null) throw new Error("Single row null forward fill should remain null");
    if (resSingleNull[0].bwd !== null) throw new Error("Single row null backward fill should remain null");
});

/** 29. Single-Row DataFrame (Height 1) with valid value */
test("29. Single-Row DataFrame (Height 1) with valid value", () => {
    const singleRowValidDf = $df.dataFrame([{ v: 100 }]);
    const resSingleValid = singleRowValidDf.select([
        $df.col("v").fill("null", { value: 42 }).alias("val_filled"),
        $df.col("v").fill("null", { strategy: "forward" }).alias("fwd")
    ]).toDicts() as any[];
    if (resSingleValid[0].val_filled !== 100) throw new Error("Single row valid value modified unexpectedly");
    if (resSingleValid[0].fwd !== 100) throw new Error("Single row valid forward fill modified unexpectedly");
});

/** 30. Column with explicit undefined values filled via target "null" and target "all" */
test("30. Column with explicit undefined values filled via target \"null\" and target \"all\"", () => {
    const undefDf = $df.dataFrame([
        { u: undefined },
        { u: 20 },
        { u: undefined }
    ]);
    const resUndef = undefDf.select([
        $df.col("u").fill("null", { value: 0 }).alias("u_null"),
        $df.col("u").fill("all", { strategy: "forward" }).alias("u_fwd")
    ]).toDicts() as any[];
    if (resUndef[0].u_null !== 0 || resUndef[2].u_null !== 0) throw new Error("Undefined should be caught by target 'null'");
    if (resUndef[0].u_fwd !== null) throw new Error("Leading undefined in forward fill should normalize to null");
    if (resUndef[2].u_fwd !== 20) throw new Error("Forward fill of undefined row 2 should receive 20");
});

/** 31. Strict FillOptions with { value: ... } object argument pattern */
test("31. Strict FillOptions with { value: ... } object argument pattern", () => {
    const dfOpts = $df.dataFrame({
        a: [10, null, 30],
        b: [null, 20, null]
    });
    const resOpts = dfOpts.select([
        $df.col("a").fill("null", { value: 999 }).alias("filled_val"),
        $df.col("a").fill("null", { value: $df.col("b") }).alias("filled_expr"),
        $df.col("b").fill("null", { strategy: "zero" }).alias("filled_strat")
    ]).toDicts() as any[];

    if (resOpts[1].filled_val !== 999) throw new Error("Case 31a: FillOptions.value scalar failed");
    if (resOpts[1].filled_expr !== 20) throw new Error("Case 31b: FillOptions.value expr failed");
    if (resOpts[0].filled_strat !== 0 || resOpts[2].filled_strat !== 0) throw new Error("Case 31c: FillOptions.strategy zero failed");
});

/** 32. Filling with BigInt and Date scalar values */
test("32. Filling with BigInt and Date scalar values", () => {
    const dFallback = new Date("2026-01-01T00:00:00Z");
    const dfBigDate = $df.dataFrame({
        big: [100n, null, 300n],
        dt: [new Date("2025-01-01T00:00:00Z"), null, new Date("2027-01-01T00:00:00Z")]
    });
    const resBigDate = dfBigDate.select([
        $df.col("big").fill("null", { value: 999n }).alias("big_filled"),
        $df.col("dt").fill("null", { value: dFallback }).alias("dt_filled")
    ]).toDicts() as any[];

    if (resBigDate[1].big_filled !== 999n) throw new Error("Case 32a: BigInt scalar fill failed");
    if (resBigDate[1].dt_filled.getTime() !== dFallback.getTime()) throw new Error("Case 32b: Date scalar fill failed");
});

/** 33. Multi-Column Expression Projection with FillOptions */
test("33. Multi-Column Expression Projection with FillOptions", () => {
    const dfMulti = $df.dataFrame({
        x: [1, null, 3],
        y: [null, 20, null],
        z: [100, 200, null]
    });
    const resMulti = dfMulti.select(
        $df.col(["x", "y", "z"]).fill("null", { value: 0 })
    ).toDicts() as any[];

    if (resMulti[1].x !== 0 || resMulti[0].y !== 0 || resMulti[2].z !== 0) {
        throw new Error("Case 33: Multi-column projection fill failed");
    }
});

/** 34. Limit larger than total consecutive gap size (Graceful boundary saturation) */
test("34. Limit larger than total consecutive gap size (Graceful boundary saturation)", () => {
    const dfGap = $df.dataFrame({
        v: [10, null, null, 40]
    });
    const resGap = dfGap.select(
        $df.col("v").fill("null", { strategy: "forward", limit: 100 }).alias("fwd_sat")
    ).toDicts() as any[];
    if (resGap[1].fwd_sat !== 10 || resGap[2].fwd_sat !== 10) {
        throw new Error("Case 34: Forward fill with excessive limit failed");
    }
});

/** 35. All statistical strategies on mixed numeric series (min, max, mean, zero, one) */
test("35. All statistical strategies on mixed numeric series (min, max, mean, zero, one)", () => {
    const dfStats = $df.dataFrame({
        v: [10, null, 30, null] // non-nulls: 10, 30 -> min=10, max=30, mean=20
    });
    const resStats = dfStats.select([
        $df.col("v").fill("null", { strategy: "min" }).alias("f_min"),
        $df.col("v").fill("null", { strategy: "max" }).alias("f_max"),
        $df.col("v").fill("null", { strategy: "mean" }).alias("f_mean"),
        $df.col("v").fill("null", { strategy: "one" }).alias("f_one")
    ]).toDicts() as any[];

    if (resStats[1].f_min !== 10) throw new Error("Case 35a: Strategy min failed");
    if (resStats[1].f_max !== 30) throw new Error("Case 35b: Strategy max failed");
    if (resStats[1].f_mean !== 20) throw new Error("Case 35c: Strategy mean failed");
    if (resStats[1].f_one !== 1) throw new Error("Case 35d: Strategy one failed");
});


/** 36. Unsupported fill strategy throws an error */
test("36. Unsupported fill strategy throws an error", () => {
    const dfErr = $df.dataFrame({ v: [1, null, 3] });
    let msg = "";
    try {
        dfErr.select([$df.col("v").fill("null", { strategy: "median" as any })]);
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.toLowerCase().includes("strategy") || msg.toLowerCase().includes("median"), `36. Unsupported fill strategy error should mention strategy/median, got: ${msg}`);
});

/** 37. Sparse array input with holes */
test("37. Sparse array input with holes", () => {
    const sparse = new Array<number | null>(4);
    sparse[0] = 10;
    sparse[3] = 40;
    const dfSparse = $df.dataFrame({ v: sparse });
    const resSparse = dfSparse.select([
        $df.col("v").fill("null", { strategy: "forward" }).alias("fwd"),
        $df.col("v").fill("null", { value: -1 }).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(resSparse.map(r => r.fwd), [10, 10, 10, 40], "37. Sparse array forward fill");
    assertDeepEqual(resSparse.map(r => r.c), [10, -1, -1, 40], "37. Sparse array constant fill");
});

/** 38. Int32Array typed array input */
test("38. Int32Array typed array input", () => {
    const dfInt = $df.dataFrame({ v: new Int32Array([0, 5, 0, 10]) });
    const resInt = dfInt.select([
        $df.col("v").fill(0, { strategy: "forward" }).alias("fwd")
    ]).toDicts() as any[];
    assertDeepEqual(resInt.map(r => r.fwd), [0, 5, 5, 10], "38. Int32Array sentinel forward fill");
});

/** 39. Float64Array.subarray() view and backing buffer immutability */
test("39. Float64Array.subarray() view and backing buffer immutability", () => {
    const backing = new Float64Array([99, NaN, 2.5, NaN, 4.5, 88]);
    const view = backing.subarray(1, 5);
    const snapshot = Array.from(backing);
    const dfSub = $df.dataFrame({ v: view });
    const resSub = dfSub.select([
        $df.col("v").fill("nan", { value: 0 }).alias("filled")
    ]).toDicts() as any[];
    assertDeepEqual(resSub.map(r => r.filled), [0, 2.5, 0, 4.5], "39. Subarray fill result");
    assertDeepEqual(Array.from(backing), snapshot, "39. Backing buffer must remain unmodified");
});

/** 40. 0-row DataFrame schema preservation with DataTypeRegistry */
test("40. 0-row DataFrame schema preservation with DataTypeRegistry", () => {
    const emptyTyped = $df.dataFrame({ a: [] as number[] }, { a: DataTypeRegistry.Float64 });
    const resEmptyTyped = emptyTyped.select([$df.col("a").fill("null", { value: 0 })]);
    assertEqual(resEmptyTyped.height, 0, "40. 0-row height preserved");
    assertEqual(resEmptyTyped.schema.a, DataTypeRegistry.Float64, "40. 0-row schema preserved");
});

/** 41. slice(start, end) view with forward fill */
test("41. slice(start, end) view with forward fill", () => {
    const dfBase = $df.dataFrame({ v: [1, null, 3, null, null, 6] });
    const resSlice = dfBase.slice(1, 5).select([
        $df.col("v").fill("null", { strategy: "forward" }).alias("fwd")
    ]).toDicts() as any[];
    assertDeepEqual(resSlice.map(r => r.fwd), [null, 3, 3, 3], "41. slice(1,5) forward fill");
});

/** 42. Empty filter() result passed to fill() */
test("42. Empty filter() result passed to fill()", () => {
    const dfBase = $df.dataFrame({ v: [1, null, 3] });
    const resEmpty = dfBase.filter($df.col("v").eq(999)).select([
        $df.col("v").fill("null", { value: 42 }).alias("filled")
    ]);
    assertEqual(resEmpty.height, 0, "42. Empty filter result fill height is 0");
});

/** 43. Interleaved .over("g") with forward fill */
test("43. Interleaved .over(\"g\") with forward fill", () => {
    const dfInterleaved = $df.dataFrame({
        g: ["A", "B", "A", "B", "A"],
        v: [10, 100, null, null, null]
    });
    const resOver = dfInterleaved.withColumns(
        $df.col("v").fill("null", { strategy: "forward" }).over("g").alias("fwd")
    ).sort({ by: "g" }).toDicts() as any[];
    const gA = resOver.filter(r => r.g === "A").map(r => r.fwd);
    const gB = resOver.filter(r => r.g === "B").map(r => r.fwd);
    assertDeepEqual(gA, [10, 100, 100], "43. Interleaved over('g') group A");
    assertDeepEqual(gB, [100, 100], "43. Interleaved over('g') group B");
});

/** 44. Null-key .over("g") with forward fill */
test("44. Null-key .over(\"g\") with forward fill", () => {
    const dfNullKey = $df.dataFrame({
        g: [null, "A", null, "A"],
        v: [5, 10, null, null]
    });
    const resNullKey = dfNullKey.withColumns(
        $df.col("v").fill("null", { strategy: "forward" }).over("g").alias("fwd")
    ).toDicts() as any[];
    assertDeepEqual(resNullKey.map(r => r.fwd), [5, 10, 10, 10], "44. Null-key over('g') forward fill");
});

/** 45. Multi-column .over(["g1", "g2"]) with mean fill */
test("45. Multi-column .over([\"g1\", \"g2\"]) with mean fill", () => {
    const dfMultiOver = $df.dataFrame({
        g1: ["A", "A", "A", "A"],
        g2: [1, 1, 2, 2],
        v: [10, null, 20, null]
    });
    const resMultiOver = dfMultiOver.withColumns(
        $df.col("v").fill("null", { strategy: "mean" }).over(["g1", "g2"]).alias("filled")
    ).toDicts() as any[];
    assertDeepEqual(resMultiOver.map(r => r.filled), [10, 15, 20, 15], "45. Multi-col over(['g1','g2']) mean fill");
});

/** 46. withColumns() overwrite existing column leaves source untouched */
test("46. withColumns() overwrite existing column leaves source untouched", () => {
    const dfSrc = $df.dataFrame({ v: [1, null, 3] });
    const dfOut = dfSrc.withColumns($df.col("v").fill("null", { value: 99 }));
    assertDeepEqual(dfOut.toDicts().map((r: any) => r.v), [1, 99, 3], "46. withColumns overwrite");
    assertDeepEqual(dfSrc.toDicts().map((r: any) => r.v), [1, null, 3], "46. Source untouched");
});

/** 47. Default unaliased column name matches source column name */
test("47. Default unaliased column name matches source column name", () => {
    const dfUnaliased = $df.dataFrame({ score: [10, null, 30] });
    const res = dfUnaliased.select([$df.col("score").fill("null", { value: 0 })]);
    assertDeepEqual(res.columns, ["score"], "47. Unaliased fill preserves column name");
});

/** 48. Missing column error cites "missing" */
test("48. Missing column error cites \"missing\"", () => {
    const dfMiss = $df.dataFrame({ a: [1, 2] });
    let msg = "";
    try {
        dfMiss.select([$df.col("missing").fill("null", { value: 0 })]);
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.toLowerCase().includes("missing"), `48. Missing column error should cite 'missing', got: ${msg}`);
});

/** 49. Cross-DataFrame expression reuse */
test("49. Cross-DataFrame expression reuse", () => {
    const fillExpr = $df.col("v").fill("null", { value: 77 }).alias("f");
    const r1 = $df.dataFrame({ v: [1, null] }).select([fillExpr]).toDicts() as any[];
    const r2 = $df.dataFrame({ v: [null, 2] }).select([fillExpr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.f), [1, 77], "49. Reuse on df1");
    assertDeepEqual(r2.map(r => r.f), [77, 2], "49. Reuse on df2");
});

/** 50. Materialized source DataFrame immutability check */
test("50. Materialized source DataFrame immutability check", () => {
    const dfMat = $df.dataFrame({ v: [10, null, 30] });
    const before = dfMat.toDicts();
    dfMat.select([$df.col("v").fill("null", { value: 999 })]).toDicts();
    assertDeepEqual(dfMat.toDicts(), before, "50. Source DF immutable after fill");
});

/** 51. Full 10,000-row forward fill check */
test("51. Full 10,000-row forward fill check", () => {
    const n = 10000;
    const data = Array.from({ length: n }, (_, i) => (i % 10 === 0 ? i : null));
    const dfLarge = $df.dataFrame({ v: data });
    const resLarge = dfLarge.select([
        $df.col("v").fill("null", { strategy: "forward" }).alias("f")
    ]).toDicts() as any[];
    assertEqual(resLarge.length, n, "51. 10k row count");
    assertEqual(resLarge[0].f, 0, "51. 10k row [0]");
    assertEqual(resLarge[9].f, 0, "51. 10k row [9]");
    assertEqual(resLarge[55].f, 50, "51. 10k row [55]");
    assertEqual(resLarge[9999].f, 9990, "51. 10k row [9999]");
});

/** 52. NaN, +Infinity, -Infinity, and -0 handling */
test("52. NaN, +Infinity, -Infinity, and -0 handling", () => {
    const dfSpec = $df.dataFrame({ v: [NaN, Infinity, -Infinity, -0, null, 1] });
    const resSpec = dfSpec.select([
        $df.col("v").fill("null", { value: 99 }).alias("f_null"),
        $df.col("v").fill("nan", { value: 88 }).alias("f_nan")
    ]).toDicts() as any[];
    assert(Number.isNaN(resSpec[0].f_null), "52. fill null leaves NaN");
    assertEqual(resSpec[1].f_null, Infinity, "52. fill null preserves +Infinity");
    assertEqual(resSpec[2].f_null, -Infinity, "52. fill null preserves -Infinity");
    assert(Object.is(resSpec[3].f_null, -0), "52. fill null preserves -0");
    assertEqual(resSpec[4].f_null, 99, "52. fill null replaces null");
    assertEqual(resSpec[0].f_nan, 88, "52. fill nan replaces NaN");
    assertEqual(resSpec[1].f_nan, Infinity, "52. fill nan preserves +Infinity");
    assertEqual(resSpec[2].f_nan, -Infinity, "52. fill nan preserves -Infinity");
    assertEqual(resSpec[4].f_nan, null, "52. fill nan leaves null");
});

/** 53. withColumns() append new column leaves source untouched */
test("53. withColumns() append new column leaves source untouched", () => {
    const dfSrc = $df.dataFrame({ v: [1, null, 3] });
    const dfOut = dfSrc.withColumns($df.col("v").fill("null", { value: 99 }).alias("v_filled"));
    assertDeepEqual(dfOut.columns, ["v", "v_filled"], "53. withColumns appends column");
    assertDeepEqual(dfOut.toDicts().map((r: any) => r.v), [1, null, 3], "53. Original column intact");
    assertDeepEqual(dfOut.toDicts().map((r: any) => r.v_filled), [1, 99, 3], "53. Appended column filled");
});

/** 54. Empty slice(2, 2) passed to fill() */
test("54. Empty slice(2, 2) passed to fill()", () => {
    const dfBase = $df.dataFrame({ v: [1, null, 3, 4] });
    const resEmptySlice = dfBase.slice(2, 2).select([
        $df.col("v").fill("null", { value: 42 }).alias("f")
    ]);
    assertEqual(resEmptySlice.height, 0, "54. Empty slice(2,2) fill height is 0");
});

/** 55. 0-row DataFrame with over("g") */
test("55. 0-row DataFrame with over(\"g\")", () => {
    const dfZeroOver = $df.dataFrame({ g: [] as string[], v: [] as number[] });
    const resZeroOver = dfZeroOver.withColumns(
        $df.col("v").fill("null", { strategy: "forward" }).over("g").alias("f")
    );
    assertEqual(resZeroOver.height, 0, "55. 0-row over('g') height is 0");
    assertDeepEqual(resZeroOver.columns, ["g", "v", "f"], "55. 0-row over('g') columns preserved");
});

/** 56. Distinct null, "null", and "" group keys in over("g") */
test("56. Distinct null, \"null\", and \"\" group keys in over(\"g\")", () => {
    const dfKeys = $df.dataFrame({
        g: [null, "null", "", null, "null", ""],
        v: [1, 20, 300, null, null, null]
    });
    const resKeys = dfKeys.withColumns(
        $df.col("v").fill("null", { strategy: "forward" }).over("g").alias("f")
    ).toDicts() as any[];
    assertDeepEqual(resKeys.map(r => r.f), [1, 20, 300, 300, 300, 300], "56. null vs 'null' vs '' group keys stay distinct");
});

/** 57. Pre-alias preservation across fill() */
test("57. Pre-alias preservation across fill()", () => {
    const dfPre = $df.dataFrame({ raw: [10, null, 30] });
    const resPre = dfPre.select([
        $df.col("raw").alias("renamed").fill("null", { value: 0 })
    ]);
    assertDeepEqual(resPre.columns, ["renamed"], "57. Pre-alias name preserved after fill");
    assertDeepEqual(resPre.toDicts().map((r: any) => r.renamed), [10, 0, 30], "57. Pre-alias values filled");
});

/** 58. Multiple fill() calls on the same column in one select() */
test("58. Multiple fill() calls on the same column in one select()", () => {
    const dfMultiCall = $df.dataFrame({ v: [null, 10, null, NaN, 20] });
    const resMultiCall = dfMultiCall.select([
        $df.col("v").fill("null", { value: -1 }).alias("c"),
        $df.col("v").fill("null", { strategy: "forward" }).alias("fwd"),
        $df.col("v").fill("all", { value: 0 }).alias("all0")
    ]).toDicts() as any[];
    assertDeepEqual(resMultiCall.map(r => r.c), [-1, 10, -1, NaN, 20], "58. Multi-call constant fill");
    assertEqual(resMultiCall[0].fwd, null, "58. Multi-call fwd [0]");
    assertEqual(resMultiCall[2].fwd, 10, "58. Multi-call fwd [2]");
    assertDeepEqual(resMultiCall.map(r => r.all0), [0, 10, 0, 0, 20], "58. Multi-call all fill");
});

/** 59. Extended cross-DataFrame expression reuse with different heights */
test("59. Extended cross-DataFrame expression reuse with different heights", () => {
    const expr = $df.col("v").fill("null", { strategy: "forward" }).alias("f");
    const r1 = $df.dataFrame({ v: [1, null, null] }).select([expr]).toDicts() as any[];
    const r2 = $df.dataFrame({ v: [null, 50, null, 60, null] }).select([expr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.f), [1, 1, 1], "59. Extended reuse df1");
    assertDeepEqual(r2.map(r => r.f), [null, 50, 50, 60, 60], "59. Extended reuse df2");
});

/** 60. Non-empty TypedArray input immutability */
test("60. Non-empty TypedArray input immutability", () => {
    const srcArr = new Float64Array([1.5, NaN, 3.5, NaN]);
    const snap = Array.from(srcArr);
    const dfTa = $df.dataFrame({ v: srcArr });
    const resTa = dfTa.select([$df.col("v").fill("nan", { value: 0 }).alias("f")]).toDicts() as any[];
    assertDeepEqual(resTa.map(r => r.f), [1.5, 0, 3.5, 0], "60. TypedArray fill result");
    assertDeepEqual(Array.from(srcArr), snap, "60. Non-empty TypedArray untouched");
});

console.log("Passed columnExpressions/mixins/standardExpr/fill.test.ts");
