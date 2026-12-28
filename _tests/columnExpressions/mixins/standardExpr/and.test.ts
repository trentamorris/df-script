import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/and.test.ts...");

/** 1. Kleene 3-valued logic: true AND true => true */
test("1. Kleene 3-valued logic: true AND true => true", () => {
    const df = $df.dataFrame({ a: [true], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true], "true AND true should be true");
});

/** 2. Kleene 3-valued logic: true AND false => false */
test("2. Kleene 3-valued logic: true AND false => false", () => {
    const df = $df.dataFrame({ a: [true], b: [false] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [false], "true AND false should be false");
});

/** 3. Kleene 3-valued logic: false AND true => false */
test("3. Kleene 3-valued logic: false AND true => false", () => {
    const df = $df.dataFrame({ a: [false], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [false], "false AND true should be false");
});

/** 4. Kleene 3-valued logic: false AND false => false */
test("4. Kleene 3-valued logic: false AND false => false", () => {
    const df = $df.dataFrame({ a: [false], b: [false] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [false], "false AND false should be false");
});

/** 5. Kleene 3-valued logic: true AND null => null */
test("5. Kleene 3-valued logic: true AND null => null", () => {
    const df = $df.dataFrame({ a: [true], b: [null] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [null], "true AND null should be null");
});

/** 6. Kleene 3-valued logic: null AND true => null */
test("6. Kleene 3-valued logic: null AND true => null", () => {
    const df = $df.dataFrame({ a: [null], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [null], "null AND true should be null");
});

/** 7. Kleene 3-valued logic: false AND null => false */
test("7. Kleene 3-valued logic: false AND null => false", () => {
    const df = $df.dataFrame({ a: [false], b: [null] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [false], "false AND null should be false");
});

/** 8. Kleene 3-valued logic: null AND false => false */
test("8. Kleene 3-valued logic: null AND false => false", () => {
    const df = $df.dataFrame({ a: [null], b: [false] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [false], "null AND false should be false");
});

/** 9. Kleene 3-valued logic: null AND null => null */
test("9. Kleene 3-valued logic: null AND null => null", () => {
    const df = $df.dataFrame({ a: [null], b: [null] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [null], "null AND null should be null");
});

/** 10. Scalar RHS: .and(true) */
test("10. Scalar RHS: .and(true)", () => {
    const df = $df.dataFrame({ a: [true, false, null] });
    const res = df.select([$df.col("a").and(true).alias("c")]).toArray("c");
    assertDeepEqual(res, [true, false, null], "Scalar .and(true) should preserve a");
});

/** 11. Scalar RHS: .and(false) */
test("11. Scalar RHS: .and(false)", () => {
    const df = $df.dataFrame({ a: [true, false, null] });
    const res = df.select([$df.col("a").and(false).alias("c")]).toArray("c");
    assertDeepEqual(res, [false, false, false], "Scalar .and(false) should be all false");
});

/** 12. Scalar RHS: .and(null) */
test("12. Scalar RHS: .and(null)", () => {
    const df = $df.dataFrame({ a: [true, false, null] });
    const res = df.select([$df.col("a").and(null).alias("c")]).toArray("c");
    assertDeepEqual(res, [null, false, null], "Scalar .and(null) should short-circuit only false");
});

/** 13. Scalar RHS: .and(undefined) */
test("13. Scalar RHS: .and(undefined)", () => {
    const df = $df.dataFrame({ a: [true, false, null] });
    const res = df.select([$df.col("a").and(undefined as any).alias("c")]).toArray("c");
    assertDeepEqual(res, [null, false, null], "Scalar .and(undefined) should behave like null");
});

/** 14. $df.lit(true) as RHS */
test("14. $df.lit(true) as RHS", () => {
    const df = $df.dataFrame({ a: [true, false, null] });
    const res = df.select([$df.col("a").and($df.lit(true)).alias("c")]).toArray("c");
    assertDeepEqual(res, [true, false, null], ".and($df.lit(true)) should preserve a");
});

/** 15. $df.lit(false) as RHS */
test("15. $df.lit(false) as RHS", () => {
    const df = $df.dataFrame({ a: [true, false, null] });
    const res = df.select([$df.col("a").and($df.lit(false)).alias("c")]).toArray("c");
    assertDeepEqual(res, [false, false, false], ".and($df.lit(false)) should be all false");
});

/** 16. $df.lit(null) as RHS */
test("16. $df.lit(null) as RHS", () => {
    const df = $df.dataFrame({ a: [true, false, null] });
    const res = df.select([$df.col("a").and($df.lit(null)).alias("c")]).toArray("c");
    assertDeepEqual(res, [null, false, null], ".and($df.lit(null)) should match scalar null");
});

/** 17. Self-and: col("a").and(col("a")) */
test("17. Self-and: col(\"a\").and(col(\"a\"))", () => {
    const df = $df.dataFrame({ a: [true, false, null] });
    const res = df.select([$df.col("a").and($df.col("a")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true, false, null], "Self-and should return a unchanged");
});

/** 18. Computed expression as RHS */
test("18. Computed expression as RHS", () => {
    const df = $df.dataFrame({ a: [true, true, false, false], x: [1, 5, 1, 5] });
    const res = df.select([$df.col("a").and($df.col("x").gt(3)).alias("c")]).toArray("c");
    assertDeepEqual(res, [false, true, false, false], "Computed expression RHS should evaluate properly");
});

/** 19. Commutativity: a.and(b) === b.and(a) across all 9 Kleene pairs */
test("19. Commutativity: a.and(b) === b.and(a) across all 9 Kleene pairs", () => {
    const df = $df.dataFrame({
        a: [true, true, true, false, false, false, null, null, null],
        b: [true, false, null, true, false, null, true, false, null]
    });
    const ab = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    const ba = df.select([$df.col("b").and($df.col("a")).alias("c")]).toArray("c");
    assertDeepEqual(ab, ba, "and() should be commutative");
});

/** 20. Associativity: (a.and(b)).and(c) === a.and(b.and(c)) */
test("20. Associativity: (a.and(b)).and(c) === a.and(b.and(c))", () => {
    const df = $df.dataFrame({
        a: [true, true, false, null, null],
        b: [true, null, null, true, false],
        c: [false, true, true, null, null]
    });
    const left = df.select([$df.col("a").and($df.col("b")).and($df.col("c")).alias("r")]).toArray("r");
    const right = df.select([$df.col("a").and($df.col("b").and($df.col("c"))).alias("r")]).toArray("r");
    assertDeepEqual(left, right, "and() should be associative");
});

/** 21. Chaining multiple .and() calls */
test("21. Chaining multiple .and() calls", () => {
    const df = $df.dataFrame({
        a: [true, true, true, true],
        b: [true, true, false, true],
        c: [true, false, true, null]
    });
    const res = df.select([$df.col("a").and($df.col("b")).and($df.col("c")).alias("out")]).toArray("out");
    assertDeepEqual(res, [true, false, false, null], "Chained .and().and() should evaluate left-to-right");
});

/** 22. undefined values in LHS column */
test("22. undefined values in LHS column", () => {
    const df = $df.dataFrame({ a: [undefined, undefined, undefined], b: [true, false, null] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [null, false, null], "undefined in LHS should behave like null");
});

/** 23. undefined values in RHS column */
test("23. undefined values in RHS column", () => {
    const df = $df.dataFrame({ a: [true, false, null], b: [undefined, undefined, undefined] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [null, false, null], "undefined in RHS should behave like null");
});

/** 24. Non-boolean 0 is treated as true (strict v === false check) */
test("24. Non-boolean 0 is treated as true (strict v === false check)", () => {
    const df = $df.dataFrame({ a: [0 as any], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true], "0 AND true evaluates to true because and() only checks v === false");
});

/** 25. Non-boolean 1 is treated as true */
test("25. Non-boolean 1 is treated as true", () => {
    const df = $df.dataFrame({ a: [1 as any], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true], "1 AND true should evaluate to true");
});

/** 26. Empty string "" is treated as true (strict v === false check) */
test("26. Empty string \"\" is treated as true (strict v === false check)", () => {
    const df = $df.dataFrame({ a: ["" as any], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true], '"" AND true evaluates to true because and() only checks v === false');
});

/** 27. Non-empty string "hi" is treated as true */
test("27. Non-empty string \"hi\" is treated as true", () => {
    const df = $df.dataFrame({ a: ["hi" as any], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true], '"hi" AND true should evaluate to true');
});

/** 28. NaN is treated as true (strict v === false check) */
test("28. NaN is treated as true (strict v === false check)", () => {
    const df = $df.dataFrame({ a: [NaN as any], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true], "NaN AND true evaluates to true because and() only checks v === false");
});

/** 29. Infinity is treated as true */
test("29. Infinity is treated as true", () => {
    const df = $df.dataFrame({ a: [Infinity as any], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true], "Infinity AND true should evaluate to true");
});

/** 30. Plain object is treated as true */
test("30. Plain object is treated as true", () => {
    const df = $df.dataFrame({ a: [{} as any], b: [true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true], "{} AND true should evaluate to true");
});

/** 31. All-null column with all-null column */
test("31. All-null column with all-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null], b: [null, null, null] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [null, null, null], "All-null columns should yield all nulls");
});

/** 32. 0-row DataFrame */
test("32. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as boolean[], b: [] as boolean[] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [], "Empty DataFrame should yield empty array");
});

/** 33. TypedArray input (Int32Array) */
test("33. TypedArray input (Int32Array)", () => {
    const df = $df.dataFrame({ a: new Int32Array([0, 1, 2]), b: [true, true, false] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true, true, false], "Int32Array values are non-false and non-nullish");
});

/** 34. Schema dtype is Boolean */
test("34. Schema dtype is Boolean", () => {
    const df = $df.dataFrame({ a: [true, false], b: [true, true] });
    const out = df.select([$df.col("a").and($df.col("b")).alias("c")]);
    assertEqual(out.schema.c.name, "Boolean", "Result schema dtype should be Boolean");
});

/** 35. Default unaliased column name is preserved from LHS */
test("35. Default unaliased column name is preserved from LHS", () => {
    const df = $df.dataFrame({ a: [true, false], b: [true, true] });
    const out = df.select([$df.col("a").and($df.col("b"))]);
    assert(out.columns.includes("a"), "Default unaliased column name should be 'a'");
});

/** 36. Works correctly on df.slice(1, 3) */
test("36. Works correctly on df.slice(1, 3)", () => {
    const df = $df.dataFrame({
        a: [true, true, false, true],
        b: [false, true, true, true]
    });
    const res = df.slice(1, 3).select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [true, false], "and() should work on sliced DataFrame");
});

/** 37. Works correctly on empty slice */
test("37. Works correctly on empty slice", () => {
    const df = $df.dataFrame({ a: [true, false], b: [true, true] });
    const res = df.slice(1, 1).select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [], "and() on empty slice should return empty array");
});

/** 38. Works correctly on empty filter result */
test("38. Works correctly on empty filter result", () => {
    const df = $df.dataFrame({ a: [true, false], b: [true, true] });
    const res = df.filter($df.col("a").eq(false).and($df.col("b").eq(false))).select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [], "and() on empty filtered DataFrame should return empty array");
});

/** 39. Discriminating filter() with .and() */
test("39. Discriminating filter() with .and()", () => {
    const df = $df.dataFrame({
        id: [1, 2, 3, 4],
        a: [true, true, false, null],
        b: [true, false, true, true]
    });
    const ids = df.filter($df.col("a").and($df.col("b"))).toArray("id");
    assertDeepEqual(ids, [1], "filter() with and() should keep only rows where result is true");
});

/** 40. groupBy().agg() combined with .and() and .sort({ by: "g" }) */
test("40. groupBy().agg() combined with .and() and .sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({
        g: ["b", "b", "a", "a"],
        a: [true, true, true, false],
        b: [true, true, true, true]
    });
    const res = df
        .groupBy("g")
        .agg([$df.col("a").and($df.col("b")).all().alias("all_ok")])
        .sort({ by: "g" });
    assertDeepEqual(res.toArray("g"), ["a", "b"], "Groups should be sorted");
    assertDeepEqual(res.toArray("all_ok"), [false, true], "Grouped agg with and() should match");
});

/** 41. Window function .over("g") */
test("41. Window function .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        a: [true, false, true, true],
        b: [true, true, true, false]
    });
    const res = df.select([$df.col("a").and($df.col("b")).over("g").alias("c")]).toArray("c");
    assertDeepEqual(res, [true, false, true, false], ".and().over() should compute per group");
});

/** 42. Inside .arr.eval() */
test("42. Inside .arr.eval()", () => {
    const df = $df.dataFrame({
        arr: [[true, false, null], [true, true]]
    });
    const res = df.select([$df.col("arr").arr.eval($df.element().and(true)).alias("out")]).toArray("out");
    assertDeepEqual(res, [[true, false, null], [true, true]], ".arr.eval() with element().and(true) should preserve values");
});

/** 43. Immutability with withColumns() */
test("43. Immutability with withColumns()", () => {
    const df = $df.dataFrame({ a: [true, false], b: [true, true] });
    const out = df.withColumns($df.col("a").and($df.col("b")).alias("c"));
    assertDeepEqual(df.columns, ["a", "b"], "Original DataFrame columns should remain unchanged");
    assertDeepEqual(out.columns, ["a", "b", "c"], "New DataFrame should include added column");
});

/** 44. Idempotency: calling .and() expression twice yields same result */
test("44. Idempotency: calling .and() expression twice yields same result", () => {
    const df = $df.dataFrame({ a: [true, false, null], b: [true, null, false] });
    const expr = $df.col("a").and($df.col("b")).alias("c");
    const r1 = df.select([expr]).toArray("c");
    const r2 = df.select([expr]).toArray("c");
    assertDeepEqual(r1, r2, "Repeated evaluation of same and() expression should be identical");
});

/** 45. Duplicate rows */
test("45. Duplicate rows", () => {
    const df = $df.dataFrame({ a: [true, true, false, false], b: [false, false, true, true] });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertDeepEqual(res, [false, false, false, false], "Duplicate rows should evaluate consistently");
});

/** 46. Large 10k row DataFrame */
test("46. Large 10k row DataFrame", () => {
    const n = 10000;
    const a = new Array<boolean | null>(n);
    const b = new Array<boolean | null>(n);
    for (let i = 0; i < n; i++) {
        a[i] = i % 3 === 0 ? true : i % 3 === 1 ? false : null;
        b[i] = i % 2 === 0 ? true : false;
    }
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").and($df.col("b")).alias("c")]).toArray("c");
    assertEqual(res.length, n, "10k row result should have length 10000");
    assertEqual(res[0], true, "Row 0: true AND true === true");
    assertEqual(res[1], false, "Row 1: false AND false === false");
    assertEqual(res[2], null, "Row 2: null AND true === null");
    assertEqual(res[3], false, "Row 3: true AND false === false");
    assertEqual(res[5], false, "Row 5: null AND false === false");
    assertEqual(res[4], false, "Row 4: false AND true === false");
    assertEqual(res[n - 1], false, "Row n-1 verified");
});

/** 47. Exhaustive 27-triple associativity: (a & b) & c === a & (b & c) */
test("47. Exhaustive 27-triple associativity: (a & b) & c === a & (b & c)", () => {
    const vals: (boolean | null)[] = [true, false, null];
    const a: (boolean | null)[] = [];
    const b: (boolean | null)[] = [];
    const c: (boolean | null)[] = [];
    for (const x of vals) {
        for (const y of vals) {
            for (const z of vals) {
                a.push(x); b.push(y); c.push(z);
            }
        }
    }
    const df = $df.dataFrame({ a, b, c });
    const lhs = df.select($df.col("a").and($df.col("b")).and($df.col("c")).alias("r")).toArray("r");
    const rhs = df.select($df.col("a").and($df.col("b").and($df.col("c"))).alias("r")).toArray("r");
    assertDeepEqual(lhs, rhs, "Associativity across all 27 Kleene triples");
});

/** 48. De Morgan's Law across all 9 Kleene pairs: !(a & b) === (!a | !b) */
test("48. De Morgan's Law across all 9 Kleene pairs: !(a & b) === (!a | !b)", () => {
    const a = [true, true, true, false, false, false, null, null, null];
    const b = [true, false, null, true, false, null, true, false, null];
    const df = $df.dataFrame({ a, b });
    const lhs = df.select($df.col("a").and($df.col("b")).not().alias("r")).toArray("r");
    const rhs = df.select($df.col("a").not().or($df.col("b").not()).alias("r")).toArray("r");
    assertDeepEqual(lhs, rhs, "De Morgan's Law across all 9 Kleene pairs");
});

/** 49. Distributivity across all 27 Kleene triples: a & (b | c) === (a & b) | (a & c) */
test("49. Distributivity across all 27 Kleene triples: a & (b | c) === (a & b) | (a & c)", () => {
    const vals: (boolean | null)[] = [true, false, null];
    const a: (boolean | null)[] = [];
    const b: (boolean | null)[] = [];
    const c: (boolean | null)[] = [];
    for (const x of vals) {
        for (const y of vals) {
            for (const z of vals) {
                a.push(x); b.push(y); c.push(z);
            }
        }
    }
    const df = $df.dataFrame({ a, b, c });
    const lhs = df.select($df.col("a").and($df.col("b").or($df.col("c"))).alias("r")).toArray("r");
    const rhs = df.select($df.col("a").and($df.col("b")).or($df.col("a").and($df.col("c"))).alias("r")).toArray("r");
    assertDeepEqual(lhs, rhs, "Distributivity across all 27 Kleene triples");
});

/** 50. Non-boolean values on RHS (0, "", NaN, 1) normalize to true */
test("50. Non-boolean values on RHS (0, \"\", NaN, 1) normalize to true", () => {
    const df = $df.dataFrame({ a: [true, true, true, true], b: [0, "", NaN, 1] as any[] });
    const res = df.select($df.col("a").and($df.col("b")).alias("c")).toArray("c");
    assertDeepEqual(res, [true, true, true, true], "Non-boolean non-nullish RHS values evaluate to true");
});

/** 51. Non-boolean paired with null evaluates to null (no falsy short-circuit) */
test("51. Non-boolean paired with null evaluates to null (no falsy short-circuit)", () => {
    const df = $df.dataFrame({ a: [0, "", NaN] as any[], b: [null, null, null] });
    const res = df.select($df.col("a").and($df.col("b")).alias("c")).toArray("c");
    assertDeepEqual(res, [null, null, null], "Non-boolean AND null evaluates to null");
});

/** 52. Non-boolean on both sides normalizes to boolean true */
test("52. Non-boolean on both sides normalizes to boolean true", () => {
    const df = $df.dataFrame({ a: [1, 0], b: [2, ""] as any[] });
    const res = df.select($df.col("a").and($df.col("b")).alias("c")).toArray("c");
    assertEqual(res[0], true, "1 AND 2 === true (not 2)");
    assertEqual(res[1], true, "0 AND '' === true (not 0)");
});

/** 53. Partition-dependent window .over("g") with interleaved groups */
test("53. Partition-dependent window .over(\"g\") with interleaved groups", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        a: [true, true, true, true],
        b: [true, true, false, true],
    });
    const res = df.select($df.col("a").and($df.col("b")).all().over("g").alias("w")).toArray("w");
    assertDeepEqual(res, [false, true, false, true], "Interleaved group windowing partitions accurately");
});

/** 54. arr.eval() with .and(false), empty inner array, and null outer row */
test("54. arr.eval() with .and(false), empty inner array, and null outer row", () => {
    const df = $df.dataFrame({ arr: [[true, false], [], null] as any[] });
    const res = df.select($df.col("arr").arr.eval($df.element().and(false)).alias("r")).toArray("r");
    assertDeepEqual(res[0], [false, false], "[true, false].and(false)");
    assertDeepEqual(res[1], [], "empty inner array stays []");
    assertEqual(res[2], null, "null outer row stays null");
});

/** 55. TypedArray subarray with non-zero byteOffset */
test("55. TypedArray subarray with non-zero byteOffset", () => {
    const raw = new Int32Array([0, 1, 2, 3]);
    const view = raw.subarray(1, 3); // [1, 2]
    const df = $df.dataFrame({ a: view, b: [true, true] });
    const res = df.select($df.col("a").gt(0).and($df.col("b")).alias("c")).toArray("c");
    assertDeepEqual(res, [true, true], "subarray view honors byteOffset/length (raw[0..1] would give [false, true])");
});

/** 56. Cross-DataFrame expression reuse */
test("56. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("a").and($df.col("b")).alias("c");
    const r1 = $df.dataFrame({ a: [true], b: [true] }).select(expr).toArray("c");
    const r2 = $df.dataFrame({ a: [false, null], b: [true, true] }).select(expr).toArray("c");
    assertDeepEqual(r1, [true], "First DF result");
    assertDeepEqual(r2, [false, null], "Second DF not polluted by cached state");
});

/** 57. Missing LHS column throws referencing 'missing' */
test("57. Missing LHS column throws referencing 'missing'", () => {
    const df = $df.dataFrame({ a: [true] });
    let threw = false;
    try {
        df.select($df.col("missing").and(true));
    } catch (e: any) {
        threw = String(e?.message ?? e).includes("missing");
    }
    assert(threw, "Missing LHS column throws referencing 'missing'");
});

/** 58. Missing RHS column throws referencing 'missing' */
test("58. Missing RHS column throws referencing 'missing'", () => {
    const df = $df.dataFrame({ a: [true] });
    let threw = false;
    try {
        df.select($df.col("a").and($df.col("missing")));
    } catch (e: any) {
        threw = String(e?.message ?? e).includes("missing");
    }
    assert(threw, "Missing RHS column throws referencing 'missing'");
});

console.log("columnExpressions/mixins/standardExpr/and.test.ts passed!");
