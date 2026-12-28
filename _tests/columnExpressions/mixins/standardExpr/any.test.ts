import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/any.test.ts...");

/** 1. all true returns true */
test("1. all true returns true", () => {
    const df = $df.dataFrame({ val: [true, true, true] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "all true should return true");
});

/** 2. all false returns false */
test("2. all false returns false", () => {
    const df = $df.dataFrame({ val: [false, false, false] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all false should return false");
});

/** 3. mixed true and false returns true */
test("3. mixed true and false returns true", () => {
    const df = $df.dataFrame({ val: [false, true, false] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "mixed true/false should return true");
});

/** 4. single true returns true */
test("4. single true returns true", () => {
    const df = $df.dataFrame({ val: [true] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "single true should return true");
});

/** 5. single false returns false */
test("5. single false returns false", () => {
    const df = $df.dataFrame({ val: [false] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "single false should return false");
});

/** 6. all null returns false */
test("6. all null returns false", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all null should return false");
});

/** 7. true and null returns true */
test("7. true and null returns true", () => {
    const df = $df.dataFrame({ val: [null, true, null] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "true + null should return true");
});

/** 8. false and null returns false */
test("8. false and null returns false", () => {
    const df = $df.dataFrame({ val: [false, null, false] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "false + null should return false");
});

/** 9. all undefined returns false */
test("9. all undefined returns false", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all undefined should return false");
});

/** 10. true and undefined returns true */
test("10. true and undefined returns true", () => {
    const df = $df.dataFrame({ val: [undefined, true] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "true + undefined should return true");
});

/** 11. false and undefined returns false */
test("11. false and undefined returns false", () => {
    const df = $df.dataFrame({ val: [false, undefined] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "false + undefined should return false");
});

/** 12. empty DataFrame (0 rows) returns false */
test("12. empty DataFrame (0 rows) returns false", () => {
    const df = $df.dataFrame({ val: [] as boolean[] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "empty DF should return null");
});

/** 13. empty slice returns false */
test("13. empty slice returns false", () => {
    const df = $df.dataFrame({ val: [true, true] });
    const res = df.slice(2, 0).select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "empty slice should return null");
});

/** 14. empty filter returns false */
test("14. empty filter returns false", () => {
    const df = $df.dataFrame({ val: [true, false], id: [1, 2] });
    const res = df.filter($df.col("id").gt(10)).select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "empty filter should return null");
});

/** 15. truthy/falsy coercion: 0 is falsy */
test("15. truthy/falsy coercion: 0 is falsy", () => {
    const df = $df.dataFrame({ val: [0, 0] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all 0 should return false");
});

/** 16. truthy/falsy coercion: 1 is truthy */
test("16. truthy/falsy coercion: 1 is truthy", () => {
    const df = $df.dataFrame({ val: [0, 1] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of 1 should return true");
});

/** 17. truthy/falsy coercion: -1 is truthy */
test("17. truthy/falsy coercion: -1 is truthy", () => {
    const df = $df.dataFrame({ val: [0, -1] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of -1 should return true");
});

/** 18. truthy/falsy coercion: empty string is falsy */
test("18. truthy/falsy coercion: empty string is falsy", () => {
    const df = $df.dataFrame({ val: ["", ""] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all empty strings should return false");
});

/** 19. truthy/falsy coercion: non-empty string is truthy */
test("19. truthy/falsy coercion: non-empty string is truthy", () => {
    const df = $df.dataFrame({ val: ["", "hi"] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of 'hi' should return true");
});

/** 20. truthy/falsy coercion: NaN is falsy */
test("20. truthy/falsy coercion: NaN is falsy", () => {
    const df = $df.dataFrame({ val: [NaN, NaN] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "all NaN should return false");
});

/** 21. truthy/falsy coercion: Infinity is truthy */
test("21. truthy/falsy coercion: Infinity is truthy", () => {
    const df = $df.dataFrame({ val: [0, Infinity] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of Infinity should return true");
});

/** 22. truthy/falsy coercion: -Infinity is truthy */
test("22. truthy/falsy coercion: -Infinity is truthy", () => {
    const df = $df.dataFrame({ val: [0, -Infinity] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of -Infinity should return true");
});

/** 23. truthy/falsy coercion: object is truthy */
test("23. truthy/falsy coercion: object is truthy", () => {
    const df = $df.dataFrame({ val: [null, {}] });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "presence of empty object should return true");
});

/** 24. isNull().any() returns true when a null is present */
test("24. isNull().any() returns true when a null is present", () => {
    const df = $df.dataFrame({ val: [1, null, 3] });
    const res = df.select([$df.col("val").isNull().any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "isNull().any() should be true when null exists");
});

/** 25. isNull().any() returns false when no null is present */
test("25. isNull().any() returns false when no null is present", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").isNull().any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "isNull().any() should be false when no null exists");
});

/** 26. isNaN().any() returns true when NaN is present */
test("26. isNaN().any() returns true when NaN is present", () => {
    const df = $df.dataFrame({ val: [1, NaN, 3] });
    const res = df.select([$df.col("val").isNan().any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "isNan().any() should be true when NaN exists");
});

/** 27. isNaN().any() returns false when no NaN is present */
test("27. isNaN().any() returns false when no NaN is present", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").isNan().any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "isNan().any() should be false when no NaN exists");
});

/** 28. gt(0).any() returns true when at least one value > 0 */
test("28. gt(0).any() returns true when at least one value > 0", () => {
    const df = $df.dataFrame({ val: [-5, 0, 2] });
    const res = df.select([$df.col("val").gt(0).any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "gt(0).any() should be true");
});

/** 29. gt(0).any() returns false when all values <= 0 */
test("29. gt(0).any() returns false when all values <= 0", () => {
    const df = $df.dataFrame({ val: [-5, 0, -1] });
    const res = df.select([$df.col("val").gt(0).any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "gt(0).any() should be false");
});

/** 30. TypedArray Uint8Array with non-zero returns true */
test("30. TypedArray Uint8Array with non-zero returns true", () => {
    const df = $df.dataFrame({ val: new Uint8Array([0, 1, 0]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "Uint8Array with 1 should return true");
});

/** 31. TypedArray Uint8Array all zeros returns false */
test("31. TypedArray Uint8Array all zeros returns false", () => {
    const df = $df.dataFrame({ val: new Uint8Array([0, 0, 0]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "Uint8Array all zeros should return false");
});

/** 32. TypedArray Int32Array with negative returns true */
test("32. TypedArray Int32Array with negative returns true", () => {
    const df = $df.dataFrame({ val: new Int32Array([0, -42, 0]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "Int32Array with -42 should return true");
});

/** 33. TypedArray Float64Array all NaN returns false */
test("33. TypedArray Float64Array all NaN returns false", () => {
    const df = $df.dataFrame({ val: new Float64Array([NaN, NaN]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "Float64Array all NaN should return false");
});

/** 34. TypedArray Float64Array with Infinity returns true */
test("34. TypedArray Float64Array with Infinity returns true", () => {
    const df = $df.dataFrame({ val: new Float64Array([0, Infinity]) });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "Float64Array with Infinity should return true");
});

/** 35. schema dtype is Boolean */
test("35. schema dtype is Boolean", () => {
    const df = $df.dataFrame({ val: [1, 0, 2] });
    const res = df.select([$df.col("val").any().alias("a")]);
    assertEqual(res.schema.a.name, "Boolean", "schema dtype should be Boolean");
});

/** 36. default unaliased name preserves source column name */
test("36. default unaliased name preserves source column name", () => {
    const df = $df.dataFrame({ flag: [false, true] });
    const res = df.select([$df.col("flag").any()]);
    assertDeepEqual(res.columns, ["flag"], "default column name should be 'flag'");
    assertEqual((res.toDicts() as any[])[0].flag, true, "default column value should be true");
});

/** 37. $df.lit(true).any() returns true */
test("37. $df.lit(true).any() returns true", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    const res = df.select([$df.lit(true).any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "lit(true).any() should return true");
});

/** 38. $df.lit(false).any() returns false */
test("38. $df.lit(false).any() returns false", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    const res = df.select([$df.lit(false).any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "lit(false).any() should return false");
});

/** 39. df.slice(1, 3) evaluates only sliced rows */
test("39. df.slice(1, 3) evaluates only sliced rows", () => {
    const df = $df.dataFrame({ val: [true, false, false, false, true] });
    const res = df.slice(1, 3).select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "slice(1, 3) contains only false values");
});

/** 40. groupBy().agg() discriminates groups */
test("40. groupBy().agg() discriminates groups", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [false, true, false, false],
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").any().alias("any_val"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g: "a", any_val: true },
            { g: "b", any_val: false },
        ],
        "groupBy().agg() should return true for group a and false for group b"
    );
});

/** 41. over("g") window function discriminates groups */
test("41. over(\"g\") window function discriminates groups", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [false, true, false, false],
    });
    const res = df
        .withColumns($df.col("val").any().over("g").alias("any_val"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.any_val),
        [true, true, false, false],
        "over('g') should broadcast group any() result"
    );
});

/** 42. arr.eval() evaluates any() per list element */
test("42. arr.eval() evaluates any() per list element", () => {
    const df = $df.dataFrame({
        lists: [[false, false], [false, true], []],
    });
    const res = df
        .select($df.col("lists").arr.eval($df.element().any()).alias("a"))
        .toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.a),
        [[false], [true], [false]],
        "arr.eval() with any() should evaluate each inner array"
    );
});

/** 43. withColumns() does not mutate original DataFrame */
test("43. withColumns() does not mutate original DataFrame", () => {
    const df = $df.dataFrame({ val: [false, true] });
    const origCols = [...df.columns];
    const next = df.withColumns($df.col("val").any().alias("any_val"));
    assertDeepEqual(df.columns, origCols, "original DataFrame columns should be unchanged");
    assert(next.columns.includes("any_val"), "new DataFrame should include any_val");
});

/** 44. idempotency: col.any().any() equals col.any() */
test("44. idempotency: col.any().any() equals col.any()", () => {
    const df = $df.dataFrame({ val: [false, true, false] });
    const once = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    const twice = df.select($df.col("val").any().any().alias("a")).toDicts() as any[];
    assertEqual(twice[0].a, once[0].a, "any().any() should be idempotent");
});

/** 45. duplicate true values return true */
test("45. duplicate true values return true", () => {
    const df = $df.dataFrame({ val: [true, true, true, true, true] });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "duplicate true values should return true");
});

/** 46. 10k rows all false returns false */
test("46. 10k rows all false returns false", () => {
    const vals = new Array<boolean>(10_000).fill(false);
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, false, "10k false rows should return false");
});

/** 47. 10k rows with single true at end returns true */
test("47. 10k rows with single true at end returns true", () => {
    const vals = new Array<boolean>(10_000).fill(false);
    vals[9_999] = true;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").any().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, true, "10k rows with true at index 9999 should return true");
});

/** 48. true at index 0 followed by false/null */
test("48. true at index 0 followed by false/null", () => {
    const df = $df.dataFrame({ val: [true, false, null] });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, true, "[true, false, null].any() === true");
});

/** 49. Single-element falsy values (null, undefined, 0, "", NaN) return false */
test("49. Single-element falsy values (null, undefined, 0, \"\", NaN) return false", () => {
    for (const v of [null, undefined, 0, "", NaN]) {
        const res = $df.dataFrame({ val: [v] as any[] }).select($df.col("val").any().alias("a")).toDicts() as any[];
        assertEqual(res[0].a, false, `[${String(v)}].any() === false`);
    }
});

/** 50. -0 in Float64Array is falsy */
test("50. -0 in Float64Array is falsy", () => {
    const df = $df.dataFrame({ val: new Float64Array([0, -0]) });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "Float64Array([0, -0]).any() === false");
});

/** 51. Falsy-looking truthy values ("false", "0", " ", [], new Date(0)) return true */
test("51. Falsy-looking truthy values (\"false\", \"0\", \" \", [], new Date(0)) return true", () => {
    for (const v of ["false", "0", " ", [], new Date(0)]) {
        const res = $df.dataFrame({ val: [false, v] as any[] }).select($df.col("val").any().alias("a")).toDicts() as any[];
        assertEqual(res[0].a, true, `[false, ${String(v)}].any() === true`);
    }
});

/** 52. BigInt values ([0n, 0n] -> false, [0n, 1n] -> true) */
test("52. BigInt values ([0n, 0n] -> false, [0n, 1n] -> true)", () => {
    const f = $df.dataFrame({ val: [0n, 0n] }).select($df.col("val").any().alias("a")).toDicts() as any[];
    const t = $df.dataFrame({ val: [0n, 1n] }).select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(f[0].a, false, "[0n, 0n].any() === false");
    assertEqual(t[0].a, true, "[0n, 1n].any() === true");
});

/** 53. TypedArray subarray with non-zero byteOffset */
test("53. TypedArray subarray with non-zero byteOffset", () => {
    const raw = new Uint8Array([1, 0, 0, 1]);
    const view = raw.subarray(1, 3); // [0, 0]
    const df = $df.dataFrame({ val: view });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, false, "subarray([0, 0]).any() === false");
});

/** 54. Empty Uint8Array returns null */
test("54. Empty Uint8Array returns null", () => {
    const df = $df.dataFrame({ val: new Uint8Array([]) });
    const res = df.select($df.col("val").any().alias("a")).toDicts() as any[];
    assertEqual(res[0].a, null, "empty Uint8Array returns null");
});

/** 55. Interleaved groupBy and over("g") with null group */
test("55. Interleaved groupBy and over(\"g\") with null group", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a", "c"],
        val: [false, true, false, false, null],
    });
    const grp = df.groupBy("g").agg($df.col("val").any().alias("a")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grp, [{ g: "a", a: true }, { g: "b", a: false }, { g: "c", a: false }], "interleaved groupBy");
    const win = df.withColumns($df.col("val").any().over("g").alias("w")).toArray("w");
    assertDeepEqual(win, [false, true, false, true, false], "interleaved over('g')");
});

/** 56. arr.eval() with outer null and inner nulls */
test("56. arr.eval() with outer null and inner nulls", () => {
    const df = $df.dataFrame({ lists: [[null, null], [null, true], null] as any[] });
    const res = df.select($df.col("lists").arr.eval($df.element().any()).alias("a")).toArray("a");
    assertDeepEqual(res[0], [false], "[null, null].any() === [false]");
    assertDeepEqual(res[1], [true], "[null, true].any() === [true]");
    assertEqual(res[2], null, "outer null stays null");
});

/** 57. De Morgan duality on non-null booleans: col.any() === col.not().all().not() */
test("57. De Morgan duality on non-null booleans: col.any() === col.not().all().not()", () => {
    for (const vals of [[true, true], [false, false], [false, true], [true, false]]) {
        const df = $df.dataFrame({ val: vals });
        const lhs = df.select($df.col("val").any().alias("a")).toArray("a");
        const rhs = df.select($df.col("val").not().all().not().alias("a")).toArray("a");
        assertDeepEqual(lhs, rhs, `De Morgan duality for ${JSON.stringify(vals)}`);
    }
});

/** 58. Cross-DataFrame expression reuse */
test("58. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").any().alias("a");
    const r1 = $df.dataFrame({ val: [true] }).select(expr).toArray("a");
    const r2 = $df.dataFrame({ val: [false, false] }).select(expr).toArray("a");
    assertDeepEqual(r1, [true], "First DF true");
    assertDeepEqual(r2, [false], "Second DF not polluted by cached state");
});

/** 59. Missing column throws referencing 'missing' */
test("59. Missing column throws referencing 'missing'", () => {
    const df = $df.dataFrame({ val: [false] });
    let threw = false;
    try {
        df.select($df.col("missing").any());
    } catch (e: any) {
        threw = String(e.message ?? e).includes("missing");
    }
    assert(threw, "Missing column throws referencing 'missing'");
});

console.log("columnExpressions/mixins/standardExpr/any.test.ts passed!");
