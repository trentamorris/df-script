import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/min.test.ts...");

/** 1. min basic behavior */
test("1. min basic behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 50 }, { val: 20 }]);
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 10, "min basic failed");
});

/** 2. min skips NaN and null when valid values exist */
test("2. min skips NaN and null when valid values exist", () => {
    const dfNaN = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 50 }, { val: null }, { val: 20 }]);
    const resNaN = dfNaN.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(resNaN[0].m, 10, "min with NaN and null failed");
});

/** 3. min with all NaNs returns null */
test("3. min with all NaNs returns null", () => {
    const dfAllNaN = $df.dataFrame([{ val: NaN }, { val: NaN }]);
    const resAllNaN = dfAllNaN.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(resAllNaN[0].m, null, "min with all NaNs should be null");
});

/** 4. min with NaN and null returns null */
test("4. min with NaN and null returns null", () => {
    const dfNaNAndNull = $df.dataFrame([{ val: NaN }, { val: null }]);
    const resNaNAndNull = dfNaNAndNull.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(resNaNAndNull[0].m, null, "min with NaN and null should be null");
});

/** 5. Grouped min with NaNs */
test("5. Grouped min with NaNs", () => {
    const dfGroupNaN = $df.dataFrame([
        { group: "A", val: 10 },
        { group: "A", val: NaN },
        { group: "A", val: 5 },
        { group: "B", val: NaN },
        { group: "B", val: null },
    ]);
    const resGroupNaN = dfGroupNaN.groupBy("group").agg($df.col("val").min().alias("m")).toDicts() as any[];
    const aRow = resGroupNaN.find(r => r.group === "A");
    const bRow = resGroupNaN.find(r => r.group === "B");
    assertEqual(aRow.m, 5, "grouped min with NaN failed");
    assertEqual(bRow.m, null, "grouped min with all NaN/null failed");
});

/** 6. Empty DataFrame returns null */
test("6. Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res.length, 1, "empty df min should return 1 row");
    assertEqual(res[0].m, null, "empty df min should be null");
});

/** 7. Single row with valid value */
test("7. Single row with valid value", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 42, "single row min failed");
});

/** 8. Single row with null */
test("8. Single row with null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "single null row min should be null");
});

/** 9. All null values */
test("9. All null values", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all null min should be null");
});

/** 10. All undefined values */
test("10. All undefined values", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all undefined min should be null");
});

/** 11. Mixed null, undefined, and NaN with no valid value */
test("11. Mixed null, undefined, and NaN with no valid value", () => {
    const df = $df.dataFrame({ val: [null, undefined, NaN] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "mixed null/undefined/NaN min should be null");
});

/** 12. Negative numbers */
test("12. Negative numbers", () => {
    const df = $df.dataFrame({ val: [-1, -100, -50] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -100, "negative numbers min failed");
});

/** 13. Negative zero vs positive zero */
test("13. Negative zero vs positive zero", () => {
    const df = $df.dataFrame({ val: [0, -0, 1] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assert(res[0].m === 0, "-0 vs +0 min should equal 0");
});

/** 14. Positive Infinity */
test("14. Positive Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity, Infinity] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "all Infinity min should be Infinity");
});

/** 15. Negative Infinity */
test("15. Negative Infinity", () => {
    const df = $df.dataFrame({ val: [0, -Infinity, Infinity, -1e308] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -Infinity, "-Infinity min should be -Infinity");
});

/** 16. Number.MIN_VALUE and Number.MAX_VALUE */
test("16. Number.MIN_VALUE and Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, 1, Number.MIN_VALUE] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MIN_VALUE, "MIN_VALUE vs MAX_VALUE min failed");
});

/** 17. Number.MIN_SAFE_INTEGER */
test("17. Number.MIN_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ val: [0, Number.MIN_SAFE_INTEGER, -100] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MIN_SAFE_INTEGER, "MIN_SAFE_INTEGER min failed");
});

/** 18. Trailing nulls after valid minimum */
test("18. Trailing nulls after valid minimum", () => {
    const df = $df.dataFrame({ val: [5, 10, null, null] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 5, "trailing nulls min failed");
});

/** 19. Strings including empty string */
test("19. Strings including empty string", () => {
    const df = $df.dataFrame({ val: ["b", "", "a"] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, "", "empty string should be smallest string");
});

/** 20. String case sensitivity (ASCII code-unit order) */
test("20. String case sensitivity (ASCII code-unit order)", () => {
    const df = $df.dataFrame({ val: ["a", "B", "b", "A"] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, "A", "uppercase 'A' should precede lowercase 'a'");
});

/** 21. Unicode and surrogate pairs */
test("21. Unicode and surrogate pairs", () => {
    const df = $df.dataFrame({ val: ["🚀", "z", "α", "é"] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, "z", "unicode/surrogate pair min failed");
});

/** 22. Date including epoch */
test("22. Date including epoch", () => {
    const d0 = new Date(0);
    const d1 = new Date("2020-01-01T00:00:00.000Z");
    const d2 = new Date("1999-12-31T23:59:59.999Z");
    const df = $df.dataFrame({ val: [d1, d0, d2] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m instanceof Date ? res[0].m.getTime() : res[0].m, 0, "Date epoch min failed");
});

/** 23. Date negative/bound timestamps */
test("23. Date negative/bound timestamps", () => {
    const dMin = new Date(-8640000000000000);
    const dMid = new Date("1970-01-01T00:00:00.000Z");
    const dMax = new Date(8640000000000000);
    const df = $df.dataFrame({ val: [dMax, dMin, dMid] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m instanceof Date ? res[0].m.getTime() : res[0].m, dMin.getTime(), "Date bounds min failed");
});

/** 24. Invalid Date mixed with valid Date */
test("24. Invalid Date mixed with valid Date", () => {
    const dValid = new Date("2021-06-15T00:00:00.000Z");
    const dInvalid = new Date(NaN);
    const df = $df.dataFrame({ val: [dInvalid, dValid] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m instanceof Date ? res[0].m.getTime() : res[0].m, dValid.getTime(), "Invalid Date should be skipped");
});

/** 25. BigInt 64-bit signed bounds */
test("25. BigInt 64-bit signed bounds", () => {
    const minI64 = -9223372036854775808n;
    const maxI64 = 9223372036854775807n;
    const df = $df.dataFrame({ val: [0n, maxI64, minI64] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, minI64, "BigInt 64-bit min failed");
});

/** 26. Booleans */
test("26. Booleans", () => {
    const df = $df.dataFrame({ val: [true, false, true] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, false, "boolean min with false should be false");
});

/** 27. All true booleans */
test("27. All true booleans", () => {
    const df = $df.dataFrame({ val: [true, true] });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, true, "all true boolean min should be true");
});

/** 28. TypedArray input immutability */
test("28. TypedArray input immutability", () => {
    const src = new Float64Array([30, 10, 20]);
    const copy = Array.from(src);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 10, "TypedArray min failed");
    assertDeepEqual(Array.from(src), copy, "TypedArray source was mutated");
});

/** 29. groupBy().agg() on empty DataFrame */
test("29. groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").min().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "empty groupBy min should produce 0 rows");
});

/** 30. groupBy().agg() with __proto__ group key */
test("30. groupBy().agg() with __proto__ group key", () => {
    const df = $df.dataFrame([
        { g: "__proto__", val: 5 },
        { g: "__proto__", val: 2 },
        { g: "normal", val: 10 },
    ]);
    const res = df.groupBy("g").agg($df.col("val").min().alias("m")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy __proto__ should have 2 groups");
    const protoRow = res.find(r => r.g === "__proto__");
    assertEqual(protoRow.m, 2, "groupBy __proto__ min failed");
});

/** 31. Window .over() with interleaved groups */
test("31. Window .over() with interleaved groups", () => {
    const df = $df.dataFrame([
        { g: "A", val: 10 },
        { g: "B", val: 100 },
        { g: "A", val: 3 },
        { g: "B", val: 50 },
    ]);
    const res = df.select([
        $df.col("g"),
        $df.col("val").min().over("g").alias("m"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [3, 50, 3, 50], "over() interleaved min failed");
});

/** 32. Window .over() with null group key */
test("32. Window .over() with null group key", () => {
    const df = $df.dataFrame([
        { g: null, val: 8 },
        { g: "A", val: 5 },
        { g: null, val: 2 },
        { g: "A", val: 9 },
    ]);
    const res = df.select([
        $df.col("val").min().over("g").alias("m"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [2, 5, 2, 5], "over() null key min failed");
});

/** 33. Window .over() with multiple columns */
test("33. Window .over() with multiple columns", () => {
    const df = $df.dataFrame([
        { g1: "A", g2: 1, val: 20 },
        { g1: "A", g2: 1, val: 5 },
        { g1: "A", g2: 2, val: 15 },
    ]);
    const res = df.select([
        $df.col("val").min().over(["g1", "g2"]).alias("m"),
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [5, 5, 15], "over() multi-col min failed");
});

/** 34. Predicate pushdown via filter before select */
test("34. Predicate pushdown via filter before select", () => {
    const df = $df.dataFrame({ val: [1, 10, 20, 30] });
    const res = df.filter($df.col("val").gt(5)).select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 10, "filtered min failed");
});

/** 35. Expr reuse across different DataFrame sizes */
test("35. Expr reuse across different DataFrame sizes", () => {
    const expr = $df.col("val").min().alias("m");
    const dfSmall = $df.dataFrame({ val: [5, 2] });
    const dfLarge = $df.dataFrame({ val: [100, 50, 75, 25, 10] });
    assertEqual((dfSmall.select([expr]).toDicts() as any[])[0].m, 2, "expr reuse small failed");
    assertEqual((dfLarge.select([expr]).toDicts() as any[])[0].m, 10, "expr reuse large failed");
});

/** 36. Idempotency across repeated evaluations */
test("36. Idempotency across repeated evaluations", () => {
    const df = $df.dataFrame({ val: [9, 3, 7] });
    const r1 = (df.select([$df.col("val").min().alias("m")]).toDicts() as any[])[0].m;
    const r2 = (df.select([$df.col("val").min().alias("m")]).toDicts() as any[])[0].m;
    assertEqual(r1, r2, "repeated min evaluation should be idempotent");
});

/** 37. Unaliased min keeps source column name */
test("37. Unaliased min keeps source column name", () => {
    const df = $df.dataFrame({ val: [4, 2, 6] });
    const res = df.select([$df.col("val").min()]).toDicts() as any[];
    assertEqual(res[0].val, 2, "unaliased min failed");
});

/** 38. Computed input expression */
test("38. Computed input expression", () => {
    const df = $df.dataFrame({ a: [2, 5, 3] });
    const res = df.select([$df.col("a").mul(10).min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "computed input min failed");
});

/** 39. Special column name */
test("39. Special column name", () => {
    const name = "col with spaces & $ymbols";
    const df = $df.dataFrame({ [name]: [3, 1, 2] });
    const res = df.select([$df.col(name).min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1, "special column name min failed");
});

/** 40. Missing column throws */
test("40. Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("nonexistent").min().alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 41. Large dataset (10k rows) */
test("41. Large dataset (10k rows)", () => {
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = n - i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").min().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1, "10k row min failed");
});
