import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/isFinite.test.ts...");

/** 1. Basic isFinite behavior */
test("1. Basic isFinite behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: Infinity }, { val: -Infinity }, { val: NaN }]);
    const res = df.select($df.col("val").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [true, false, false, false], "basic isFinite");
});

/** 2. 0 and -0 are finite */
test("2. 0 and -0 are finite", () => {
    const df = $df.dataFrame({ a: [0, -0] });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [true, true], "0 and -0 are finite");
});

/** 3. Number.MIN_VALUE and Number.MAX_VALUE are finite */
test("3. Number.MIN_VALUE and Number.MAX_VALUE are finite", () => {
    const df = $df.dataFrame({ a: [Number.MIN_VALUE, Number.MAX_VALUE, -Number.MAX_VALUE] });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [true, true, true], "MIN_VALUE and MAX_VALUE are finite");
});

/** 4. Strict null and undefined yield null (Object.is check) */
test("4. Strict null and undefined yield null (Object.is check)", () => {
    const df = $df.dataFrame({ a: [null, undefined, 1] });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assert(Object.is(res[0].f, null), "null should yield strictly null");
    assert(Object.is(res[1].f, null), "undefined should yield strictly null");
    assertEqual(res[2].f, true, "1 is finite");
});

/** 5. All-null column preserves null output */
test("5. All-null column preserves null output", () => {
    const df = $df.dataFrame({ a: [null, null, null] as (number | null)[] });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].f, null), `all-null row ${i} should be strictly null`);
    }
});

/** 6. Non-numeric coercion guards (strings, booleans, invalid Date) */
test("6. Non-numeric coercion guards (strings, booleans, invalid Date)", () => {
    const df = $df.dataFrame({ a: ["10", "", true, false, new Date("invalid")] as any[] });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [false, false, false, false, false], "Number.isFinite returns false for non-numbers");
});

/** 7. BigInt inputs */
test("7. BigInt inputs", () => {
    const df = $df.dataFrame({ a: [0n, 42n, -100n] as any[] });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [false, false, false], "Number.isFinite returns false for BigInt");
});

/** 8. Sparse array holes treated as null */
test("8. Sparse array holes treated as null", () => {
    const a: (number | null)[] = new Array(3);
    a[0] = 5;
    a[2] = Infinity;
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertEqual(res[0].f, true, "sparse index 0");
    assert(Object.is(res[1].f, null), "sparse hole index 1 should be null");
    assertEqual(res[2].f, false, "sparse index 2");
});

/** 9. TypedArray Int32Array input */
test("9. TypedArray Int32Array input", () => {
    const a = new Int32Array([-5, 0, 5]);
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [true, true, true], "Int32Array");
});

/** 10. TypedArray Float64Array input */
test("10. TypedArray Float64Array input", () => {
    const a = new Float64Array([1.5, NaN, Infinity, -Infinity]);
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [true, false, false, false], "Float64Array");
});

/** 11. TypedArray Float32Array input */
test("11. TypedArray Float32Array input", () => {
    const a = new Float32Array([2.5, NaN, Infinity]);
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [true, false, false], "Float32Array");
});

/** 12. TypedArray subarray with non-zero byteOffset and full backing buffer immutability */
test("12. TypedArray subarray with non-zero byteOffset and full backing buffer immutability", () => {
    const backing = new Float64Array([99, 1.0, Infinity, 88]);
    const sub = backing.subarray(1, 3);
    assert(sub.byteOffset > 0, "sub should have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [true, false], "subarray isFinite");
    assertDeepEqual(backing, [99, 1.0, Infinity, 88], "backing buffer unchanged");
});

/** 13. 0-row DataFrame schema check (Boolean) */
test("13. 0-row DataFrame schema check (Boolean)", () => {
    const df = $df.dataFrame({ a: [] as number[] }, { a: DataTypeRegistry.Float64 });
    const out = df.select($df.col("a").isFinite().alias("f"));
    assertEqual(out.height, 0, "0-row height");
    assertEqual(out.schema.f, DataTypeRegistry.Boolean, "0-row schema should be Boolean");
});

/** 14. 1-row DataFrame */
test("14. 1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertEqual(res.length, 1, "1-row height");
    assertEqual(res[0].f, true, "1-row value");
});

/** 15. df.slice(start, end) end-exclusive */
test("15. df.slice(start, end) end-exclusive", () => {
    const df = $df.dataFrame({ a: [1, Infinity, 2, NaN] });
    const res = df.slice(1, 3).select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [false, true], "slice(1, 3) end-exclusive");
});

/** 16. Empty filter() result preserves schema */
test("16. Empty filter() result preserves schema", () => {
    const df = $df.dataFrame({ a: [1, Infinity] });
    const out = df.filter($df.col("a").lt(0)).select($df.col("a").isFinite().alias("f"));
    assertEqual(out.height, 0, "empty filter height");
    assertEqual(out.schema.f, DataTypeRegistry.Boolean, "empty filter schema");
});

/** 17. Interleaved and null-key groupBy().agg() */
test("17. Interleaved and null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["x", null, "y", "x", null, "y"],
        a: [1, NaN, Infinity, Infinity, 2, NaN],
    });
    const res = df.groupBy("g")
        .agg($df.col("a").isFinite().any().alias("any_fin"))
        .sort({ by: "g" })
        .toDicts() as any[];
    const byKey = new Map(res.map((r) => [r.g, r.any_fin]));
    assertEqual(byKey.get("x"), true, "group x");
    assertEqual(byKey.get("y"), false, "group y");
    assertEqual(byKey.get(null), true, "group null");
});

/** 18. Window function .any().over("g") with interleaved and null keys */
test("18. Window function .any().over(\"g\") with interleaved and null keys", () => {
    const df = $df.dataFrame({
        g: ["x", null, "y", "x", null, "y"],
        a: [1, NaN, Infinity, Infinity, 2, NaN],
    });
    const res = df.select($df.col("a").isFinite().any().over("g").alias("w")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [true, true, false, true, true, false], "any().over('g')");
});

/** 19. Multi-column window .over(["g1", "g2"]) */
test("19. Multi-column window .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "b", "b"],
        g2: [1, 2, 1, 2],
        a: [1, Infinity, 2, NaN],
    });
    const res = df.select($df.col("a").isFinite().any().over(["g1", "g2"]).alias("w")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [true, false, true, false], "multi-col over");
});

/** 20. Nested array evaluation with arr.eval() */
test("20. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1, Infinity, NaN, null], [], null] });
    const res = df.select($df.col("a").arr.eval($df.element().isFinite()).alias("f")).toDicts() as any[];
    assertDeepEqual(res[0].f, [true, false, false, null], "arr.eval elements");
    assertDeepEqual(res[1].f, [], "arr.eval empty array");
    assert(Object.is(res[2].f, null), "arr.eval null array");
});

/** 21. withColumns() overwrite and append */
test("21. withColumns() overwrite and append", () => {
    const df = $df.dataFrame({ a: [1, Infinity] });
    const appended = df.withColumns($df.col("a").isFinite().alias("flag")).toDicts() as any[];
    assertDeepEqual(appended.map((r) => r.flag), [true, false], "withColumns append");
    const overwritten = df.withColumns($df.col("a").isFinite().alias("a")).toDicts() as any[];
    assertDeepEqual(overwritten.map((r) => r.a), [true, false], "withColumns overwrite");
});

/** 22. Default unaliased column name matches source column */
test("22. Default unaliased column name matches source column", () => {
    const df = $df.dataFrame({ a: [1, Infinity] });
    const out = df.select($df.col("a").isFinite());
    assertEqual(out.columns[0], "a", "default unaliased name is 'a'");
});

/** 23. Missing column error cites "missing_lhs" */
test("23. Missing column error cites \"missing_lhs\"", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let msg = "";
    try {
        df.select($df.col("missing_lhs").isFinite());
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.includes("missing_lhs"), `expected error citing 'missing_lhs', got: ${msg}`);
});

/** 24. Cross-DF expression reuse */
test("24. Cross-DF expression reuse", () => {
    const expr = $df.col("a").isFinite().alias("f");
    const df1 = $df.dataFrame({ a: [1] });
    const df2 = $df.dataFrame({ a: [Infinity] });
    assertEqual((df1.select(expr).toDicts() as any[])[0].f, true, "reuse on df1");
    assertEqual((df2.select(expr).toDicts() as any[])[0].f, false, "reuse on df2");
});

/** 25. Materialized source immutability */
test("25. Materialized source immutability", () => {
    const src = [1, Infinity, NaN];
    const df = $df.dataFrame({ a: src });
    const _res = df.select($df.col("a").isFinite().alias("f")).toDicts();
    assertEqual(src[0], 1, "src[0] unchanged");
    assertEqual(src[1], Infinity, "src[1] unchanged");
    assert(Number.isNaN(src[2]), "src[2] still NaN");
});

/** 26. Full 10,000-row loop */
test("26. Full 10,000-row loop", () => {
    const n = 10_000;
    const a = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i % 3 === 0 ? Infinity : i % 3 === 1 ? NaN : i;
    }
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isFinite().alias("f")).toDicts() as any[];
    assertEqual(res.length, n, "10k rows height");
    for (let i = 0; i < n; i++) {
        const expected = i % 3 === 2;
        if (res[i].f !== expected) {
            throw new Error(`10k row mismatch at index ${i}: expected ${expected}, got ${res[i].f}`);
        }
    }
});

console.log("columnExpressions/mixins/standardExpr/isFinite.test.ts passed!");
