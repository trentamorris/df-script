import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

declare const process: any;


test("nanMax propagates NaN when mixed with valid numbers", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 20 }]);
    const res = df.select([$df.col("val").nanMax().alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "nanMax with NaN should propagate NaN");
});

test("nanMax returns maximum when no NaN is present", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 30 }, { val: 20 }]);
    const res = df.select([$df.col("val").nanMax().alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 30, "nanMax without NaN should return 30");
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res.length, 1, "Empty DataFrame aggregation should return 1 row");
    assertEqual(res[0].m, null, "Empty DataFrame nanMax should be null");
});

test("Single valid row", () => {
    const df = $df.dataFrame([{ val: 42 }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 42, "Single valid row nanMax should be 42");
});

test("Single NaN row", () => {
    const df = $df.dataFrame([{ val: NaN }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "Single NaN row nanMax should be NaN");
});

test("All NaN values", () => {
    const df = $df.dataFrame([{ val: NaN }, { val: NaN }, { val: NaN }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "All-NaN nanMax should be NaN");
});

test("All null values", () => {
    const df = $df.dataFrame([{ val: null }, { val: null }, { val: null }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, null, "All-null nanMax should be null");
});

test("All undefined values", () => {
    const df = $df.dataFrame({ val: [undefined, undefined, undefined] as any[] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, null, "All-undefined nanMax should be null");
});

test("Mixed null and undefined only", () => {
    const df = $df.dataFrame({ val: [null, undefined, null] as any[] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, null, "Mixed null/undefined nanMax should be null");
});

test("null mixed with valid numbers (null ignored)", () => {
    const df = $df.dataFrame([{ val: null }, { val: -10 }, { val: null }, { val: -2 }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, -2, "null should be ignored when no NaN is present");
});

test("undefined mixed with valid numbers (undefined ignored)", () => {
    const df = $df.dataFrame({ val: [undefined, 5, undefined, 15] as any[] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 15, "undefined should be ignored when no NaN is present");
});

test("NaN at the start", () => {
    const df = $df.dataFrame([{ val: NaN }, { val: 1 }, { val: 2 }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "NaN at start should propagate NaN");
});

test("NaN at the end", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: NaN }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "NaN at end should propagate NaN");
});

test("+Infinity and -Infinity without NaN", () => {
    const df = $df.dataFrame([{ val: -Infinity }, { val: 0 }, { val: Infinity }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "nanMax with ±Infinity should return Infinity");
});

test("+Infinity mixed with NaN", () => {
    const df = $df.dataFrame([{ val: Infinity }, { val: NaN }, { val: 10 }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "nanMax with +Infinity and NaN should propagate NaN");
});

test("-Infinity mixed with NaN", () => {
    const df = $df.dataFrame([{ val: -Infinity }, { val: NaN }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "nanMax with -Infinity and NaN should propagate NaN");
});

test("-0 vs +0", () => {
    const df = $df.dataFrame([{ val: -0 }, { val: +0 }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Object.is(res[0].m, -0), "nanMax of [-0, +0] keeps first equal zero (-0)");
});

test("+0 vs -0", () => {
    const df = $df.dataFrame([{ val: +0 }, { val: -0 }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Object.is(res[0].m, +0), "nanMax of [+0, -0] keeps first equal zero (+0)");
});

test("Number.MIN_VALUE and Number.MAX_VALUE", () => {
    const df = $df.dataFrame([{ val: Number.MIN_VALUE }, { val: Number.MAX_VALUE }, { val: 0 }]);
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, Number.MAX_VALUE, "nanMax should return Number.MAX_VALUE");
});

test("TypedArray immutability (Float64Array)", () => {
    const typed = new Float64Array([1.5, NaN, 9.5, 3.5]);
    const copy = new Float64Array(typed);
    const df = $df.dataFrame({ val: typed });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "Float64Array nanMax with NaN should be NaN");
    assertDeepEqual(typed, Array.from(copy), "Original Float64Array must not be mutated");
});

test("TypedArray without NaN (Float64Array)", () => {
    const typed = new Float64Array([-10.5, 42.25, 3.0]);
    const df = $df.dataFrame({ val: typed });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 42.25, "Float64Array nanMax without NaN should return 42.25");
});

test("groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "groupBy().agg() on empty DataFrame should return 0 rows");
});

test("groupBy().agg() with all-null group, valid group, and NaN group", () => {
    const df = $df.dataFrame([
        { g: "a", val: 1 },
        { g: "a", val: 5 },
        { g: "b", val: 10 },
        { g: "b", val: NaN },
        { g: "c", val: null },
        { g: "c", val: null },
    ]);
    const res = df.groupBy("g").agg($df.col("val").nanMax().alias("m")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 3, "Expected 3 groups");
    assertEqual(res[0].m, 5, "Group a should have nanMax 5");
    assert(Number.isNaN(res[1].m), "Group b should propagate NaN");
    assertEqual(res[2].m, null, "Group c (all null) should have nanMax null");
});

test("groupBy().agg() with __proto__ group key", () => {
    const df = $df.dataFrame([
        { g: "__proto__", val: 7 },
        { g: "__proto__", val: 14 },
        { g: "other", val: 3 },
    ]);
    const res = df.groupBy("g").agg($df.col("val").nanMax().alias("m")).sort({ by: "g" }).toDicts() as any[];
    const protoRow = res.find(r => r.g === "__proto__");
    assert(protoRow !== undefined, "__proto__ group should exist");
    assertEqual(protoRow.m, 14, "__proto__ group nanMax should be 14");
});

test(".over() window function with interleaved groups", () => {
    const df = $df.dataFrame([
        { id: 1, g: "x", val: 2 },
        { id: 2, g: "y", val: 10 },
        { id: 3, g: "x", val: 8 },
        { id: 4, g: "y", val: NaN },
    ]);
    const res = df.withColumns($df.col("val").nanMax().over("g").alias("m")).sort({ by: "id" }).toDicts() as any[];
    assertEqual(res[0].m, 8, "Row 1 (g=x) should get 8");
    assert(Number.isNaN(res[1].m), "Row 2 (g=y) should get NaN");
    assertEqual(res[2].m, 8, "Row 3 (g=x) should get 8");
    assert(Number.isNaN(res[3].m), "Row 4 (g=y) should get NaN");
});

test(".over() window function with null group key", () => {
    const df = $df.dataFrame([
        { id: 1, g: null, val: 5 },
        { id: 2, g: null, val: 15 },
        { id: 3, g: "a", val: 3 },
    ]);
    const res = df.withColumns($df.col("val").nanMax().over("g").alias("m")).sort({ by: "id" }).toDicts() as any[];
    assertEqual(res[0].m, 15, "Null group row 1 should get 15");
    assertEqual(res[1].m, 15, "Null group row 2 should get 15");
    assertEqual(res[2].m, 3, "Group a row 3 should get 3");
});

test(".over() window function with multi-column partition", () => {
    const df = $df.dataFrame([
        { id: 1, g1: "a", g2: 1, val: 10 },
        { id: 2, g1: "a", g2: 1, val: 25 },
        { id: 3, g1: "a", g2: 2, val: NaN },
        { id: 4, g1: "a", g2: 2, val: 100 },
    ]);
    const res = df.withColumns($df.col("val").nanMax().over(["g1", "g2"]).alias("m")).sort({ by: "id" }).toDicts() as any[];
    assertEqual(res[0].m, 25, "Multi-col (a,1) should get 25");
    assertEqual(res[1].m, 25, "Multi-col (a,1) should get 25");
    assert(Number.isNaN(res[2].m), "Multi-col (a,2) should get NaN");
    assert(Number.isNaN(res[3].m), "Multi-col (a,2) should get NaN");
});

test("Predicate pushdown / filter before nanMax removes NaN", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 25 }]);
    const res = df
        .filter($df.col("val").gt(0))
        .select($df.col("val").nanMax().alias("m"))
        .toDicts() as any[];
    assertEqual(res[0].m, 25, "Filtering out NaN should let nanMax return 25");
});

test("Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").nanMax().alias("m");
    const dfSmall = $df.dataFrame([{ val: 1 }, { val: 4 }]);
    const dfLarge = $df.dataFrame([{ val: 10 }, { val: NaN }, { val: 30 }, { val: 20 }]);
    const resSmall = dfSmall.select(expr).toDicts() as any[];
    const resLarge = dfLarge.select(expr).toDicts() as any[];
    assertEqual(resSmall[0].m, 4, "Reused expr on small df should return 4");
    assert(Number.isNaN(resLarge[0].m), "Reused expr on large df should return NaN");
});

test("Idempotency (calling nanMax twice yields same result)", () => {
    const df = $df.dataFrame([{ val: 3 }, { val: 9 }, { val: 5 }]);
    const r1 = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    const r2 = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(r1[0].m, r2[0].m, "nanMax should be idempotent");
});

test("Unaliased nanMax preserves column name", () => {
    const df = $df.dataFrame([{ val: 4 }, { val: 12 }]);
    const res = df.select($df.col("val").nanMax()).toDicts() as any[];
    assertEqual(res[0].val, 12, "Unaliased nanMax should use original column name");
});

test("Computed input expression", () => {
    const df = $df.dataFrame([{ a: 2, b: 3 }, { a: 4, b: 5 }]);
    const res = df.select($df.col("a").mul($df.col("b")).nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 20, "Computed input (a * b) nanMax should be 20");
});

test("Special column name", () => {
    const specialName = "col.with spaces/and-chars!";
    const df = $df.dataFrame([{ [specialName]: 7 }, { [specialName]: 19 }]);
    const res = df.select($df.col(specialName).nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 19, "Special column name nanMax should be 19");
});

test("Missing column throws an error", () => {
    const df = $df.dataFrame([{ val: 1 }]);
    let caught: unknown;
    try {
        df.select($df.col("does_not_exist").nanMax().alias("m")).toDicts();
    } catch (err) {
        caught = err;
    }
    assert(caught instanceof Error, "nanMax on missing column should throw an Error");
    assert(
        /does_not_exist/i.test((caught as Error).message),
        `Expected error message to mention missing column, got: ${(caught as Error).message}`
    );
});

test("Large dataset (10,000 rows) without NaN", () => {
    const vals = new Float64Array(10000);
    for (let i = 0; i < 10000; i++) vals[i] = i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 9999, "10k-row dataset nanMax should be 9999");
});

test("Large dataset (10,000 rows) with single NaN at index 5000", () => {
    const vals = new Float64Array(10000);
    for (let i = 0; i < 10000; i++) vals[i] = i;
    vals[5000] = NaN;
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "10k-row dataset with single NaN should propagate NaN");
});

test("Mixed null, NaN, and undefined propagates NaN", () => {
    const df = $df.dataFrame({ val: [null, NaN, undefined] as any[] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "[null, NaN, undefined] nanMax should be NaN");
});

test("Non-numeric comparable: string", () => {
    const df = $df.dataFrame({ val: ["apple", "cherry", "banana"] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, "cherry", "nanMax on strings should return lexicographical max");
});

test("Non-numeric comparable: Date", () => {
    const d1 = new Date("2020-01-01T00:00:00.000Z");
    const d2 = new Date("2025-06-15T00:00:00.000Z");
    const d3 = new Date("2022-03-10T00:00:00.000Z");
    const df = $df.dataFrame({ val: [d1, d2, d3] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m.getTime(), d2.getTime(), "nanMax on Dates should return latest Date");
});

test("Non-numeric comparable: boolean", () => {
    const df = $df.dataFrame({ val: [false, true, false] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, true, "nanMax on booleans should return true when present");
});

test("Non-numeric comparable: bigint", () => {
    const df = $df.dataFrame({ val: [10n, 9007199254740993n, 5n] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 9007199254740993n, "nanMax on bigints should return largest bigint");
});

test("Invalid Date propagates or preserves behavior", () => {
    const valid = new Date("2023-01-01T00:00:00.000Z");
    const invalid = new Date(NaN);
    const df = $df.dataFrame({ val: [valid, invalid] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assert(res[0].m instanceof Date, "nanMax with Date and invalid Date should return a Date");
});

test("Plain objects in column", () => {
    const o1 = { k: 1 };
    const o2 = { k: 2 };
    const df = $df.dataFrame({ val: [o1, o2] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, null, "nanMax on plain objects returns null");
});

test("Symbols in column (coerced to string)", () => {
    const s1 = Symbol("a");
    const s2 = Symbol("b");
    const df = $df.dataFrame({ val: [s1, s2] as any[] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, "Symbol(b)", "nanMax on symbols returns lexicographical max of coerced strings");
});

test("NaN mixed with strings (coerced to string column)", () => {
    const df = $df.dataFrame({ val: ["a", NaN, "z"] as any[] });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, "z", "nanMax with NaN mixed with strings returns 'z' after string coercion");
});

test("Integer TypedArray: Int32Array", () => {
    const typed = new Int32Array([-50, 12, 7, -1]);
    const copy = new Int32Array(typed);
    const df = $df.dataFrame({ val: typed });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 12, "Int32Array nanMax should return 12");
    assertDeepEqual(typed, Array.from(copy), "Original Int32Array must not be mutated");
});

test("Integer TypedArray: Uint8Array", () => {
    const typed = new Uint8Array([3, 250, 120, 0]);
    const copy = new Uint8Array(typed);
    const df = $df.dataFrame({ val: typed });
    const res = df.select($df.col("val").nanMax().alias("m")).toDicts() as any[];
    assertEqual(res[0].m, 250, "Uint8Array nanMax should return 250");
    assertDeepEqual(typed, Array.from(copy), "Original Uint8Array must not be mutated");
});

