import { $df } from "df-script";
import { assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/lt.test.ts...");

/** 1. lt basic behavior */
test("1. lt basic behavior", () => {
    const df = $df.dataFrame([{ a: 10, b: 10 }, { a: 5, b: 10 }, { a: 15, b: 10 }]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "lt 10 < 10");
    assertEqual(res[1].l, true, "lt 5 < 10");
    assertEqual(res[2].l, false, "lt 15 < 10");
});

/** 2. lt NaN edge cases */
test("2. lt NaN edge cases", () => {
    // NaN edge cases: Any inequality comparison with NaN evaluates to false in IEEE 754
    const dfNaN = $df.dataFrame([
        { a: NaN, b: 10 },
        { a: 10, b: NaN },
        { a: NaN, b: NaN },
        { a: NaN, b: null }
    ]);
    const resNaN = dfNaN.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(resNaN[0].l, false, "NaN lt 10 should be false");
    assertEqual(resNaN[1].l, false, "10 lt NaN should be false");
    assertEqual(resNaN[2].l, false, "NaN lt NaN should be false");
    assertEqual(resNaN[3].l, null, "NaN lt null should be null");
});

/** 3. lt with scalar literal */
test("3. lt with scalar literal", () => {
    const df = $df.dataFrame({ a: [1, 5, 10, 15] });
    const res = df.select([$df.col("a").lt(10).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "lt scalar literal [0]");
    assertEqual(res[1].l, true, "lt scalar literal [1]");
    assertEqual(res[2].l, false, "lt scalar literal [2]");
    assertEqual(res[3].l, false, "lt scalar literal [3]");
});

/** 4. lt strict equality boundary including -0 vs +0 */
test("4. lt strict equality boundary including -0 vs +0", () => {
    const df = $df.dataFrame([
        { a: -0, b: +0 },
        { a: +0, b: -0 },
        { a: 0, b: 0 },
        { a: 1.5, b: 1.5 },
        { a: -1, b: -1 }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, false, `lt strict equality boundary row ${i}`);
    }
});

/** 5. lt Infinity and -Infinity comparisons */
test("5. lt Infinity and -Infinity comparisons", () => {
    const df = $df.dataFrame([
        { a: -Infinity, b: Infinity },
        { a: Infinity, b: -Infinity },
        { a: Infinity, b: Infinity },
        { a: -Infinity, b: -Infinity },
        { a: -Infinity, b: 0 },
        { a: 0, b: Infinity },
        { a: Infinity, b: 0 },
        { a: -Infinity, b: NaN }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    const expected = [true, false, false, false, true, true, false, false];
    for (let i = 0; i < expected.length; i++) {
        assertEqual(res[i].l, expected[i], `lt Infinity row ${i} failed`);
    }
});

/** 6. lt null and undefined propagation */
test("6. lt null and undefined propagation", () => {
    const df = $df.dataFrame([
        { a: null as number | null, b: 5 as number | null },
        { a: 5, b: null },
        { a: null, b: null },
        { a: undefined as number | undefined, b: 5 as number | undefined },
        { a: 5, b: undefined },
        { a: undefined, b: undefined },
        { a: null as any, b: undefined as any }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, null, `lt null/undefined row ${i} should be null`);
    }
    const resLitNull = $df.dataFrame({ a: [1, null] }).select([$df.col("a").lt(null as any).alias("l")]).toDicts() as any[];
    assertEqual(resLitNull[0].l, null, "lt literal null [0]");
    assertEqual(resLitNull[1].l, null, "lt literal null [1]");
});

/** 7. lt string lexicographical comparisons (case, empty, unicode) */
test("7. lt string lexicographical comparisons (case, empty, unicode)", () => {
    const df = $df.dataFrame([
        { a: "apple", b: "banana" },
        { a: "banana", b: "apple" },
        { a: "apple", b: "apple" },
        { a: "A", b: "a" },
        { a: "", b: "a" },
        { a: "", b: "" },
        { a: "a", b: "ab" },
        { a: "é", b: "z" }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    const expected = [true, false, false, true, true, false, true, false];
    for (let i = 0; i < expected.length; i++) {
        assertEqual(res[i].l, expected[i], `lt string row ${i} failed`);
    }
});

/** 8. lt boolean comparisons */
test("8. lt boolean comparisons", () => {
    const df = $df.dataFrame([
        { a: false, b: true },
        { a: true, b: false },
        { a: false, b: false },
        { a: true, b: true }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "lt boolean [0]");
    assertEqual(res[1].l, false, "lt boolean [1]");
    assertEqual(res[2].l, false, "lt boolean [2]");
    assertEqual(res[3].l, false, "lt boolean [3]");
});

/** 9. lt Date comparisons including Invalid Date */
test("9. lt Date comparisons including Invalid Date", () => {
    const d1 = new Date("2020-01-01T00:00:00Z");
    const d2 = new Date("2021-01-01T00:00:00Z");
    const dInv = new Date("invalid");
    const df = $df.dataFrame([
        { a: d1, b: d2 },
        { a: d2, b: d1 },
        { a: d1, b: new Date(d1.getTime()) },
        { a: dInv, b: d1 },
        { a: d1, b: dInv }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    const expected = [true, false, false, false, false];
    for (let i = 0; i < expected.length; i++) {
        assertEqual(res[i].l, expected[i], `lt Date row ${i} failed`);
    }
});

/** 10. lt BigInt comparisons */
test("10. lt BigInt comparisons", () => {
    const df = $df.dataFrame([
        { a: -10n, b: 10n },
        { a: 10n, b: 10n },
        { a: 9007199254740993n, b: 9007199254740992n },
        { a: 9007199254740992n, b: 9007199254740993n }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    const expected = [true, false, false, true];
    for (let i = 0; i < expected.length; i++) {
        assertEqual(res[i].l, expected[i], `lt BigInt row ${i} failed`);
    }
});

/** 11. lt on empty DataFrame */
test("11. lt on empty DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res.length, 0, "lt empty DataFrame should return 0 rows");
});

/** 12. lt on single-row DataFrame */
test("12. lt on single-row DataFrame", () => {
    const df = $df.dataFrame({ a: [3], b: [7] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res.length, 1, "lt single-row DataFrame length");
    assertEqual(res[0].l, true, "lt single-row DataFrame value");
});

/** 13. lt floating-point precision */
test("13. lt floating-point precision", () => {
    const df = $df.dataFrame([
        { a: 0.1 + 0.2, b: 0.3 },
        { a: 0.3, b: 0.1 + 0.2 },
        { a: 1, b: 1 + Number.EPSILON }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "lt floating-point precision [0]");
    assertEqual(res[1].l, true, "lt floating-point precision [1]");
    assertEqual(res[2].l, true, "lt floating-point precision [2]");
});

/** 14. lt in filter() and chained boolean expressions */
test("14. lt in filter() and chained boolean expressions", () => {
    const df = $df.dataFrame({ a: [1, 5, 10, 15, 20] });
    const res = df.filter($df.col("a").lt(15).and($df.col("a").gt(1))).toDicts() as any[];
    assertEqual(res.length, 2, "lt filter/chaining length");
    assertEqual(res[0].a, 5, "lt filter/chaining [0]");
    assertEqual(res[1].a, 10, "lt filter/chaining [1]");
});

/** 15. lt with $df.lit() expression */
test("15. lt with $df.lit() expression", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select([$df.col("a").lt($df.lit(2)).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "lt with $df.lit [0]");
    assertEqual(res[1].l, false, "lt with $df.lit [1]");
    assertEqual(res[2].l, false, "lt with $df.lit [2]");
});

/** 16. lt 0 < Number.MIN_VALUE */
test("16. lt 0 < Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [0], b: [Number.MIN_VALUE] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "0 < Number.MIN_VALUE should be true");
});

/** 17. lt Number.MIN_VALUE < Number.MIN_VALUE */
test("17. lt Number.MIN_VALUE < Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [Number.MIN_VALUE], b: [Number.MIN_VALUE] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "Number.MIN_VALUE < Number.MIN_VALUE should be false");
});

/** 18. lt Number.MAX_VALUE < Infinity */
test("18. lt Number.MAX_VALUE < Infinity", () => {
    const df = $df.dataFrame({ a: [Number.MAX_VALUE], b: [Infinity] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "Number.MAX_VALUE < Infinity should be true");
});

/** 19. lt -Infinity < -Number.MAX_VALUE */
test("19. lt -Infinity < -Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ a: [-Infinity], b: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-Infinity < -Number.MAX_VALUE should be true");
});

/** 20. lt Number.MAX_SAFE_INTEGER < Number.MAX_SAFE_INTEGER + 1 */
test("20. lt Number.MAX_SAFE_INTEGER < Number.MAX_SAFE_INTEGER + 1", () => {
    const df = $df.dataFrame({ a: [Number.MAX_SAFE_INTEGER], b: [Number.MAX_SAFE_INTEGER + 1] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "MAX_SAFE_INTEGER < MAX_SAFE_INTEGER + 1 should be true");
});

/** 21. lt Number.MIN_SAFE_INTEGER - 1 < Number.MIN_SAFE_INTEGER */
test("21. lt Number.MIN_SAFE_INTEGER - 1 < Number.MIN_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ a: [Number.MIN_SAFE_INTEGER - 1], b: [Number.MIN_SAFE_INTEGER] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "MIN_SAFE_INTEGER - 1 < MIN_SAFE_INTEGER should be true");
});

/** 22. lt NaN < NaN */
test("22. lt NaN < NaN", () => {
    const df = $df.dataFrame({ a: [NaN], b: [NaN] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "NaN < NaN should be false");
});

/** 23. lt NaN < Infinity */
test("23. lt NaN < Infinity", () => {
    const df = $df.dataFrame({ a: [NaN], b: [Infinity] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "NaN < Infinity should be false");
});

/** 24. lt -Infinity < NaN */
test("24. lt -Infinity < NaN", () => {
    const df = $df.dataFrame({ a: [-Infinity], b: [NaN] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "-Infinity < NaN should be false");
});

/** 25. lt -0 < +0 */
test("25. lt -0 < +0", () => {
    const df = $df.dataFrame({ a: [-0], b: [+0] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "-0 < +0 should be false");
});

/** 26. lt +0 < -0 */
test("26. lt +0 < -0", () => {
    const df = $df.dataFrame({ a: [+0], b: [-0] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "+0 < -0 should be false");
});

/** 27. lt Infinity < Infinity */
test("27. lt Infinity < Infinity", () => {
    const df = $df.dataFrame({ a: [Infinity], b: [Infinity] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "Infinity < Infinity should be false");
});

/** 28. lt -Infinity < -Infinity */
test("28. lt -Infinity < -Infinity", () => {
    const df = $df.dataFrame({ a: [-Infinity], b: [-Infinity] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "-Infinity < -Infinity should be false");
});

/** 29. lt empty string < "a" */
test("29. lt empty string < \"a\"", () => {
    const df = $df.dataFrame({ a: [""], b: ["a"] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, '"" < "a" should be true');
});

/** 30. lt unicode surrogate pair ordering */
test("30. lt unicode surrogate pair ordering", () => {
    const df = $df.dataFrame({ a: ["\uD83D\uDE00"], b: ["\uD83D\uDE01"] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "😀 < 😁 should be true by UTF-16 code unit order");
});

/** 31. lt withColumns immutability */
test("31. lt withColumns immutability", () => {
    const df = $df.dataFrame({ a: [1, 5, 10] });
    const out = df.withColumns([$df.col("a").lt(5).alias("isSmall")]);
    assertEqual(df.columns.includes("isSmall"), false, "original df must not gain aliased column");
    assertEqual(out.columns.includes("isSmall"), true, "new df must contain aliased column");
});

/** 32. lt in .over() window context */
test("32. lt in .over() window context", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y", "y"],
        a: [10, 20, 5, 15]
    });
    const res = df.select([
        $df.col("a").lt($df.col("a").mean().over("g")).alias("belowMean")
    ]).toDicts() as any[];
    assertEqual(res[0].belowMean, true, "10 < mean(10, 20)");
    assertEqual(res[1].belowMean, false, "20 < mean(10, 20)");
    assertEqual(res[2].belowMean, true, "5 < mean(5, 15)");
    assertEqual(res[3].belowMean, false, "15 < mean(5, 15)");
});

/** 33. lt .alias() preservation */
test("33. lt .alias() preservation", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([$df.col("a").lt(2).alias("custom_lt_col")]);
    assertEqual(res.columns[0], "custom_lt_col", "alias name must be preserved in select()");
});

/** 34. lt large dataset (10,000 rows) boundary check */
test("34. lt large dataset (10,000 rows) boundary check", () => {
    const n = 10000;
    const a: number[] = new Array(n);
    const b: number[] = new Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i;
        b[i] = n - 1 - i;
    }
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res.length, n, "lt 10k rows length");
    for (let i = 0; i < n; i++) {
        assertEqual(res[i].l, i < n - 1 - i, `lt 10k rows mismatch at row ${i}`);
    }
});

/** 35. lt irreflexivity invariant (x < x is always false) */
test("35. lt irreflexivity invariant (x < x is always false)", () => {
    const vals = [-Infinity, -Number.MAX_VALUE, -100, -0, 0, Number.MIN_VALUE, 1, 100, Number.MAX_VALUE, Infinity, NaN];
    const df = $df.dataFrame({ a: vals });
    const res = df.select([$df.col("a").lt($df.col("a")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, false, `irreflexivity failed for ${vals[i]}`);
    }
});

/** 36. lt asymmetry invariant (a < b implies !(b < a)) */
test("36. lt asymmetry invariant (a < b implies !(b < a))", () => {
    const a = [-Infinity, -10, -0, 0, 1, 10, 10, NaN];
    const b = [Infinity, 10, 0, -0, 2, 10, -10, 5];
    const df = $df.dataFrame({ a, b });
    const res = df.select([
        $df.col("a").lt($df.col("b")).alias("ab"),
        $df.col("b").lt($df.col("a")).alias("ba")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].ab === true) {
            assertEqual(res[i].ba, false, `asymmetry failed at row ${i}`);
        }
    }
});

/** 37. lt transitivity invariant (a < b and b < c implies a < c) */
test("37. lt transitivity invariant (a < b and b < c implies a < c)", () => {
    const a = [-Infinity, -100, -1, 0, 1, 10];
    const b = [-10, -1, 0, 1, 10, Infinity];
    const c = [0, 0, 1, 10, 100, Infinity];
    const df = $df.dataFrame({ a, b, c });
    const res = df.select([
        $df.col("a").lt($df.col("b")).alias("ab"),
        $df.col("b").lt($df.col("c")).alias("bc"),
        $df.col("a").lt($df.col("c")).alias("ac")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        if (res[i].ab === true && res[i].bc === true) {
            assertEqual(res[i].ac, true, `transitivity failed at row ${i}`);
        }
    }
});

/** 38. lt -Number.MIN_VALUE < Number.MIN_VALUE */
test("38. lt -Number.MIN_VALUE < Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [-Number.MIN_VALUE], b: [Number.MIN_VALUE] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-Number.MIN_VALUE < Number.MIN_VALUE should be true");
});

/** 39. lt Number.MIN_VALUE < -Number.MIN_VALUE */
test("39. lt Number.MIN_VALUE < -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [Number.MIN_VALUE], b: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "Number.MIN_VALUE < -Number.MIN_VALUE should be false");
});

/** 40. lt -Number.MIN_VALUE < 0 */
test("40. lt -Number.MIN_VALUE < 0", () => {
    const df = $df.dataFrame({ a: [-Number.MIN_VALUE], b: [0] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-Number.MIN_VALUE < 0 should be true");
});

/** 41. lt 0 < -Number.MIN_VALUE */
test("41. lt 0 < -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [0], b: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "0 < -Number.MIN_VALUE should be false");
});

/** 42. lt string null byte ordering ("a\0" < "a\0b") */
test("42. lt string null byte ordering (\"a\\0\" < \"a\\0b\")", () => {
    const df = $df.dataFrame({ a: ["a\0"], b: ["a\0b"] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, '"a\\0" < "a\\0b" should be true');
});

/** 43. lt string lexicographical vs numeric ("10" < "2") */
test("43. lt string lexicographical vs numeric (\"10\" < \"2\")", () => {
    const df = $df.dataFrame({ a: ["10"], b: ["2"] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, '"10" < "2" should be true lexicographically');
});

/** 44. lt string whitespace ordering (" " < "  ") */
test("44. lt string whitespace ordering (\" \" < \"  \")", () => {
    const df = $df.dataFrame({ a: [" "], b: ["  "] });
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, '" " < "  " should be true');
});

/** 45. lt idempotency (re-evaluating same expression yields identical results) */
test("45. lt idempotency (re-evaluating same expression yields identical results)", () => {
    const df = $df.dataFrame({ a: [-5, 0, 5, 10, NaN], b: [0, 0, 10, 5, 1] });
    const expr = $df.col("a").lt($df.col("b")).alias("l");
    const res1 = df.select([expr]).toDicts() as any[];
    const res2 = df.select([expr]).toDicts() as any[];
    assertEqual(res1.length, res2.length, "idempotency length mismatch");
    for (let i = 0; i < res1.length; i++) {
        assertEqual(res1[i].l, res2[i].l, `idempotency mismatch at row ${i}`);
    }
});

/** 46. lt().not() equals ge() on non-null finite values */
test("46. lt().not() equals ge() on non-null finite values", () => {
    const df = $df.dataFrame({
        a: [-100, -1, 0, 1, 100, 1.5, -1.5],
        b: [-50, -1, 0, 2, 50, 1.5, -2.5]
    });
    const res = df.select([
        $df.col("a").lt($df.col("b")).not().alias("notLt"),
        $df.col("a").ge($df.col("b")).alias("ge")
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].notLt, res[i].ge, `not(lt) !== ge at row ${i}`);
    }
});

/** 47. lt on Invalid Date returns false */
test("47. lt on Invalid Date returns false", () => {
    const inv1 = new Date("invalid");
    const inv2 = new Date(NaN);
    const valid = new Date("2025-01-01T00:00:00Z");
    const df = $df.dataFrame([
        { a: inv1, b: inv2 },
        { a: inv1, b: valid },
        { a: valid, b: inv2 }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, false, `Invalid Date lt row ${i} should be false`);
    }
});

/** 48. Asymmetric null / NaN / Invalid Date / undefined combinations */
test("48. Asymmetric null / NaN / Invalid Date / undefined combinations", () => {
    const dInv = new Date(NaN);
    const df = $df.dataFrame([
        { a: null as any, b: NaN as any },
        { a: NaN as any, b: null as any },
        { a: dInv as any, b: null as any },
        { a: null as any, b: dInv as any },
        { a: undefined as any, b: null as any }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, null, `asymmetric null case ${i} should be null`);
    }
});

/** 49. Scalar special floats (NaN, ±Infinity, -0) and LHS lit() */
test("49. Scalar special floats (NaN, ±Infinity, -0) and LHS lit()", () => {
    const df = $df.dataFrame({ a: [-Infinity, -Number.MIN_VALUE, -0, +0, Number.MIN_VALUE, Infinity, NaN, null] as (number | null)[] });
    const res = df.select([
        $df.col("a").lt(NaN).alias("ltNaN"),
        $df.col("a").lt(Infinity).alias("ltInf"),
        $df.col("a").lt(-Infinity).alias("ltNegInf"),
        $df.col("a").lt(-0).alias("ltNegZero"),
        $df.lit(0).lt($df.col("a")).alias("litLt"),
        $df.lit(null).lt($df.col("a")).alias("litNullLt"),
        $df.lit(NaN).lt($df.col("a")).alias("litNaNLt")
    ]).toDicts() as any[];
    const check = (key: string, expected: (boolean | null)[]) => {
        for (let i = 0; i < expected.length; i++) {
            assertEqual(res[i][key], expected[i], `${key}[${i}]`);
        }
    };
    check("ltNaN", [false, false, false, false, false, false, false, null]);
    check("ltInf", [true, true, true, true, true, false, false, null]);
    check("ltNegInf", [false, false, false, false, false, false, false, null]);
    check("ltNegZero", [true, true, false, false, false, false, false, null]);
    check("litLt", [false, false, false, false, true, true, false, null]);
    check("litNullLt", [null, null, null, null, null, null, null, null]);
    check("litNaNLt", [false, false, false, false, false, false, false, null]);
});

/** 50. Scalar non-numeric literals (string, boolean, Date, BigInt) */
test("50. Scalar non-numeric literals (string, boolean, Date, BigInt)", () => {
    const d1 = new Date("2024-01-01T00:00:00Z");
    const d2 = new Date("2024-06-01T00:00:00Z");
    const rS = $df.dataFrame({ s: ["a", "b", "c"] }).select([$df.col("s").lt("b").alias("l")]).toDicts() as any[];
    assertEqual(rS[0].l, true, "scalar string [0]");
    assertEqual(rS[1].l, false, "scalar string [1]");

    const rB = $df.dataFrame({ b: [false, true] }).select([$df.col("b").lt(true).alias("l")]).toDicts() as any[];
    assertEqual(rB[0].l, true, "scalar boolean [0]");
    assertEqual(rB[1].l, false, "scalar boolean [1]");

    const rD = $df.dataFrame({ d: [d1, d2] }).select([$df.col("d").lt(d2).alias("l")]).toDicts() as any[];
    assertEqual(rD[0].l, true, "scalar Date [0]");
    assertEqual(rD[1].l, false, "scalar Date [1]");

    const rN = $df.dataFrame({ n: [9007199254740992n, 9007199254740993n] })
        .select([$df.col("n").lt(9007199254740993n).alias("l")]).toDicts() as any[];
    assertEqual(rN[0].l, true, "scalar BigInt [0]");
    assertEqual(rN[1].l, false, "scalar BigInt [1]");
});

/** 51. not() optimizer-rewrite trap: lt().not() !== ge() on NaN (null stays null) */
test("51. not() optimizer-rewrite trap: lt().not() !== ge() on NaN (null stays null)", () => {
    const df = $df.dataFrame([
        { a: NaN as number | null, b: 5 },
        { a: 5, b: NaN as number | null },
        { a: null as number | null, b: 5 },
        { a: -0, b: +0 }
    ]);
    const res = df.select([
        $df.col("a").lt($df.col("b")).not().alias("notLt"),
        $df.col("a").ge($df.col("b")).alias("ge")
    ]).toDicts() as any[];
    const expNot = [true, true, null, true];
    const expGe = [false, false, null, true];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].notLt, expNot[i], `lt().not()[${i}]`);
        assertEqual(res[i].ge, expGe[i], `ge()[${i}]`);
    }
});

/** 52. IEEE-754 rounding cliffs, 64-bit BigInt, and Date epoch/bounds */
test("52. IEEE-754 rounding cliffs, 64-bit BigInt, and Date epoch/bounds", () => {
    const dfNum = $df.dataFrame([
        { a: Number.MAX_SAFE_INTEGER + 1, b: Number.MAX_SAFE_INTEGER + 2 },
        { a: Number.MIN_SAFE_INTEGER - 1, b: Number.MIN_SAFE_INTEGER - 2 },
        { a: 1, b: 1 + Number.EPSILON / 2 }
    ]);
    const rNum = dfNum.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < rNum.length; i++) {
        assertEqual(rNum[i].l, false, `IEEE-754 cliff [${i}] should be false`);
    }

    const rBig = $df.dataFrame([{ a: -(2n ** 63n), b: 2n ** 63n - 1n }])
        .select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(rBig[0].l, true, "64-bit BigInt min < max");

    const rDate = $df.dataFrame([
        { a: new Date(-8640000000000000), b: new Date(8640000000000000) },
        { a: new Date(-1), b: new Date(0) }
    ]).select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(rDate[0].l, true, "Date min < max");
    assertEqual(rDate[1].l, true, "Date(-1) < Date(0)");
});

/** 53. Extra UTF-16 string edges: NFC vs NFD, lone surrogates, ASCII vs emoji */
test("53. Extra UTF-16 string edges: NFC vs NFD, lone surrogates, ASCII vs emoji", () => {
    const df = $df.dataFrame([
        { a: "e\u0301", b: "\u00E9" },
        { a: "\uD800", b: "\uDFFF" },
        { a: "z", b: "\uD83D\uDE00" }
    ]);
    const res = df.select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, true, `UTF-16 string edge [${i}]`);
    }
});

/** 54. TypedArray inputs, arr.eval(), and buffer immutability */
test("54. TypedArray inputs, arr.eval(), and buffer immutability", () => {
    const f64 = new Float64Array([1.5, NaN, -0, Infinity]);
    const i32 = new Int32Array([2, 0, 0, 0]);
    const rTyped = $df.dataFrame({ f64, i32 }).select([$df.col("f64").lt($df.col("i32")).alias("l")]).toDicts() as any[];
    const exp = [true, false, false, false];
    for (let i = 0; i < exp.length; i++) {
        assertEqual(rTyped[i].l, exp[i], `TypedArray lt [${i}]`);
    }
    assertEqual(f64[0], 1.5, "f64 mutated");
    assertEqual(i32[0], 2, "i32 mutated");

    const rArr = $df.dataFrame({ arr: [[1, 5, 10, null, NaN], [], null] as ((number | null)[] | null)[] })
        .select([$df.col("arr").arr.eval($df.element().lt(5)).alias("l")]).toDicts() as any[];
    const expArr = [true, false, false, null, false];
    for (let i = 0; i < expArr.length; i++) {
        assertEqual(rArr[0].l[i], expArr[i], `arr.eval lt [${i}]`);
    }
    assertEqual(rArr[1].l.length, 0, "arr.eval empty");
    assertEqual(rArr[2].l, null, "arr.eval null");
});

/** 55. Filter null/NaN exclusion + filter AFTER .over() (predicate pushdown trap) */
test("55. Filter null/NaN exclusion + filter AFTER .over() (predicate pushdown trap)", () => {
    const rFlt = $df.dataFrame({ a: [null, NaN, 5, 10, 15] as (number | null)[] })
        .filter($df.col("a").lt(10)).toDicts() as any[];
    assertEqual(rFlt.length, 1, "filter lt excludes null, NaN, and boundary 10");
    assertEqual(rFlt[0].a, 5, "filter lt keeps 5");

    // Group "a" mean is 5 (0 < 5 is true); if filter pushes down first, mean becomes 0 (0 < 0 is false)
    const rPush = $df.dataFrame({ g: ["a", "a", "b"], v: [0, 10, 5], keep: [true, false, true] })
        .withColumns($df.col("v").lt($df.col("v").mean().over("g")).alias("flag"))
        .filter($df.col("keep").eq(true))
        .toDicts() as any[];
    assertEqual(rPush[0].flag, true, "filter after over() group a");
    assertEqual(rPush[1].flag, false, "filter after over() group b");
});

/** 56. Leading null/NaN, computed LHS/RHS, missing columns, unaliased, special col name, Expr reuse */
test("56. Leading null/NaN, computed LHS/RHS, missing columns, unaliased, special col name, Expr reuse", () => {
    const rLead = $df.dataFrame({ a: [null, NaN, 1, 5, 10] as (number | null)[], b: [1, 5, 5, 5, 5] })
        .select([$df.col("a").lt($df.col("b")).alias("l")]).toDicts() as any[];
    const expLead = [null, false, true, false, false];
    for (let i = 0; i < expLead.length; i++) {
        assertEqual(rLead[i].l, expLead[i], `leading null/NaN [${i}]`);
    }

    const dfExpr = $df.dataFrame({ a: [1, 4, 6], b: [1, 2, 3] });
    const rExpr = dfExpr.select([$df.col("a").add(1).lt($df.col("b").mul(2)).alias("l")]).toDicts() as any[];
    assertEqual(rExpr[0].l, false, "computed expr [0]");
    assertEqual(rExpr[1].l, false, "computed expr [1]");
    assertEqual(rExpr[2].l, false, "computed expr [2]");

    const unaliased = $df.dataFrame({ a: [1, 5, 10] }).select([$df.col("a").lt(5)]);
    assertEqual(unaliased.columns.length, 1, "unaliased column count");
    const uCol = unaliased.columns[0];
    assertEqual((unaliased.toDicts() as any[])[0][uCol], true, "unaliased [0]");
    assertEqual((unaliased.toDicts() as any[])[1][uCol], false, "unaliased [1]");

    let lhsThrew = false;
    try { dfExpr.select([$df.col("missing").lt(1)]); } catch { lhsThrew = true; }
    assertEqual(lhsThrew, true, "missing LHS column should throw");

    let rhsThrew = false;
    try { dfExpr.select([$df.col("a").lt($df.col("missing"))]); } catch { rhsThrew = true; }
    assertEqual(rhsThrew, true, "missing RHS column should throw");

    const expr = $df.col("a").lt(5).alias("l");
    assertEqual(($df.dataFrame({ a: [4, 5] }).select([expr]).toDicts() as any[]).length, 2, "reuse 2-row len");
    assertEqual(($df.dataFrame({ a: [1, 2, 3, 4, 5] }).select([expr]).toDicts() as any[])[4].l, false, "reuse 5-row [4]");
    assertEqual(($df.dataFrame({ a: [] as number[] }).select([expr]).toDicts() as any[]).length, 0, "reuse 0-row");

    const colName = "my col (a/b) %";
    const rSpec = $df.dataFrame({ [colName]: [4, 5] }).select([$df.col(colName).lt(5).alias("l")]).toDicts() as any[];
    assertEqual(rSpec[0].l, true, "special col name [0]");
    assertEqual(rSpec[1].l, false, "special col name [1]");
});
