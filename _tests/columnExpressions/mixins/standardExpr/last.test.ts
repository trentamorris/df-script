import { $df } from "df-script";
import { assert, assertDeepEqual, assertEqual, test } from "../../../testHelper";


test("last basic behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: 20 }, { val: 30 }]);
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 1, "last basic length");
    assertEqual(res[0].l, 30, "last basic failed");
});

test("Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 1, "empty df length");
    assertEqual(res[0].l, null, "Expected null for empty df");
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 1, "single row length");
    assertEqual(res[0].l, 42, "Expected 42 for single row");
});

test("All nulls / undefined returns null", () => {
    const dfAllNull = $df.dataFrame({ val: [null, null, null] });
    const res1 = dfAllNull.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res1[0].l, null, "Expected null for all nulls");

    const dfAllUndef = $df.dataFrame({ val: [undefined, undefined] });
    const res2 = dfAllUndef.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res2[0].l, null, "Expected null for all undefined");
});

test("Trailing null or undefined returns null (does not skip nulls)", () => {
    const dfNull = $df.dataFrame({ val: [1, 2, null] });
    const res1 = dfNull.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res1[0].l, null, "Expected null for trailing null");

    const dfUndef = $df.dataFrame({ val: [1, 2, undefined] });
    const res2 = dfUndef.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res2[0].l, null, "Expected null for trailing undefined");
});

test("Special numeric values: NaN, Infinity, -Infinity", () => {
    const dfNaN = $df.dataFrame({ val: [1, 2, NaN] });
    const resNaN = dfNaN.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resNaN[0].l, NaN, "Expected NaN");

    const dfInf = $df.dataFrame({ val: [1, -Infinity, Infinity] });
    const resInf = dfInf.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resInf[0].l, Infinity, "Expected Infinity");

    const dfNegInf = $df.dataFrame({ val: [1, Infinity, -Infinity] });
    const resNegInf = dfNegInf.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resNegInf[0].l, -Infinity, "Expected -Infinity");
});

test("Falsy non-nullish last values preserved: 0, -0, \"\", false", () => {
    const dfZero = $df.dataFrame({ val: [5, 0] });
    const resZero = dfZero.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resZero[0].l, 0, "Expected 0");

    const dfNegZero = $df.dataFrame({ val: [5, -0] });
    const resNegZero = dfNegZero.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resNegZero[0].l, -0, "Expected -0");

    const dfEmptyStr = $df.dataFrame({ val: ["a", "b", ""] });
    const resStr = dfEmptyStr.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resStr[0].l, "", "Expected empty string");

    const dfFalse = $df.dataFrame({ val: [true, false] });
    const resBool = dfFalse.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resBool[0].l, false, "Expected false");
});

test("Non-primitive values: Date, BigInt, object, array", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2026-06-15T12:00:00Z");
    const dfDate = $df.dataFrame({ val: [d1, d2] });
    const resDate = dfDate.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assert(resDate[0].l instanceof Date, `Expected Date ${d2.toISOString()}, got ${resDate[0].l}`);
    assertEqual(resDate[0].l.getTime(), d2.getTime(), `Expected Date ${d2.toISOString()}`);

    const dfBigInt = $df.dataFrame({ val: [1n, 9007199254740993n] });
    const resBig = dfBigInt.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resBig[0].l, 9007199254740993n, "Expected BigInt");

    const obj = { k: "last" };
    const dfObj = $df.dataFrame({ val: [{ k: "first" }, obj] });
    const resObj = dfObj.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(resObj[0].l?.k, "last", "Expected object {k:'last'}");

    const arr = [7, 8, 9];
    const dfArr = $df.dataFrame({ val: [[1, 2], arr] });
    const resArr = dfArr.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertDeepEqual(resArr[0].l, [7, 8, 9], "Expected [7,8,9]");
});

test("Mixed types", () => {
    const dfMixed = $df.dataFrame({ val: [1, "two", true, "final"] as any[] });
    const res = dfMixed.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, "final", 'Expected "final" for mixed types');
});

test("groupBy().agg() context including null-only and single-row groups", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B", "C", "C"],
        v: [10, 20, 30, null, null]
    });
    const res = df.groupBy("g").agg([$df.col("v").last().alias("l")]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 3, "Expected 3 groups");
    assertEqual(res[0].g, "A", "Group A key");
    assertEqual(res[0].l, 20, "Group A value");
    assertEqual(res[1].g, "B", "Group B key");
    assertEqual(res[1].l, 30, "Group B value");
    assertEqual(res[2].g, "C", "Group C key");
    assertEqual(res[2].l, null, "Group C value");
});

test("Window over() context", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B", "B"],
        v: [1, 2, 3, 4]
    });
    const res = df.withColumns($df.col("v").last().over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [2, 2, 4, 4], "Window over() failed");
});

test("-0 specifically verified with Object.is", () => {
    const df = $df.dataFrame({ val: [1, -0] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assert(Object.is(res[0].l, -0), `Expected -0 via Object.is, got ${res[0].l}`);
});

test("Number.MIN_VALUE as last element", () => {
    const df = $df.dataFrame({ val: [1, Number.MIN_VALUE] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Number.MIN_VALUE, "Expected Number.MIN_VALUE");
});

test("Number.MAX_VALUE as last element", () => {
    const df = $df.dataFrame({ val: [1, Number.MAX_VALUE] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Number.MAX_VALUE, "Expected Number.MAX_VALUE");
});

test("Number.MAX_SAFE_INTEGER as last element", () => {
    const df = $df.dataFrame({ val: [1, Number.MAX_SAFE_INTEGER] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Number.MAX_SAFE_INTEGER, "Expected Number.MAX_SAFE_INTEGER");
});

test("Number.MIN_SAFE_INTEGER as last element", () => {
    const df = $df.dataFrame({ val: [1, Number.MIN_SAFE_INTEGER] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Number.MIN_SAFE_INTEGER, "Expected Number.MIN_SAFE_INTEGER");
});

test("NaN as last element", () => {
    const df = $df.dataFrame({ val: [1, 2, NaN] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assert(Number.isNaN(res[0].l), `Expected NaN, got ${res[0].l}`);
});

test("Infinity as last element", () => {
    const df = $df.dataFrame({ val: [1, -Infinity, Infinity] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, Infinity, "Expected Infinity");
});

test("-Infinity as last element", () => {
    const df = $df.dataFrame({ val: [1, Infinity, -Infinity] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, -Infinity, "Expected -Infinity");
});

test("Empty string \"\" as last element", () => {
    const df = $df.dataFrame({ val: ["first", "second", ""] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, "", "Expected empty string");
});

test("Boolean false as last element", () => {
    const df = $df.dataFrame({ val: [true, false] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, false, "Expected boolean false");
});

test("Numeric 0 as last element", () => {
    const df = $df.dataFrame({ val: [10, 0] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assert(Object.is(res[0].l, 0), `Expected +0 via Object.is, got ${res[0].l}`);
});

test("null as last element after valid values", () => {
    const df = $df.dataFrame({ val: [10, 20, null] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null, "Expected null after valid values");
});

test("undefined as last element after valid values", () => {
    const df = $df.dataFrame({ val: [10, 20, undefined] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null, "Expected null for trailing undefined after valid values");
});

test("withColumns immutability", () => {
    const df = $df.dataFrame({ g: ["A", "A", "B"], v: [1, 2, 3] });
    const out = df.withColumns($df.col("v").last().over("g").alias("l"));
    assertDeepEqual(df.columns, ["g", "v"], "Original df columns should remain unchanged");
    assertDeepEqual(out.columns, ["g", "v", "l"], "Output df should include aliased column");
});

test(".alias() preservation", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").last().alias("custom_last")]);
    assertDeepEqual(res.columns, ["custom_last"], "Alias should be preserved");
    assertEqual((res.toDicts() as any[])[0].custom_last, 3, "Aliased value should be 3");
});

test(".over() with null-only group", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "N", "N"],
        v: [1, 2, null, null]
    });
    const res = df.withColumns($df.col("v").last().over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [2, 2, null, null], "over() with null-only group failed");
});

test(".groupBy().agg() preserving insertion order", () => {
    const df = $df.dataFrame({
        g: ["B", "A", "B", "A", "C"],
        v: [1, 10, 2, 20, 30]
    });
    const res = df.groupBy("g").agg([$df.col("v").last().alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), ["B", "A", "C"], "groupBy insertion order should be preserved");
    assertDeepEqual(res.map(r => r.l), [2, 20, 30], "groupBy last values should match insertion order");
});

test("Large dataset (10,000 rows) returns row 9999", () => {
    const vals: number[] = new Array(10000);
    for (let i = 0; i < 10000; i++) vals[i] = i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 1, "10k rows length");
    assertEqual(res[0].l, 9999, "Expected row 9999");
});

test("Large dataset (10,000 rows) ending in null returns null", () => {
    const vals: (number | null)[] = new Array(10000);
    for (let i = 0; i < 9999; i++) vals[i] = i;
    vals[9999] = null;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null, "Expected null for 10k rows ending in null");
});

test("Multi-column groupBy([\"g1\", \"g2\"]).agg(col.last())", () => {
    const df = $df.dataFrame({
        g1: ["A", "A", "A", "B", "B"],
        g2: [1, 1, 2, 1, 1],
        v: [10, 20, 30, 40, 50]
    });
    const res = df.groupBy(["g1", "g2"]).agg([$df.col("v").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 3, "Expected 3 composite groups");
    assertDeepEqual(res.map(r => r.l), [20, 30, 50], "Multi-column groupBy last() failed");
});

test("groupBy(\"g\") where group key is null", () => {
    const df = $df.dataFrame({
        g: [null, "A", null, "A"],
        v: [1, 10, 2, 20]
    });
    const res = df.groupBy("g").agg([$df.col("v").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 2, "Expected 2 groups including null");
    assertEqual(res[0].g, null, "First group key should be null");
    assertEqual(res[0].l, 2, "Null group last() should be 2");
    assertEqual(res[1].l, 20, "Group A last() should be 20");
});

test("groupBy(\"g\") where group key is \"__proto__\"", () => {
    const df = $df.dataFrame({
        g: ["__proto__", "normal", "__proto__"],
        v: [100, 200, 300]
    });
    const res = df.groupBy("g").agg([$df.col("v").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 2, "Expected 2 groups including __proto__");
    assertEqual(res[0].g, "__proto__", "First group key should be __proto__");
    assertEqual(res[0].l, 300, "__proto__ group last() should be 300");
    assertEqual(res[1].l, 200, "normal group last() should be 200");
});

test("groupBy(\"g\") where group key is \"\" (empty string)", () => {
    const df = $df.dataFrame({
        g: ["", "A", ""],
        v: [5, 15, 25]
    });
    const res = df.groupBy("g").agg([$df.col("v").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 2, "Expected 2 groups including empty string");
    assertEqual(res[0].g, "", "First group key should be empty string");
    assertEqual(res[0].l, 25, "Empty string group last() should be 25");
    assertEqual(res[1].l, 15, "Group A last() should be 15");
});

test("last() after sort() returns sorted last element", () => {
    const df = $df.dataFrame({ val: [30, 10, 50, 20] });
    const res = df.sort({ by: "val" }).select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 50, "Expected 50 after ascending sort");
});

test("last() after reverse() returns original first element", () => {
    const df = $df.dataFrame({ val: [10, 20, 30] });
    const res = df.reverse().select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 10, "Expected 10 after reverse");
});

test("last() after filter() returning 0 rows yields null", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.filter($df.col("val").gt(100)).select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res.length, 1, "Filtered empty df aggregation length");
    assertEqual(res[0].l, null, "Expected null after filter returning 0 rows");
});

test("last() on string containing null byte \"\\0\"", () => {
    const df = $df.dataFrame({ val: ["abc", "x\0y"] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, "x\0y", "Expected string with null byte preserved");
});

test("last() on whitespace-only string \" \"", () => {
    const df = $df.dataFrame({ val: ["text", "   "] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, "   ", "Expected whitespace-only string preserved");
});

test("last() on Date epoch (new Date(0)) preserving timestamp", () => {
    const df = $df.dataFrame({ val: [new Date("2025-01-01T00:00:00Z"), new Date(0)] });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assert(res[0].l instanceof Date, `Expected Date instance, got ${res[0].l}`);
    assertEqual(res[0].l.getTime(), 0, "Expected epoch timestamp 0");
});

test("last() idempotency (calling .select() twice gives same result)", () => {
    const df = $df.dataFrame({ val: [7, 14, 21] });
    const expr = $df.col("val").last().alias("l");
    const res1 = df.select([expr]).toDicts() as any[];
    const res2 = df.select([expr]).toDicts() as any[];
    assertEqual(res1[0].l, 21, "First select should return 21");
    assertEqual(res2[0].l, 21, "Second select should return 21");
});

test("last() on object with nested array preserves exact contents", () => {
    const df = $df.dataFrame({
        val: [{ items: [1] }, { items: [2, 3, 4] }]
    });
    const res = df.select([$df.col("val").last().alias("l")]).toDicts() as any[];
    assertDeepEqual(res[0].l, { items: [2, 3, 4] }, "Expected nested array object preserved");
});

test("Trailing null/undefined inside mixed groups (catches null-skipping accumulators)", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B", "B", "C", "C"],
        v: [10, null, null, 20, 30, undefined] as (number | null | undefined)[],
    });
    const agg = df.groupBy("g").agg([$df.col("v").last().alias("l")]).sort({ by: "g" }).toDicts() as any[];
    assertEqual(agg[0].l, null, "group A trailing null");
    assertEqual(agg[1].l, 20, "group B leading null then value");
    assertEqual(agg[2].l, null, "group C trailing undefined");

    const ov = df.withColumns($df.col("v").last().over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(ov.map(r => r.l), [null, null, 20, 20, null, null], "over() trailing null/undefined");
});

test("Interleaved groups in .over() (non-contiguous partitions)", () => {
    const df = $df.dataFrame({
        g: ["A", "B", "A", "C", "B"],
        v: [10, 100, null, 999, 200] as (number | null)[],
    });
    const res = df.withColumns($df.col("v").last().over("g").alias("l")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [null, 200, null, 999, 200], "interleaved over()");
});

test("Empty DataFrame in groupBy().agg() and .over() returns 0 rows", () => {
    const emptyDf = $df.dataFrame({ g: [] as string[], v: [] as number[] });
    const agg = emptyDf.groupBy("g").agg([$df.col("v").last().alias("l")]).toDicts() as any[];
    const ov = emptyDf.withColumns($df.col("v").last().over("g").alias("l")).toDicts() as any[];
    assertEqual(agg.length, 0, "empty groupBy.agg(last) should have 0 rows");
    assertEqual(ov.length, 0, "empty over() last should have 0 rows");
});

test("Predicate pushdown: filter() AFTER withColumns(last().over()) must not change group last", () => {
    const df = $df.dataFrame({
        g: ["A", "A", "B"],
        v: [10, 20, 30],
        keep: [true, false, true],
    });
    const res = df
        .withColumns($df.col("v").last().over("g").alias("l"))
        .filter($df.col("keep").eq(true))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [20, 30], "filter after last().over() altered result");
});

test("Reusing the same Expr across different-sized DataFrames", () => {
    const expr = $df.col("val").last().alias("l");
    const rSmall = $df.dataFrame({ val: [1, 2, 3] }).select([expr]).toDicts() as any[];
    const rLarge = $df.dataFrame({ val: [10, 20, 30, 40, 50] }).select([expr]).toDicts() as any[];
    const rEmpty = $df.dataFrame({ val: [] as number[] }).select([expr]).toDicts() as any[];
    assertEqual(rSmall[0].l, 3, "reused expr on 3-row df");
    assertEqual(rLarge[0].l, 50, "reused expr on 5-row df");
    assertEqual(rEmpty[0].l, null, "reused expr on empty df");
});

test("Computed input .mul(2).last()", () => {
    const rComputed = $df.dataFrame({ val: [1, 2, 3] }).select([$df.col("val").mul(2).last().alias("l")]).toDicts() as any[];
    assertEqual(rComputed[0].l, 6, "computed expr .mul(2).last()");
});

test("TypedArray inputs & source buffer immutability + Invalid Date preserved", () => {
    const f64 = new Float64Array([1.5, -0]);
    const i32 = new Int32Array([-5, 42]);
    const res = $df.dataFrame({ f64, i32 }).select([
        $df.col("f64").last().alias("lf"),
        $df.col("i32").last().alias("li"),
    ]).toDicts() as any[];
    assert(Object.is(res[0].lf, -0), "Float64Array last -0");
    assertEqual(res[0].li, 42, "Int32Array last 42");
    assert(f64[0] === 1.5 && i32[0] === -5, "TypedArray buffer mutated");

    const rBadDate = $df.dataFrame({ d: [new Date(0), new Date("invalid")] }).select([$df.col("d").last().alias("ld")]).toDicts() as any[];
    assert(rBadDate[0].ld instanceof Date && Number.isNaN(rBadDate[0].ld.getTime()), "Invalid Date preserved");
});

