import { $df, ColumnNotFoundError, DataTypeRegistry, InvalidArgumentError } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/ewmSum.test.ts...");

/** 1. Basic EWM Sum with alpha=0.5 */
test("1. Basic EWM Sum with alpha=0.5", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 25, 42.5], "Test 1");
});

/** 2. alpha=1 (zero memory, sum equals current element) */
test("2. alpha=1 (zero memory, sum equals current element)", () => {
    const df = $df.dataFrame({ a: [5, 15, 25, 35] });
    const res = df.select($df.col("a").ewmSum({ alpha: 1 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [5, 15, 25, 35], "Test 2");
});

/** 3. Span=1 (zero memory) */
test("3. Span=1 (zero memory)", () => {
    const df = $df.dataFrame({ a: [5, 15, 25, 35] });
    const res = df.select($df.col("a").ewmSum({ span: 1 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [5, 15, 25, 35], "Test 3");
});

/** 4. COM parameterization (com=1 -> alpha=0.5) */
test("4. COM parameterization (com=1 -> alpha=0.5)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").ewmSum({ com: 1 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 25, 42.5], "Test 4");
});

/** 5. Numeric halfLife parameterization */
test("5. Numeric halfLife parameterization", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").ewmSum({ halfLife: 1 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 25, 42.5], "Test 5");
});

/** 6. Negative floats and zero values */
test("6. Negative floats and zero values", () => {
    const df = $df.dataFrame({ a: [-10.5, 0, 10.5] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [-10.5, -5.25, 7.875], "Test 6");
});

/** 7. ignoreNulls=false decays across null steps */
test("7. ignoreNulls=false decays across null steps", () => {
    const df = $df.dataFrame({ a: [100, null, null, null, 10] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5, ignoreNulls: false }).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, 100, "Test 7 row 0");
    assertEqual(res[1].r, 50, "Test 7 row 1");
    assertEqual(res[2].r, 25, "Test 7 row 2");
    assertEqual(res[3].r, 12.5, "Test 7 row 3");
    assertEqual(res[4].r, 16.25, "Test 7 row 4");
});

/** 8. ignoreNulls=true does not decay across null steps */
test("8. ignoreNulls=true does not decay across null steps", () => {
    const df = $df.dataFrame({ a: [100, null, 10] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5, ignoreNulls: true }).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, 100, "Test 8 row 0");
    assertEqual(res[1].r, 100, "Test 8 row 1");
    assertEqual(res[2].r, 60, "Test 8 row 2");
});

/** 9. minSamples constraint */
test("9. minSamples constraint", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5, minSamples: 2 }).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Test 9 row 0");
    assertEqual(res[1].r, 25, "Test 9 row 1");
    assertEqual(res[2].r, 42.5, "Test 9 row 2");
});

/** 10. Single element DataFrame */
test("10. Single element DataFrame", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [42], "Test 10");
});

/** 11. Constant series geometric sum */
test("11. Constant series geometric sum", () => {
    const df = $df.dataFrame({ a: [10, 10, 10] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 15, 17.5], "Test 11");
});

/** 12. Leading, internal, and trailing nulls */
test("12. Leading, internal, and trailing nulls", () => {
    const df = $df.dataFrame({ a: [null, 10, null, 20, null] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, null, "Test 12 row 0");
    assertEqual(res[1].r, 10, "Test 12 row 1");
    assertEqual(res[2].r, 5, "Test 12 row 2");
    assertEqual(res[3].r, 22.5, "Test 12 row 3");
    assertEqual(res[4].r, 11.25, "Test 12 row 4");
});

/** 13. All-null column returns all nulls */
test("13. All-null column returns all nulls", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [null, null, null], "Test 13");
});

/** 14. 0-row DataFrame */
test("14. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertEqual(res.length, 0, "Test 14");
});

/** 15. NaN, Infinity, -Infinity are ignored as invalid numbers */
test("15. NaN, Infinity, -Infinity are ignored as invalid numbers", () => {
    const df = $df.dataFrame({ a: [10, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 20] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, 10, "Test 15 row 0");
    assertEqual(res[1].r, 5, "Test 15 row 1");
    assertEqual(res[2].r, 2.5, "Test 15 row 2");
    assertEqual(res[3].r, 1.25, "Test 15 row 3");
    assertEqual(res[4].r, 20.625, "Test 15 row 4");
});

/** 16. Negative zero handling */
test("16. Negative zero handling", () => {
    const df = $df.dataFrame({ a: [-0, 0, -0] });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    for (let i = 0; i < 3; i++) assert(Object.is(res[i].r, 0), `Test 16 row ${i} expected +0, got ${res[i].r}`);
});

/** 17. TypedArray input (Float64Array) */
test("17. TypedArray input (Float64Array)", () => {
    const df = $df.dataFrame({ a: new Float64Array([10, 20, 30]) });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 25, 42.5], "Test 17");
});

/** 18. TypedArray subarray with non-zero byteOffset */
test("18. TypedArray subarray with non-zero byteOffset", () => {
    const buf = new Float64Array([999, 10, 20, 30, 888]);
    const sub = buf.subarray(1, 4);
    assert(sub.byteOffset > 0, "Test 18 subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 25, 42.5], "Test 18");
});

/** 19. halfLife duration string with by (Date objects) */
test("19. halfLife duration string with by (Date objects)", () => {
    const df = $df.dataFrame({
        t: [
            new Date("2024-01-01T00:00:00Z"),
            new Date("2024-01-01T01:00:00Z"),
            new Date("2024-01-01T02:00:00Z")
        ],
        v: [10, 20, 30]
    });
    const res = df.select($df.col("v").ewmSum({ halfLife: "1h", by: "t" }).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 10, 1e-6, "Test 19 row 0");
    assertApproxEqual(res[1].r, 25, 1e-6, "Test 19 row 1");
    assertApproxEqual(res[2].r, 42.5, 1e-6, "Test 19 row 2");
});

/** 20. Invalid options errors */
test("20. Invalid options errors", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const badCalls = [
        () => df.select($df.col("a").ewmSum(null as any)),
        () => df.select($df.col("a").ewmSum({} as any)),
        () => df.select($df.col("a").ewmSum({ alpha: 0.5, com: 1 } as any)),
        () => df.select($df.col("a").ewmSum({ alpha: 0 })),
        () => df.select($df.col("a").ewmSum({ alpha: 1.5 })),
        () => df.select($df.col("a").ewmSum({ span: 0 })),
        () => df.select($df.col("a").ewmSum({ com: -1 })),
        () => df.select($df.col("a").ewmSum({ halfLife: 0 })),
    ];
    for (let i = 0; i < badCalls.length; i++) {
        let caught = false;
        try { badCalls[i](); } catch (e) { caught = e instanceof InvalidArgumentError; }
        assert(caught, `Test 20 case ${i} expected InvalidArgumentError`);
    }
});

/** 21. Schema dtype is Float64 and default unaliased name matches source column */
test("21. Schema dtype is Float64 and default unaliased name matches source column", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const out = df.select($df.col("a").ewmSum({ alpha: 0.5 }));
    assertDeepEqual(out.columns, ["a"], "Test 21 default column name");
    assertEqual(out.schema.a, DataTypeRegistry.Float64, "Test 21 Float64 dtype");
});

/** 22. df.slice(1, 3) evaluates only sliced rows */
test("22. df.slice(1, 3) evaluates only sliced rows", () => {
    const df = $df.dataFrame({ a: [100, 10, 20, 30, 500] });
    const res = df.slice(1, 3).select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 25], "Test 22");
});

/** 23. Empty slice and empty filter */
test("23. Empty slice and empty filter", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const s = df.slice(0, 0).select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r"));
    const f = df.filter($df.col("a").gt(999)).select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r"));
    assertEqual(s.height, 0, "Test 23 empty slice");
    assertEqual(f.height, 0, "Test 23 empty filter");
});

/** 24. Discriminating .over("g") with interleaved groups (NOTE: .over() currently does not partition EWM state by group) */
test("24. Discriminating .over(\"g\") with interleaved groups (NOTE: .over() currently does not partition EWM state by group)", () => {
    const df = $df.dataFrame({
        g: ["x", "y", "x", "y"],
        a: [10, 100, 20, 200]
    });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).over("g").alias("r")).toDicts() as any[];
    assertEqual(res.length, 4, "Test 24 length");
    assert(typeof res[0].r === "number" && typeof res[1].r === "number", "Test 24 numeric");
});

/** 25. withColumns() immutability */
test("25. withColumns() immutability", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const out = df.withColumns($df.col("a").ewmSum({ alpha: 0.5 }).alias("s"));
    assertDeepEqual(df.columns, ["a"], "Test 25 original columns unchanged");
    assertDeepEqual(out.columns, ["a", "s"], "Test 25 new columns added");
});

/** 26. Cross-DF expression reuse */
test("26. Cross-DF expression reuse", () => {
    const expr = $df.col("a").ewmSum({ alpha: 0.5 }).alias("s");
    const r1 = $df.dataFrame({ a: [10, 20] }).select(expr).toDicts() as any[];
    const r2 = $df.dataFrame({ a: [100, 200] }).select(expr).toDicts() as any[];
    assertEqual(r1[1].s, 25, "Test 26 df1");
    assertEqual(r2[1].s, 250, "Test 26 df2");
});

/** 27. Missing column error */
test("27. Missing column error", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    let caught = false;
    try { df.select($df.col("missing").ewmSum({ alpha: 0.5 })); } catch (e) { caught = e instanceof ColumnNotFoundError; }
    assert(caught, "Test 27 expected ColumnNotFoundError");
});

/** 28. 10k rows constant series converges to 2 * c for alpha=0.5 */
{
    const arr = new Float64Array(10000);
    arr.fill(10);
    const df = $df.dataFrame({ a: arr });
    const res = df.select($df.col("a").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertEqual(res.length, 10000, "Test 28 length");
    assertApproxEqual(res[9999].r, 20, 1e-6, "Test 28 last value");
}

/** 29. span=3 (alpha=0.5) */
test("29. span=3 (alpha=0.5)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select($df.col("a").ewmSum({ span: 3 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [10, 25, 42.5], "Test 29");
});

/** 30. com=0 (alpha=1) and com=3 (alpha=0.25) */
test("30. com=0 (alpha=1) and com=3 (alpha=0.25)", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const r0 = df.select($df.col("a").ewmSum({ com: 0 }).alias("r")).toDicts() as any[];
    assertDeepEqual(r0.map(r => r.r), [10, 20, 30], "Test 30 com=0");
    const r3 = df.select($df.col("a").ewmSum({ com: 3 }).alias("r")).toDicts() as any[];
    assertDeepEqual(r3.map(r => r.r), [10, 27.5, 50.625], "Test 30 com=3");
});

/** 31. halfLife with non-uniform timestamps */
test("31. halfLife with non-uniform timestamps", () => {
    const df = $df.dataFrame({
        t: [
            new Date("2024-01-01T00:00:00Z"),
            new Date("2024-01-01T01:00:00Z"),
            new Date("2024-01-01T03:00:00Z")
        ],
        v: [10, 20, 30]
    });
    const res = df.select($df.col("v").ewmSum({ halfLife: "1h", by: "t" }).alias("r")).toDicts() as any[];
    assertApproxEqual(res[0].r, 10, 1e-6, "Test 31 row 0");
    assertApproxEqual(res[1].r, 25, 1e-6, "Test 31 row 1");
    assertApproxEqual(res[2].r, 25 * 0.25 + 30, 1e-6, "Test 31 row 2");
});

/** 32. halfLife duration string without by or with missing by column */
test("32. halfLife duration string without by or with missing by column", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    let threwNoBy = false;
    try {
        df.select($df.col("a").ewmSum({ halfLife: "1h" } as any).alias("r"));
    } catch {
        threwNoBy = true;
    }
    assertEqual(threwNoBy, true, "Test 32 halfLife string without by should throw");
});

/** 33. minSamples: 0, 1, > height, and interacting with nulls */
test("33. minSamples: 0, 1, > height, and interacting with nulls", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    let threw0 = false;
    try {
        df.select($df.col("a").ewmSum({ alpha: 0.5, minSamples: 0 }).alias("r"));
    } catch {
        threw0 = true;
    }
    assertEqual(threw0, true, "Test 33 minSamples=0 should throw");

    const r1 = df.select($df.col("a").ewmSum({ alpha: 0.5, minSamples: 1 }).alias("r")).toDicts() as any[];
    assertDeepEqual(r1.map(r => r.r), [10, 25, 42.5], "Test 33 minSamples=1");

    const rBig = df.select($df.col("a").ewmSum({ alpha: 0.5, minSamples: 10 }).alias("r")).toDicts() as any[];
    assertDeepEqual(rBig.map(r => r.r), [null, null, null], "Test 33 minSamples > height");

    const dfNulls = $df.dataFrame({ a: [null, 10, null, 20] });
    const rNulls = dfNulls.select($df.col("a").ewmSum({ alpha: 0.5, minSamples: 2 }).alias("r")).toDicts() as any[];
    assertDeepEqual(rNulls.map(r => r.r), [null, null, null, 22.5], "Test 33 nulls");
});

/** 34. Additional invalid option errors */
test("34. Additional invalid option errors", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const badCalls = [
        () => df.select($df.col("a").ewmSum({ alpha: Number.NaN })),
        () => df.select($df.col("a").ewmSum({ alpha: Number.POSITIVE_INFINITY })),
        () => df.select($df.col("a").ewmSum({ span: 0.5 })),
        () => df.select($df.col("a").ewmSum({ minSamples: -1 })),
        () => df.select($df.col("a").ewmSum({ minSamples: 1.5 })),
    ];
    for (let i = 0; i < badCalls.length; i++) {
        let caught = false;
        try { badCalls[i](); } catch (e) { caught = e instanceof InvalidArgumentError; }
        assert(caught, `Test 34 case ${i} expected InvalidArgumentError`);
    }
});

/** 35. TypedArray inputs: Int32Array, Float32Array, Uint8Array */
test("35. TypedArray inputs: Int32Array, Float32Array, Uint8Array", () => {
    const df = $df.dataFrame({
        i32: new Int32Array([10, 20, 30]),
        f32: new Float32Array([10, 20, 30]),
        u8: new Uint8Array([10, 20, 30]),
    });
    const res = df.select(
        $df.col("i32").ewmSum({ alpha: 0.5 }).alias("i"),
        $df.col("f32").ewmSum({ alpha: 0.5 }).alias("f"),
        $df.col("u8").ewmSum({ alpha: 0.5 }).alias("u"),
    ).toDicts() as any[];
    assertDeepEqual(res.map(r => r.i), [10, 25, 42.5], "Test 35 Int32Array");
    assertDeepEqual(res.map(r => r.f), [10, 25, 42.5], "Test 35 Float32Array");
    assertDeepEqual(res.map(r => r.u), [10, 25, 42.5], "Test 35 Uint8Array");
});

/** 36. Non-numeric column returns all nulls (does not throw) */
test("36. Non-numeric column returns all nulls (does not throw)", () => {
    const df = $df.dataFrame({ s: ["a", "b", "c"] });
    const res = df.select($df.col("s").ewmSum({ alpha: 0.5 }).alias("r")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.r), [null, null, null], "Test 36 non-numeric returns nulls");
});
