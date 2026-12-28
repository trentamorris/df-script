import { test } from "../testHelper";
import { DataFrame } from "df-script";
import { $df } from "df-script";

console.log("Running dataframe/filter.test.ts...");

const df = new DataFrame([
    { name: "Alice", age: 30 },
    { name: "Bob", age: 20 },
    { name: "Charlie", age: 25 }
]);

/** 1. Filter using raw predicate function */
test("1. Filter using raw predicate function", () => {
    const dfFiltered1 = df.filter(row => row.age >= 25);
    if (dfFiltered1.height !== 2) throw new Error("Filter by predicate height mismatch");
});

/** 2. Filter using expression */
test("2. Filter using expression", () => {
    const dfFiltered2 = df.filter($df.col("age").ge(25));
    if (dfFiltered2.height !== 2) throw new Error("Filter by expression height mismatch");
    const collected = dfFiltered2.toDicts();
    if (collected[0].name !== "Alice" || collected[1].name !== "Charlie") {
        throw new Error("Filtered values mismatch");
    }
});

/** 3. Combined multiple expressions (AND behavior via multiple args) */
test("3. Combined multiple expressions (AND behavior via multiple args)", () => {
    const dfMultipleExprs = df.filter(
        $df.col("age").ge(25),
        $df.col("name").eq("Alice")
    );
    if (dfMultipleExprs.height !== 1 || dfMultipleExprs.toDicts()[0].name !== "Alice") {
        throw new Error("Combined multiple expressions filter failed");
    }
});

/** 4. Logical .and() expression */
test("4. Logical .and() expression", () => {
    const dfAndExpr = df.filter(
        $df.col("age").ge(25).and($df.col("name").eq("Alice"))
    );
    if (dfAndExpr.height !== 1 || dfAndExpr.toDicts()[0].name !== "Alice") {
        throw new Error(".and() expression filter failed");
    }
});

/** 5. Logical .or() expression */
test("5. Logical .or() expression", () => {
    const dfOrExpr = df.filter(
        $df.col("name").eq("Alice").or($df.col("name").eq("Bob"))
    );
    if (dfOrExpr.height !== 2) {
        throw new Error(".or() expression filter failed");
    }
});

/** 6. Combined expression + callback function */
test("6. Combined expression + callback function", () => {
    const dfCombined = df.filter(
        $df.col("age").gt(20),
        (row: any) => row.name.startsWith("C")
    );
    if (dfCombined.height !== 1 || dfCombined.toDicts()[0].name !== "Charlie") {
        throw new Error("Combined expression and predicate function failed");
    }
});

/** 7. Edge Case: Filter matches no rows (height 0 result) */
test("7. Edge Case: Filter matches no rows (height 0 result)", () => {
    const dfNone = df.filter($df.col("age").gt(100));
    if (dfNone.height !== 0 || dfNone.width !== 2) {
        throw new Error("Empty filter result shape mismatch");
    }
});

/** 8. Edge Case: Filter matches all rows (full height result) */
test("8. Edge Case: Filter matches all rows (full height result)", () => {
    const dfAll = df.filter($df.col("age").gt(0));
    if (dfAll.height !== 3 || dfAll.width !== 2) {
        throw new Error("Full match filter result shape mismatch");
    }
});

/** 9. Edge Case: Filter on empty DataFrame (height 0 input) */
test("9. Edge Case: Filter on empty DataFrame (height 0 input)", () => {
    const dfEmpty = new DataFrame({ a: [], b: [] });
    const dfFilteredEmpty = dfEmpty.filter($df.col("a").gt(10));
    if (dfFilteredEmpty.height !== 0 || dfFilteredEmpty.width !== 2) {
        throw new Error("Filter on empty DataFrame failed");
    }
});

/** 10. Edge Case: Filter with nulls / NaNs (truthy check should exclude nulls & NaNs) */
test("10. Edge Case: Filter with nulls / NaNs (truthy check should exclude nulls & NaNs)", () => {
    const dfNulls = new DataFrame([
        { a: 1, val: 10 },
        { a: 2, val: null },
        { a: 3, val: NaN },
        { a: 4, val: undefined }
    ]);
    const dfFilteredNulls = dfNulls.filter($df.col("val").gt(5));
    if (dfFilteredNulls.height !== 1 || dfFilteredNulls.toDicts()[0].a !== 1) {
        throw new Error("Filter with nulls and NaNs failed");
    }
});

/** 11. Edge Case: Filter with column expression returning string/truthy objects */
test("11. Edge Case: Filter with column expression returning string/truthy objects", () => {
    const dfTruthy = new DataFrame([
        { tag: "active", id: 1 },
        { tag: "", id: 2 },
        { tag: null, id: 3 }
    ]);
    const dfFilteredTruthy = dfTruthy.filter($df.col("tag").isNull().not());
    if (dfFilteredTruthy.height !== 2) {
        throw new Error("Filter with isNotNull failed");
    }
});

/** 12. Edge Case: Filter custom proxy compatibility (Object.keys / Object.getOwnPropertyDescriptor / in) */
test("12. Edge Case: Filter custom proxy compatibility (Object.keys / Object.getOwnPropertyDescriptor / in)", () => {
    const dfFilterTest = new DataFrame([
        { a: 1, b: 2 },
        { a: 3, b: 4 }
    ]);
    const dfFilteredProxy = dfFilterTest.filter((row: any) => {
        const keys = Object.keys(row);
        if (keys.length !== 2 || !keys.includes("a") || !keys.includes("b")) {
            throw new Error("Object.keys failed on row proxy");
        }
        if (!("a" in row)) throw new Error("'in' operator failed on row proxy");
        const desc = Object.getOwnPropertyDescriptor(row, "a");
        if (desc === undefined || desc.enumerable !== true) {
            throw new Error("getOwnPropertyDescriptor failed on row proxy");
        }
        return row.a > 2;
    });
    if (dfFilteredProxy.height !== 1 || dfFilteredProxy.toDicts()[0].a !== 3) {
        throw new Error("Filtered proxy logic execution failed");
    }
});

/** 13. Edge Case: Filter with boolean literal expressions ($df.lit(true) / $df.lit(false)) */
test("13. Edge Case: Filter with boolean literal expressions ($df.lit(true) / $df.lit(false))", () => {
    const dfLitTrue = df.filter($df.lit(true));
    if (dfLitTrue.height !== 3) throw new Error("12. Filter true literal failed");
    const dfLitFalse = df.filter($df.lit(false));
    if (dfLitFalse.height !== 0) throw new Error("12. Filter false literal failed");
});

/** 14. Edge Case: Filter with constant boolean predicate functions */
test("14. Edge Case: Filter with constant boolean predicate functions", () => {
    const dfFnTrue = df.filter(() => true);
    if (dfFnTrue.height !== 3) throw new Error("12. Filter fn true failed");
    const dfFnFalse = df.filter(() => false);
    if (dfFnFalse.height !== 0) throw new Error("12. Filter fn false failed");
});

/** 15. Edge Case: Filter with TypedArray columns */
test("15. Edge Case: Filter with TypedArray columns", () => {
    const dfTypedCols = new DataFrame({
        floats: new Float64Array([10.5, 20.5, 30.5, 40.5]),
        ints: new Int32Array([1, 2, 3, 4])
    });
    const dfFilteredTyped = dfTypedCols.filter($df.col("floats").gt(25));
    if (dfFilteredTyped.height !== 2) throw new Error("13. Filter with TypedArray failed");
    const typedDicts = dfFilteredTyped.toDicts();
    if (typedDicts[0].floats !== 30.5 || typedDicts[1].ints !== 4) throw new Error("13. Filter TypedArray values failed");
});

/** 16. Edge Case: Filter with Date objects */
test("16. Edge Case: Filter with Date objects", () => {
    const d1 = new Date("2026-01-01T00:00:00Z");
    const d2 = new Date("2026-06-01T00:00:00Z");
    const dfDates = new DataFrame({
        date: [d1, d2],
        tag: ["old", "new"]
    });
    const dfFilteredDate = dfDates.filter($df.col("date").gt(new Date("2026-03-01T00:00:00Z")));
    if (dfFilteredDate.height !== 1 || dfFilteredDate.toDicts()[0].tag !== "new") {
        throw new Error("14. Date filter failed");
    }
});

/** 17. Edge Case: Filter with multiple columns having mixed nulls/NaNs */
test("17. Edge Case: Filter with multiple columns having mixed nulls/NaNs", () => {
    const dfMixedCols = new DataFrame({
        a: [1, null, 3, NaN, 5],
        b: [10, 20, null, 40, NaN]
    });
    const dfCleanBoth = dfMixedCols.filter($df.col("a").isNull().not(), $df.col("a").isNan().not(), $df.col("b").isNull().not(), $df.col("b").isNan().not());
    if (dfCleanBoth.height !== 1 || dfCleanBoth.toDicts()[0].a !== 1) {
        throw new Error("15. Multi-column clean filter failed");
    }
});

/** 18. Edge Case: Chained .filter().filter() calls */
test("18. Edge Case: Chained .filter().filter() calls", () => {
    const dfChained = df.filter($df.col("age").gt(20)).filter($df.col("name").eq("Alice"));
    if (dfChained.height !== 1 || dfChained.toDicts()[0].name !== "Alice") {
        throw new Error("16. Chained filter calls failed");
    }
});

/** 19. Edge Case: Zero and signed zero preservation */
test("19. Edge Case: Zero and signed zero preservation", () => {
    const dfZeroTable = new DataFrame({
        v: [0, -0, +0, 10, -5],
        id: [1, 2, 3, 4, 5]
    });
    const dfFilteredZeros = dfZeroTable.filter($df.col("v").eq(0));
    if (dfFilteredZeros.height !== 3) {
        throw new Error("17. Zero row filtering failed");
    }
});

/** 20. Edge Case: Empty strings vs null strings */
test("20. Edge Case: Empty strings vs null strings", () => {
    const dfStrTable = new DataFrame({
        s: ["", "hello", "", "world", null]
    });
    const dfEmptyOnly = dfStrTable.filter($df.col("s").eq(""));
    if (dfEmptyOnly.height !== 2) {
        throw new Error("18. Empty string filtering failed");
    }
});

/** 21. Edge Case: Single row DataFrame */
test("21. Edge Case: Single row DataFrame", () => {
    const dfSingleRow = new DataFrame([{ x: 42, y: "single" }]);
    if (dfSingleRow.filter($df.col("x").eq(42)).height !== 1) throw new Error("19. Single row match failed");
    if (dfSingleRow.filter($df.col("x").eq(42).not()).height !== 0) throw new Error("19. Single row mismatch failed");
});

/** 22. Edge Case: Large scale 10,000 row DataFrame filtering */
test("22. Edge Case: Large scale 10,000 row DataFrame filtering", () => {
    const largeN = 10000;
    const dfLargeTable = new DataFrame({
        id: Array.from({ length: largeN }, (_, i) => i),
        val: Array.from({ length: largeN }, (_, i) => `row_${i}`)
    });
    const dfFilteredLarge = dfLargeTable.filter($df.col("id").ge(9500));
    if (dfFilteredLarge.height !== 500) {
        throw new Error(`20. Large table filter failed: expected 500 rows, got ${dfFilteredLarge.height}`);
    }
    if (dfFilteredLarge.toDicts()[0].id !== 9500 || dfFilteredLarge.toDicts()[499].id !== 9999) {
        throw new Error("20. Large table filter values failed");
    }
});

/** 23. Edge Case: DataFrame immutability check */
test("23. Edge Case: DataFrame immutability check", () => {
    const origHeight = df.height;
    df.filter($df.col("age").gt(25));
    if (df.height !== origHeight) {
        throw new Error("21. Immutability violation: original DataFrame height modified");
    }
});

/** 24. Edge Case: Nested expression arrays & string column names (via _normalizeArgs) */
test("24. Edge Case: Nested expression arrays & string column names (via _normalizeArgs)", () => {
    const dfNestedFilter = df.filter([
        $df.col("age").gt(20),
        $df.col("name").eq("Bob").not()
    ]);
    if (dfNestedFilter.height !== 2) {
        throw new Error("22. Nested array of filter expressions failed");
    }
});

/** 25. Edge Case: BigInt filter in DataFrame */
test("25. Edge Case: BigInt filter in DataFrame", () => {
    const dfBigInt = new DataFrame({
        id: [1, 2, 3],
        val: [10n, 20n, 30n]
    });
    const dfBigFiltered = dfBigInt.filter($df.col("val").ge(20n));
    if (dfBigFiltered.height !== 2 || dfBigFiltered.toDicts()[0].id !== 2 || dfBigFiltered.toDicts()[1].id !== 3) {
        throw new Error("23. BigInt DataFrame filter failed");
    }
});

/** 26. Edge Case: Filter empty DataFrame returns self with height 0 */
test("26. Edge Case: Filter empty DataFrame returns self with height 0", () => {
    const dfEmptyBase = new DataFrame([] as any[]);
    const dfEmptyFiltered = dfEmptyBase.filter($df.col("any").gt(10));
    if (dfEmptyFiltered.height !== 0) {
        throw new Error("24. Empty DataFrame filter should return 0 height");
    }
});

/** 27. Edge Case: Filter matching no rows */
test("27. Edge Case: Filter matching no rows", () => {
    const dfNoMatch = df.filter($df.col("age").gt(9999));
    if (dfNoMatch.height !== 0) {
        throw new Error("25. Filter matching 0 rows failed");
    }
    if (Object.keys(dfNoMatch.schema).length !== Object.keys(df.schema).length) {
        throw new Error("25. Schema should be preserved on 0 row match");
    }
});

/** 28. Edge Case: Filter matching all rows */
test("28. Edge Case: Filter matching all rows", () => {
    const dfAllMatch = df.filter($df.col("age").gt(0));
    if (dfAllMatch.height !== df.height) {
        throw new Error("26. Filter matching all rows failed");
    }
});

/** 29. Edge Case: Filter with boolean column containing true, false, and null */
test("29. Edge Case: Filter with boolean column containing true, false, and null", () => {
    const dfBoolNull = new DataFrame({
        a: [1, 2, 3, 4],
        cond: [true, false, null, true]
    });
    const dfBoolFiltered = dfBoolNull.filter($df.col("cond"));
    if (dfBoolFiltered.height !== 2 || dfBoolFiltered.toDicts()[0].a !== 1 || dfBoolFiltered.toDicts()[1].a !== 4) {
        throw new Error("27. Boolean column with nulls in DataFrame filter failed");
    }
});

/** 30. Edge Case: Multi-argument filter where one argument filters to empty */
test("30. Edge Case: Multi-argument filter where one argument filters to empty", () => {
    const dfMultiArgEmpty = df.filter($df.col("age").ge(20), $df.col("age").lt(10));
    if (dfMultiArgEmpty.height !== 0) {
        throw new Error("28. Multi-arg filter to empty failed");
    }
});

/** 31. Edge Case: Filter with array of expressions */
test("31. Edge Case: Filter with array of expressions", () => {
    const dfDeepNested = df.filter([
        $df.col("age").ge(20),
        $df.col("name").eq("Bob").not()
    ]);
    if (dfDeepNested.height !== 2) {
        throw new Error("29. Array of filter expressions failed");
    }
});

/** 32. Edge Case: Filter preserving TypedArrays (Int32Array & Float64Array) */
test("32. Edge Case: Filter preserving TypedArrays (Int32Array & Float64Array)", () => {
    const dfTyped = new DataFrame({
        idx: new Int32Array([10, 20, 30, 40]),
        f: new Float64Array([1.1, 2.2, 3.3, 4.4])
    });
    const dfTypedFiltered = dfTyped.filter($df.col("idx").gt(20));
    if (dfTypedFiltered.height !== 2) throw new Error("30. TypedArray filter height failed");
    const typedDictsRes = dfTypedFiltered.toDicts();
    if (typedDictsRes[0].idx !== 30 || typedDictsRes[1].idx !== 40) {
        throw new Error("30. TypedArray filter values failed");
    }
});

/** 33. Edge Case: All-false predicate returns 0-row DataFrame with preserved schema */
test("33. Edge Case: All-false predicate returns 0-row DataFrame with preserved schema", () => {
    const dfZeroMatch = new DataFrame([
        { a: 1, b: "x" },
        { a: 2, b: "y" }
    ]).filter($df.col("a").gt(999));
    if (dfZeroMatch.height !== 0 || dfZeroMatch.width !== 2 || dfZeroMatch.schema.a === undefined) {
        throw new Error("All-false filter should preserve schema with 0 height");
    }
});

/** 34. Edge Case: Float64Array column preservation after filter */
test("34. Edge Case: Float64Array column preservation after filter", () => {
    const dfTypedFilter = new DataFrame({
        nums: new Float64Array([10.5, 20.5, 30.5]),
        tags: ["a", "b", "c"]
    }).filter($df.col("nums").gt(15));
    if (dfTypedFilter.height !== 2 || dfTypedFilter.item(0, "nums") !== 20.5) {
        throw new Error("TypedArray filter failed");
    }
});

/** 35. Edge Case: NaN and null three-valued logic in filter */
test("35. Edge Case: NaN and null three-valued logic in filter", () => {
    const dfNanNull = new DataFrame([
        { v: 10 },
        { v: NaN },
        { v: null }
    ]).filter($df.col("v").gt(0));
    if (dfNanNull.height !== 1 || dfNanNull.item(0, "v") !== 10) {
        throw new Error("NaN/null three-valued filter failed");
    }
});

/** 36. Edge Case: Immutability — original DataFrame is unchanged after filter */
test("36. Edge Case: Immutability — original DataFrame is unchanged after filter", () => {
    const dfOrig = new DataFrame([{ x: 1 }, { x: 2 }]);
    const dfFilteredOrig = dfOrig.filter($df.col("x").eq(2));
    if (dfOrig.height !== 2 || dfFilteredOrig.height !== 1) {
        throw new Error("filter mutated original DataFrame");
    }
});

/** 37. No-op filter: zero arguments */
test("37. No-op filter: zero arguments", () => {
    const dfNoArgs = df.filter();
    if (dfNoArgs.height !== 3 || dfNoArgs.width !== 2) {
        throw new Error(`31. Zero-arg filter failed: expected (3, 2), got (${dfNoArgs.height}, ${dfNoArgs.width})`);
    }
});

/** 38. No-op filter: empty array */
test("38. No-op filter: empty array", () => {
    const dfEmptyArr = df.filter([]);
    if (dfEmptyArr.height !== 3 || dfEmptyArr.width !== 2) {
        throw new Error(`31. Empty-array filter failed: expected (3, 2), got (${dfEmptyArr.height}, ${dfEmptyArr.width})`);
    }
});

/** 39. Multiple callback predicates ANDed together */
test("39. Multiple callback predicates ANDed together", () => {
    const dfMultiCallbacks = df.filter(
        row => row.age >= 25,
        row => row.name.startsWith("C")
    );
    if (dfMultiCallbacks.height !== 1 || dfMultiCallbacks.toDicts()[0].name !== "Charlie") {
        throw new Error("32. Multiple callback predicates ANDing failed");
    }
});

/** 40. Short-circuiting: expression failure skips callback */
test("40. Short-circuiting: expression failure skips callback", () => {
    let cbCallsAfterExpr = 0;
    df.filter(
        $df.col("age").ge(30), // only matches Alice (1 row)
        row => {
            cbCallsAfterExpr++;
            return row.name === "Alice";
        }
    );
    if (cbCallsAfterExpr !== 1) {
        throw new Error(`33. Expected callback to be invoked once after expr short-circuit, got ${cbCallsAfterExpr}`);
    }
});

/** 41. Short-circuiting: first callback failure skips second callback */
test("41. Short-circuiting: first callback failure skips second callback", () => {
    let secondCbCalls = 0;
    df.filter(
        row => row.age >= 30, // only matches Alice (1 row)
        row => {
            secondCbCalls++;
            return row.name === "Alice";
        }
    );
    if (secondCbCalls !== 1) {
        throw new Error(`33. Expected second callback to be invoked once after first callback short-circuit, got ${secondCbCalls}`);
    }
});

/** 42. undefined -> null normalization inside rowObj getter */
test("42. undefined -> null normalization inside rowObj getter", () => {
    const dfUndef = new DataFrame({
        id: [1, 2],
        val: [undefined, 42]
    });
    const seenVals: unknown[] = [];
    const dfUndefFiltered = dfUndef.filter(row => {
        seenVals.push(row.val);
        return row.val === null;
    });
    if (seenVals[0] !== null || dfUndefFiltered.height !== 1 || dfUndefFiltered.toDicts()[0].id !== 1) {
        throw new Error(`34. undefined -> null normalization in rowObj failed: seen=${JSON.stringify(seenVals)}`);
    }
});

/** 43. Callback returning non-boolean truthy / falsy values */
test("43. Callback returning non-boolean truthy / falsy values", () => {
    const dfTruthyReturn = new DataFrame({
        id: [1, 2, 3, 4, 5, 6]
    });
    const returnVals: unknown[] = [0, "", NaN, null, 1, "ok"];
    const dfTruthyRes = dfTruthyReturn.filter(row => returnVals[row.id - 1]);
    if (dfTruthyRes.height !== 2 || dfTruthyRes.toDicts()[0].id !== 5 || dfTruthyRes.toDicts()[1].id !== 6) {
        throw new Error(`35. Non-boolean truthy/falsy callback return failed: ${JSON.stringify(dfTruthyRes.toDicts())}`);
    }
});

/** 44. Non-existent column in expression throws on non-empty DataFrame */
test("44. Non-existent column in expression throws on non-empty DataFrame", () => {
    let threwMissingCol = false;
    try {
        df.filter($df.col("does_not_exist").gt(1));
    } catch {
        threwMissingCol = true;
    }
    if (!threwMissingCol) {
        throw new Error("36. Expected error when filtering on a non-existent column");
    }
});

/** 45. Deeply nested predicate arrays (verifies .flat(Infinity)) */
test("45. Deeply nested predicate arrays (verifies .flat(Infinity))", () => {
    const dfDeeplyNested = df.filter([
        [$df.col("age").ge(25)],
        [[(row: any) => row.name !== "Alice"]]
    ] as any);
    if (dfDeeplyNested.height !== 1 || dfDeeplyNested.toDicts()[0].name !== "Charlie") {
        throw new Error("37. Deeply nested predicate array failed");
    }
});

/** 46. TypedArray input columns filter correctly (note: filterByMask returns plain Array) */
test("46. TypedArray input columns filter correctly (note: filterByMask returns plain Array)", () => {
    const dfTypedBacking = new DataFrame({
        floats: new Float64Array([10.5, 20.5, 30.5]),
        ints: new Int32Array([1, 2, 3])
    });
    const dfTypedBackingRes = dfTypedBacking.filter($df.col("floats").gt(15));
    if (dfTypedBackingRes.height !== 2 || dfTypedBackingRes.item(0, "floats") !== 20.5 || dfTypedBackingRes.item(1, "ints") !== 3) {
        throw new Error("38. Expected filtered TypedArray columns to preserve values");
    }
});



