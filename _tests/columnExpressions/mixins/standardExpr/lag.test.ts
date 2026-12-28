import { $df } from "df-script";
import { assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/lag.test.ts...");

const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);

/** 1. Basic lag(1) */
test("1. Basic lag(1)", () => {
    const res = df.select([$df.col("val").lag(1).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [null, 10, 20], "lag(1) failed");
});

/** 2. Custom fillValue (named option) */
test("2. Custom fillValue (named option)", () => {
    const resOpt = df.select([$df.col("val").lag(1, { fillValue: -999 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resOpt.map(r => r.l), [-999, 10, 20], "lag(1, { fillValue }) failed");
});

/** 3. Negative offset (equivalent to lead) */
test("3. Negative offset (equivalent to lead)", () => {
    const resNeg = df.select([$df.col("val").lag(-1, { fillValue: -999 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resNeg.map(r => r.l), [20, 30, -999], "lag(-1) failed");
});

/** 4. Zero offset (identity) */
test("4. Zero offset (identity)", () => {
    const resZero = df.select([$df.col("val").lag(0).alias("l")]).toDicts() as any[];
    assertDeepEqual(resZero.map(r => r.l), [10, 20, 30], "lag(0) failed");
});

/** 5. Offset >= length */
test("5. Offset >= length", () => {
    const resBeyondPos = df.select([$df.col("val").lag(5, { fillValue: "N/A" }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resBeyondPos.map(r => r.l), ["N/A", "N/A", "N/A"], "lag(5) beyond positive failed");
});

/** 6. Negative offset <= -length */
test("6. Negative offset <= -length", () => {
    const resBeyondNeg = df.select([$df.col("val").lag(-5, { fillValue: "N/A" }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resBeyondNeg.map(r => r.l), ["N/A", "N/A", "N/A"], "lag(-5) beyond negative failed");
});

/** 7. Partitioning with .over("group") */
test("7. Partitioning with .over(\"group\")", () => {
    const dfGrouped = $df.dataFrame([
        { group: "A", val: 1 },
        { group: "A", val: 2 },
        { group: "B", val: 3 },
        { group: "B", val: 4 }
    ]);
    const resOver = dfGrouped.withColumns($df.col("val").lag(1, { fillValue: -1 }).over("group").alias("l")).toDicts() as any[];
    assertDeepEqual(resOver.map(r => r.l), [-1, 1, -1, 3], "lag with .over() failed");
});

/** 8. Empty DataFrame */
test("8. Empty DataFrame", () => {
    const emptyDf = $df.dataFrame([] as { val: number }[]);
    const resEmpty = emptyDf.select([$df.col("val").lag(1).alias("l")]).toDicts() as any[];
    assertEqual(resEmpty.length, 0, "lag empty DataFrame failed");
});

/** 9. Default arguments lag() */
test("9. Default arguments lag()", () => {
    const res = df.select([$df.col("val").lag().alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [null, 10, 20], "lag() default args failed");
});

/** 10. Single-row DataFrame */
test("10. Single-row DataFrame", () => {
    const single = $df.dataFrame([{ val: 42 }]);
    const res0 = single.select([$df.col("val").lag(0).alias("l")]).toDicts() as any[];
    const res1 = single.select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const resNeg1 = single.select([$df.col("val").lag(-1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertEqual(res0[0].l, 42, "lag single-row DataFrame (0) failed");
    assertEqual(res1[0].l, -1, "lag single-row DataFrame (1) failed");
    assertEqual(resNeg1[0].l, -1, "lag single-row DataFrame (-1) failed");
});

/** 11. Exact offset === length and offset === -length */
test("11. Exact offset === length and offset === -length", () => {
    const resPos = df.select([$df.col("val").lag(3, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const resNeg = df.select([$df.col("val").lag(-3, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resPos.map(r => r.l), [-1, -1, -1], "lag exact length offset (+) failed");
    assertDeepEqual(resNeg.map(r => r.l), [-1, -1, -1], "lag exact length offset (-) failed");
});

/** 12. Non-finite and non-integer offsets (NaN, Infinity, -Infinity, 1.5) */
test("12. Non-finite and non-integer offsets (NaN, Infinity, -Infinity, 1.5)", () => {
    for (const off of [NaN, Infinity, -Infinity, 1.5]) {
        const res = df.select([$df.col("val").lag(off, { fillValue: -1 }).alias("l")]).toDicts() as any[];
        assertDeepEqual(res.map(r => r.l), [-1, -1, -1], `lag(${off}) should fill all with fillValue`);
    }
});

/** 13. Falsy fillValues (0, false, "") are preserved and not coalesced to null */
test("13. Falsy fillValues (0, false, \"\") are preserved and not coalesced to null", () => {
    const res0 = df.select([$df.col("val").lag(1, { fillValue: 0 }).alias("l")]).toDicts() as any[];
    const resFalse = $df.dataFrame([{ b: true }, { b: true }])
        .select([$df.col("b").lag(1, { fillValue: false }).alias("l")]).toDicts() as any[];
    const resEmpty = $df.dataFrame([{ s: "a" }, { s: "b" }])
        .select([$df.col("s").lag(1, { fillValue: "" }).alias("l")]).toDicts() as any[];
    assertEqual(res0[0].l, 0, "lag falsy fillValue (0) failed");
    assertEqual(resFalse[0].l, false, "lag falsy fillValue (false) failed");
    assertEqual(resEmpty[0].l, "", "lag falsy fillValue ('') failed");
});

/** 14. Null vs undefined fillValue options */
test("14. Null vs undefined fillValue options", () => {
    const resNull = df.select([$df.col("val").lag(1, { fillValue: null }).alias("l")]).toDicts() as any[];
    const resUndef = df.select([$df.col("val").lag(1, { fillValue: undefined }).alias("l")]).toDicts() as any[];
    assertEqual(resNull[0].l, null, "lag null fillValue option failed");
    assertEqual(resUndef[0].l, null, "lag undefined fillValue option failed");
});

/** 15. Values containing null and undefined (normalized to null by DataFrame) are preserved */
test("15. Values containing null and undefined (normalized to null by DataFrame) are preserved", () => {
    const dfNulls = $df.dataFrame([
        { val: 1 },
        { val: null },
        { val: undefined },
        { val: 4 }
    ] as { val: number | null | undefined }[]);
    const res = dfNulls.select([$df.col("val").lag(1, { fillValue: -99 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-99, 1, null, null], "lag null/undefined values failed");
});

/** 16. Special numeric values (NaN, Infinity, -Infinity, 0) preserved */
test("16. Special numeric values (NaN, Infinity, -Infinity, 0) preserved", () => {
    const dfSpec = $df.dataFrame([
        { val: 0 },
        { val: NaN },
        { val: Infinity },
        { val: -Infinity }
    ]);
    const res = dfSpec.select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, 0, NaN, Infinity], "lag special numeric values failed");
});

/** 17. Non-numeric types (string, boolean, Date, object) and object/Date fillValue */
test("17. Non-numeric types (string, boolean, Date, object) and object/Date fillValue", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const dFill = new Date("2020-01-01T00:00:00Z");
    const dfTypes = $df.dataFrame([
        { s: "a", b: true, d: d1, o: { k: 1 } },
        { s: "b", b: false, d: new Date("2025-01-02T00:00:00Z"), o: { k: 2 } }
    ]);
    const res = dfTypes.select([
        $df.col("s").lag(1, { fillValue: "INIT" }).alias("ls"),
        $df.col("b").lag(1, { fillValue: false }).alias("lb"),
        $df.col("d").lag(1, { fillValue: dFill }).alias("ld"),
        $df.col("o").lag(1, { fillValue: { k: 0 } }).alias("lo")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.ls), ["INIT", "a"], "lag string failed");
    assertDeepEqual(res.map(r => r.lb), [false, true], "lag boolean failed");
    assertEqual(res[0].ld, dFill, "lag Date fillValue failed");
    assertEqual(res[1].ld, d1, "lag Date value failed");
    assertDeepEqual(res.map(r => r.lo.k), [0, 1], "lag object failed");
});

/** 18. Partitioned .over() with interleaved groups and single-row group */
test("18. Partitioned .over() with interleaved groups and single-row group", () => {
    const dfPart = $df.dataFrame([
        { g: "A", val: 10 },
        { g: "B", val: 100 },
        { g: "A", val: 20 },
        { g: "C", val: 999 },
        { g: "A", val: 30 }
    ]);
    const res = dfPart.withColumns($df.col("val").lag(1, { fillValue: 0 }).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [0, 0, 10, 0, 20], "lag interleaved .over() failed");
});

/** 19. Chaining: diff expression with lag */
test("19. Chaining: diff expression with lag", () => {
    const res = df.select([
        $df.col("val").sub($df.col("val").lag(1, { fillValue: 0 })).alias("diff")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.diff), [10, 10, 10], "lag diff expression failed");
});

/** 20. -0 offset behaves like +0 (identity) */
test("20. -0 offset behaves like +0 (identity)", () => {
    const res = df.select([$df.col("val").lag(-0, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [10, 20, 30], "lag(-0) should be identity");
});

/** 21. -0 column value preserved */
test("21. -0 column value preserved", () => {
    const dfNegZero = $df.dataFrame([{ val: -0 }, { val: 1 }]);
    const res = dfNegZero.select([$df.col("val").lag(1, { fillValue: 99 }).alias("l")]).toDicts() as any[];
    assertEqual(Object.is(res[1].l, -0), true, "lag should preserve -0 column value");
});

/** 22. Negative non-integer offset (-1.5) fills all with fillValue */
test("22. Negative non-integer offset (-1.5) fills all with fillValue", () => {
    const res = df.select([$df.col("val").lag(-1.5, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lag(-1.5) should fill all with fillValue");
});

/** 23. offset = -Infinity fills all with fillValue */
test("23. offset = -Infinity fills all with fillValue", () => {
    const res = df.select([$df.col("val").lag(-Infinity, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lag(-Infinity) should fill all with fillValue");
});

/** 24. offset = Number.MAX_SAFE_INTEGER fills all with fillValue */
test("24. offset = Number.MAX_SAFE_INTEGER fills all with fillValue", () => {
    const res = df.select([$df.col("val").lag(Number.MAX_SAFE_INTEGER, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lag(MAX_SAFE_INTEGER) should fill all with fillValue");
});

/** 25. offset = Number.MIN_SAFE_INTEGER fills all with fillValue */
test("25. offset = Number.MIN_SAFE_INTEGER fills all with fillValue", () => {
    const res = df.select([$df.col("val").lag(Number.MIN_SAFE_INTEGER, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lag(MIN_SAFE_INTEGER) should fill all with fillValue");
});

/** 26. offset > length fills all with fillValue */
test("26. offset > length fills all with fillValue", () => {
    const res = df.select([$df.col("val").lag(100, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lag(100) with length 3 should fill all");
});

/** 27. offset < -length fills all with fillValue */
test("27. offset < -length fills all with fillValue", () => {
    const res = df.select([$df.col("val").lag(-100, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lag(-100) with length 3 should fill all");
});

/** 28. Empty DataFrame with non-null fillValue returns 0 rows */
test("28. Empty DataFrame with non-null fillValue returns 0 rows", () => {
    const emptyDf = $df.dataFrame([] as { val: number }[]);
    const res = emptyDf.select([$df.col("val").lag(1, { fillValue: -99 }).alias("l")]).toDicts() as any[];
    assertEqual(res.length, 0, "lag empty DataFrame with fillValue should return 0 rows");
});

/** 29. All-null column with fillValue */
test("29. All-null column with fillValue", () => {
    const dfAllNull = $df.dataFrame([
        { val: null },
        { val: null },
        { val: null }
    ] as { val: number | null }[]);
    const res = dfAllNull.select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, null, null], "lag all-null column with fillValue failed");
});

/** 30. All-NaN column with fillValue */
test("30. All-NaN column with fillValue", () => {
    const dfAllNaN = $df.dataFrame([{ val: NaN }, { val: NaN }, { val: NaN }]);
    const res = dfAllNaN.select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -1, "lag all-NaN fillValue position failed");
    assertEqual(Number.isNaN(res[1].l), true, "lag all-NaN index 1 should be NaN");
    assertEqual(Number.isNaN(res[2].l), true, "lag all-NaN index 2 should be NaN");
});

/** 31. withColumns immutability (original DataFrame unchanged) */
test("31. withColumns immutability (original DataFrame unchanged)", () => {
    const orig = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }]);
    const origCols = [...orig.columns];
    const origVals = orig.toDicts().map((r: any) => r.val);
    orig.withColumns($df.col("val").lag(1, { fillValue: 0 }).alias("lagged"));
    assertDeepEqual(orig.columns, origCols, "original columns mutated by withColumns(lag)");
    assertDeepEqual(orig.toDicts().map((r: any) => r.val), origVals, "original values mutated by withColumns(lag)");
});

/** 32. Multiple .lag() calls in the same select() */
test("32. Multiple .lag() calls in the same select()", () => {
    const res = df.select([
        $df.col("val").lag(1, { fillValue: -1 }).alias("l1"),
        $df.col("val").lag(2, { fillValue: -2 }).alias("l2"),
        $df.col("val").lag(-1, { fillValue: -3 }).alias("lead1")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l1), [-1, 10, 20], "multiple lag l1 failed");
    assertDeepEqual(res.map(r => r.l2), [-2, -2, 10], "multiple lag l2 failed");
    assertDeepEqual(res.map(r => r.lead1), [20, 30, -3], "multiple lag lead1 failed");
});

/** 33. .over() with single-element groups */
test("33. .over() with single-element groups", () => {
    const dfSingle = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "B", val: 2 },
        { g: "C", val: 3 }
    ]);
    const res = dfSingle.withColumns($df.col("val").lag(1, { fillValue: -1 }).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1], "lag .over() single-element groups failed");
});

/** 34. .over() with an all-null group */
test("34. .over() with an all-null group", () => {
    const dfNullGroup = $df.dataFrame([
        { g: "A", val: null },
        { g: "A", val: null },
        { g: "B", val: 10 },
        { g: "B", val: 20 }
    ] as { g: string; val: number | null }[]);
    const res = dfNullGroup.withColumns($df.col("val").lag(1, { fillValue: -1 }).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, null, -1, 10], "lag .over() all-null group failed");
});

/** 35. .over() with offset > groupSize */
test("35. .over() with offset > groupSize", () => {
    const dfGroup = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "A", val: 2 },
        { g: "B", val: 3 },
        { g: "B", val: 4 }
    ]);
    const res = dfGroup.withColumns($df.col("val").lag(5, { fillValue: -9 }).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-9, -9, -9, -9], "lag .over() offset > groupSize failed");
});

/** 36. .over() with negative offset */
test("36. .over() with negative offset", () => {
    const dfGroup = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "A", val: 2 },
        { g: "B", val: 3 },
        { g: "B", val: 4 }
    ]);
    const res = dfGroup.withColumns($df.col("val").lag(-1, { fillValue: -1 }).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [2, -1, 4, -1], "lag .over() negative offset failed");
});

/** 37. fillValue = NaN is preserved */
test("37. fillValue = NaN is preserved", () => {
    const res = df.select([$df.col("val").lag(1, { fillValue: NaN }).alias("l")]).toDicts() as any[];
    assertEqual(Number.isNaN(res[0].l), true, "lag fillValue=NaN should be preserved");
    assertEqual(res[1].l, 10, "lag fillValue=NaN index 1 failed");
});

/** 38. Large dataset (10,000 rows) with lag(5000) boundary check */
test("38. Large dataset (10,000 rows) with lag(5000) boundary check", () => {
    const rows: { val: number }[] = [];
    for (let i = 0; i < 10000; i++) rows.push({ val: i });
    const bigDf = $df.dataFrame(rows);
    const res = bigDf.select([$df.col("val").lag(5000, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertEqual(res.length, 10000, "large dataset lag(5000) length mismatch");
    assertEqual(res[0].l, -1, "large dataset lag(5000) index 0 should be fillValue");
    assertEqual(res[4999].l, -1, "large dataset lag(5000) index 4999 should be fillValue");
    assertEqual(res[5000].l, 0, "large dataset lag(5000) index 5000 should be 0");
    assertEqual(res[9999].l, 4999, "large dataset lag(5000) index 9999 should be 4999");
});

/** 39. Large dataset (10,000 rows) with lag(1) first/middle/last spot checks */
test("39. Large dataset (10,000 rows) with lag(1) first/middle/last spot checks", () => {
    const rows: { val: number }[] = [];
    for (let i = 0; i < 10000; i++) rows.push({ val: i * 2 });
    const bigDf = $df.dataFrame(rows);
    const res = bigDf.select([$df.col("val").lag(1, { fillValue: -99 }).alias("l")]).toDicts() as any[];
    assertEqual(res.length, 10000, "large dataset lag(1) length mismatch");
    assertEqual(res[0].l, -99, "large dataset lag(1) first row should be fillValue");
    assertEqual(res[1].l, 0, "large dataset lag(1) second row should be 0");
    assertEqual(res[5000].l, 9998, "large dataset lag(1) middle row should be 9998");
    assertEqual(res[9999].l, 19996, "large dataset lag(1) last row should be 19996");
});

/** 40. Inverse symmetry with lead: lag(k) vs lead(-k) */
test("40. Inverse symmetry with lead: lag(k) vs lead(-k)", () => {
    const resLag1 = df.select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const resLeadNeg1 = df.select([$df.col("val").lead(-1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resLag1.map(r => r.l), resLeadNeg1.map(r => r.l), "lag(1) should equal lead(-1)");

    const resLagNeg1 = df.select([$df.col("val").lag(-1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const resLead1 = df.select([$df.col("val").lead(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resLagNeg1.map(r => r.l), resLead1.map(r => r.l), "lag(-1) should equal lead(1)");
});

/** 41. Idempotency: re-evaluating the exact same lag expression twice yields identical results */
test("41. Idempotency: re-evaluating the exact same lag expression twice yields identical results", () => {
    const expr = $df.col("val").lag(1, { fillValue: -1 }).alias("l");
    const res1 = df.select([expr]).toDicts() as any[];
    const res2 = df.select([expr]).toDicts() as any[];
    assertDeepEqual(res1.map(r => r.l), res2.map(r => r.l), "re-evaluating lag expr should be idempotent");
});

/** 42. Multi-column .over(["g1", "g2"]) with interleaved keys */
test("42. Multi-column .over([\"g1\", \"g2\"]) with interleaved keys", () => {
    const dfMulti = $df.dataFrame([
        { g1: "A", g2: 1, val: 10 },
        { g1: "A", g2: 2, val: 100 },
        { g1: "B", g2: 1, val: 1000 },
        { g1: "A", g2: 1, val: 20 },
        { g1: "A", g2: 2, val: 200 },
        { g1: "B", g2: 1, val: 2000 }
    ]);
    const res = dfMulti.withColumns($df.col("val").lag(1, { fillValue: -1 }).over(["g1", "g2"]).alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, -1, 10, 100, 1000], "lag multi-column .over() failed");
});

/** 43. .over("g") where group key is null */
test("43. .over(\"g\") where group key is null", () => {
    const dfNullKey = $df.dataFrame([
        { g: null, val: 1 },
        { g: "A", val: 10 },
        { g: null, val: 2 },
        { g: "A", val: 20 }
    ] as { g: string | null; val: number }[]);
    const res = dfNullKey.withColumns($df.col("val").lag(1, { fillValue: -1 }).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, 1, 10], "lag .over() with null group key failed");
});

/** 44. .over("g") where group key is "__proto__" */
test("44. .over(\"g\") where group key is \"__proto__\"", () => {
    const dfProtoKey = $df.dataFrame([
        { g: "__proto__", val: 1 },
        { g: "normal", val: 10 },
        { g: "__proto__", val: 2 },
        { g: "normal", val: 20 }
    ]);
    const res = dfProtoKey.withColumns($df.col("val").lag(1, { fillValue: -1 }).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, 1, 10], "lag .over() with __proto__ group key failed");
});

/** 45. .over("g") where group key is "" (empty string) */
test("45. .over(\"g\") where group key is \"\" (empty string)", () => {
    const dfEmptyKey = $df.dataFrame([
        { g: "", val: 1 },
        { g: "A", val: 10 },
        { g: "", val: 2 },
        { g: "A", val: 20 }
    ]);
    const res = dfEmptyKey.withColumns($df.col("val").lag(1, { fillValue: -1 }).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, 1, 10], "lag .over() with empty string group key failed");
});

/** 46. lag(1) with filter() applied before select() */
test("46. lag(1) with filter() applied before select()", () => {
    const dfFilter = $df.dataFrame([
        { val: 1, keep: true },
        { val: 2, keep: false },
        { val: 3, keep: true },
        { val: 4, keep: false },
        { val: 5, keep: true }
    ]);
    const res = dfFilter.filter($df.col("keep").eq(true)).select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, 1, 3], "lag(1) after filter() failed");
});

/** 47. lag(1) on a sorted/reversed DataFrame respects current row order */
test("47. lag(1) on a sorted/reversed DataFrame respects current row order", () => {
    const dfUnsorted = $df.dataFrame([{ val: 30 }, { val: 10 }, { val: 20 }]);
    const resSorted = dfUnsorted.sort({ by: "val" }).select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    const resDesc = dfUnsorted.sort({ by: "val", descending: true }).select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(resSorted.map(r => r.l), [-1, 10, 20], "lag(1) on sorted asc failed");
    assertDeepEqual(resDesc.map(r => r.l), [-1, 30, 20], "lag(1) on sorted desc failed");
});

/** 48. lag(1) on a DataFrame with sparse-like undefined gaps */
test("48. lag(1) on a DataFrame with sparse-like undefined gaps", () => {
    const dfSparse = $df.dataFrame([
        { val: 1 },
        { val: undefined },
        { val: undefined },
        { val: 4 }
    ] as { val: number | undefined }[]);
    const res = dfSparse.select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, 1, null, null], "lag(1) with undefined gaps failed");
});

/** 49. lag(1) preserving BigInt values */
test("49. lag(1) preserving BigInt values", () => {
    const dfBigInt = $df.dataFrame([
        { val: 10n },
        { val: 20n },
        { val: 9007199254740993n }
    ]);
    const res = dfBigInt.select([$df.col("val").lag(1, { fillValue: 0n }).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [0n, 10n, 20n], "lag(1) BigInt values failed");
});

/** 50. lag(1) with alias() keeping original column name intact when using withColumns */
test("50. lag(1) with alias() keeping original column name intact when using withColumns", () => {
    const res = df.withColumns($df.col("val").lag(1, { fillValue: -1 }).alias("prev_val")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.val), [10, 20, 30], "withColumns(lag().alias()) should keep original column intact");
    assertDeepEqual(res.map(r => r.prev_val), [-1, 10, 20], "withColumns(lag().alias()) should populate aliased column");
});

/** 51. lag(2) with fillValue = -0 preserving -0 (Object.is) */
test("51. lag(2) with fillValue = -0 preserving -0 (Object.is)", () => {
    const res = df.select([$df.col("val").lag(2, { fillValue: -0 }).alias("l")]).toDicts() as any[];
    assertEqual(Object.is(res[0].l, -0), true, "lag(2) fillValue=-0 index 0 should preserve -0");
    assertEqual(Object.is(res[1].l, -0), true, "lag(2) fillValue=-0 index 1 should preserve -0");
    assertEqual(res[2].l, 10, "lag(2) fillValue=-0 index 2 should be 10");
});

/** 52. -Infinity survives in output when shifted by lag(1) */
test("52. -Infinity survives in output when shifted by lag(1)", () => {
    const dfInf = $df.dataFrame({ val: [0, -Infinity, Infinity, 5] });
    const res = dfInf.select([$df.col("val").lag(1, { fillValue: -1 }).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -1, "lag(1) -Infinity fixture index 0");
    assertEqual(res[1].l, 0, "lag(1) -Infinity fixture index 1");
    assertEqual(res[2].l, -Infinity, "lag(1) must preserve -Infinity");
    assertEqual(res[3].l, Infinity, "lag(1) must preserve Infinity");
});

/** 53. Predicate pushdown: filter() AFTER withColumns(lag()) must not alter lag values */
test("53. Predicate pushdown: filter() AFTER withColumns(lag()) must not alter lag values", () => {
    const dfPost = $df.dataFrame([
        { val: 10, keep: false },
        { val: 20, keep: true },
        { val: 30, keep: true },
    ]);
    const res = dfPost
        .withColumns($df.col("val").lag(1, { fillValue: -1 }).alias("l"))
        .filter($df.col("keep").eq(true))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [10, 20], "filter after lag altered shifted values");
});

/** 54. Chained lag(1).lag(1) shifts twice */
test("54. Chained lag(1).lag(1) shifts twice", () => {
    const res = df.select([$df.col("val").lag(1).lag(1).alias("l2")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l2), [null, null, 10], "chained lag(1).lag(1)");
});

/** 55. Chained lag(1).lead(1) does not resurrect shifted-out value */
test("55. Chained lag(1).lead(1) does not resurrect shifted-out value", () => {
    const res = df.select([$df.col("val").lag(1).lead(1).alias("rt")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.rt), [10, 20, null], "lag(1).lead(1) should drop row 0");
});

/** 56. lag() called on computed expression .mul(2) */
test("56. lag() called on computed expression .mul(2)", () => {
    const res = df.select([$df.col("val").mul(2).lag(1, { fillValue: 0 }).alias("exprLag")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.exprLag), [0, 20, 40], "lag on computed expression");
});

/** 57. Uneven group sizes hit exact offset === group.length (with default null fill) */
test("57. Uneven group sizes hit exact offset === group.length (with default null fill)", () => {
    const dfUneven = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "B", val: 10 },
        { g: "B", val: 20 },
        { g: "C", val: 100 },
        { g: "C", val: 200 },
        { g: "C", val: 300 },
        { g: "C", val: 400 },
    ]);
    const res = dfUneven.withColumns($df.col("val").lag(2).over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.l),
        [null, null, null, null, null, 100, 200],
        "lag(2).over() uneven group sizes"
    );
});

/** 58. Multiple .over() partitions with different keys + unpartitioned lag in same select */
test("58. Multiple .over() partitions with different keys + unpartitioned lag in same select", () => {
    const dfMultiOver = $df.dataFrame([
        { g1: "A", g2: "X", val: 1 },
        { g1: "B", g2: "X", val: 2 },
        { g1: "A", g2: "Y", val: 3 },
        { g1: "B", g2: "Y", val: 4 },
    ]);
    const res = dfMultiOver.select([
        $df.col("val").lag(1, { fillValue: -1 }).alias("plain"),
        $df.col("val").lag(1, { fillValue: -1 }).over("g1").alias("byG1"),
        $df.col("val").lag(1, { fillValue: -1 }).over("g2").alias("byG2"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.plain), [-1, 1, 2, 3], "unpartitioned alongside over()");
    assertDeepEqual(res.map(r => r.byG1), [-1, -1, 1, 2], "over(g1)");
    assertDeepEqual(res.map(r => r.byG2), [-1, 1, -1, 3], "over(g2)");
});

/** 59. Fractional (<1) and 32-bit wrap offsets fill all with fillValue */
test("59. Fractional (<1) and 32-bit wrap offsets fill all with fillValue", () => {
    for (const off of [0.5, -0.5, 2 ** 32, -(2 ** 32), 1e20]) {
        const res = df.select([$df.col("val").lag(off, { fillValue: -1 }).alias("l")]).toDicts() as any[];
        assertDeepEqual(res.map(r => r.l), [-1, -1, -1], `lag(${off}) should fill all`);
    }
});

/** 60. Composite .over() key delimiter collision + null vs "null" collision */
test("60. Composite .over() key delimiter collision + null vs \"null\" collision", () => {
    const dfCollide = $df.dataFrame([
        { a: "x|y", b: "z", val: 1 },
        { a: "x", b: "y|z", val: 2 },
        { a: "x|y", b: "z", val: 3 },
        { a: null as string | null, b: "k", val: 10 },
        { a: "null", b: "k", val: 20 },
    ]);
    const res = dfCollide
        .withColumns($df.col("val").lag(1, { fillValue: -1 }).over(["a", "b"]).alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-1, -1, 1, -1, -1], "composite key collision");
});

/** 61. Nulls inside a partitioned .over() group shift properly (not skipped/replaced) */
test("61. Nulls inside a partitioned .over() group shift properly (not skipped/replaced)", () => {
    const dfGroupNulls = $df.dataFrame([
        { g: "A", val: 1 as number | null },
        { g: "A", val: null },
        { g: "A", val: 3 },
        { g: "B", val: 10 },
    ]);
    const res = dfGroupNulls
        .withColumns($df.col("val").lag(1, { fillValue: -99 }).over("g").alias("l"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [-99, 1, null, -99], "nulls inside over() group");
});

/** 62. Idempotency with .over("g") */
test("62. Idempotency with .over(\"g\")", () => {
    const dfIdem = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "A", val: 2 },
        { g: "B", val: 10 },
        { g: "B", val: 20 },
    ]);
    const expr = $df.col("val").lag(1, { fillValue: -1 }).over("g").alias("l");
    const r1 = dfIdem.select([expr]).toDicts() as any[];
    const r2 = dfIdem.select([expr]).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.l), r2.map(r => r.l), "lag().over() idempotency");
});
