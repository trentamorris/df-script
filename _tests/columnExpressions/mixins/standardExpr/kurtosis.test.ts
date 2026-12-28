import { $df } from "df-script";
import { assert, assertApproxEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/kurtosis.test.ts...");

/** 1. kurtosis basic behavior (default: fisher=true, bias=true) */
test("1. kurtosis basic behavior (default: fisher=true, bias=true)", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }, { val: 4 }, { val: 5 }]);
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-9, "basic [1,2,3,4,5]");
});

/** 2. Pearson's kurtosis (fisher: false, bias: true) adds 3 */
test("2. Pearson's kurtosis (fisher: false, bias: true) adds 3", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }, { val: 4 }, { val: 5 }]);
    const res = df.select([$df.col("val").kurtosis({ fisher: false, bias: true }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, 1.7, 1e-9, "pearson biased [1,2,3,4,5]");
});

/** 3. Unbiased excess kurtosis (fisher: true, bias: false) */
test("3. Unbiased excess kurtosis (fisher: true, bias: false)", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }, { val: 4 }, { val: 5 }]);
    const res = df.select([$df.col("val").kurtosis({ fisher: true, bias: false }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.2, 1e-9, "fisher unbiased [1,2,3,4,5]");
});

/** 4. Unbiased Pearson's kurtosis (fisher: false, bias: false) */
test("4. Unbiased Pearson's kurtosis (fisher: false, bias: false)", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }, { val: 4 }, { val: 5 }]);
    const res = df.select([$df.col("val").kurtosis({ fisher: false, bias: false }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, 1.8, 1e-9, "pearson unbiased [1,2,3,4,5]");
});

/** 5. Empty DataFrame returns null */
test("5. Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0]?.k ?? null, null, "empty df");
});

/** 6. All-null and all-NaN columns return null */
test("6. All-null and all-NaN columns return null", () => {
    const df = $df.dataFrame({
        allNull: [null, null, null, null] as (number | null)[],
        allNan: [NaN, NaN, NaN, NaN],
    });
    const res = df.select([
        $df.col("allNull").kurtosis().alias("kNull"),
        $df.col("allNan").kurtosis().alias("kNan"),
    ]).toDicts() as any[];
    assertEqual(res[0].kNull, null, "all null");
    assertEqual(res[0].kNan, null, "all NaN");
});

/** 7. Single-element group returns null */
test("7. Single-element group returns null", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "single element");
});

/** 8. Constant values (zero variance) return null */
test("8. Constant values (zero variance) return null", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7, 7] });
    const res = df.select([
        $df.col("val").kurtosis({ bias: true }).alias("kB"),
        $df.col("val").kurtosis({ bias: false }).alias("kU"),
        $df.col("val").kurtosis({ fisher: false }).alias("kP"),
    ]).toDicts() as any[];
    assertEqual(res[0].kB, null, "constant biased");
    assertEqual(res[0].kU, null, "constant unbiased");
    assertEqual(res[0].kP, null, "constant pearson");
});

/** 9. 2-element group: biased gives -2 (excess) / 1 (pearson); unbiased returns null (n < 4) */
test("9. 2-element group: biased gives -2 (excess) / 1 (pearson); unbiased returns null (n < 4)", () => {
    const df = $df.dataFrame({ val: [1, 3] });
    const res = df.select([
        $df.col("val").kurtosis({ fisher: true, bias: true }).alias("kFB"),
        $df.col("val").kurtosis({ fisher: false, bias: true }).alias("kPB"),
        $df.col("val").kurtosis({ fisher: true, bias: false }).alias("kFU"),
        $df.col("val").kurtosis({ fisher: false, bias: false }).alias("kPU"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].kFB, -2, 1e-9, "2-elem fisher biased");
    assertApproxEqual(res[0].kPB, 1, 1e-9, "2-elem pearson biased");
    assertEqual(res[0].kFU, null, "2-elem fisher unbiased");
    assertEqual(res[0].kPU, null, "2-elem pearson unbiased");
});

/** 10. 3-element group: biased gives -1.5; unbiased returns null (n < 4) */
test("10. 3-element group: biased gives -1.5; unbiased returns null (n < 4)", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([
        $df.col("val").kurtosis({ fisher: true, bias: true }).alias("kFB"),
        $df.col("val").kurtosis({ fisher: true, bias: false }).alias("kFU"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].kFB, -1.5, 1e-9, "3-elem fisher biased");
    assertEqual(res[0].kFU, null, "3-elem fisher unbiased");
});

/** 11. 4-element group: minimum size for unbiased kurtosis */
test("11. 4-element group: minimum size for unbiased kurtosis", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4] });
    const res = df.select([
        $df.col("val").kurtosis({ fisher: true, bias: true }).alias("kFB"),
        $df.col("val").kurtosis({ fisher: true, bias: false }).alias("kFU"),
        $df.col("val").kurtosis({ fisher: false, bias: false }).alias("kPU"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].kFB, -1.36, 1e-9, "4-elem fisher biased");
    assertApproxEqual(res[0].kFU, -1.2, 1e-9, "4-elem fisher unbiased");
    assertApproxEqual(res[0].kPU, 1.8, 1e-9, "4-elem pearson unbiased");
});

/** 12. Nulls and NaNs mixed with valid numbers are ignored */
test("12. Nulls and NaNs mixed with valid numbers are ignored", () => {
    const df = $df.dataFrame({ val: [1, null, 2, NaN, 3, null, 4, 5] as (number | null)[] });
    const res = df.select([
        $df.col("val").kurtosis().alias("k"),
        $df.col("val").kurtosis({ bias: false }).alias("kU"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-9, "with nulls/NaNs biased");
    assertApproxEqual(res[0].kU, -1.2, 1e-9, "with nulls/NaNs unbiased");
});

/** 13. Negative numbers are shift- and scale-invariant */
test("13. Negative numbers are shift- and scale-invariant", () => {
    const df = $df.dataFrame({ val: [-5, -4, -3, -2, -1] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-9, "negative numbers");
});

/** 14. Infinity / -Infinity are skipped as non-finite values */
test("14. Infinity / -Infinity are skipped as non-finite values", () => {
    const df = $df.dataFrame({
        posInf: [1, 2, 3, Infinity],
        negInf: [1, 2, 3, -Infinity],
        allInf: [Infinity, -Infinity, Infinity, -Infinity],
    });
    const res = df.select([
        $df.col("posInf").kurtosis().alias("kPos"),
        $df.col("negInf").kurtosis().alias("kNeg"),
        $df.col("allInf").kurtosis().alias("kAll"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].kPos, -1.5, 1e-9, "Infinity skipped");
    assertApproxEqual(res[0].kNeg, -1.5, 1e-9, "-Infinity skipped");
    assertEqual(res[0].kAll, null, "all Infinity");
});

/** 15. Large offset (numerical stability) */
test("15. Large offset (numerical stability)", () => {
    const offset = 1e9;
    const df = $df.dataFrame({
        val: [offset + 1, offset + 2, offset + 3, offset + 4, offset + 5],
    });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-6, "large offset");
});

/** 16. Leptokurtic (heavy-tailed / positive excess kurtosis) */
test("16. Leptokurtic (heavy-tailed / positive excess kurtosis)", () => {
    const df = $df.dataFrame({ val: [0, 0, 0, 0, 0, 0, 0, 0, 0, 10] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assert(typeof res[0].k === "number" && res[0].k > 0, `Expected positive excess kurtosis for heavy-tailed data, got ${res[0].k}`);
    assertApproxEqual(res[0].k, 5.111111111111111, 1e-9, "leptokurtic");
});

/** 17. GroupBy aggregation with kurtosis */
test("17. GroupBy aggregation with kurtosis", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "a", "a", "b", "b", "b", "c"],
        val: [1, 2, 3, 4, 5, 5, 5, 10],
    });
    const res = df.groupBy("g").agg([
        $df.col("val").kurtosis({ bias: false }).alias("kU"),
        $df.col("val").kurtosis({ bias: true }).alias("kB"),
    ]).toDicts() as any[];
    const byG = Object.fromEntries(res.map(r => [r.g, r]));
    assertApproxEqual(byG.a.kU, -1.2, 1e-9, "group a unbiased");
    assertApproxEqual(byG.a.kB, -1.36, 1e-9, "group a biased");
    assertEqual(byG.b.kU, null, "group b constant unbiased");
    assertEqual(byG.b.kB, null, "group b constant biased");
    assertEqual(byG.c.kU, null, "group c single unbiased");
    assertEqual(byG.c.kB, null, "group c single biased");
});

/** 18. Subnormal floats (Number.MIN_VALUE multiples) */
test("18. Subnormal floats (Number.MIN_VALUE multiples)", () => {
    const u = Number.MIN_VALUE;
    const df = $df.dataFrame({ val: [u, u * 2, u * 3, u * 4, u * 5] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assert(res[0].k === null || (typeof res[0].k === "number" && !Number.isNaN(res[0].k)), `subnormal unexpected: ${res[0].k}`);
});

/** 19. Number.EPSILON perturbations around 1 */
test("19. Number.EPSILON perturbations around 1", () => {
    const e = Number.EPSILON;
    const df = $df.dataFrame({ val: [1, 1 + e, 1 + 2 * e, 1 + 3 * e, 1 + 4 * e] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-6, "epsilon perturbation");
});

/** 20. Number.MAX_VALUE overflow handling */
test("20. Number.MAX_VALUE overflow handling", () => {
    const m = Number.MAX_VALUE;
    const df = $df.dataFrame({ val: [-m, m, -m, m] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assert(res[0].k === null || !Number.isNaN(res[0].k), `MAX_VALUE unexpected: ${res[0].k}`);
});

/** 21. Negative-only large values (-1e9 offset) */
test("21. Negative-only large values (-1e9 offset)", () => {
    const offset = -1e9;
    const df = $df.dataFrame({ val: [offset - 5, offset - 4, offset - 3, offset - 2, offset - 1] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-6, "negative large offset");
});

/** 22. All-undefined column returns null */
test("22. All-undefined column returns null", () => {
    const df = $df.dataFrame({ val: [undefined, undefined, undefined, undefined] as (number | undefined)[] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "all undefined");
});

/** 23. All -Infinity column returns null */
test("23. All -Infinity column returns null", () => {
    const df = $df.dataFrame({ val: [-Infinity, -Infinity, -Infinity, -Infinity] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "all -Infinity");
});

/** 24. All +Infinity column returns null */
test("24. All +Infinity column returns null", () => {
    const df = $df.dataFrame({ val: [Infinity, Infinity, Infinity, Infinity] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "all +Infinity");
});

/** 25. Mixed Infinity, -Infinity, and finite values */
test("25. Mixed Infinity, -Infinity, and finite values", () => {
    const df = $df.dataFrame({ val: [Infinity, 1, -Infinity, 2, 3, Infinity, 4, 5] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-9, "mixed infinities and finite");
});

/** 26. Symmetric bimodal distribution has excess kurtosis -2 */
test("26. Symmetric bimodal distribution has excess kurtosis -2", () => {
    const df = $df.dataFrame({ val: [-1, -1, 1, 1] });
    const res = df.select([$df.col("val").kurtosis({ fisher: true, bias: true }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -2, 1e-9, "symmetric bimodal excess kurtosis");
});

/** 27. Extreme outlier spike yields strongly positive excess kurtosis */
test("27. Extreme outlier spike yields strongly positive excess kurtosis", () => {
    const df = $df.dataFrame({ val: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1e6] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, 5.111111111111111, 1e-9, "extreme outlier spike");
});

/** 28. Zeros and negative zeros only return null (zero variance) */
test("28. Zeros and negative zeros only return null (zero variance)", () => {
    const df = $df.dataFrame({ val: [0, -0, 0, -0] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "0 and -0 only");
});

/** 29. Single finite value surrounded by nulls and NaNs returns null */
test("29. Single finite value surrounded by nulls and NaNs returns null", () => {
    const df = $df.dataFrame({ val: [null, NaN, 42, null, NaN] as (number | null)[] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "single finite with nulls/NaNs");
});

/** 30. withColumns immutability */
test("30. withColumns immutability", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const origCols = [...df.columns];
    const next = df.withColumns([$df.col("val").kurtosis().alias("k")]);
    assertEqual(df.columns.length, origCols.length, "original df columns unchanged");
    assertEqual(next.columns.length, origCols.length + 1, "new df has added column");
});

/** 31. Window context via .over() */
test("31. Window context via .over()", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "a", "a", "b", "b"],
        val: [1, 2, 3, 4, 1, 3],
    });
    const res = df.withColumns([$df.col("val").kurtosis().over("g").alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.36, 1e-9, "over() group a row 0");
    assertApproxEqual(res[4].k, -2, 1e-9, "over() group b row 4");
});

/** 32. .alias() preserves custom column name */
test("32. .alias() preserves custom column name", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const res = df.select([$df.col("val").kurtosis().alias("my_custom_kurtosis")]);
    assertEqual(res.columns[0], "my_custom_kurtosis", "alias preserved");
});

/** 33. Exact shift invariance (x + 1e6) vs raw */
test("33. Exact shift invariance (x + 1e6) vs raw", () => {
    const base = [1, 2, 5, 10, 23];
    const df = $df.dataFrame({
        raw: base,
        shifted: base.map(x => x + 1e6),
    });
    const res = df.select([
        $df.col("raw").kurtosis().alias("kRaw"),
        $df.col("shifted").kurtosis().alias("kShift"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].kShift, res[0].kRaw, 1e-6, "exact shift invariance x + 1e6");
});

/** 34. Exact positive scale invariance (x * 1e6) vs raw */
{
    const base = [1, 2, 5, 10, 23];
    const df = $df.dataFrame({
        raw: base,
        scaled: base.map(x => x * 1e6),
    });
    const res = df.select([
        $df.col("raw").kurtosis().alias("kRaw"),
        $df.col("scaled").kurtosis().alias("kScale"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].kScale, res[0].kRaw, 1e-9, "exact positive scale invariance x * 1e6");
}

/** 35. Exact negative scale invariance (x * -1e6) vs raw */
{
    const base = [1, 2, 5, 10, 23];
    const df = $df.dataFrame({
        raw: base,
        negScaled: base.map(x => x * -1e6),
    });
    const res = df.select([
        $df.col("raw").kurtosis().alias("kRaw"),
        $df.col("negScaled").kurtosis().alias("kNegScale"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].kNegScale, res[0].kRaw, 1e-9, "exact negative scale invariance x * -1e6");
}

/** 36. Alternating extreme values ([-1e150, 1e150, ...]) */
test("36. Alternating extreme values ([-1e150, 1e150, ...])", () => {
    const vals: number[] = [];
    for (let i = 0; i < 20; i++) {
        vals.push(i % 2 === 0 ? -1e150 : 1e150);
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assert(res[0].k === null || !Number.isNaN(res[0].k), `alternating extreme unexpected: ${res[0].k}`);
});

/** 37. Large dataset (10,000 rows) uniform-like distribution (excess kurtosis ≈ -1.2) */
test("37. Large dataset (10,000 rows) uniform-like distribution (excess kurtosis ≈ -1.2)", () => {
    const n = 10000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        vals[i] = i;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.2, 1e-3, "10k uniform excess kurtosis");
});

/** 38. 100 identical values followed by 1 extreme outlier */
test("38. 100 identical values followed by 1 extreme outlier", () => {
    const vals = new Array<number>(101).fill(0);
    vals[100] = 1e9;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assert(typeof res[0].k === "number" && res[0].k > 90, `expected very high excess kurtosis, got ${res[0].k}`);
});

/** 39. All values equal to Number.MIN_VALUE (subnormal constant -> null) */
test("39. All values equal to Number.MIN_VALUE (subnormal constant -> null)", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, Number.MIN_VALUE, Number.MIN_VALUE, Number.MIN_VALUE] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "all Number.MIN_VALUE");
});

/** 40. All values equal to -Number.MIN_VALUE (negative subnormal constant -> null) */
test("40. All values equal to -Number.MIN_VALUE (negative subnormal constant -> null)", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE, -Number.MIN_VALUE, -Number.MIN_VALUE, -Number.MIN_VALUE] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "all -Number.MIN_VALUE");
});

/** 41. All values equal to Number.MAX_VALUE (max float constant -> null) */
test("41. All values equal to Number.MAX_VALUE (max float constant -> null)", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "all Number.MAX_VALUE");
});

/** 42. Re-evaluating the exact same expression twice yields identical results (idempotency) */
test("42. Re-evaluating the exact same expression twice yields identical results (idempotency)", () => {
    const df = $df.dataFrame({ val: [1, 2, 3, 4, 5] });
    const expr = $df.col("val").kurtosis().alias("k");
    const res1 = df.select([expr]).toDicts() as any[];
    const res2 = df.select([expr]).toDicts() as any[];
    assertEqual(res1[0].k, res2[0].k, "idempotent expression re-evaluation");
});

/** 43. Multi-column groupBy(["a", "b"]).agg(...) with null group key */
test("43. Multi-column groupBy([\"a\", \"b\"]).agg(...) with null group key", () => {
    const df = $df.dataFrame({
        a: ["x", "x", "x", "x", null, null, null, null] as (string | null)[],
        b: [1, 1, 1, 1, 2, 2, 2, 2],
        val: [1, 2, 3, 4, 1, 2, 3, 4],
    });
    const res = df.groupBy(["a", "b"]).agg([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res.length, 2, "multi-col groupBy length");
    for (let i = 0; i < res.length; i++) {
        assertApproxEqual(res[i].k, -1.36, 1e-9, `multi-col group ${i}`);
    }
});

/** 44. Group key "__proto__" and "constructor" */
test("44. Group key \"__proto__\" and \"constructor\"", () => {
    const df = $df.dataFrame({
        g: ["__proto__", "__proto__", "__proto__", "__proto__", "constructor", "constructor", "constructor", "constructor"],
        val: [1, 2, 3, 4, 1, 3, 1, 3],
    });
    const res = df.groupBy("g").agg([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res.length, 2, "proto/constructor group count");
    const byG = new Map<string, any>();
    for (let i = 0; i < res.length; i++) {
        byG.set(res[i].g, res[i]);
    }
    assertApproxEqual(byG.get("__proto__").k, -1.36, 1e-9, "__proto__ group");
    assertApproxEqual(byG.get("constructor").k, -2, 1e-9, "constructor group");
});

/** 45. Column name with spaces and special characters */
test("45. Column name with spaces and special characters", () => {
    const colName = "my col (a/b) %$#@!";
    const df = $df.dataFrame({ [colName]: [1, 2, 3, 4, 5] });
    const res = df.select([$df.col(colName).kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-9, "special char column name");
});

/** 46. Whitespace-only column name " " */
test("46. Whitespace-only column name \" \"", () => {
    const df = $df.dataFrame({ " ": [1, 2, 3, 4, 5] });
    const res = df.select([$df.col(" ").kurtosis().alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.3, 1e-9, "whitespace column name");
});

/** 47. Floating-point constant (sum / n !== x in IEEE-754) returns null, not -2 */
test("47. Floating-point constant (sum / n !== x in IEEE-754) returns null, not -2", () => {
    const df = $df.dataFrame({ val: [0.1, 0.1, 0.1] });
    const res = df.select([$df.col("val").kurtosis().alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "constant 0.1 rounding trap");
});

/** 48. Exact mesokurtic baseline: biased excess kurtosis = 0 */
test("48. Exact mesokurtic baseline: biased excess kurtosis = 0", () => {
    const df = $df.dataFrame({ val: [0, 0, 0, 0, -1, 1] });
    const res = df.select([$df.col("val").kurtosis({ fisher: true, bias: true }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, 0, 1e-9, "mesokurtic excess biased");
});

/** 49. Exact mesokurtic baseline: biased Pearson kurtosis = 3 */
test("49. Exact mesokurtic baseline: biased Pearson kurtosis = 3", () => {
    const df = $df.dataFrame({ val: [0, 0, 0, 0, -1, 1] });
    const res = df.select([$df.col("val").kurtosis({ fisher: false, bias: true }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, 3, 1e-9, "mesokurtic pearson biased");
});

/** 50. Exact mesokurtic baseline: unbiased excess kurtosis = 2.5 */
test("50. Exact mesokurtic baseline: unbiased excess kurtosis = 2.5", () => {
    const df = $df.dataFrame({ val: [0, 0, 0, 0, -1, 1] });
    const res = df.select([$df.col("val").kurtosis({ fisher: true, bias: false }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, 2.5, 1e-9, "mesokurtic excess unbiased");
});

/** 51. Unbiased excess kurtosis on heavy-tailed positive dataset = 10 */
test("51. Unbiased excess kurtosis on heavy-tailed positive dataset = 10", () => {
    const df = $df.dataFrame({ val: [0, 0, 0, 0, 0, 0, 0, 0, 0, 10] });
    const res = df.select([$df.col("val").kurtosis({ fisher: true, bias: false }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, 10, 1e-9, "leptokurtic unbiased excess");
});

/** 52. Unbiased Pearson kurtosis on heavy-tailed positive dataset = 13 */
test("52. Unbiased Pearson kurtosis on heavy-tailed positive dataset = 13", () => {
    const df = $df.dataFrame({ val: [0, 0, 0, 0, 0, 0, 0, 0, 0, 10] });
    const res = df.select([$df.col("val").kurtosis({ fisher: false, bias: false }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, 13, 1e-9, "leptokurtic unbiased pearson");
});

/** 53. Valid-count cutoff: 3 valid of 5 rows with bias: false returns null */
test("53. Valid-count cutoff: 3 valid of 5 rows with bias: false returns null", () => {
    const df = $df.dataFrame({ val: [1, null, 2, null, 3] as (number | null)[] });
    const res = df.select([$df.col("val").kurtosis({ bias: false }).alias("k")]).toDicts() as any[];
    assertEqual(res[0].k, null, "3 valid of 5 rows unbiased");
});

/** 54. Valid-count cutoff: 3 valid of 5 rows with bias: true returns -1.5 */
test("54. Valid-count cutoff: 3 valid of 5 rows with bias: true returns -1.5", () => {
    const df = $df.dataFrame({ val: [1, null, 2, null, 3] as (number | null)[] });
    const res = df.select([$df.col("val").kurtosis({ bias: true }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.5, 1e-9, "3 valid of 5 rows biased");
});

/** 55. Valid-count cutoff: 4 valid of 5 rows with bias: false returns -1.2 */
test("55. Valid-count cutoff: 4 valid of 5 rows with bias: false returns -1.2", () => {
    const df = $df.dataFrame({ val: [1, null, 2, 3, 4] as (number | null)[] });
    const res = df.select([$df.col("val").kurtosis({ bias: false }).alias("k")]).toDicts() as any[];
    assertApproxEqual(res[0].k, -1.2, 1e-9, "4 valid of 5 rows unbiased");
});

/** 56. Order invariance: outlier first vs outlier last */
test("56. Order invariance: outlier first vs outlier last", () => {
    const df = $df.dataFrame({
        first: [1e9, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        last: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1e9],
    });
    const res = df.select([
        $df.col("first").kurtosis().alias("kFirst"),
        $df.col("last").kurtosis().alias("kLast"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].kFirst, 46 / 9, 1e-9, "outlier first");
    assertApproxEqual(res[0].kLast, 46 / 9, 1e-9, "outlier last");
});

console.log("All kurtosis tests passed!");
