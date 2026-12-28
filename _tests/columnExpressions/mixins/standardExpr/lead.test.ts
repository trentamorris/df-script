import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/lead.test.ts...");

const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);

/** 1. Basic lead(1) */
test("1. Basic lead(1)", () => {
    const res = df.select([$df.col("val").lead(1).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [20, 30, null], "lead(1) failed");
});

/** 2. Custom fillValue (named option) */
test("2. Custom fillValue (named option)", () => {
    const resOpt = df.select([$df.col("val").lead(1, { fillValue: -999 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resOpt.map(r => r.l), [20, 30, -999], "lead(1, { fillValue }) failed");
});

/** 3. Negative offset (equivalent to lag) */
test("3. Negative offset (equivalent to lag)", () => {
    const resNeg = df.select([$df.col("val").lead(-1, { fillValue: -999 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resNeg.map(r => r.l), [-999, 10, 20], "lead(-1) failed");
});

/** 4. Zero offset (identity) */
test("4. Zero offset (identity)", () => {
    const resZero = df.select([$df.col("val").lead(0).alias("l")]).toDicts() as any[];
    assertDeepEqual(resZero.map(r => r.l), [10, 20, 30], "lead(0) failed");
});

/** 5. Offset >= length */
test("5. Offset >= length", () => {
    const resBeyondPos = df.select([$df.col("val").lead(5, { fillValue: "N/A" }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resBeyondPos.map(r => r.l), ["N/A", "N/A", "N/A"], "lead(5) beyond positive failed");
});

/** 6. Negative offset <= -length */
test("6. Negative offset <= -length", () => {
    const resBeyondNeg = df.select([$df.col("val").lead(-5, { fillValue: "N/A" }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resBeyondNeg.map(r => r.l), ["N/A", "N/A", "N/A"], "lead(-5) beyond negative failed");
});

/** 7. Partitioning with .over("group") */
test("7. Partitioning with .over(\"group\")", () => {
    const dfGrouped = $df.dataFrame([
        { group: "A", val: 1 },
        { group: "A", val: 2 },
        { group: "B", val: 3 },
        { group: "B", val: 4 }
    ]);
    const resOver = dfGrouped.withColumns($df.col("val").lead(1, { fillValue: -1 }).over("group").alias("l")).toDicts() as any[];
    assertDeepEqual(resOver.map(r => r.l), [2, -1, 4, -1], "lead with .over() failed");
});

/** 8. Empty DataFrame */
test("8. Empty DataFrame", () => {
    const emptyDf = $df.dataFrame([] as { val: number }[]);
    const resEmpty = emptyDf.select([$df.col("val").lead(1).alias("l")]).toDicts() as any[];
    assertEqual(resEmpty.length, 0, "lead empty DataFrame failed");
});

/** 9. Default offset (omitted argument defaults to 1) */
test("9. Default offset (omitted argument defaults to 1)", () => {
    const res = df.select([$df.col("val").lead().alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [20, 30, null], "lead() default offset failed");
});

/** 10. Single-row DataFrame */
test("10. Single-row DataFrame", () => {
    const singleDf = $df.dataFrame([{ val: 42 }]);
    const res1 = singleDf.select([$df.col("val").lead(1).alias("l")]).toDicts() as any[];
    const res0 = singleDf.select([$df.col("val").lead(0).alias("l")]).toDicts() as any[];
    const resFill = singleDf.select([$df.col("val").lead(1, { fillValue: 0 }).alias("l")]).toDicts() as any[];
    assertEqual(res1[0].l, null, "lead single-row DataFrame failed (lead(1))");
    assertEqual(res0[0].l, 42, "lead single-row DataFrame failed (lead(0))");
    assertEqual(resFill[0].l, 0, "lead single-row DataFrame failed (lead(1, { fillValue: 0 }))");
});

/** 11. Exact boundary offset === length and offset === -length */
test("11. Exact boundary offset === length and offset === -length", () => {
    const resPos = df.select([$df.col("val").lead(3, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const resNeg = df.select([$df.col("val").lead(-3, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assert(!resPos.some(r => r.l !== -1) && !resNeg.some(r => r.l !== -1), "lead exact boundary offset failed");
});

/** 12. Falsy fillValues (0, false, "") and explicit undefined/null fillValue */
test("12. Falsy fillValues (0, false, \"\") and explicit undefined/null fillValue", () => {
    const boolDf = $df.dataFrame([{ val: true }, { val: true }]);
    const strDf = $df.dataFrame([{ val: "a" }, { val: "b" }]);
    const rZero = df.select([$df.col("val").lead(1, { fillValue: 0 }).alias("l")]).toDicts() as any[];
    const rFalse = boolDf.select([$df.col("val").lead(1, { fillValue: false }).alias("l")]).toDicts() as any[];
    const rEmptyStr = strDf.select([$df.col("val").lead(1, { fillValue: "" }).alias("l")]).toDicts() as any[];
    const rUndef = df.select([$df.col("val").lead(1, { fillValue: undefined }).alias("l")]).toDicts() as any[];
    const rNull = df.select([$df.col("val").lead(1, { fillValue: null }).alias("l")]).toDicts() as any[];
    assertEqual(rZero[2].l, 0, "lead falsy fillValue 0 failed");
    assertEqual(rFalse[1].l, false, "lead falsy fillValue false failed");
    assertEqual(rEmptyStr[1].l, "", "lead falsy fillValue empty string failed");
    assertEqual(rUndef[2].l, null, "lead undefined fillValue failed");
    assertEqual(rNull[2].l, null, "lead null fillValue failed");
});

/** 13. Non-integer, NaN, Infinity, -Infinity offsets fall back to fillValue */
test("13. Non-integer, NaN, Infinity, -Infinity offsets fall back to fillValue", () => {
    const rFloat = df.select([$df.col("val").lead(1.5, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const rNaN = df.select([$df.col("val").lead(NaN, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const rInf = df.select([$df.col("val").lead(Infinity, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const rNegInf = df.select([$df.col("val").lead(-Infinity, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assert(!rFloat.some(r => r.l !== -1), "lead non-integer offset failed");
    assert(!rNaN.some(r => r.l !== -1), "lead NaN offset failed");
    assert(!rInf.some(r => r.l !== -1), "lead Infinity offset failed");
    assert(!rNegInf.some(r => r.l !== -1), "lead -Infinity offset failed");
});

/** 14. Null, undefined, NaN, Infinity, -Infinity values inside column */
test("14. Null, undefined, NaN, Infinity, -Infinity values inside column", () => {
    const specialDf = $df.dataFrame([
        { val: 1 },
        { val: null },
        { val: undefined },
        { val: NaN },
        { val: Infinity },
        { val: -Infinity }
    ]);
    const res = specialDf.select([$df.col("val").lead(1, { fillValue: -9 }).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null, "lead special value [0] failed");
    assertEqual(res[1].l, null, "lead special value [1] failed");
    assert(Number.isNaN(res[2].l), "lead special value [2] should be NaN");
    assertEqual(res[3].l, Infinity, "lead special value [3] failed");
    assertEqual(res[4].l, -Infinity, "lead special value [4] failed");
    assertEqual(res[5].l, -9, "lead special value [5] failed");
});

/** 15. Non-numeric column types and object/Date fillValues */
test("15. Non-numeric column types and object/Date fillValues", () => {
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const d2 = new Date("2025-01-02T00:00:00.000Z");
    const dFill = new Date("1970-01-01T00:00:00.000Z");
    const typedDf = $df.dataFrame([
        { s: "a", b: true, d: d1, o: { id: 1 } },
        { s: "b", b: false, d: d2, o: { id: 2 } }
    ]);
    const objFill = { id: 0 };
    const res = typedDf.select([
        $df.col("s").lead(1, { fillValue: "END" }).alias("s2"),
        $df.col("b").lead(1, { fillValue: false }).alias("b2"),
        $df.col("d").lead(1, { fillValue: dFill }).alias("d2"),
        $df.col("o").lead(1, { fillValue: objFill }).alias("o2")
    ]).toDicts() as any[];
    assertEqual(res[0].s2, "b", "lead string [0] failed");
    assertEqual(res[1].s2, "END", "lead string [1] failed");
    assertEqual(res[0].b2, false, "lead bool [0] failed");
    assertEqual(res[1].b2, false, "lead bool [1] failed");
    assertEqual(res[0].d2.getTime(), d2.getTime(), "lead Date [0] failed");
    assertEqual(res[1].d2.getTime(), dFill.getTime(), "lead Date [1] failed");
    assertEqual(res[0].o2.id, 2, "lead object [0] failed");
    assertEqual(res[1].o2.id, 0, "lead object [1] failed");
});

/** 16. Interleaved groups and single-row group with .over() */
test("16. Interleaved groups and single-row group with .over()", () => {
    const interleaved = $df.dataFrame([
        { g: "A", v: 10 },
        { g: "B", v: 100 },
        { g: "A", v: 20 },
        { g: "C", v: 999 },
        { g: "B", v: 200 },
        { g: "A", v: 30 }
    ]);
    const res = interleaved
        .withColumns($df.col("v").lead(1, { fillValue: -1 }).over("g").alias("next"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.next), [20, 200, 30, -1, -1, -1], "lead interleaved .over() failed");
});

/** 17. Chaining lead expressions via withColumns and arithmetic with lead */
test("17. Chaining lead expressions via withColumns and arithmetic with lead", () => {
    const res = df
        .withColumns($df.col("val").lead(1).alias("lead1"))
        .select([
            $df.col("lead1").lead(1).alias("lead2"),
            $df.col("val").lead(1).sub($df.col("val")).alias("diff")
        ])
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.lead2), [30, null, null], "lead chaining lead2 failed");
    assertDeepEqual(res.map(r => r.diff), [10, 10, null], "lead arithmetic diff failed");
});

// 18. Negative zero (-0) offset behaves as identity
{
    const res = df.select([$df.col("val").lead(-0, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [10, 20, 30], "lead(-0) failed");
}

// 19. Positive zero (+0) offset behaves as identity
{
    const res = df.select([$df.col("val").lead(+0, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [10, 20, 30], "lead(+0) failed");
}

// 20. Negative zero (-0) column value preserved
{
    const negZeroDf = $df.dataFrame([{ val: 1 }, { val: -0 }, { val: 2 }]);
    const res = negZeroDf.select([$df.col("val").lead(1, { fillValue: 99 }).alias("l")]).toDicts() as any[];
    assert(Object.is(res[0].l, -0), "lead should preserve -0 column value");
    assertEqual(res[1].l, 2, "lead after -0 failed");
    assertEqual(res[2].l, 99, "lead fillValue after -0 failed");
}

// 21. Negative fractional offset (-1.5) falls back to fillValue
{
    const res = df.select([$df.col("val").lead(-1.5, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lead(-1.5) failed");
}

// 22. Negative Infinity offset falls back to fillValue
{
    const res = df.select([$df.col("val").lead(-Infinity, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lead(-Infinity) failed");
}

// 23. Number.MAX_SAFE_INTEGER offset falls back to fillValue
{
    const res = df.select([$df.col("val").lead(Number.MAX_SAFE_INTEGER, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lead(MAX_SAFE_INTEGER) failed");
}

// 24. Number.MIN_SAFE_INTEGER offset falls back to fillValue
{
    const res = df.select([$df.col("val").lead(Number.MIN_SAFE_INTEGER, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lead(MIN_SAFE_INTEGER) failed");
}

// 25. Offset strictly greater than length fills all rows with fillValue
{
    const res = df.select([$df.col("val").lead(10, { fillValue: -7 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-7, -7, -7], "lead(10) > length failed");
}

// 26. Offset strictly less than -length fills all rows with fillValue
{
    const res = df.select([$df.col("val").lead(-10, { fillValue: -7 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-7, -7, -7], "lead(-10) < -length failed");
}

// 27. Empty DataFrame with non-null fillValue returns empty result
{
    const emptyDf = $df.dataFrame([] as { val: number }[]);
    const res = emptyDf.select([$df.col("val").lead(1, { fillValue: -999 }).alias("l")]).toDicts() as any[];
    assertEqual(res.length, 0, "lead empty DataFrame with fillValue failed");
}

// 28. All-null column with fillValue preserves nulls in bounds and fills out of bounds
{
    const allNullDf = $df.dataFrame([{ val: null }, { val: null }, { val: null }]);
    const res = allNullDf.select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [null, null, -1], "lead all-null column failed");
}

// 29. All-NaN column with fillValue preserves NaN in bounds and fills out of bounds
{
    const allNaNDf = $df.dataFrame([{ val: NaN }, { val: NaN }, { val: NaN }]);
    const res = allNaNDf.select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), "lead all-NaN [0] should be NaN");
    assert(Number.isNaN(res[1].l), "lead all-NaN [1] should be NaN");
    assertEqual(res[2].l, -1, "lead all-NaN [2] should be fillValue");
}

// 30. withColumns immutability (original DataFrame is unchanged)
{
    const original = df.toDicts() as any[];
    df.withColumns($df.col("val").lead(1, { fillValue: -1 }).alias("next"));
    const after = df.toDicts() as any[];
    assertDeepEqual(after, original, "withColumns(lead) should not mutate original DataFrame");
    assertEqual("next" in after[0], false, "original DataFrame should not contain new column");
}

// 31. Multiple .lead() calls in the same select()
{
    const res = df.select([
        $df.col("val").lead(1, { fillValue: -1 }).alias("l1"),
        $df.col("val").lead(2, { fillValue: -2 }).alias("l2"),
        $df.col("val").lead(-1, { fillValue: -3 }).alias("lm1")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l1), [20, 30, -1], "multiple lead l1 failed");
    assertDeepEqual(res.map(r => r.l2), [30, -2, -2], "multiple lead l2 failed");
    assertDeepEqual(res.map(r => r.lm1), [-3, 10, 20], "multiple lead lm1 failed");
}

// 32. .over() with single-element groups
{
    const singleGroups = $df.dataFrame([
        { g: "X", v: 1 },
        { g: "Y", v: 2 },
        { g: "Z", v: 3 }
    ]);
    const res = singleGroups
        .withColumns($df.col("v").lead(1, { fillValue: -1 }).over("g").alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lead .over() single-element groups failed");
}

// 33. .over() with an all-null group
{
    const nullGroupDf = $df.dataFrame([
        { g: "A", v: null },
        { g: "A", v: null },
        { g: "B", v: 5 },
        { g: "B", v: 6 }
    ]);
    const res = nullGroupDf
        .withColumns($df.col("v").lead(1, { fillValue: -1 }).over("g").alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [null, -1, 6, -1], "lead .over() all-null group failed");
}

// 34. .over() with offset > groupSize
{
    const groupedDf = $df.dataFrame([
        { g: "A", v: 1 },
        { g: "A", v: 2 },
        { g: "B", v: 3 },
        { g: "B", v: 4 }
    ]);
    const res = groupedDf
        .withColumns($df.col("v").lead(3, { fillValue: -1 }).over("g").alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1, -1], "lead .over() offset > groupSize failed");
}

// 35. Large dataset (10,000 rows) with lead(5000) boundary check
{
    const rows = Array.from({ length: 10000 }, (_, i) => ({ val: i }));
    const bigDf = $df.dataFrame(rows);
    const res = bigDf.select([$df.col("val").lead(5000, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertEqual(res.length, 10000, "lead(5000) large dataset length failed");
    assertEqual(res[0].l, 5000, "lead(5000) large dataset [0] failed");
    assertEqual(res[4999].l, 9999, "lead(5000) large dataset [4999] failed");
    assertEqual(res[5000].l, -1, "lead(5000) large dataset [5000] boundary failed");
    assertEqual(res[9999].l, -1, "lead(5000) large dataset [9999] failed");
}

// 36. Large dataset (10,000 rows) with lead(1) first/middle/last spot checks
{
    const rows = Array.from({ length: 10000 }, (_, i) => ({ val: i }));
    const bigDf = $df.dataFrame(rows);
    const res = bigDf.select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 1, "lead(1) large dataset first failed");
    assertEqual(res[5000].l, 5001, "lead(1) large dataset middle failed");
    assertEqual(res[9998].l, 9999, "lead(1) large dataset second-to-last failed");
    assertEqual(res[9999].l, -1, "lead(1) large dataset last failed");
}

// 37. Inverse symmetry with lag: lead(k) vs lag(-k)
{
    const resLeadPos = df.select([$df.col("val").lead(1, { fillValue: -5 }).alias("l")]).toDicts() as any[];
    const resLagNeg = df.select([$df.col("val").lag(-1, { fillValue: -5 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resLeadPos.map(r => r.l), resLagNeg.map(r => r.l), "lead(1) should equal lag(-1)");
    const resLeadNeg = df.select([$df.col("val").lead(-1, { fillValue: -5 }).alias("l")]).toDicts() as any[];
    const resLagPos = df.select([$df.col("val").lag(1, { fillValue: -5 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resLeadNeg.map(r => r.l), resLagPos.map(r => r.l), "lead(-1) should equal lag(1)");
}

// 38. Re-evaluating the exact same lead expression twice yields identical results (idempotency)
{
    const expr = $df.col("val").lead(1, { fillValue: -1 }).alias("l");
    const first = df.select([expr]).toDicts() as any[];
    const second = df.select([expr]).toDicts() as any[];
    assertDeepEqual(first, second, "re-evaluating same lead expression should be idempotent");
}

// 39. Multi-column .over(["g1", "g2"]) with interleaved keys
{
    const multiDf = $df.dataFrame([
        { g1: "A", g2: 1, v: 10 },
        { g1: "A", g2: 2, v: 100 },
        { g1: "B", g2: 1, v: 1000 },
        { g1: "A", g2: 1, v: 20 },
        { g1: "A", g2: 2, v: 200 },
        { g1: "B", g2: 1, v: 2000 }
    ]);
    const res = multiDf
        .withColumns($df.col("v").lead(1, { fillValue: -1 }).over(["g1", "g2"]).alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [20, 200, 2000, -1, -1, -1], "lead multi-column .over() failed");
}

// 40. .over("g") where group key is null
{
    const nullKeyDf = $df.dataFrame([
        { g: null, v: 1 },
        { g: "A", v: 10 },
        { g: null, v: 2 },
        { g: "A", v: 20 }
    ]);
    const res = nullKeyDf
        .withColumns($df.col("v").lead(1, { fillValue: -1 }).over("g").alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [2, 20, -1, -1], "lead .over() null group key failed");
}

// 41. .over("g") where group key is "__proto__"
{
    const protoKeyDf = $df.dataFrame([
        { g: "__proto__", v: 1 },
        { g: "other", v: 10 },
        { g: "__proto__", v: 2 },
        { g: "other", v: 20 }
    ]);
    const res = protoKeyDf
        .withColumns($df.col("v").lead(1, { fillValue: -1 }).over("g").alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [2, 20, -1, -1], "lead .over() __proto__ group key failed");
}

// 42. .over("g") where group key is "" (empty string)
{
    const emptyKeyDf = $df.dataFrame([
        { g: "", v: 1 },
        { g: "A", v: 10 },
        { g: "", v: 2 },
        { g: "A", v: 20 }
    ]);
    const res = emptyKeyDf
        .withColumns($df.col("v").lead(1, { fillValue: -1 }).over("g").alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [2, 20, -1, -1], "lead .over() empty string group key failed");
}

// 43. lead(1) with filter() applied before select()
{
    const filteredDf = $df.dataFrame([
        { val: 1, keep: true },
        { val: 2, keep: false },
        { val: 3, keep: true },
        { val: 4, keep: true }
    ]);
    const res = filteredDf
        .filter($df.col("keep").eq(true))
        .select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")])
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [3, 4, -1], "lead(1) after filter() failed");
}

// 44. lead(1) on a reversed DataFrame (respects current row order)
{
    const ascDf = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const resAsc = ascDf.select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resAsc.map(r => r.l), [20, 30, -1], "lead(1) on ascending DataFrame failed");
    const revDf = $df.dataFrame([{ val: 30 }, { val: 20 }, { val: 10 }]);
    const resRev = revDf.select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resRev.map(r => r.l), [20, 10, -1], "lead(1) on reversed DataFrame failed");
}

// 45. lead(1) on a DataFrame with undefined gaps
{
    const undefDf = $df.dataFrame([{ val: 1 }, { val: undefined }, { val: 3 }, { val: undefined }]);
    const res = undefDf.select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null, "lead(1) undefined gap [0] failed");
    assertEqual(res[1].l, 3, "lead(1) undefined gap [1] failed");
    assertEqual(res[2].l, null, "lead(1) undefined gap [2] failed");
    assertEqual(res[3].l, -1, "lead(1) undefined gap [3] failed");
}

// 46. lead(1) preserving BigInt values
{
    const bigIntDf = $df.dataFrame([{ val: 1n }, { val: 2n }, { val: 3n }]);
    const res = bigIntDf.select([$df.col("val").lead(1, { fillValue: 0n }).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 2n, "lead(1) BigInt [0] failed");
    assertEqual(res[1].l, 3n, "lead(1) BigInt [1] failed");
    assertEqual(res[2].l, 0n, "lead(1) BigInt [2] fillValue failed");
}

// 47. lead(1) with alias() keeping original column name intact when using withColumns
{
    const res = df.withColumns($df.col("val").lead(1, { fillValue: -1 }).alias("nextVal")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.val), [10, 20, 30], "withColumns(lead.alias) original column altered");
    assertDeepEqual(res.map(r => r.nextVal), [20, 30, -1], "withColumns(lead.alias) aliased column failed");
}

// 48. lead(2) with fillValue = -0 preserving -0 (Object.is)
{
    const res = df.select([$df.col("val").lead(2, { fillValue: -0 }).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 30, "lead(2) -0 fillValue [0] failed");
    assert(Object.is(res[1].l, -0), "lead(2) should preserve -0 fillValue at [1]");
    assert(Object.is(res[2].l, -0), "lead(2) should preserve -0 fillValue at [2]");
}

// 49. -Infinity survives in output when shifted by lead(1)
{
    const dfInf = $df.dataFrame({ val: [5, Infinity, -Infinity, 0] });
    const res = dfInf.select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Infinity, "lead(1) must preserve Infinity");
    assertEqual(res[1].l, -Infinity, "lead(1) must preserve -Infinity");
    assertEqual(res[2].l, 0, "lead(1) -Infinity fixture index 2");
    assertEqual(res[3].l, -1, "lead(1) -Infinity fixture index 3");
}

// 50. Predicate pushdown: filter() AFTER withColumns(lead()) must not alter lead values
{
    const dfPost = $df.dataFrame([
        { val: 10, keep: true },
        { val: 20, keep: true },
        { val: 30, keep: false },
    ]);
    const res = dfPost
        .withColumns($df.col("val").lead(1, { fillValue: -1 }).alias("l"))
        .filter($df.col("keep").eq(true))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [20, 30], "filter after lead altered shifted values");
}

// 51. Chained lead(1).lead(1) shifts twice
{
    const res = df.select([$df.col("val").lead(1).lead(1).alias("l2")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l2), [30, null, null], "chained lead(1).lead(1)");
}

// 52. Chained lead(1).lag(1) does not resurrect shifted-out value
{
    const res = df.select([$df.col("val").lead(1).lag(1).alias("rt")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.rt), [null, 20, 30], "lead(1).lag(1) should drop last row");
}

// 53. lead() called on computed expression .mul(2)
{
    const res = df.select([$df.col("val").mul(2).lead(1, { fillValue: 0 }).alias("exprLead")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.exprLead), [40, 60, 0], "lead on computed expression");
}

// 54. Uneven group sizes hit exact offset === group.length (with default null fill)
{
    const dfUneven = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "B", val: 10 },
        { g: "B", val: 20 },
        { g: "C", val: 100 },
        { g: "C", val: 200 },
        { g: "C", val: 300 },
        { g: "C", val: 400 },
    ]);
    const res = dfUneven.withColumns($df.col("val").lead(2).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.l),
        [null, null, null, 300, 400, null, null],
        "lead(2).over() uneven group sizes"
    );
}

// 55. Multiple .over() partitions with different keys + unpartitioned lead in same select
{
    const dfMultiOver = $df.dataFrame([
        { g1: "A", g2: "X", val: 1 },
        { g1: "B", g2: "X", val: 2 },
        { g1: "A", g2: "Y", val: 3 },
        { g1: "B", g2: "Y", val: 4 },
    ]);
    const res = dfMultiOver.select([
        $df.col("val").lead(1, { fillValue: -1 }).alias("plain"),
        $df.col("val").lead(1, { fillValue: -1 }).over("g1").alias("byG1"),
        $df.col("val").lead(1, { fillValue: -1 }).over("g2").alias("byG2"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.plain), [2, 3, 4, -1], "unpartitioned alongside over()");
    assertDeepEqual(res.map(r => r.byG1), [3, 4, -1, -1], "over(g1)");
    assertDeepEqual(res.map(r => r.byG2), [2, -1, 4, -1], "over(g2)");
}

// 56. Fractional (<1) and 32-bit wrap offsets fill all with fillValue
{
    for (const off of [0.5, -0.5, 2 ** 32, -(2 ** 32), 1e20]) {
        const res = df.select([$df.col("val").lead(off, { fillValue: -1 }).alias("l")]).toDicts() as any[];
        assertDeepEqual(res.map(r => r.l), [-1, -1, -1], `lead(${off}) should fill all`);
    }
}

// 57. Composite .over() key delimiter collision + null vs "null" collision
{
    const dfCollide = $df.dataFrame([
        { a: "x|y", b: "z", val: 1 },
        { a: "x", b: "y|z", val: 2 },
        { a: "x|y", b: "z", val: 3 },
        { a: null as string | null, b: "k", val: 10 },
        { a: "null", b: "k", val: 20 },
    ]);
    const res = dfCollide
        .withColumns($df.col("val").lead(1, { fillValue: -1 }).over(["a", "b"]).alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [3, -1, -1, -1, -1], "composite key collision");
}

// 58. Nulls inside a partitioned .over() group shift properly (not skipped/replaced)
{
    const dfGroupNulls = $df.dataFrame([
        { g: "A", val: 1 as number | null },
        { g: "A", val: null },
        { g: "A", val: 3 },
        { g: "B", val: 10 },
    ]);
    const res = dfGroupNulls
        .withColumns($df.col("val").lead(1, { fillValue: -99 }).over("g").alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [null, 3, -99, -99], "nulls inside over() group");
}

// 59. Idempotency with .over("g")
{
    const dfIdem = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "A", val: 2 },
        { g: "B", val: 10 },
        { g: "B", val: 20 },
    ]);
    const expr = $df.col("val").lead(1, { fillValue: -1 }).over("g").alias("l");
    const r1 = dfIdem.select([expr]).toDicts() as any[];
    const r2 = dfIdem.select([expr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.l), r2.map(r => r.l), "lead().over() idempotency");
}
