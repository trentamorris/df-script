import { $df } from "df-script";
import { assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/le.test.ts...");

/** 1. le basic behavior */
test("1. le basic behavior", () => {
    const df = $df.dataFrame([{ a: 10, b: 10 }, { a: 5, b: 10 }, { a: 15, b: 10 }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [true, true, false], "le failed");
});

/** 2. le NaN edge cases */
test("2. le NaN edge cases", () => {
    // NaN edge cases: Any inequality comparison with NaN evaluates to false in IEEE 754
    const dfNaN = $df.dataFrame([
        { a: NaN, b: 10 },
        { a: 10, b: NaN },
        { a: NaN, b: NaN },
        { a: NaN, b: null }
    ]);
    const resNaN = dfNaN.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(resNaN[0].l, false, "NaN le 10 should be false");
    assertEqual(resNaN[1].l, false, "10 le NaN should be false");
    assertEqual(resNaN[2].l, false, "NaN le NaN should be false");
    assertEqual(resNaN[3].l, null, "NaN le null should be null");
});

/** 3. le scalar and lit() comparisons */
test("3. le scalar and lit() comparisons", () => {
    const df = $df.dataFrame({ a: [5, 10, 15] });
    const resScalar = df.select([$df.col("a").le(10).alias("l")]).toDicts() as any[];
    assertDeepEqual(resScalar.map(r => r.l), [true, true, false], "le scalar failed");

    const resLit = df.select([$df.col("a").le($df.lit(10)).alias("l")]).toDicts() as any[];
    assertDeepEqual(resLit.map(r => r.l), [true, true, false], "le lit failed");
});

/** 4. le signed zeros (-0 vs +0) and equality boundary */
test("4. le signed zeros (-0 vs +0) and equality boundary", () => {
    const df = $df.dataFrame([
        { a: -0, b: +0 },
        { a: +0, b: -0 },
        { a: -0, b: -0 },
        { a: 1, b: 1 }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [true, true, true, true], "le signed zero / equality boundary failed");
});

/** 5. le Infinity and -Infinity */
test("5. le Infinity and -Infinity", () => {
    const df = $df.dataFrame([
        { a: -Infinity, b: -Infinity },
        { a: -Infinity, b: 0 },
        { a: 0, b: -Infinity },
        { a: Infinity, b: Infinity },
        { a: 0, b: Infinity },
        { a: Infinity, b: 0 },
        { a: -Infinity, b: Infinity },
        { a: Infinity, b: -Infinity }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    const expected = [true, true, false, true, true, false, true, false];
    assertDeepEqual(res.map(r => r.l), expected, "le Infinity failed");
});

/** 6. le null and undefined propagation */
test("6. le null and undefined propagation", () => {
    const df = $df.dataFrame([
        { a: null, b: 10 },
        { a: 10, b: null },
        { a: null, b: null },
        { a: undefined, b: 10 },
        { a: 10, b: undefined },
        { a: undefined, b: undefined }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, null, `le null/undefined case ${i} should be null`);
    }

    const resNullScalar = $df.dataFrame({ a: [1, null] })
        .select([$df.col("a").le(null).alias("l")])
        .toDicts() as any[];
    assertDeepEqual(resNullScalar.map(r => r.l), [null, null], "le null scalar should propagate null");
});

/** 7. le string lexicographical comparisons (case, empty, unicode) */
test("7. le string lexicographical comparisons (case, empty, unicode)", () => {
    const df = $df.dataFrame([
        { a: "apple", b: "banana" },
        { a: "apple", b: "apple" },
        { a: "banana", b: "apple" },
        { a: "Z", b: "a" },
        { a: "", b: "" },
        { a: "", b: "a" },
        { a: "a", b: "" },
        { a: "café", b: "café" }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    const expected = [true, true, false, true, true, true, false, true];
    assertDeepEqual(res.map(r => r.l), expected, "le string comparisons failed");
});

/** 8. le boolean comparisons */
test("8. le boolean comparisons", () => {
    const df = $df.dataFrame([
        { a: false, b: true },
        { a: false, b: false },
        { a: true, b: true },
        { a: true, b: false }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    const expected = [true, true, true, false];
    assertDeepEqual(res.map(r => r.l), expected, "le boolean comparisons failed");
});

/** 9. le Date comparisons */
test("9. le Date comparisons", () => {
    const d1 = new Date("2024-01-01T00:00:00Z");
    const d2 = new Date("2024-06-01T00:00:00Z");
    const df = $df.dataFrame([
        { a: d1, b: d2 },
        { a: d1, b: new Date(d1.getTime()) },
        { a: d2, b: d1 }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [true, true, false], "le Date comparisons failed");
});

/** 10. le BigInt comparisons */
test("10. le BigInt comparisons", () => {
    const df = $df.dataFrame([
        { a: 1n, b: 2n },
        { a: 2n, b: 2n },
        { a: 3n, b: 2n }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [true, true, false], "le BigInt comparisons failed");
});

/** 11. le floating-point precision */
test("11. le floating-point precision", () => {
    const df = $df.dataFrame([
        { a: 0.1 + 0.2, b: 0.3 },
        { a: 0.3, b: 0.1 + 0.2 }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    // In IEEE 754, 0.1 + 0.2 === 0.30000000000000004 > 0.3
    assertDeepEqual(res.map(r => r.l), [false, true], "le floating-point precision failed");
});

/** 12. le empty and single-row DataFrame */
test("12. le empty and single-row DataFrame", () => {
    const empty = $df.dataFrame({ a: [] as number[] });
    const resEmpty = empty.select([$df.col("a").le(5).alias("l")]).toDicts() as any[];
    assertEqual(resEmpty.length, 0, "le empty DataFrame should return 0 rows");

    const single = $df.dataFrame({ a: [5] });
    const resSingle = single.select([$df.col("a").le(5).alias("l")]).toDicts() as any[];
    assertEqual(resSingle.length, 1, "le single-row DataFrame length");
    assertEqual(resSingle[0].l, true, "le single-row DataFrame failed");
});

/** 13. le filter context */
test("13. le filter context", () => {
    const df = $df.dataFrame({ a: [1, 5, 10, 15] });
    const filtered = df.filter($df.col("a").le(10)).toDicts() as any[];
    assertDeepEqual(filtered.map(r => r.a), [1, 5, 10], "le filter context failed");
});

/** 14. Number.MIN_VALUE le 0 */
test("14. Number.MIN_VALUE le 0", () => {
    const df = $df.dataFrame([{ a: Number.MIN_VALUE, b: 0 }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "Number.MIN_VALUE le 0 should be false");
});

/** 15. Number.MIN_VALUE le Number.MIN_VALUE */
test("15. Number.MIN_VALUE le Number.MIN_VALUE", () => {
    const df = $df.dataFrame([{ a: Number.MIN_VALUE, b: Number.MIN_VALUE }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "Number.MIN_VALUE le Number.MIN_VALUE should be true");
});

/** 16. Number.MAX_VALUE le Infinity */
test("16. Number.MAX_VALUE le Infinity", () => {
    const df = $df.dataFrame([{ a: Number.MAX_VALUE, b: Infinity }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "Number.MAX_VALUE le Infinity should be true");
});

/** 17. -Infinity le -Number.MAX_VALUE */
test("17. -Infinity le -Number.MAX_VALUE", () => {
    const df = $df.dataFrame([{ a: -Infinity, b: -Number.MAX_VALUE }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-Infinity le -Number.MAX_VALUE should be true");
});

/** 18. Number.MAX_SAFE_INTEGER le Number.MAX_SAFE_INTEGER + 1 */
test("18. Number.MAX_SAFE_INTEGER le Number.MAX_SAFE_INTEGER + 1", () => {
    const df = $df.dataFrame([{ a: Number.MAX_SAFE_INTEGER, b: Number.MAX_SAFE_INTEGER + 1 }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "MAX_SAFE_INTEGER le MAX_SAFE_INTEGER + 1 should be true");
});

/** 19. Number.MIN_SAFE_INTEGER le Number.MIN_SAFE_INTEGER */
test("19. Number.MIN_SAFE_INTEGER le Number.MIN_SAFE_INTEGER", () => {
    const df = $df.dataFrame([{ a: Number.MIN_SAFE_INTEGER, b: Number.MIN_SAFE_INTEGER }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "MIN_SAFE_INTEGER le MIN_SAFE_INTEGER should be true");
});

/** 20. NaN le NaN */
test("20. NaN le NaN", () => {
    const df = $df.dataFrame([{ a: NaN, b: NaN }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "NaN le NaN should be false");
});

/** 21. NaN le Infinity */
test("21. NaN le Infinity", () => {
    const df = $df.dataFrame([{ a: NaN, b: Infinity }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "NaN le Infinity should be false");
});

/** 22. -Infinity le NaN */
test("22. -Infinity le NaN", () => {
    const df = $df.dataFrame([{ a: -Infinity, b: NaN }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "-Infinity le NaN should be false");
});

/** 23. -0 le +0 */
test("23. -0 le +0", () => {
    const df = $df.dataFrame([{ a: -0, b: +0 }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-0 le +0 should be true");
});

/** 24. +0 le -0 */
test("24. +0 le -0", () => {
    const df = $df.dataFrame([{ a: +0, b: -0 }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "+0 le -0 should be true");
});

/** 25. Infinity le Infinity */
test("25. Infinity le Infinity", () => {
    const df = $df.dataFrame([{ a: Infinity, b: Infinity }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "Infinity le Infinity should be true");
});

/** 26. -Infinity le -Infinity */
test("26. -Infinity le -Infinity", () => {
    const df = $df.dataFrame([{ a: -Infinity, b: -Infinity }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-Infinity le -Infinity should be true");
});

/** 27. Empty string le non-empty string */
test("27. Empty string le non-empty string", () => {
    const df = $df.dataFrame([{ a: "", b: "a" }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "empty string le non-empty string should be true");
});

/** 28. Non-empty string le empty string */
test("28. Non-empty string le empty string", () => {
    const df = $df.dataFrame([{ a: "a", b: "" }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "non-empty string le empty string should be false");
});

/** 29. Unicode surrogate pair ordering */
test("29. Unicode surrogate pair ordering", () => {
    const df = $df.dataFrame([
        { a: "z", b: "😀" },
        { a: "😀", b: "z" }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "ASCII 'z' le surrogate pair emoji should be true");
    assertEqual(res[1].l, false, "surrogate pair emoji le ASCII 'z' should be false");
});

/** 30. withColumns immutability */
test("30. withColumns immutability", () => {
    const df = $df.dataFrame({ a: [1, 5, 10] });
    const res = df.withColumns([$df.col("a").le(5).alias("flag")]);
    assertDeepEqual(df.columns, ["a"], "original DataFrame columns should remain unchanged");
    assertDeepEqual(res.columns, ["a", "flag"], "new DataFrame should include derived column");
    assertDeepEqual((res.toDicts() as any[]).map(r => r.flag), [true, true, false], "withColumns flag values failed");
});

/** 31. .over() window context */
test("31. .over() window context", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y", "y"], a: [1, 10, 5, 5] });
    const res = df.select([
        $df.col("a").le($df.col("a").mean().over("g")).alias("leMean")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.leMean), [true, false, true, true], "le with .over() window context failed");
});

/** 32. .alias() preservation */
test("32. .alias() preservation", () => {
    const df = $df.dataFrame({ a: [3, 4] });
    const res = df.select([$df.col("a").le(3).alias("isAtMostThree")]);
    assertDeepEqual(res.columns, ["isAtMostThree"], "le .alias() column name should be preserved");
    assertDeepEqual((res.toDicts() as any[]).map(r => r.isAtMostThree), [true, false], "le .alias() values failed");
});

/** 33. Date epoch boundary */
test("33. Date epoch boundary", () => {
    const df = $df.dataFrame([{ a: new Date(0), b: new Date(-1) }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "Date(0) le Date(-1) should be false");
});

/** 34. BigInt extreme magnitude (within 64-bit signed range) */
test("34. BigInt extreme magnitude (within 64-bit signed range)", () => {
    const big = 10n ** 15n;
    const df = $df.dataFrame([{ a: -big, b: big }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-10n**15n le 10n**15n should be true");
});

/** 35. Large dataset (10,000 rows) boundary check */
test("35. Large dataset (10,000 rows) boundary check", () => {
    const size = 10_000;
    const a: number[] = new Array(size);
    for (let i = 0; i < size; i++) {
        a[i] = i;
    }
    const threshold = 5_000;
    const df = $df.dataFrame({ a });
    const res = df.select([$df.col("a").le(threshold).alias("l")]).toDicts() as any[];
    assertEqual(res.length, size, "large dataset result length should be 10,000");
    assertEqual(res[0].l, true, "row 0 should be <= 5000");
    assertEqual(res[threshold - 1].l, true, "row 4999 should be <= 5000");
    assertEqual(res[threshold].l, true, "row 5000 should be <= 5000");
    assertEqual(res[threshold + 1].l, false, "row 5001 should not be <= 5000");
    assertEqual(res[size - 1].l, false, "row 9999 should not be <= 5000");
});

/** 36. Reflexivity invariant (x <= x is true for finite numbers) */
test("36. Reflexivity invariant (x <= x is true for finite numbers)", () => {
    const vals = [-1e100, -123.456, -1, -0, 0, 1, 123.456, 1e100, Number.MIN_VALUE, Number.MAX_VALUE];
    const df = $df.dataFrame({ x: vals });
    const res = df.select([$df.col("x").le($df.col("x")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, true, `reflexivity failed for ${vals[i]}`);
    }
});

/** 37. Antisymmetry invariant ((a <= b) && (b <= a) iff a === b for finite numbers) */
test("37. Antisymmetry invariant ((a <= b) && (b <= a) iff a === b for finite numbers)", () => {
    const pairs = [
        { a: -5, b: -5 },
        { a: -5, b: 5 },
        { a: 5, b: -5 },
        { a: 0, b: -0 },
        { a: 1.5, b: 1.5 },
        { a: 1.5, b: 1.5000001 }
    ];
    const df = $df.dataFrame(pairs);
    const res = df.select([
        $df.col("a").le($df.col("b")).alias("ab"),
        $df.col("b").le($df.col("a")).alias("ba")
    ]).toDicts() as any[];
    for (let i = 0; i < pairs.length; i++) {
        const both = res[i].ab && res[i].ba;
        assertEqual(both, pairs[i].a === pairs[i].b, `antisymmetry failed at index ${i}`);
    }
});

/** 38. Transitivity invariant (a <= b and b <= c implies a <= c) */
test("38. Transitivity invariant (a <= b and b <= c implies a <= c)", () => {
    const triples = [
        { a: -10, b: 0, c: 10 },
        { a: 1, b: 1, c: 2 },
        { a: 2, b: 2, c: 2 },
        { a: -Infinity, b: 0, c: Infinity }
    ];
    const df = $df.dataFrame(triples);
    const res = df.select([
        $df.col("a").le($df.col("b")).alias("ab"),
        $df.col("b").le($df.col("c")).alias("bc"),
        $df.col("a").le($df.col("c")).alias("ac")
    ]).toDicts() as any[];
    for (let i = 0; i < triples.length; i++) {
        if (res[i].ab && res[i].bc) {
            assertEqual(res[i].ac, true, `transitivity failed at index ${i}`);
        }
    }
});

/** 39. -Number.MIN_VALUE le Number.MIN_VALUE */
test("39. -Number.MIN_VALUE le Number.MIN_VALUE", () => {
    const df = $df.dataFrame([{ a: -Number.MIN_VALUE, b: Number.MIN_VALUE }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-Number.MIN_VALUE le Number.MIN_VALUE should be true");
});

/** 40. Number.MIN_VALUE le -Number.MIN_VALUE */
test("40. Number.MIN_VALUE le -Number.MIN_VALUE", () => {
    const df = $df.dataFrame([{ a: Number.MIN_VALUE, b: -Number.MIN_VALUE }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "Number.MIN_VALUE le -Number.MIN_VALUE should be false");
});

/** 41. 0 le -Number.MIN_VALUE */
test("41. 0 le -Number.MIN_VALUE", () => {
    const df = $df.dataFrame([{ a: 0, b: -Number.MIN_VALUE }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "0 le -Number.MIN_VALUE should be false");
});

/** 42. -Number.MIN_VALUE le 0 */
test("42. -Number.MIN_VALUE le 0", () => {
    const df = $df.dataFrame([{ a: -Number.MIN_VALUE, b: 0 }]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, true, "-Number.MIN_VALUE le 0 should be true");
});

/** 43. String null byte ordering ("a\0" le "a\0b") */
test("43. String null byte ordering (\"a\\0\" le \"a\\0b\")", () => {
    const df = $df.dataFrame([
        { a: "a\0", b: "a\0b" },
        { a: "a\0b", b: "a\0" }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [true, false], "string null byte ordering failed");
});

/** 44. String lexicographical vs numeric ("10" le "2") */
test("44. String lexicographical vs numeric (\"10\" le \"2\")", () => {
    const df = $df.dataFrame([
        { a: "10", b: "2" },
        { a: "2", b: "10" }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [true, false], "string '10' le '2' should be lexicographical");
});

/** 45. String whitespace length ordering (" " le "  ") */
test("45. String whitespace length ordering (\" \" le \"  \")", () => {
    const df = $df.dataFrame([
        { a: " ", b: "  " },
        { a: "  ", b: " " }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [true, false], "string whitespace ordering failed");
});

/** 46. Idempotency: re-evaluating the same le expression yields identical results */
test("46. Idempotency: re-evaluating the same le expression yields identical results", () => {
    const df = $df.dataFrame({ a: [1, 5, 10, 15] });
    const expr = $df.col("a").le(5).alias("l");
    const res1 = df.select([expr]).toDicts() as any[];
    const res2 = df.select([expr]).toDicts() as any[];
    assertDeepEqual(res1, res2, "re-evaluating the same le expression should yield identical results");
});

/** 47. le().not() equals gt() on non-null finite values */
test("47. le().not() equals gt() on non-null finite values", () => {
    const df = $df.dataFrame([
        { a: -10, b: -5 },
        { a: 0, b: 0 },
        { a: 5, b: 10 },
        { a: 10, b: 5 }
    ]);
    const res = df.select([
        $df.col("a").le($df.col("b")).not().alias("notLe"),
        $df.col("a").gt($df.col("b")).alias("gtVal")
    ]).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.notLe),
        res.map(r => r.gtVal),
        "le().not() should equal gt() on non-null finite values"
    );
});

/** 48. le() on Invalid Date returns false */
test("48. le() on Invalid Date returns false", () => {
    const invalid = new Date(NaN);
    const valid = new Date("2024-01-01T00:00:00Z");
    const df = $df.dataFrame([
        { a: invalid, b: valid },
        { a: valid, b: invalid },
        { a: invalid, b: invalid }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [false, false, false], "le() on Invalid Date should return false");
});

/** 49. Asymmetric null / NaN / Invalid Date / undefined combinations */
test("49. Asymmetric null / NaN / Invalid Date / undefined combinations", () => {
    const dInv = new Date(NaN);
    const df = $df.dataFrame([
        { a: null as any, b: NaN as any },
        { a: NaN as any, b: null as any },
        { a: dInv as any, b: null as any },
        { a: null as any, b: dInv as any },
        { a: null as any, b: undefined as any },
        { a: undefined as any, b: null as any }
    ]);
    const res = df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].l, null, `asymmetric null case ${i} should be null`);
    }
});

/** 50. Scalar special floats (NaN, ±Infinity, -0) and LHS lit() */
test("50. Scalar special floats (NaN, ±Infinity, -0) and LHS lit()", () => {
    const df = $df.dataFrame({ a: [-Infinity, -Number.MIN_VALUE, -0, +0, Number.MIN_VALUE, Infinity, NaN, null] as (number | null)[] });
    const res = df.select([
        $df.col("a").le(NaN).alias("leNaN"),
        $df.col("a").le(Infinity).alias("leInf"),
        $df.col("a").le(-Infinity).alias("leNegInf"),
        $df.col("a").le(-0).alias("leNegZero"),
        $df.lit(0).le($df.col("a")).alias("litLe")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.leNaN), [false, false, false, false, false, false, false, null], "scalar NaN");
    assertDeepEqual(res.map(r => r.leInf), [true, true, true, true, true, true, false, null], "scalar Infinity");
    assertDeepEqual(res.map(r => r.leNegInf), [true, false, false, false, false, false, false, null], "scalar -Infinity");
    assertDeepEqual(res.map(r => r.leNegZero), [true, true, true, true, false, false, false, null], "scalar -0");
    assertDeepEqual(res.map(r => r.litLe), [false, false, true, true, true, true, false, null], "LHS lit(0).le(col)");
});

/** 51. Scalar non-numeric literals (string, boolean, Date, BigInt) & lit(null)/lit(NaN) */
test("51. Scalar non-numeric literals (string, boolean, Date, BigInt) & lit(null)/lit(NaN)", () => {
    const d1 = new Date("2024-01-01T00:00:00Z");
    const d2 = new Date("2024-06-01T00:00:00Z");
    assertDeepEqual(
        ($df.dataFrame({ s: ["a", "b", "c"] }).select([$df.col("s").le("b").alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, true, false], "scalar string"
    );
    assertDeepEqual(
        ($df.dataFrame({ b: [false, true] }).select([$df.col("b").le(false).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, false], "scalar boolean"
    );
    assertDeepEqual(
        ($df.dataFrame({ d: [d1, d2, new Date("2025-01-01T00:00:00Z")] }).select([$df.col("d").le(d2).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, true, false], "scalar Date"
    );
    assertDeepEqual(
        ($df.dataFrame({ n: [9007199254740992n, 9007199254740993n, 9007199254740994n] })
            .select([$df.col("n").le(9007199254740993n).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, true, false], "scalar BigInt beyond MAX_SAFE_INTEGER"
    );
    assertDeepEqual(
        ($df.dataFrame({ a: [1, null, NaN] as (number | null)[] })
            .select([
                $df.lit(null).le($df.col("a")).alias("ln"),
                $df.lit(NaN).le($df.col("a")).alias("lnan")
            ]).toDicts() as any[]),
        [{ ln: null, lnan: false }, { ln: null, lnan: null }, { ln: null, lnan: false }],
        "LHS lit(null) / lit(NaN)"
    );
});

/** 52. not() optimizer-rewrite trap: le().not() !== gt() on NaN (null stays null) */
test("52. not() optimizer-rewrite trap: le().not() !== gt() on NaN (null stays null)", () => {
    const df = $df.dataFrame([
        { a: NaN as number | null, b: 5 },
        { a: 5, b: NaN as number | null },
        { a: null as number | null, b: 5 },
        { a: -0, b: +0 }
    ]);
    const res = df.select([
        $df.col("a").le($df.col("b")).not().alias("notLe"),
        $df.col("a").gt($df.col("b")).alias("gt")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.notLe), [true, true, null, false], "le().not() on NaN/null/-0");
    assertDeepEqual(res.map(r => r.gt), [false, false, null, false], "gt() on NaN/null/-0");
});

/** 53. Decomposition invariant: le(a, b) === lt(a, b).or(eq(a, b)) */
test("53. Decomposition invariant: le(a, b) === lt(a, b).or(eq(a, b))", () => {
    const df = $df.dataFrame([
        { a: -5, b: 5 },
        { a: -0, b: +0 },
        { a: Infinity, b: Infinity },
        { a: NaN, b: 1 },
        { a: null as number | null, b: 1 }
    ]);
    const res = df.select([
        $df.col("a").le($df.col("b")).alias("le"),
        $df.col("a").lt($df.col("b")).or($df.col("a").eq($df.col("b"))).alias("ltOrEq")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.le), res.map(r => r.ltOrEq), "le should match lt.or(eq)");
});

/** 54. IEEE-754 rounding cliffs, true 64-bit BigInt, and Date min/max bounds */
test("54. IEEE-754 rounding cliffs, true 64-bit BigInt, and Date min/max bounds", () => {
    const dfNum = $df.dataFrame([
        { a: Number.MAX_SAFE_INTEGER + 1, b: Number.MAX_SAFE_INTEGER + 2 },
        { a: Number.MIN_SAFE_INTEGER - 1, b: Number.MIN_SAFE_INTEGER - 2 },
        { a: 1, b: 1 + Number.EPSILON / 2 }
    ]);
    assertDeepEqual(
        (dfNum.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, true, true], "IEEE-754 rounding cliffs"
    );

    const dfBig = $df.dataFrame([
        { a: -(2n ** 63n), b: 2n ** 63n - 1n },
        { a: 9007199254740993n, b: 9007199254740992n }
    ]);
    assertDeepEqual(
        (dfBig.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, false], "64-bit BigInt boundaries"
    );

    const dfDate = $df.dataFrame([
        { a: new Date(-8640000000000000), b: new Date(8640000000000000) },
        { a: new Date(1), b: new Date(0) }
    ]);
    assertDeepEqual(
        (dfDate.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, false], "Date extreme bounds"
    );
});

/** 55. Extra UTF-16 string edges: prefix, NFC vs NFD, lone surrogates */
test("55. Extra UTF-16 string edges: prefix, NFC vs NFD, lone surrogates", () => {
    const df = $df.dataFrame([
        { a: "a", b: "aa" },
        { a: "e\u0301", b: "\u00E9" },
        { a: "\uD800", b: "\uDFFF" },
        { a: "z", b: "\uD800" }
    ]);
    assertDeepEqual(
        (df.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, true, true, true], "prefix, NFC/NFD, lone surrogates"
    );
});

/** 56. TypedArray inputs & source buffer immutability */
test("56. TypedArray inputs & source buffer immutability", () => {
    const f64 = new Float64Array([1.5, NaN, -0, Infinity]);
    const i32 = new Int32Array([2, 0, 0, 0]);
    const res = $df.dataFrame({ f64, i32 }).select([$df.col("f64").le($df.col("i32")).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [true, false, true, false], "TypedArray le");
    assertEqual(f64[0], 1.5, "f64 mutated");
    assertEqual(i32[0], 2, "i32 mutated");
});

/** 57. Nested array evaluation with arr.eval() */
test("57. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[1, 5, 10, null, NaN], [], null] as ((number | null)[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().le(5)).alias("l")]).toDicts() as any[];
    assertDeepEqual(res[0].l, [true, true, false, null, false], "arr.eval values");
    assertDeepEqual(res[1].l, [], "arr.eval empty array");
    assertEqual(res[2].l, null, "arr.eval null array");
});

/** 58. Filter with null/NaN exclusion, two-column filter, and filter AFTER .over() */
test("58. Filter with null/NaN exclusion, two-column filter, and filter AFTER .over()", () => {
    const dfFlt = $df.dataFrame({ a: [null, NaN, 5, 10, 15] as (number | null)[] });
    assertDeepEqual(
        (dfFlt.filter($df.col("a").le(10)).toDicts() as any[]).map(r => r.a),
        [5, 10], "filter drops null and NaN, keeps boundary"
    );

    // Group "a" mean is 5 (10 <= 5 is false); if filter pushes down first, mean becomes 10 (10 <= 10 is true)
    const dfPush = $df.dataFrame({
        g: ["a", "a", "b"],
        v: [10, 0, 5],
        keep: [true, false, true]
    });
    const pushed = dfPush
        .withColumns($df.col("v").le($df.col("v").mean().over("g")).alias("flag"))
        .filter($df.col("keep").eq(true))
        .toDicts() as any[];
    assertDeepEqual(pushed.map(r => r.flag), [false, true], "filter after over() must not alter window mean");
});

/** 59. Leading null/NaN, computed LHS/RHS, missing columns, unaliased, special col name, Expr reuse */
test("59. Leading null/NaN, computed LHS/RHS, missing columns, unaliased, special col name, Expr reuse", () => {
    const dfLead = $df.dataFrame({ a: [null, NaN, 1, 5, 10] as (number | null)[], b: [1, 5, 5, 5, 5] });
    assertDeepEqual(
        (dfLead.select([$df.col("a").le($df.col("b")).alias("l")]).toDicts() as any[]).map(r => r.l),
        [null, false, true, true, false], "leading null/NaN fast-path check"
    );

    const dfExpr = $df.dataFrame({ a: [1, 4, 6], b: [1, 2, 3] });
    assertDeepEqual(
        (dfExpr.select([$df.col("a").add(1).le($df.col("b").mul(2)).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, false, false], "computed LHS and RHS"
    );

    const unaliased = $df.dataFrame({ a: [1, 10] }).select([$df.col("a").le(5)]);
    assertEqual(unaliased.columns.length, 1, "unaliased select produces 1 column");
    const uCol = unaliased.columns[0];
    assertDeepEqual((unaliased.toDicts() as any[]).map(r => r[uCol]), [true, false], "unaliased values");

    let lhsThrew = false;
    try { dfExpr.select([$df.col("missing").le(1)]); } catch { lhsThrew = true; }
    assertEqual(lhsThrew, true, "missing LHS column should throw");

    let rhsThrew = false;
    try { dfExpr.select([$df.col("a").le($df.col("missing"))]); } catch { rhsThrew = true; }
    assertEqual(rhsThrew, true, "missing RHS column should throw");

    const expr = $df.col("a").le(5).alias("l");
    assertDeepEqual(($df.dataFrame({ a: [1, 6] }).select([expr]).toDicts() as any[]).map(r => r.l), [true, false], "reuse 2-row");
    assertDeepEqual(($df.dataFrame({ a: [5, 5, 6, 0, 10] }).select([expr]).toDicts() as any[]).map(r => r.l), [true, true, false, true, false], "reuse 5-row");
    assertEqual(($df.dataFrame({ a: [] as number[] }).select([expr]).toDicts() as any[]).length, 0, "reuse 0-row");

    const colName = "my col (a/b) %";
    assertDeepEqual(
        ($df.dataFrame({ [colName]: [4, 5, 6] }).select([$df.col(colName).le(5).alias("l")]).toDicts() as any[]).map(r => r.l),
        [true, true, false], "special column name"
    );
});
