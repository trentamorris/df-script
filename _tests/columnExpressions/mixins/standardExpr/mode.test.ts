import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/mode.test.ts...");

/** 1. mode basic behavior */
test("1. mode basic behavior", () => {
    const df = $df.dataFrame([{ val: "apple" }, { val: "banana" }, { val: "apple" }]);
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, ["apple"], "basic mode");
});

/** 2. empty DataFrame returns null */
test("2. empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res.length, 1, "empty df produces one agg row");
    assertEqual(res[0].m, null, "empty df mode is null");
});

/** 3. single row returns single-element array */
test("3. single row returns single-element array", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [42], "single row mode");
});

/** 4. all unique values (tie-breaking returns all sorted) */
test("4. all unique values (tie-breaking returns all sorted)", () => {
    const df = $df.dataFrame({ val: [30, 10, 20] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [10, 20, 30], "all unique values sorted");
});

/** 5. multimodal ties (two values tied at max frequency > 1) */
test("5. multimodal ties (two values tied at max frequency > 1)", () => {
    const df = $df.dataFrame({ val: [3, 1, 2, 3, 1] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [1, 3], "multimodal ties sorted");
});

/** 6. all identical values */
test("6. all identical values", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [7], "all identical values");
});

/** 7. all null values */
test("7. all null values", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all null mode is null");
});

/** 8. all undefined values */
test("8. all undefined values", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all undefined mode is null");
});

/** 9. all NaN values */
test("9. all NaN values", () => {
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "all NaN mode is null");
});

/** 10. mixed null, undefined, and NaN ignored */
test("10. mixed null, undefined, and NaN ignored", () => {
    const df = $df.dataFrame({ val: [null, 5, undefined, NaN, 5, 2] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [5], "mixed nulls and NaN ignored");
});

/** 11. NaN frequency ignored even when NaN is most frequent */
test("11. NaN frequency ignored even when NaN is most frequent", () => {
    const df = $df.dataFrame({ val: [NaN, NaN, NaN, 1, 2, 2] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [2], "NaN frequency ignored");
});

/** 12. -0 vs +0 treated as the same key */
test("12. -0 vs +0 treated as the same key", () => {
    const df = $df.dataFrame({ val: [-0, +0, 1] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m.length, 1, "-0 and +0 collapse to single mode");
    assertEqual(res[0].m[0] === 0, true, "collapsed mode equals 0");
});

/** 13. +Infinity as mode */
test("13. +Infinity as mode", () => {
    const df = $df.dataFrame({ val: [Infinity, 1, Infinity, 2] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m.length, 1, "+Infinity single mode");
    assertEqual(res[0].m[0], Infinity, "+Infinity value");
});

/** 14. -Infinity as mode */
test("14. -Infinity as mode", () => {
    const df = $df.dataFrame({ val: [-Infinity, 1, -Infinity, 2] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m.length, 1, "-Infinity single mode");
    assertEqual(res[0].m[0], -Infinity, "-Infinity value");
});

/** 15. mixed +Infinity and -Infinity multimodal tie */
test("15. mixed +Infinity and -Infinity multimodal tie", () => {
    const df = $df.dataFrame({ val: [Infinity, -Infinity, Infinity, -Infinity] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m.length, 2, "±Infinity tie length");
    assertEqual(res[0].m[0], -Infinity, "±Infinity first is -Infinity");
    assertEqual(res[0].m[1], Infinity, "±Infinity second is +Infinity");
});

/** 16. empty string as mode */
test("16. empty string as mode", () => {
    const df = $df.dataFrame({ val: ["", "a", "", "b"] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [""], "empty string mode");
});

/** 17. prototype string "__proto__" as mode */
test("17. prototype string \"__proto__\" as mode", () => {
    const df = $df.dataFrame({ val: ["__proto__", "a", "__proto__"] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, ["__proto__"], "__proto__ mode");
});

/** 18. prototype string "constructor" as mode */
test("18. prototype string \"constructor\" as mode", () => {
    const df = $df.dataFrame({ val: ["constructor", "a", "constructor"] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, ["constructor"], "constructor mode");
});

/** 19. prototype string "toString" as mode */
test("19. prototype string \"toString\" as mode", () => {
    const df = $df.dataFrame({ val: ["toString", "a", "toString"] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, ["toString"], "toString mode");
});

/** 20. booleans */
test("20. booleans", () => {
    const df = $df.dataFrame({ val: [true, false, true, true, false] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [true], "boolean mode");
});

/** 21. Date objects compared by timestamp */
test("21. Date objects compared by timestamp", () => {
    const d1 = new Date("2025-01-01T00:00:00.000Z");
    const d2 = new Date("2025-01-01T00:00:00.000Z");
    const d3 = new Date("2025-06-01T00:00:00.000Z");
    const df = $df.dataFrame({ val: [d1, d3, d2] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m.length, 1, "Date mode length");
    assertEqual(res[0].m[0] instanceof Date, true, "Date mode preserves Date instance");
    assertEqual(res[0].m[0].getTime(), d1.getTime(), "Date mode matches timestamp");
});

/** 22. BigInt values */
test("22. BigInt values", () => {
    const df = $df.dataFrame({ val: [10n, 20n, 10n, 30n] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [10n], "BigInt mode");
});

/** 23. groupBy().agg() with all-null group */
test("23. groupBy().agg() with all-null group", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [1, 1, null, null],
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").mode().alias("m"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res[0].m, [1], "group a mode");
    assertEqual(res[1].m, null, "group b all-null mode");
});

/** 24. groupBy().agg() on empty DataFrame */
test("24. groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").mode().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "empty groupBy agg has 0 rows");
});

/** 25. groupBy().agg() with "__proto__" group key */
test("25. groupBy().agg() with \"__proto__\" group key", () => {
    const df = $df.dataFrame({
        g: ["__proto__", "__proto__", "normal"],
        val: [9, 9, 1],
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").mode().alias("m"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 2, "two distinct groups including __proto__");
    const protoRow = res.find((r) => r.g === "__proto__");
    assertDeepEqual(protoRow.m, [9], "__proto__ group mode");
});

/** 26. .over() with interleaved groups */
test("26. .over() with interleaved groups", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b", "a"],
        val: [1, 10, 1, 20, 2],
    });
    const res = df
        .select([$df.col("g"), $df.col("val").mode().over("g").alias("m")])
        .toDicts() as any[];
    assertDeepEqual(res[0].m, [1], "over interleaved row 0 (a)");
    assertDeepEqual(res[1].m, [10, 20], "over interleaved row 1 (b)");
    assertDeepEqual(res[2].m, [1], "over interleaved row 2 (a)");
    assertDeepEqual(res[3].m, [10, 20], "over interleaved row 3 (b)");
    assertDeepEqual(res[4].m, [1], "over interleaved row 4 (a)");
});

/** 27. .over() with null group key */
test("27. .over() with null group key", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, null],
        val: [5, 1, 5, 2],
    });
    const res = df
        .select([$df.col("g"), $df.col("val").mode().over("g").alias("m")])
        .toDicts() as any[];
    assertDeepEqual(res[0].m, [5], "over null key row 0");
    assertDeepEqual(res[1].m, [1], "over non-null key row 1");
    assertDeepEqual(res[2].m, [5], "over null key row 2");
});

/** 28. .over() with multi-column partition */
test("28. .over() with multi-column partition", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [10, 10, 30, 40],
    });
    const res = df
        .select([$df.col("val").mode().over(["g1", "g2"]).alias("m")])
        .toDicts() as any[];
    assertDeepEqual(res[0].m, [10], "multi-col over (a, 1)");
    assertDeepEqual(res[1].m, [10], "multi-col over (a, 1)");
    assertDeepEqual(res[2].m, [30], "multi-col over (a, 2)");
    assertDeepEqual(res[3].m, [40], "multi-col over (b, 1)");
});

/** 29. predicate pushdown / filtered DataFrame */
test("29. predicate pushdown / filtered DataFrame", () => {
    const df = $df.dataFrame({
        flag: [true, true, false, false, false],
        val: [1, 1, 9, 9, 9],
    });
    const res = df
        .filter($df.col("flag").eq(true))
        .select([$df.col("val").mode().alias("m")])
        .toDicts() as any[];
    assertDeepEqual(res[0].m, [1], "filtered df mode");
});

/** 30. Expr reuse across DataFrames of different sizes */
test("30. Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").mode().alias("m");
    const dfSmall = $df.dataFrame({ val: [1, 2, 1] });
    const dfLarge = $df.dataFrame({ val: [5, 5, 6, 7, 5, 8] });
    const r1 = dfSmall.select([expr]).toDicts() as any[];
    const r2 = dfLarge.select([expr]).toDicts() as any[];
    assertDeepEqual(r1[0].m, [1], "reused expr on small df");
    assertDeepEqual(r2[0].m, [5], "reused expr on large df");
});

/** 31. idempotency */
test("31. idempotency", () => {
    const df = $df.dataFrame({ val: [4, 2, 4, 3, 2, 4] });
    const expr = $df.col("val").mode().alias("m");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    assertDeepEqual(r1[0].m, r2[0].m, "idempotent mode result");
});

/** 32. computed input expression */
test("32. computed input expression", () => {
    const df = $df.dataFrame({ val: [1, 2, 1, 3] });
    const res = df.select([$df.col("val").add(10).mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [11], "computed input mode");
});

/** 33. special column names */
test("33. special column names", () => {
    const colName = "user.score-val (1)";
    const df = $df.dataFrame([{ [colName]: "x" }, { [colName]: "y" }, { [colName]: "x" }]);
    const res = df.select([$df.col(colName).mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, ["x"], "special column name mode");
});

/** 34. missing column throws */
test("34. missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("does_not_exist").mode().alias("m")]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

/** 35. large dataset (10,000 rows) */
test("35. large dataset (10,000 rows)", () => {
    const n = 10000;
    const vals: number[] = new Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i % 5 === 0 ? 99 : i % 4;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [0, 1, 2, 3, 99], "large dataset mode");
});

/** 36. without alias() preserves column name */
test("36. without alias() preserves column name", () => {
    const df = $df.dataFrame({ val: [2, 3, 2, 4] });
    const res = df.select([$df.col("val").mode()]).toDicts() as any[];
    assertDeepEqual(res[0].val, [2], "mode preserves column name without alias");
});

/** 37. withColumns() broadcasts mode across rows */
test("37. withColumns() broadcasts mode across rows", () => {
    const df = $df.dataFrame({ val: [1, 2, 1, 3] });
    const res = df.withColumns($df.col("val").mode().alias("m")).toDicts() as any[];
    assertEqual(res.length, 4, "withColumns keeps row count");
    assertDeepEqual(res[0].m, [1], "withColumns row 0 mode");
    assertDeepEqual(res[3].m, [1], "withColumns row 3 mode");
});

/** 38. .over() on empty DataFrame */
test("38. .over() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.select([$df.col("val").mode().over("g").alias("m")]).toDicts() as any[];
    assertEqual(res.length, 0, "over on empty df returns 0 rows");
});

/** 39. .over() with all-null group */
test("39. .over() with all-null group", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [7, 7, null, null],
    });
    const res = df
        .select([$df.col("g"), $df.col("val").mode().over("g").alias("m")])
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res[0].m, [7], "over group a mode");
    assertEqual(res[2].m, null, "over group b all-null mode");
});

/** 40. string tie-breaking returns sorted array */
test("40. string tie-breaking returns sorted array", () => {
    const df = $df.dataFrame({ val: ["pear", "apple", "pear", "apple", "mango"] });
    const res = df.select([$df.col("val").mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, ["apple", "pear"], "string tie-breaking sorted");
});

/** 41. chained binary expressions before mode */
test("41. chained binary expressions before mode", () => {
    const df = $df.dataFrame({ val: [1, 2, 1, 3] });
    const res = df.select([$df.col("val").add(10).mul(2).mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [22], "chained binary input mode");
});

/** 42. binary expression between two columns before mode */
test("42. binary expression between two columns before mode", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4], b: [9, 8, 7, 1] });
    const res = df.select([$df.col("a").add($df.col("b")).mode().alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [10], "two-column binary input mode");
});

/** 43. computed input expression with .over() window */
test("43. computed input expression with .over() window", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "a", "b", "b", "b"],
        val: [1, 2, 1, 5, 5, 6],
    });
    const res = df
        .select([$df.col("g"), $df.col("val").add(10).mode().over("g").alias("m")])
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res[0].m, [11], "computed over group a mode");
    assertDeepEqual(res[3].m, [15], "computed over group b mode");
});
