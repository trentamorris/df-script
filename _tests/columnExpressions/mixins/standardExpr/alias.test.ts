import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/alias.test.ts...");

const df = $df.dataFrame({ a: [1, 2, 3] });

/** 1. Basic alias renaming */
test("1. Basic alias renaming", () => {
    const res = df.select([$df.col("a").alias("renamed_a")]);
    assertDeepEqual(res.columns, ["renamed_a"], "1. columns should contain renamed_a");
    assertDeepEqual(res.toDicts(), [
        { renamed_a: 1 },
        { renamed_a: 2 },
        { renamed_a: 3 }
    ], "1. values should match original column");
});

/** 2. Chained computed expression with alias */
test("2. Chained computed expression with alias", () => {
    const res = df.select([$df.col("a").add(10).alias("added_ten")]);
    assertDeepEqual(res.columns, ["added_ten"], "2. columns should contain added_ten");
    assertDeepEqual(res.toDicts(), [
        { added_ten: 11 },
        { added_ten: 12 },
        { added_ten: 13 }
    ], "2. computed values should match");
});

/** 3. Overriding previous alias with a second alias call */
test("3. Overriding previous alias with a second alias call", () => {
    const res = df.select([$df.col("a").alias("first_name").alias("final_name")]);
    assertDeepEqual(res.columns, ["final_name"], "3. previous alias should be replaced");
    assert(!("first_name" in (res.toDicts()[0] as any)), "3. first_name should not exist");
    assertDeepEqual(res.toDicts(), [
        { final_name: 1 },
        { final_name: 2 },
        { final_name: 3 }
    ], "3. final alias values should match");
});

/** 4. Aliasing to the same name */
test("4. Aliasing to the same name", () => {
    const res = df.select([$df.col("a").alias("a")]);
    assertDeepEqual(res.columns, ["a"], "4. columns should remain a");
    assertDeepEqual(res.toDicts(), [{ a: 1 }, { a: 2 }, { a: 3 }], "4. values should match");
});

/** 5. Empty string alias (falsy fallback keeps original column name) */
test("5. Empty string alias (falsy fallback keeps original column name)", () => {
    const res = df.select([$df.col("a").alias("")]);
    assertDeepEqual(res.columns, ["a"], "5. empty string alias falls back to original column name");
    assertEqual((res.toDicts()[0] as any)["a"], 1, "5. value under fallback column key");
});

/** 6. Whitespace-only alias */
test("6. Whitespace-only alias", () => {
    const ws = "   ";
    const res = df.select([$df.col("a").alias(ws)]);
    assertDeepEqual(res.columns, [ws], "6. whitespace-only column name should be preserved");
    assertEqual((res.toDicts()[0] as any)[ws], 1, "6. value under whitespace key");
});

/** 7. Alias with spaces */
test("7. Alias with spaces", () => {
    const key = "my column name";
    const res = df.select([$df.col("a").alias(key)]);
    assertDeepEqual(res.columns, [key], "7. spaces in alias should be preserved");
    assertEqual((res.toDicts()[1] as any)[key], 2, "7. value under spaced key");
});

/** 8. Alias with special characters and punctuation */
test("8. Alias with special characters and punctuation", () => {
    const key = "col!@#$%^&*()-+=;:,<>?/";
    const res = df.select([$df.col("a").alias(key)]);
    assertDeepEqual(res.columns, [key], "8. special chars should be preserved");
    assertEqual((res.toDicts()[2] as any)[key], 3, "8. value under special char key");
});

/** 9. Alias with dots */
test("9. Alias with dots", () => {
    const key = "a.b.c";
    const res = df.select([$df.col("a").alias(key)]);
    assertDeepEqual(res.columns, [key], "9. dots in alias should be preserved");
    assertEqual((res.toDicts()[0] as any)[key], 1, "9. value under dotted key");
});

/** 10. Alias with brackets */
test("10. Alias with brackets", () => {
    const key = "arr[0]{x}";
    const res = df.select([$df.col("a").alias(key)]);
    assertDeepEqual(res.columns, [key], "10. brackets in alias should be preserved");
    assertEqual((res.toDicts()[0] as any)[key], 1, "10. value under bracketed key");
});

/** 11. Alias with Unicode characters */
test("11. Alias with Unicode characters", () => {
    const key = "日本語カラム_αβγ";
    const res = df.select([$df.col("a").alias(key)]);
    assertDeepEqual(res.columns, [key], "11. Unicode alias should be preserved");
    assertEqual((res.toDicts()[0] as any)[key], 1, "11. value under Unicode key");
});

/** 12. Alias with emoji */
test("12. Alias with emoji", () => {
    const key = "score_🚀_💯";
    const res = df.select([$df.col("a").alias(key)]);
    assertDeepEqual(res.columns, [key], "12. emoji alias should be preserved");
    assertEqual((res.toDicts()[1] as any)[key], 2, "12. value under emoji key");
});

/** 13. Alias with RTL text */
test("13. Alias with RTL text", () => {
    const key = "عمود_البيانات";
    const res = df.select([$df.col("a").alias(key)]);
    assertDeepEqual(res.columns, [key], "13. RTL alias should be preserved");
    assertEqual((res.toDicts()[2] as any)[key], 3, "13. value under RTL key");
});

/** 14. Numeric string alias "0" */
test("14. Numeric string alias \"0\"", () => {
    const res = df.select([$df.col("a").alias("0")]);
    assertDeepEqual(res.columns, ["0"], "14. numeric string '0' should be preserved");
    assertEqual((res.toDicts()[0] as any)["0"], 1, "14. value under '0' key");
});

/** 15. Numeric string alias "123" */
test("15. Numeric string alias \"123\"", () => {
    const res = df.select([$df.col("a").alias("123")]);
    assertDeepEqual(res.columns, ["123"], "15. numeric string '123' should be preserved");
    assertEqual((res.toDicts()[2] as any)["123"], 3, "15. value under '123' key");
});

/** 16. Prototype key alias "__proto__" (not added as own enumerable column key) */
test("16. Prototype key alias \"__proto__\" (not added as own enumerable column key)", () => {
    const res = df.select([$df.col("a").alias("__proto__")]);
    assertDeepEqual(res.columns, [], "16. __proto__ is not stored as an own enumerable column key");
    assertEqual(res.height, 3, "16. row count remains 3");
});

/** 17. Prototype key alias "constructor" */
test("17. Prototype key alias \"constructor\"", () => {
    const res = df.select([$df.col("a").alias("constructor")]);
    assertDeepEqual(res.columns, ["constructor"], "17. constructor should be in columns");
    assertEqual(res.toArray("constructor")[0], 1, "17. value under constructor column");
});

/** 18. Prototype key alias "toString" */
test("18. Prototype key alias \"toString\"", () => {
    const res = df.select([$df.col("a").alias("toString")]);
    assertDeepEqual(res.columns, ["toString"], "18. toString should be in columns");
    assertEqual(res.toArray("toString")[1], 2, "18. value under toString column");
});

/** 19. Aliasing literal numeric expression (select yields single row) */
test("19. Aliasing literal numeric expression (select yields single row)", () => {
    const res = df.select([$df.lit(42).alias("answer")]);
    assertDeepEqual(res.columns, ["answer"], "19. lit alias column name");
    assertDeepEqual(res.toArray("answer"), [42], "19. lit alias values");
});

/** 20. Aliasing literal string expression (select yields single row) */
test("20. Aliasing literal string expression (select yields single row)", () => {
    const res = df.select([$df.lit("hello").alias("greeting")]);
    assertDeepEqual(res.columns, ["greeting"], "20. lit string alias column name");
    assertDeepEqual(res.toArray("greeting"), ["hello"], "20. lit string alias values");
});

/** 21. withColumns with new alias appends column */
test("21. withColumns with new alias appends column", () => {
    const res = df.withColumns([$df.col("a").alias("b")]);
    assertDeepEqual(res.columns, ["a", "b"], "21. withColumns should append new aliased column");
    assertDeepEqual(res.toArray("a"), [1, 2, 3], "21. original column a preserved");
    assertDeepEqual(res.toArray("b"), [1, 2, 3], "21. new column b added");
});

/** 22. withColumns with same name overwrites existing column */
test("22. withColumns with same name overwrites existing column", () => {
    const res = df.withColumns([$df.col("a").mul(10).alias("a")]);
    assertDeepEqual(res.columns, ["a"], "22. withColumns should not duplicate column a");
    assertDeepEqual(res.toArray("a"), [10, 20, 30], "22. column a should be overwritten");
});

/** 23. Multiple aliases from single source column in select */
test("23. Multiple aliases from single source column in select", () => {
    const res = df.select([
        $df.col("a").alias("a1"),
        $df.col("a").alias("a2"),
        $df.col("a").mul(2).alias("a_doubled")
    ]);
    assertDeepEqual(res.columns, ["a1", "a2", "a_doubled"], "23. all three aliased columns present");
    assertDeepEqual(res.toArray("a1"), [1, 2, 3], "23. a1 values");
    assertDeepEqual(res.toArray("a2"), [1, 2, 3], "23. a2 values");
    assertDeepEqual(res.toArray("a_doubled"), [2, 4, 6], "23. a_doubled values");
});

/** 24. Alias in groupBy().agg() */
test("24. Alias in groupBy().agg()", () => {
    const dfGroup = $df.dataFrame({ g: ["x", "x", "y"], val: [10, 20, 30] });
    const res = dfGroup.groupBy("g").agg([
        $df.col("val").sum().alias("total_val"),
        $df.col("val").mean().alias("avg_val")
    ]).sort("g");
    assertDeepEqual(res.columns, ["g", "total_val", "avg_val"], "24. agg columns present");
    assertDeepEqual(res.toArray("total_val"), [30, 30], "24. total_val values");
    assertDeepEqual(res.toArray("avg_val"), [15, 30], "24. avg_val values");
});

/** 25. Alias with window function .over() */
test("25. Alias with window function .over()", () => {
    const dfWin = $df.dataFrame({ g: ["x", "x", "y"], val: [10, 20, 30] });
    const res = dfWin.select([
        $df.col("val").sum().over("g").alias("group_sum")
    ]);
    assertDeepEqual(res.columns, ["group_sum"], "25. window alias column name");
    assertDeepEqual(res.toArray("group_sum"), [30, 30, 30], "25. window alias values");
});

/** 26. Alias used inside filter() result */
test("26. Alias used inside filter() result", () => {
    const res = df.filter($df.col("a").gt(1)).select([$df.col("a").alias("filtered_a")]);
    assertDeepEqual(res.columns, ["filtered_a"], "26. filtered alias column name");
    assertDeepEqual(res.toArray("filtered_a"), [2, 3], "26. filtered alias values");
});

/** 27. Alias preserved with sort() */
test("27. Alias preserved with sort()", () => {
    const dfUnsorted = $df.dataFrame({ a: [3, 1, 2] });
    const res = dfUnsorted.select([$df.col("a").alias("s")]).sort("s");
    assertDeepEqual(res.columns, ["s"], "27. sorted alias column name");
    assertEqual(res.height, 3, "27. sorted alias row count");
});

/** 28. Alias on sliced DataFrame */
test("28. Alias on sliced DataFrame", () => {
    const dfBig = $df.dataFrame({ a: [10, 20, 30, 40, 50] });
    const res = dfBig.slice(1, 3).select([$df.col("a").alias("sliced_a")]);
    assertDeepEqual(res.columns, ["sliced_a"], "28. sliced alias column name");
    assertDeepEqual(res.toArray("sliced_a"), [20, 30], "28. sliced alias values");
});

/** 29. Alias on empty slice(2, 2) */
test("29. Alias on empty slice(2, 2)", () => {
    const res = df.slice(2, 2).select([$df.col("a").alias("empty_slice_a")]);
    assertDeepEqual(res.columns, ["empty_slice_a"], "29. empty slice keeps aliased column name");
    assertEqual(res.height, 0, "29. empty slice should have 0 rows");
});

/** 30. Alias on empty filter() result */
test("30. Alias on empty filter() result", () => {
    const res = df.filter($df.col("a").gt(100)).select([$df.col("a").alias("empty_filter_a")]);
    assertDeepEqual(res.columns, ["empty_filter_a"], "30. empty filter keeps aliased column name");
    assertEqual(res.height, 0, "30. empty filter should have 0 rows");
});

/** 31. Alias on 0-row DataFrame */
test("31. Alias on 0-row DataFrame", () => {
    const emptyDf = $df.dataFrame({ a: [] as number[] });
    const res = emptyDf.select([$df.col("a").alias("b")]);
    assertDeepEqual(res.columns, ["b"], "31. 0-row DF keeps aliased column name");
    assertEqual(res.height, 0, "31. 0-row DF should have 0 rows");
});

/** 32. Alias on all-null column */
test("32. Alias on all-null column", () => {
    const nullDf = $df.dataFrame({ a: [null, null, null] });
    const res = nullDf.select([$df.col("a").alias("null_col")]);
    assertDeepEqual(res.columns, ["null_col"], "32. all-null column keeps aliased name");
    assertDeepEqual(res.toArray("null_col"), [null, null, null], "32. all-null values preserved");
});

/** 33. Schema dtype preservation after alias */
test("33. Schema dtype preservation after alias", () => {
    const typedDf = $df.dataFrame({ n: [1, 2, 3], s: ["x", "y", "z"] });
    const res = typedDf.select([
        $df.col("n").alias("n2"),
        $df.col("s").alias("s2")
    ]);
    assertEqual(res.schema.n2, typedDf.schema.n, "33. numeric dtype should be preserved");
    assertEqual(res.schema.s2, typedDf.schema.s, "33. string dtype should be preserved");
});

/** 34. Expression immutability when aliasing */
test("34. Expression immutability when aliasing", () => {
    const baseExpr = $df.col("a");
    const aliasedExpr = baseExpr.alias("b");
    const resBase = df.select([baseExpr]);
    const resAliased = df.select([aliasedExpr]);
    assertDeepEqual(resBase.columns, ["a"], "34. original expr output name must remain a");
    assertDeepEqual(resAliased.columns, ["b"], "34. derived expr output name must be b");
});

/** 35. Idempotency of repeated alias to same name */
test("35. Idempotency of repeated alias to same name", () => {
    const res = df.select([$df.col("a").alias("same").alias("same").alias("same")]);
    assertDeepEqual(res.columns, ["same"], "35. repeated identical alias should be idempotent");
    assertDeepEqual(res.toArray("same"), [1, 2, 3], "35. values should remain unchanged");
});

/** 36. Performance / scale test with 10,000 rows */
test("36. Performance / scale test with 10,000 rows", () => {
    const n = 10_000;
    const arr = new Array<number>(n);
    for (let i = 0; i < n; i++) arr[i] = i;
    const largeDf = $df.dataFrame({ a: arr });
    const res = largeDf.select([$df.col("a").alias("a_large")]);
    assertDeepEqual(res.columns, ["a_large"], "36. 10k row alias column name");
    assertEqual(res.height, n, "36. 10k row count preserved");
    assertEqual(res.toArray("a_large")[0], 0, "36. first value matches");
    assertEqual(res.toArray("a_large")[n - 1], n - 1, "36. last value matches");
});

console.log("Passed columnExpressions/mixins/standardExpr/alias.test.ts (36 tests)!");
