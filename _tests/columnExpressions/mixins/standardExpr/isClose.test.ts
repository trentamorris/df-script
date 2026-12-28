import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/isClose.test.ts...");

/** 1. Basic approximate comparison with column expression */
test("1. Basic approximate comparison with column expression", () => {
    const df = $df.dataFrame([{ a: 1.000001, b: 1.0 }, { a: 1.1, b: 1.0 }]);
    const res = df.select($df.col("a").isClose($df.col("b"), { absTol: 1e-4 }).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, true, "1.000001 vs 1.0 with absTol 1e-4");
    assertEqual(res[1].c, false, "1.1 vs 1.0 with absTol 1e-4");
});

/** 2. Floating-point classic: 0.1 + 0.2 vs 0.3 */
test("2. Floating-point classic: 0.1 + 0.2 vs 0.3", () => {
    const df = $df.dataFrame({ a: [0.1 + 0.2], b: [0.3] });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, true, "0.1 + 0.2 should be close to 0.3 with default tolerances");
});

/** 3. Scalar literal comparison against column */
test("3. Scalar literal comparison against column", () => {
    const df = $df.dataFrame({ a: [10.000000001, 10.05, 9.999999999] });
    const res = df.select($df.col("a").isClose(10, { absTol: 1e-6 }).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, true, "10.000000001 close to 10");
    assertEqual(res[1].c, false, "10.05 not close to 10");
    assertEqual(res[2].c, true, "9.999999999 close to 10");
});

/** 4. $df.lit() comparison against column */
test("4. $df.lit() comparison against column", () => {
    const df = $df.dataFrame({ a: [5.0, 5.0 + 1e-9, 5.1] });
    const res = df.select($df.col("a").isClose($df.lit(5.0)).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, true, false], "$df.lit(5.0) comparison");
});

/** 5. Array literal comparison */
test("5. Array literal comparison", () => {
    const df = $df.dataFrame({ a: [1.0, 2.0, 3.0] });
    const res = df.select($df.col("a").isClose([1.000000001, 2.5, 3.0], { absTol: 1e-5 }).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, false, true], "array literal comparison");
});

/** 6. 0 and -0 equality */
test("6. 0 and -0 equality", () => {
    const df = $df.dataFrame({ a: [0, -0, 0, -0], b: [-0, 0, 0, -0] });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, true, true, true], "0 and -0 are close");
});

/** 7. NaN comparisons with nansEqual: true vs false (default false) */
test("7. NaN comparisons with nansEqual: true vs false (default false)", () => {
    const df = $df.dataFrame({ a: [NaN, NaN, 1.0], b: [NaN, 1.0, NaN] });
    const resDefault = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    const resFalse = df.select($df.col("a").isClose($df.col("b"), { nansEqual: false }).alias("c")).toDicts() as any[];
    const resTrue = df.select($df.col("a").isClose($df.col("b"), { nansEqual: true }).alias("c")).toDicts() as any[];
    assertDeepEqual(resDefault.map((r) => r.c), [false, false, false], "default nansEqual is false");
    assertDeepEqual(resFalse.map((r) => r.c), [false, false, false], "nansEqual: false");
    assertDeepEqual(resTrue.map((r) => r.c), [true, false, false], "nansEqual: true");
});

/** 8. Positive and negative Infinity comparisons */
test("8. Positive and negative Infinity comparisons", () => {
    const df = $df.dataFrame({
        a: [Infinity, -Infinity, Infinity, Infinity, 1.0],
        b: [Infinity, -Infinity, -Infinity, 1.0, -Infinity],
    });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, true, false, false, false], "Infinity comparisons");
});

/** 9. Number.MIN_VALUE and Number.MAX_VALUE boundary values */
test("9. Number.MIN_VALUE and Number.MAX_VALUE boundary values", () => {
    const df = $df.dataFrame({
        a: [Number.MIN_VALUE, Number.MAX_VALUE, Number.MAX_VALUE],
        b: [0, Number.MAX_VALUE, -Number.MAX_VALUE],
    });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, true, false], "MIN_VALUE and MAX_VALUE");
});

/** 10. Relative tolerance (relTol) with absTol: 0 */
test("10. Relative tolerance (relTol) with absTol: 0", () => {
    const df = $df.dataFrame({ a: [1000, 1000], b: [1005, 1020] });
    const res = df.select($df.col("a").isClose($df.col("b"), { relTol: 0.01, absTol: 0 }).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, false], "relTol 0.01 with absTol 0");
});

/** 11. Absolute tolerance (absTol) with relTol: 0 */
test("11. Absolute tolerance (absTol) with relTol: 0", () => {
    const df = $df.dataFrame({ a: [1000, 1000], b: [1000.5, 1001.5] });
    const res = df.select($df.col("a").isClose($df.col("b"), { relTol: 0, absTol: 1 }).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, false], "absTol 1 with relTol 0");
});

/** 12. Default options object (empty object passed) */
test("12. Default options object (empty object passed)", () => {
    const df = $df.dataFrame({ a: [1.0, 1.0 + 1e-9, 1.0 + 1e-7], b: [1.0, 1.0, 1.0] });
    const res = df.select($df.col("a").isClose($df.col("b"), {}).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, true, false], "empty options object uses defaults");
});

/** 13. Strict null and undefined yield null (Object.is check) */
test("13. Strict null and undefined yield null (Object.is check)", () => {
    const df = $df.dataFrame({
        a: [null, undefined, 1.0, 1.0],
        b: [1.0, 1.0, null, undefined],
    });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `row ${i} should be strictly null, got ${String(res[i].c)}`);
    }
});

/** 14. All-null column preserves null output */
test("14. All-null column preserves null output", () => {
    const df = $df.dataFrame({
        a: [null, null, null] as (number | null)[],
        b: [null, 1.0, null] as (number | null)[],
    });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `all-null row ${i} should be strictly null`);
    }
});

/** 15. Non-numeric coercion guards (strings, booleans, invalid Dates on LHS and RHS) */
test("15. Non-numeric coercion guards (strings, booleans, invalid Dates on LHS and RHS)", () => {
    const df = $df.dataFrame([
        { a: "" as any, b: 0 },
        { a: "1.0" as any, b: 1.0 },
        { a: false as any, b: 0 },
        { a: true as any, b: 1 },
        { a: new Date("invalid") as any, b: 0 },
        { a: 0, b: "" as any },
        { a: 1.0, b: "1.0" as any },
        { a: 0, b: false as any },
        { a: 1, b: true as any },
        { a: 0, b: new Date("invalid") as any },
    ]);
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `non-numeric guard row ${i} should be strictly null`);
    }
});

/** 16. BigInt inputs */
test("16. BigInt inputs", () => {
    const df = $df.dataFrame({
        a: [1n, 2n, 1000000n] as any[],
        b: [1n, 3n, 1000000n] as any[],
    });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, false, true], "BigInt inputs");
});

/** 17. Sparse array holes treated as null */
test("17. Sparse array holes treated as null", () => {
    const a: (number | null)[] = new Array(3);
    a[0] = 1.0;
    a[2] = 2.0;
    const b: (number | null)[] = [1.0, 1.0, 3.0];
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, true, "sparse index 0");
    assert(Object.is(res[1].c, null), "sparse hole index 1 should be null");
    assertEqual(res[2].c, false, "sparse index 2");
});

/** 18. TypedArray Int32Array input */
test("18. TypedArray Int32Array input", () => {
    const a = new Int32Array([1, 2, -3]);
    const b = new Int32Array([1, 5, -3]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, false, true], "Int32Array");
});

/** 19. TypedArray Float64Array input */
test("19. TypedArray Float64Array input", () => {
    const a = new Float64Array([1.0, 2.0, 3.0]);
    const b = new Float64Array([1.0 + 1e-10, 2.5, 3.0]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, false, true], "Float64Array");
});

/** 20. TypedArray Float32Array input */
test("20. TypedArray Float32Array input", () => {
    const a = new Float32Array([1.0, 2.0, 3.0]);
    const b = new Float32Array([1.0, 2.1, 3.0]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, false, true], "Float32Array");
});

/** 21. TypedArray subarray with non-zero byteOffset and full backing buffer immutability */
test("21. TypedArray subarray with non-zero byteOffset and full backing buffer immutability", () => {
    const backingA = new Float64Array([99.0, 1.0, 2.0, 88.0]);
    const backingB = new Float64Array([77.0, 1.0 + 1e-10, 5.0, 66.0]);
    const subA = backingA.subarray(1, 3);
    const subB = backingB.subarray(1, 3);
    assert(subA.byteOffset > 0, "subA should have non-zero byteOffset");
    assert(subB.byteOffset > 0, "subB should have non-zero byteOffset");
    const df = $df.dataFrame({ a: subA, b: subB });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [true, false], "subarray comparison");
    assertDeepEqual(backingA, [99.0, 1.0, 2.0, 88.0], "backingA unchanged");
    assertDeepEqual(backingB, [77.0, 1.0 + 1e-10, 5.0, 66.0], "backingB unchanged");
});

/** 22. 0-row DataFrame schema check (Boolean) */
test("22. 0-row DataFrame schema check (Boolean)", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] }, { a: DataTypeRegistry.Float64, b: DataTypeRegistry.Float64 });
    const out = df.select($df.col("a").isClose($df.col("b")).alias("c"));
    assertEqual(out.height, 0, "0-row height");
    assertEqual(out.schema.c, DataTypeRegistry.Boolean, "0-row schema should be Boolean");
});

/** 23. 1-row DataFrame */
test("23. 1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [42.0], b: [42.0] });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res.length, 1, "1-row height");
    assertEqual(res[0].c, true, "1-row value");
});

/** 24. df.slice(start, end) end-exclusive */
test("24. df.slice(start, end) end-exclusive", () => {
    const df = $df.dataFrame({ a: [1.0, 2.0, 3.0, 4.0], b: [1.0, 9.0, 3.0, 8.0] });
    const res = df.slice(1, 3).select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [false, true], "slice(1, 3) end-exclusive");
});

/** 25. Empty filter() result preserves schema */
test("25. Empty filter() result preserves schema", () => {
    const df = $df.dataFrame({ a: [1.0, 2.0], b: [1.0, 3.0] });
    const out = df.filter($df.col("a").gt(100)).select($df.col("a").isClose($df.col("b")).alias("c"));
    assertEqual(out.height, 0, "empty filter height");
    assertEqual(out.schema.c, DataTypeRegistry.Boolean, "empty filter schema");
});

/** 26. Interleaved and null-key groupBy().agg() */
test("26. Interleaved and null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["x", null, "y", "x", null, "y"],
        a: [1.0, 5.0, 2.0, 1.0, 5.0, 2.0],
        b: [1.0, 5.0, 9.0, 9.0, 5.0, 8.0],
    });
    const res = df.groupBy("g")
        .agg($df.col("a").isClose($df.col("b")).any().alias("any_close"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 3, "3 groups including null");
    const byKey = new Map(res.map((r) => [r.g, r.any_close]));
    assertEqual(byKey.get("x"), true, "group x");
    assertEqual(byKey.get("y"), false, "group y");
    assertEqual(byKey.get(null), true, "group null");
});

/** 27. Window function .any().over("g") with interleaved and null keys */
test("27. Window function .any().over(\"g\") with interleaved and null keys", () => {
    const df = $df.dataFrame({
        g: ["x", null, "y", "x", null, "y"],
        a: [1.0, 5.0, 2.0, 1.0, 5.0, 2.0],
        b: [1.0, 5.0, 9.0, 9.0, 5.0, 8.0],
    });
    const res = df.select($df.col("a").isClose($df.col("b")).any().over("g").alias("w")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [true, true, false, true, true, false], "any().over('g')");
});

/** 28. Multi-column window .over(["g1", "g2"]) */
test("28. Multi-column window .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "b", "b"],
        g2: [1, 2, 1, 2],
        x: [10.0, 20.0, 30.0, 40.0],
        y: [10.0, 99.0, 30.0, 88.0],
    });
    const res = df.select($df.col("x").isClose($df.col("y")).any().over(["g1", "g2"]).alias("w")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [true, false, true, false], "multi-col over");
});

/** 29. Nested array evaluation with arr.eval() */
test("29. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1.0, 1.0 + 1e-10, 2.0, null], [], null] });
    const res = df.select($df.col("a").arr.eval($df.element().isClose(1.0)).alias("c")).toDicts() as any[];
    assertDeepEqual(res[0].c, [true, true, false, null], "arr.eval elements");
    assertDeepEqual(res[1].c, [], "arr.eval empty array");
    assert(Object.is(res[2].c, null), "arr.eval null array");
});

/** 30. withColumns() overwrite and append */
test("30. withColumns() overwrite and append", () => {
    const df = $df.dataFrame({ a: [1.0, 2.0], b: [1.0, 3.0] });
    const appended = df.withColumns($df.col("a").isClose($df.col("b")).alias("flag")).toDicts() as any[];
    assertDeepEqual(appended.map((r) => r.flag), [true, false], "withColumns append");
    assertDeepEqual(appended.map((r) => r.a), [1.0, 2.0], "withColumns append preserves a");

    const overwritten = df.withColumns($df.col("a").isClose($df.col("b")).alias("a")).toDicts() as any[];
    assertDeepEqual(overwritten.map((r) => r.a), [true, false], "withColumns overwrite a");
});

/** 31. Default unaliased column name matches lhs column */
test("31. Default unaliased column name matches lhs column", () => {
    const df = $df.dataFrame({ a: [1.0, 2.0], b: [1.0, 3.0] });
    const out = df.select($df.col("a").isClose($df.col("b")));
    assertEqual(out.columns[0], "a", "default unaliased name is 'a'");
});

/** 32. Missing LHS column error cites "missing_lhs" */
test("32. Missing LHS column error cites \"missing_lhs\"", () => {
    const df = $df.dataFrame({ b: [1.0, 2.0] });
    let msg = "";
    try {
        df.select($df.col("missing_lhs").isClose($df.col("b")));
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.includes("missing_lhs"), `expected error citing 'missing_lhs', got: ${msg}`);
});

/** 33. Missing RHS column error cites "missing_rhs" */
test("33. Missing RHS column error cites \"missing_rhs\"", () => {
    const df = $df.dataFrame({ a: [1.0, 2.0] });
    let msg = "";
    try {
        df.select($df.col("a").isClose($df.col("missing_rhs")));
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.includes("missing_rhs"), `expected error citing 'missing_rhs', got: ${msg}`);
});

/** 34. Cross-DF expression reuse */
test("34. Cross-DF expression reuse", () => {
    const expr = $df.col("a").isClose($df.col("b"), { absTol: 1e-3 }).alias("c");
    const df1 = $df.dataFrame({ a: [1.0], b: [1.0001] });
    const df2 = $df.dataFrame({ a: [1.0], b: [1.5] });
    assertEqual((df1.select(expr).toDicts() as any[])[0].c, true, "reuse on df1");
    assertEqual((df2.select(expr).toDicts() as any[])[0].c, false, "reuse on df2");
});

/** 35. Materialized source immutability */
test("35. Materialized source immutability", () => {
    const srcA = [1.0, 2.0, 3.0];
    const srcB = [1.0, 2.0, 4.0];
    const df = $df.dataFrame({ a: srcA, b: srcB });
    const _res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts();
    assertDeepEqual(srcA, [1.0, 2.0, 3.0], "srcA unchanged");
    assertDeepEqual(srcB, [1.0, 2.0, 4.0], "srcB unchanged");
    assertDeepEqual((df.toDicts() as any[]).map((r) => r.a), [1.0, 2.0, 3.0], "df.a unchanged");
});

/** 36. Chained with .not() */
test("36. Chained with .not()", () => {
    const df = $df.dataFrame({ a: [1.0, 1.1], b: [1.0, 1.0] });
    const res = df.select($df.col("a").isClose($df.col("b"), { absTol: 1e-4 }).not().alias("not_c")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.not_c), [false, true], "chained .not()");
});

/** 37. Full 10,000-row loop */
test("37. Full 10,000-row loop", () => {
    const n = 10_000;
    const a = new Float64Array(n);
    const b = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i * 0.1;
        b[i] = i % 2 === 0 ? a[i] + 1e-10 : a[i] + 1.0;
    }
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res.length, n, "10k rows height");
    for (let i = 0; i < n; i++) {
        const expected = i % 2 === 0;
        if (res[i].c !== expected) {
            throw new Error(`10k row mismatch at index ${i}: expected ${expected}, got ${res[i].c}`);
        }
    }
});

/** 38. Negative numbers, opposite signs, zero with absTol: 0, and exact equality mode */
test("38. Negative numbers, opposite signs, zero with absTol: 0, and exact equality mode", () => {
    const dfNegRel = $df.dataFrame({ a: [-1000, -1000, -1000], b: [-1005, -1020, 1000] });
    assertDeepEqual(
        (dfNegRel.select($df.col("a").isClose($df.col("b"), { relTol: 0.01, absTol: 0 }).alias("c")).toDicts() as any[]).map((r) => r.c),
        [true, false, false],
        "relTol on negative numbers and opposite signs (catches missing Math.abs)"
    );

    const dfNegAbs = $df.dataFrame({ a: [-1000, -1000, -0.5], b: [-1000.5, -1001.5, 0.5] });
    assertDeepEqual(
        (dfNegAbs.select($df.col("a").isClose($df.col("b"), { relTol: 0, absTol: 1 }).alias("c")).toDicts() as any[]).map((r) => r.c),
        [true, false, true],
        "absTol on negative numbers and exact opposite-sign boundary"
    );

    const dfZeroRel = $df.dataFrame({ a: [0, 0], b: [1e-12, 0] });
    assertDeepEqual(
        (dfZeroRel.select($df.col("a").isClose($df.col("b"), { relTol: 1e-5, absTol: 0 }).alias("c")).toDicts() as any[]).map((r) => r.c),
        [false, true],
        "explicit absTol: 0 does not fall back to default near zero"
    );

    const dfExact = $df.dataFrame({
        a: [1.0, 0, Infinity, -Infinity, 1.0, Number.MIN_VALUE, Infinity],
        b: [1.0, -0, Infinity, -Infinity, 1.0 + Number.EPSILON, 0, -Infinity],
    });
    assertDeepEqual(
        (dfExact.select($df.col("a").isClose($df.col("b"), { relTol: 0, absTol: 0 }).alias("c")).toDicts() as any[]).map((r) => r.c),
        [true, true, true, true, false, false, false],
        "exact equality mode (catches Infinity - Infinity === NaN bugs)"
    );
});

/** 39. NaN/Infinity tolerance precedence and large finite numbers */
test("39. NaN/Infinity tolerance precedence and large finite numbers", () => {
    const dfNanMix = $df.dataFrame({
        a: [NaN, NaN, NaN, null, undefined, NaN, NaN],
        b: [NaN, Infinity, -Infinity, NaN, NaN, null, undefined],
    });
    const nanMixRes = dfNanMix.select($df.col("a").isClose($df.col("b"), { nansEqual: true }).alias("c")).toDicts() as any[];
    assertEqual(nanMixRes[0].c, true, "NaN vs NaN with nansEqual: true");
    assertEqual(nanMixRes[1].c, false, "NaN vs +Infinity");
    assertEqual(nanMixRes[2].c, false, "NaN vs -Infinity");
    for (let i = 3; i < 7; i++) {
        assert(Object.is(nanMixRes[i].c, null), `NaN vs null/undefined row ${i} must stay strictly null`);
    }

    const dfInfTol = $df.dataFrame({
        a: [Infinity, -Infinity, Infinity],
        b: [Number.MAX_VALUE, -Number.MAX_VALUE, -Infinity],
    });
    assertDeepEqual(
        (dfInfTol.select($df.col("a").isClose($df.col("b"), { absTol: 1e300, relTol: 0.5 }).alias("c")).toDicts() as any[]).map((r) => r.c),
        [false, false, false],
        "Infinity never close to finite MAX_VALUE or opposite Infinity"
    );

    const dfHuge = $df.dataFrame({
        a: [1e308, -1e308, Number.MAX_VALUE],
        b: [1e308 * (1 - 1e-10), -1e308 * (1 - 1e-10), Number.MAX_VALUE / 2],
    });
    assertDeepEqual(
        (dfHuge.select($df.col("a").isClose($df.col("b"), { relTol: 1e-9, absTol: 0 }).alias("c")).toDicts() as any[]).map((r) => r.c),
        [true, true, false],
        "large finite numbers without subtraction overflow"
    );
});

/** 40. Non-empty filter(), sort(), and isClose() as a filter() predicate */
test("40. Non-empty filter(), sort(), and isClose() as a filter() predicate", () => {
    const dfPred = $df.dataFrame({
        id: [1, 2, 3, 4],
        a: [1.0, 2.0, null, NaN],
        b: [1.0 + 1e-10, 5.0, 1.0, NaN],
    });
    assertDeepEqual(
        dfPred.filter($df.col("a").isClose($df.col("b"))).toDict().id,
        [1],
        "filter predicate drops false, null, and NaN (nansEqual: false)"
    );
    assertDeepEqual(
        dfPred.filter($df.col("a").isClose($df.col("b"), { nansEqual: true })).toDict().id,
        [1, 4],
        "filter predicate keeps NaN pair when nansEqual: true"
    );

    const dfSorted = $df.dataFrame({
        k: [4, 1, 3, 2],
        a: [1.0, 10.0, null, 5.0],
        b: [9.0, 10.0, 1.0, 5.0],
    }).sort({ by: "k" });
    const sortRes = dfSorted.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(sortRes[0].c, true, "sorted row 0");
    assertEqual(sortRes[1].c, true, "sorted row 1");
    assert(Object.is(sortRes[2].c, null), "sorted row 2 null");
    assertEqual(sortRes[3].c, false, "sorted row 3");
});

/** 41. Direct unaggregated over(), groupBy().agg(), and multi-column over() */
test("41. Direct unaggregated over(), groupBy().agg(), and multi-column over()", () => {
    const df = $df.dataFrame({
        g: ["x", null, "y", "x", null, "y"],
        a: [1.0, 5.0, 2.0, 1.0, null, 2.0],
        b: [1.0, 5.0, 9.0, 9.0, 5.0, 8.0],
    });
    const overOut = df.select($df.col("a").isClose($df.col("b")).over("g").alias("w"));
    assertDeepEqual(
        (overOut.toDicts() as any[]).map((r) => r.w),
        [true, true, false, false, null, false],
        "direct over('g') preserves row-level true/false/null"
    );
    assertEqual(overOut.schema.w, DataTypeRegistry.Boolean, "over schema is Boolean");

    const agg = df.groupBy("g").agg($df.col("a").isClose($df.col("b")).alias("c")).toDicts() as any[];
    const gMap = new Map(agg.map((r) => [r.g, r.c]));
    assertDeepEqual(gMap.get("x"), [true, false], "group x order");
    assertDeepEqual(gMap.get("y"), [false, false], "group y order");
    const gNull = gMap.get(null) as any[];
    assertEqual(gNull[0], true, "group null row 0");
    assert(Object.is(gNull[1], null), "group null row 1 strictly null");

    const dfMulti = $df.dataFrame({
        g1: ["a", null, "a", null, "b"],
        g2: [1, null, 1, 2, 1],
        x: [10.0, 20.0, null, 30.0, 40.0],
        y: [10.0, 99.0, 1.0, 30.0, 88.0],
    });
    const multiOver = (dfMulti.select($df.col("x").isClose($df.col("y")).over(["g1", "g2"]).alias("w")).toDicts() as any[]).map((r) => r.w);
    assertEqual(multiOver[0], true, "multi-col over row 0");
    assertEqual(multiOver[1], false, "multi-col over row 1");
    assert(Object.is(multiOver[2], null), "multi-col over row 2 strictly null");
    assertEqual(multiOver[3], true, "multi-col over row 3");
    assertEqual(multiOver[4], false, "multi-col over row 4");
});

/** 42. Three-valued .not() and Boolean schema checks on withColumns / unaliased */
test("42. Three-valued .not() and Boolean schema checks on withColumns / unaliased", () => {
    const dfWith = $df.dataFrame({ a: [1.0, 2.0], b: [1.0, 3.0] });
    const appended = dfWith.withColumns($df.col("a").isClose($df.col("b")).alias("flag"));
    assertEqual(appended.schema.flag, DataTypeRegistry.Boolean, "append schema is Boolean");
    assertDeepEqual(appended.toDict().b, [1.0, 3.0], "append preserves b");

    const unaliased = $df.dataFrame({ a: [1.0, 2.0, null], b: [1.0, 3.0, 1.0] })
        .select($df.col("a").isClose($df.col("b")));
    assertEqual(unaliased.columns[0], "a", "unaliased name is 'a'");
    assertEqual(unaliased.schema.a, DataTypeRegistry.Boolean, "unaliased schema is Boolean");
    const uVals = unaliased.toDict().a;
    assertEqual(uVals[0], true, "unaliased row 0");
    assertEqual(uVals[1], false, "unaliased row 1");
    assert(Object.is(uVals[2], null), "unaliased row 2 strictly null");

    const notRes = $df.dataFrame({ a: [1.0, 1.1, NaN, null, undefined], b: [1.0, 1.0, NaN, 1.0, 1.0] })
        .select($df.col("a").isClose($df.col("b"), { absTol: 1e-4 }).not().alias("n")).toDicts() as any[];
    assertEqual(notRes[0].n, false, "not true -> false");
    assertEqual(notRes[1].n, true, "not false -> true");
    assertEqual(notRes[2].n, true, "not NaN(false) -> true");
    assert(Object.is(notRes[3].n, null), "not null -> strictly null");
    assert(Object.is(notRes[4].n, null), "not undefined -> strictly null");
});

console.log("columnExpressions/mixins/standardExpr/isClose.test.ts passed!");
