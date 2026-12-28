import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/max.test.ts...");

/** 1. max basic behavior */
test("1. max basic behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 50 }, { val: 20 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 50, "basic max");
});

/** 2. max skips NaN and null when valid values exist */
test("2. max skips NaN and null when valid values exist", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 50 }, { val: null }, { val: 20 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 50, "max skips NaN and null");
});

/** 3. max with all NaNs returns null */
test("3. max with all NaNs returns null", () => {
    const df = $df.dataFrame([{ val: NaN }, { val: NaN }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "max with all NaNs");
});

/** 4. max with NaN and null returns null */
test("4. max with NaN and null returns null", () => {
    const df = $df.dataFrame([{ val: NaN }, { val: null }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "max with NaN and null");
});

/** 5. Grouped max with NaNs */
test("5. Grouped max with NaNs", () => {
    const df = $df.dataFrame([
        { group: "A", val: 10 },
        { group: "A", val: NaN },
        { group: "A", val: 75 },
        { group: "B", val: NaN },
        { group: "B", val: null },
    ]);
    const res = df.groupBy("group").agg($df.col("val").max().alias("m")).sort({ by: "group" }).toDicts() as any[];
    assertEqual(res[0].m, 75, "grouped max A");
    assertEqual(res[1].m, null, "grouped max B");
});

/** 6. Empty DataFrame returns null */
test("6. Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res.length, 1, "empty df single row result");
    assertEqual(res[0].m, null, "empty df max is null");
});

/** 7. Single row DataFrame */
test("7. Single row DataFrame", () => {
    const df = $df.dataFrame([{ val: 42 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 42, "single row max");
});

/** 8. All null values return null */
test("8. All null values return null", () => {
    const df = $df.dataFrame([{ val: null }, { val: null }, { val: null }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all null max");
});

/** 9. All undefined values return null */
test("9. All undefined values return null", () => {
    const df = $df.dataFrame([{ val: undefined }, { val: undefined }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all undefined max");
});

/** 10. -0 vs +0 (max of -0 and +0 preserves first -0 since +0 > -0 is false) */
test("10. -0 vs +0 (max of -0 and +0 preserves first -0 since +0 > -0 is false)", () => {
    const df = $df.dataFrame([{ val: -0 }, { val: +0 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assert(res[0].m === 0, "max of -0 and +0 is numerically 0");
    assertEqual(Object.is(res[0].m, -0), true, "max of -0 and +0 preserves -0");
});

/** 11. +0 vs -0 order independence */
test("11. +0 vs -0 order independence", () => {
    const df = $df.dataFrame([{ val: +0 }, { val: -0 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 0, "max of +0 and -0 is 0");
});

/** 12. Positive Infinity */
test("12. Positive Infinity", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: Infinity }, { val: 1e308 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "positive Infinity max");
});

/** 13. Negative Infinity */
test("13. Negative Infinity", () => {
    const df = $df.dataFrame([{ val: -Infinity }, { val: -Infinity }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -Infinity, "all -Infinity max");
});

/** 14. Both -Infinity and +Infinity */
test("14. Both -Infinity and +Infinity", () => {
    const df = $df.dataFrame([{ val: -Infinity }, { val: 0 }, { val: Infinity }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "-Infinity and +Infinity max");
});

/** 15. Number.MIN_VALUE */
test("15. Number.MIN_VALUE", () => {
    const df = $df.dataFrame([{ val: 0 }, { val: Number.MIN_VALUE }, { val: -Number.MIN_VALUE }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MIN_VALUE, "Number.MIN_VALUE max");
});

/** 16. Number.MAX_VALUE */
test("16. Number.MAX_VALUE", () => {
    const df = $df.dataFrame([{ val: 1e300 }, { val: Number.MAX_VALUE }, { val: -Number.MAX_VALUE }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MAX_VALUE, "Number.MAX_VALUE max");
});

/** 17. Number.MAX_SAFE_INTEGER */
test("17. Number.MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame([{ val: Number.MAX_SAFE_INTEGER - 1 }, { val: Number.MAX_SAFE_INTEGER }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MAX_SAFE_INTEGER, "Number.MAX_SAFE_INTEGER max");
});

/** 18. All negative numbers */
test("18. All negative numbers", () => {
    const df = $df.dataFrame([{ val: -100 }, { val: -5 }, { val: -50 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -5, "all negative numbers max");
});

/** 19. Strings including empty string */
test("19. Strings including empty string", () => {
    const df = $df.dataFrame([{ val: "" }, { val: "a" }, { val: "b" }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, "b", "strings with empty string max");
});

/** 20. Strings case sensitivity (lowercase > uppercase in code unit order) */
test("20. Strings case sensitivity (lowercase > uppercase in code unit order)", () => {
    const df = $df.dataFrame([{ val: "Z" }, { val: "a" }, { val: "B" }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, "a", "case-sensitive string max");
});

/** 21. Strings with Unicode characters */
test("21. Strings with Unicode characters", () => {
    const df = $df.dataFrame([{ val: "alpha" }, { val: "éclair" }, { val: "zebra" }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, "éclair", "unicode string max");
});

/** 22. Strings with surrogate pairs (emoji) */
test("22. Strings with surrogate pairs (emoji)", () => {
    const df = $df.dataFrame([{ val: "a" }, { val: "z" }, { val: "😀" }, { val: "🚀" }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, "🚀", "surrogate pair string max");
});

/** 23. Date values including epoch */
test("23. Date values including epoch", () => {
    const d0 = new Date(0);
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const d2 = new Date("1960-01-01T00:00:00.000Z");
    const df = $df.dataFrame([{ val: d2 }, { val: d0 }, { val: d1 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assert(res[0].m instanceof Date, "Date max returns Date");
    assertEqual(res[0].m.getTime(), d1.getTime(), "Date max timestamp");
});

/** 24. Date boundary values */
test("24. Date boundary values", () => {
    const dMin = new Date(-8640000000000000);
    const dMax = new Date(8640000000000000);
    const df = $df.dataFrame([{ val: dMin }, { val: new Date(0) }, { val: dMax }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m.getTime(), dMax.getTime(), "Date max boundary");
});

/** 25. Date with Invalid Date skips invalid */
test("25. Date with Invalid Date skips invalid", () => {
    const valid = new Date("2024-06-15T00:00:00.000Z");
    const invalid = new Date("invalid");
    const df = $df.dataFrame([{ val: invalid }, { val: valid }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m?.getTime?.() ?? res[0].m, valid.getTime(), "Date max with Invalid Date");
});

/** 26. BigInt 64-bit bounds */
test("26. BigInt 64-bit bounds", () => {
    const min64 = -9223372036854775808n;
    const max64 = 9223372036854775807n;
    const df = $df.dataFrame({ val: [min64, 0n, max64] });
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, max64, "BigInt 64-bit max");
});

/** 27. Booleans (true > false) */
test("27. Booleans (true > false)", () => {
    const df = $df.dataFrame([{ val: false }, { val: true }, { val: false }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(Boolean(res[0].m), true, "boolean max with true");
});

/** 28. All false booleans */
test("28. All false booleans", () => {
    const df = $df.dataFrame([{ val: false }, { val: false }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(Boolean(res[0].m), false, "boolean max all false");
});

/** 29. Mixed null + valid (leading nulls) */
test("29. Mixed null + valid (leading nulls)", () => {
    const df = $df.dataFrame([{ val: null }, { val: null }, { val: 7 }, { val: 3 }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 7, "leading nulls max");
});

/** 30. Trailing nulls */
test("30. Trailing nulls", () => {
    const df = $df.dataFrame([{ val: 3 }, { val: 9 }, { val: null }, { val: null }]);
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 9, "trailing nulls max");
});

/** 31. TypedArray immutability */
test("31. TypedArray immutability", () => {
    const arr = new Float64Array([5, 1, 9, 3]);
    const df = $df.dataFrame({ val: arr });
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 9, "TypedArray max");
    assertDeepEqual(Array.from(arr), [5, 1, 9, 3], "TypedArray not mutated");
});

/** 32. groupBy().agg() with empty DataFrame */
test("32. groupBy().agg() with empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").max().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "groupBy empty df");
});

/** 33. groupBy().agg() with all-null group and mixed group */
test("33. groupBy().agg() with all-null group and mixed group", () => {
    const df = $df.dataFrame([
        { g: "allNull", val: null },
        { g: "allNull", val: null },
        { g: "mixed", val: null },
        { g: "mixed", val: 15 },
    ]);
    const res = df.groupBy("g").agg($df.col("val").max().alias("m")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res[0].m, null, "groupBy allNull");
    assertEqual(res[1].m, 15, "groupBy mixed");
});

/** 34. groupBy().agg() with __proto__ key */
test("34. groupBy().agg() with __proto__ key", () => {
    const df = $df.dataFrame({
        g: ["__proto__", "__proto__", "a"],
        val: [1, 99, 5],
    });
    const res = df.groupBy("g").agg($df.col("val").max().alias("m")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy __proto__ count");
    const protoRow = res.find(r => r.g === "__proto__");
    assertEqual(protoRow?.m, 99, "groupBy __proto__ max");
});

/** 35. Window .over() with interleaved groups */
test("35. Window .over() with interleaved groups", () => {
    const df = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "B", val: 10 },
        { g: "A", val: 5 },
        { g: "B", val: 20 },
    ]);
    const res = df.withColumns([$df.col("val").max().over("g").alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [5, 20, 5, 20], "over interleaved groups");
});

/** 36. Window .over() with null key */
test("36. Window .over() with null key", () => {
    const df = $df.dataFrame([
        { g: null, val: 2 },
        { g: "A", val: 10 },
        { g: null, val: 8 },
    ]);
    const res = df.withColumns([$df.col("val").max().over("g").alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [8, 10, 8], "over null key");
});

/** 37. Window .over() with multi-column partition */
test("37. Window .over() with multi-column partition", () => {
    const df = $df.dataFrame([
        { g1: "A", g2: 1, val: 3 },
        { g1: "A", g2: 2, val: 30 },
        { g1: "A", g2: 1, val: 7 },
    ]);
    const res = df.withColumns([$df.col("val").max().over(["g1", "g2"]).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [7, 30, 7], "over multi-col partition");
});

/** 38. Predicate pushdown: withColumns(max().over()).filter() */
test("38. Predicate pushdown: withColumns(max().over()).filter()", () => {
    const df = $df.dataFrame([
        { g: "A", val: 1 },
        { g: "A", val: 10 },
        { g: "B", val: 2 },
        { g: "B", val: 3 },
    ]);
    const res = df
        .withColumns([$df.col("val").max().over("g").alias("m")])
        .filter($df.col("m").gt(5))
        .toDicts() as any[];
    assertEqual(res.length, 2, "predicate pushdown row count");
    assertDeepEqual(res.map(r => r.m), [10, 10], "predicate pushdown values");
});

/** 39. Expression reuse across different DataFrame sizes */
test("39. Expression reuse across different DataFrame sizes", () => {
    const expr = $df.col("val").max().alias("m");
    const dfSmall = $df.dataFrame([{ val: 1 }, { val: 4 }]);
    const dfLarge = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }, { val: 5 }]);
    assertEqual((dfSmall.select([expr]).toDicts() as any[])[0].m, 4, "expr reuse small");
    assertEqual((dfLarge.select([expr]).toDicts() as any[])[0].m, 30, "expr reuse large");
});

/** 40. Idempotency (calling max twice on same df gives identical result) */
test("40. Idempotency (calling max twice on same df gives identical result)", () => {
    const df = $df.dataFrame([{ val: 3 }, { val: 12 }, { val: 7 }]);
    const r1 = (df.select([$df.col("val").max().alias("m")]).toDicts() as any[])[0].m;
    const r2 = (df.select([$df.col("val").max().alias("m")]).toDicts() as any[])[0].m;
    assertEqual(r1, 12, "idempotency first");
    assertEqual(r2, 12, "idempotency second");
});

/** 41. Unaliased max expression */
test("41. Unaliased max expression", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 8 }, { val: 3 }]);
    const res = df.select([$df.col("val").max()]).toDicts() as any[];
    assertEqual(Object.values(res[0])[0], 8, "unaliased max");
});

/** 42. Computed input expression */
test("42. Computed input expression", () => {
    const df = $df.dataFrame([{ a: 2, b: 3 }, { a: 5, b: 4 }, { a: 1, b: 1 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 20, "computed input max");
});

/** 43. Special column name */
test("43. Special column name", () => {
    const colName = "weird col.name [1]!";
    const df = $df.dataFrame([{ [colName]: 2 }, { [colName]: 11 }, { [colName]: 6 }]);
    const res = df.select([$df.col(colName).max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 11, "special column name max");
});

/** 44. Missing column throws */
test("44. Missing column throws", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").max().alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 45. Large dataset (10,000 rows) */
test("45. Large dataset (10,000 rows)", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    vals[5432] = 999999;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").max().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 999999, "large dataset 10k rows max");
});

console.log("All max.test.ts tests passed!");
