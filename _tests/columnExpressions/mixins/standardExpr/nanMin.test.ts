import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/nanMin.test.ts...");

/** 1. Empty DataFrame returns null */
test("1. Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res.length, 1, "Empty df should produce 1 aggregated row");
    assertEqual(res[0].m, null, "Empty df nanMin should be null");
});

/** 2. Single row with valid number */
test("2. Single row with valid number", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 42, "Single row nanMin should return that value");
});

/** 3. Single row with NaN */
test("3. Single row with NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(Number.isNaN(res[0].m), "Single NaN row nanMin should be NaN");
});

/** 4. All NaN values */
test("4. All NaN values", () => {
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(Number.isNaN(res[0].m), "All-NaN nanMin should be NaN");
});

/** 5. All null values */
test("5. All null values", () => {
    const df = $df.dataFrame({ val: [null, null, null] as (number | null)[] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, null, "All-null nanMin should be null");
});

/** 6. All undefined values */
test("6. All undefined values", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] as (number | undefined)[] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, null, "All-undefined nanMin should be null");
});

/** 7. Mix of null and undefined values */
test("7. Mix of null and undefined values", () => {
    const df = $df.dataFrame({ val: [null, undefined, null] as (number | null | undefined)[] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, null, "Mixed null/undefined nanMin should be null");
});

/** 8. NaN mixed with valid numbers propagates NaN */
test("8. NaN mixed with valid numbers propagates NaN", () => {
    const df = $df.dataFrame({ val: [10, NaN, 20, 5] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(Number.isNaN(res[0].m), "nanMin must propagate NaN when mixed with valid numbers");
});

/** 9. Valid numbers without NaN returns minimum */
test("9. Valid numbers without NaN returns minimum", () => {
    const df = $df.dataFrame({ val: [10, 30, 5, 20] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 5, "nanMin without NaN should return minimum");
});

/** 10. Negative numbers without NaN */
test("10. Negative numbers without NaN", () => {
    const df = $df.dataFrame({ val: [-5, -100, -1, 0] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, -100, "nanMin with negative numbers should return most negative");
});

/** 11. Null mixed with valid numbers is ignored */
test("11. Null mixed with valid numbers is ignored", () => {
    const df = $df.dataFrame({ val: [null, 15, null, 3, 25] as (number | null)[] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 3, "nanMin should ignore nulls when no NaN is present");
});

/** 12. Undefined mixed with valid numbers is ignored */
test("12. Undefined mixed with valid numbers is ignored", () => {
    const df = $df.dataFrame({ val: [undefined, 12, 4, undefined] as (number | undefined)[] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 4, "nanMin should ignore undefined when no NaN is present");
});

/** 13. NaN mixed with null and valid numbers still propagates NaN */
test("13. NaN mixed with null and valid numbers still propagates NaN", () => {
    const df = $df.dataFrame({ val: [null, 10, NaN, 20] as (number | null)[] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(Number.isNaN(res[0].m), "nanMin should propagate NaN even when nulls are also present");
});

/** 14. Positive Infinity with valid numbers */
test("14. Positive Infinity with valid numbers", () => {
    const df = $df.dataFrame({ val: [Infinity, 10, 20] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 10, "nanMin with +Infinity should return 10");
});

/** 15. Negative Infinity with valid numbers */
test("15. Negative Infinity with valid numbers", () => {
    const df = $df.dataFrame({ val: [10, -Infinity, 20] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, -Infinity, "nanMin with -Infinity should return -Infinity");
});

/** 16. Negative Infinity and Positive Infinity with NaN propagates NaN */
test("16. Negative Infinity and Positive Infinity with NaN propagates NaN", () => {
    const df = $df.dataFrame({ val: [-Infinity, NaN, Infinity] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(Number.isNaN(res[0].m), "nanMin with -Infinity, +Infinity, and NaN must return NaN");
});

/** 17. Signed zero: -0 before +0 */
test("17. Signed zero: -0 before +0", () => {
    const df = $df.dataFrame({ val: [-0, +0] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, -0, "nanMin with [-0, +0] should preserve -0");
});

/** 18. Signed zero: +0 before -0 */
test("18. Signed zero: +0 before -0", () => {
    const df = $df.dataFrame({ val: [+0, -0] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, +0, "nanMin with [+0, -0] should preserve +0");
});

/** 19. Number.MIN_VALUE and Number.MAX_VALUE */
test("19. Number.MIN_VALUE and Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, Number.MIN_VALUE, 1] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, Number.MIN_VALUE, "nanMin should handle MIN_VALUE/MAX_VALUE");
});

/** 20. TypedArray input immutability */
test("20. TypedArray input immutability", () => {
    const typed = new Float64Array([10, 2, 30, NaN]);
    const snapshot = Array.from(typed);
    const df = $df.dataFrame({ val: typed });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(Number.isNaN(res[0].m), "Float64Array nanMin with NaN should be NaN");
    assertDeepEqual(typed, snapshot, "Source TypedArray must not be mutated");
});

/** 21. groupBy().agg() on empty DataFrame */
test("21. groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res.length, 0, "groupBy().agg() on empty df should return 0 rows");
});

/** 22. groupBy().agg() with all-null group */
test("22. groupBy().agg() with all-null group", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [null, null, 5, 2] as (number | null)[],
    });
    const res = df.groupBy("g").agg($df.col("val").nanMin().alias("m")).sort({ by: "g" }).toDicts();
    assertEqual(res.length, 2, "Should have 2 groups");
    assertEqual(res[0].m, null, "All-null group should return null");
    assertEqual(res[1].m, 2, "Valid group should return min");
});

/** 23. groupBy().agg() with NaN in one group only */
test("23. groupBy().agg() with NaN in one group only", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [10, NaN, 20, 5],
    });
    const res = df.groupBy("g").agg($df.col("val").nanMin().alias("m")).sort({ by: "g" }).toDicts();
    assert(Number.isNaN(res[0].m), "Group with NaN should propagate NaN");
    assertEqual(res[1].m, 5, "Group without NaN should return min");
});

/** 24. groupBy().agg() with __proto__ group key */
test("24. groupBy().agg() with __proto__ group key", () => {
    const df = $df.dataFrame({
        g: ["__proto__", "__proto__", "normal"],
        val: [10, 3, 7],
    });
    const res = df.groupBy("g").agg($df.col("val").nanMin().alias("m")).sort({ by: "g" }).toDicts();
    const protoRow = res.find(r => r.g === "__proto__");
    const normalRow = res.find(r => r.g === "normal");
    assertEqual(protoRow?.m, 3, "__proto__ group should compute nanMin safely");
    assertEqual(normalRow?.m, 7, "normal group should compute nanMin safely");
});

/** 25. Window .over() with interleaved keys */
test("25. Window .over() with interleaved keys", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b"],
        val: [10, 5, NaN, 2],
    });
    const res = df.withColumns($df.col("val").nanMin().over("g").alias("m")).toDicts();
    assert(Number.isNaN(res[0].m), "Row 0 (group a) should be NaN");
    assertEqual(res[1].m, 2, "Row 1 (group b) should be 2");
    assert(Number.isNaN(res[2].m), "Row 2 (group a) should be NaN");
    assertEqual(res[3].m, 2, "Row 3 (group b) should be 2");
});

/** 26. Window .over() with null key */
test("26. Window .over() with null key", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, "a"] as (string | null)[],
        val: [10, 3, 4, NaN],
    });
    const res = df.withColumns($df.col("val").nanMin().over("g").alias("m")).toDicts();
    assertEqual(res[0].m, 4, "Null key row 0 should get min 4");
    assert(Number.isNaN(res[1].m), "Group a row 1 should propagate NaN");
    assertEqual(res[2].m, 4, "Null key row 2 should get min 4");
    assert(Number.isNaN(res[3].m), "Group a row 3 should propagate NaN");
});

/** 27. Window .over() with multi-column partition */
test("27. Window .over() with multi-column partition", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [10, 2, NaN, 9],
    });
    const res = df.withColumns($df.col("val").nanMin().over(["g1", "g2"]).alias("m")).toDicts();
    assertEqual(res[0].m, 2, "(a,1) should be 2");
    assertEqual(res[1].m, 2, "(a,1) should be 2");
    assert(Number.isNaN(res[2].m), "(a,2) should be NaN");
    assertEqual(res[3].m, 9, "(b,1) should be 9");
});

/** 28. Predicate pushdown / filter before nanMin */
test("28. Predicate pushdown / filter before nanMin", () => {
    const df = $df.dataFrame({
        val: [10, NaN, 20, 5],
        keep: [true, false, true, true],
    });
    const res = df.filter($df.col("keep").eq(true)).select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 5, "Filtering out NaN row should allow nanMin to return 5");
});

/** 29. Expression reuse across DataFrames of different sizes */
test("29. Expression reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").nanMin().alias("m");
    const dfSmall = $df.dataFrame({ val: [3, 1] });
    const dfLarge = $df.dataFrame({ val: [10, 20, NaN, 40] });
    const resSmall = dfSmall.select(expr).toDicts();
    const resLarge = dfLarge.select(expr).toDicts();
    assertEqual(resSmall[0].m, 1, "Reused expr on small df should return 1");
    assert(Number.isNaN(resLarge[0].m), "Reused expr on large df should return NaN");
});

/** 30. Idempotency across repeated evaluations */
test("30. Idempotency across repeated evaluations", () => {
    const df = $df.dataFrame({ val: [8, 2, 6, 4] });
    const r1 = df.select($df.col("val").nanMin().alias("m")).toDicts();
    const r2 = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(r1[0].m, 2, "First eval should return 2");
    assertEqual(r2[0].m, 2, "Second eval should return 2");
});

/** 31. Unaliased selection retains column name */
test("31. Unaliased selection retains column name", () => {
    const df = $df.dataFrame({ val: [10, 4, 20] });
    const res = df.select($df.col("val").nanMin()).toDicts();
    assertEqual(res[0].val, 4, "Unaliased nanMin should keep source column name");
});

/** 32. Computed input expression */
test("32. Computed input expression", () => {
    const df = $df.dataFrame({ val: [10, 2, 5] });
    const res = df.select($df.col("val").mul(3).nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 6, "nanMin on computed expression (val * 3) should return 6");
});

/** 33. Special column names */
test("33. Special column names", () => {
    const colName = "weird col (with/symbols).$";
    const df = $df.dataFrame({ [colName]: [9, 3, 7] });
    const res = df.select($df.col(colName).nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 3, "nanMin should work on special column names");
});

/** 34. Missing column throws error */
test("34. Missing column throws error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let caughtError: unknown = null;
    try {
        df.select($df.col("nonexistent").nanMin().alias("m"));
    } catch (err) {
        caughtError = err;
    }
    assert(caughtError instanceof Error, "Selecting nanMin on a missing column should throw an Error");
    assert(
        caughtError instanceof Error && /nonexistent/i.test(caughtError.message),
        `Error message should reference missing column, got: ${caughtError instanceof Error ? caughtError.message : String(caughtError)}`,
    );
});

/** 35. Large 10k-row dataset without NaN */
test("35. Large 10k-row dataset without NaN", () => {
    const n = 10_000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = n - i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, 1, "10k-row nanMin without NaN should return 1");
});

/** 36. Large 10k-row dataset with single NaN at end */
test("36. Large 10k-row dataset with single NaN at end", () => {
    const n = 10_000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    vals[n - 1] = NaN;
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(Number.isNaN(res[0].m), "10k-row nanMin with trailing NaN must return NaN");
});

/** 37. Unpartitioned withColumns(col.nanMin()) broadcasts scalar to all rows */
test("37. Unpartitioned withColumns(col.nanMin()) broadcasts scalar to all rows", () => {
    const df = $df.dataFrame({ val: [10, 3, 20] });
    const res = df.withColumns($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res.length, 3, "withColumns should preserve row count");
    assertEqual(res[0].m, 3, "Row 0 should receive broadcast min 3");
    assertEqual(res[1].m, 3, "Row 1 should receive broadcast min 3");
    assertEqual(res[2].m, 3, "Row 2 should receive broadcast min 3");
});

/** 38. Non-numeric comparable: string */
test("38. Non-numeric comparable: string", () => {
    const df = $df.dataFrame({ val: ["cherry", "apple", "banana"] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, "apple", "nanMin on strings should return lexicographically smallest string");
});

/** 39. Non-numeric comparable: boolean */
test("39. Non-numeric comparable: boolean", () => {
    const df = $df.dataFrame({ val: [true, false, true] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, false, "nanMin on booleans should return false");
});

/** 40. Non-numeric comparable: Date */
test("40. Non-numeric comparable: Date", () => {
    const d1 = new Date("2024-03-01T00:00:00Z");
    const d2 = new Date("2023-01-15T00:00:00Z");
    const d3 = new Date("2025-06-30T00:00:00Z");
    const df = $df.dataFrame({ val: [d1, d2, d3] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(res[0].m instanceof Date, "nanMin on Dates should return a Date");
    assertEqual((res[0].m as Date).getTime(), d2.getTime(), "nanMin on Dates should return earliest Date");
});

/** 41. Non-numeric comparable: bigint */
test("41. Non-numeric comparable: bigint", () => {
    const df = $df.dataFrame({ val: [100n, -50n, 25n] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assertEqual(res[0].m, -50n, "nanMin on bigints should return smallest bigint");
});

/** 42. Non-numeric comparable: invalid Date is ignored */
test("42. Non-numeric comparable: invalid Date is ignored", () => {
    const d1 = new Date("2024-03-01T00:00:00Z");
    const invalid = new Date("invalid");
    const d2 = new Date("2023-01-15T00:00:00Z");
    const df = $df.dataFrame({ val: [d1, invalid, d2] });
    const res = df.select($df.col("val").nanMin().alias("m")).toDicts();
    assert(res[0].m instanceof Date, "nanMin with invalid Date should return a Date");
    assertEqual((res[0].m as Date).getTime(), d2.getTime(), "nanMin should ignore invalid Date and return earliest valid Date");
});

/** 43. groupBy().agg() with null key */
test("43. groupBy().agg() with null key", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, "a"] as (string | null)[],
        val: [10, 5, 2, NaN],
    });
    const res = df.groupBy("g").agg($df.col("val").nanMin().alias("m")).toDicts();
    const nullRow = res.find(r => r.g === null);
    const aRow = res.find(r => r.g === "a");
    assertEqual(nullRow?.m, 2, "groupBy null key should return min 2");
    assert(Number.isNaN(aRow?.m), "groupBy key 'a' should propagate NaN");
});

/** 44. groupBy().agg() with multi-column keys */
test("44. groupBy().agg() with multi-column keys", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [10, 2, NaN, 9],
    });
    const res = df.groupBy(["g1", "g2"]).agg($df.col("val").nanMin().alias("m")).sort({ by: ["g1", "g2"] }).toDicts();
    assertEqual(res.length, 3, "Should have 3 multi-column groups");
    assertEqual(res[0].m, 2, "(a,1) should be 2");
    assert(Number.isNaN(res[1].m), "(a,2) should be NaN");
    assertEqual(res[2].m, 9, "(b,1) should be 9");
});

console.log("All columnExpressions/mixins/standardExpr/nanMin.test.ts tests passed!");
