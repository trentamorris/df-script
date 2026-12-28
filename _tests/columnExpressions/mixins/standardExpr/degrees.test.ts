import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/degrees.test.ts...");

/** 1. degrees(0) equals 0 */
test("1. degrees(0) equals 0", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Object.is(res[0].d, 0), `degrees(0) should be +0, got ${res[0].d}`);
});

/** 2. degrees(-0) preserves -0 (Object.is check) */
test("2. degrees(-0) preserves -0 (Object.is check)", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Object.is(res[0].d, -0), `degrees(-0) should be -0, got ${res[0].d}`);
});

/** 3. degrees(pi/6) equals 30 */
test("3. degrees(pi/6) equals 30", () => {
    const df = $df.dataFrame({ val: [Math.PI / 6] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 30, 1e-12, "degrees(pi/6)");
});

/** 4. degrees(pi/4) equals 45 */
test("4. degrees(pi/4) equals 45", () => {
    const df = $df.dataFrame({ val: [Math.PI / 4] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 45, 1e-12, "degrees(pi/4)");
});

/** 5. degrees(pi/2) equals 90 */
test("5. degrees(pi/2) equals 90", () => {
    const df = $df.dataFrame({ val: [Math.PI / 2] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 90, 1e-12, "degrees(pi/2)");
});

/** 6. degrees(pi) equals 180 */
test("6. degrees(pi) equals 180", () => {
    const df = $df.dataFrame({ val: [Math.PI] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 180, 1e-12, "degrees(pi)");
});

/** 7. degrees(2*pi) equals 360 */
{
    const df = $df.dataFrame({ val: [2 * Math.PI] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 360, 1e-12, "degrees(2*pi)");
}

/** 8. degrees with negative angles */
test("8. degrees with negative angles", () => {
    const df = $df.dataFrame({ val: [-Math.PI / 2, -Math.PI, -2 * Math.PI] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, -90, 1e-12, "degrees(-pi/2)");
    assertApproxEqual(res[1].d, -180, 1e-12, "degrees(-pi)");
    assertApproxEqual(res[2].d, -360, 1e-12, "degrees(-2*pi)");
});

/** 9. degrees(NaN) returns NaN */
test("9. degrees(NaN) returns NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Number.isNaN(res[0].d), `degrees(NaN) should be NaN, got ${res[0].d}`);
});

/** 10. degrees(Infinity) returns Infinity */
test("10. degrees(Infinity) returns Infinity", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, Infinity, "degrees(Infinity)");
});

/** 11. degrees(-Infinity) returns -Infinity */
test("11. degrees(-Infinity) returns -Infinity", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, -Infinity, "degrees(-Infinity)");
});

/** 12. degrees(Number.MIN_VALUE) */
test("12. degrees(Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, Number.MIN_VALUE * (180 / Math.PI), "degrees(MIN_VALUE)");
});

/** 13. degrees(Number.MAX_VALUE) overflows to Infinity */
test("13. degrees(Number.MAX_VALUE) overflows to Infinity", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, Infinity, "degrees(MAX_VALUE)");
});

/** 14. degrees with null and undefined returns null */
test("14. degrees with null and undefined returns null", () => {
    const df = $df.dataFrame({ val: [null, undefined, Math.PI] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Object.is(res[0].d, null), `degrees(null) should be null, got ${res[0].d}`);
    assert(Object.is(res[1].d, null), `degrees(undefined) should be null, got ${res[1].d}`);
    assertApproxEqual(res[2].d, 180, 1e-12, "degrees(pi) after nulls");
});

/** 15. degrees on all-null column */
test("15. degrees on all-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].d, null), `all-null row ${i} should be null, got ${res[i].d}`);
    }
});

/** 16. degrees non-numeric coercion guards */
test("16. degrees non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", "3.14", false, true, new Date("invalid"), {}, []] as any[] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].d, null), `coercion guard index ${i} should be null, got ${res[i].d}`);
    }
});

/** 17. degrees with BigInt input */
test("17. degrees with BigInt input", () => {
    const df = $df.dataFrame({ val: [0n, 1n, -2n] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, 0, "degrees(0n)");
    assertApproxEqual(res[1].d, 180 / Math.PI, 1e-12, "degrees(1n)");
    assertApproxEqual(res[2].d, (-2 * 180) / Math.PI, 1e-12, "degrees(-2n)");
});

/** 18. degrees with Int32Array */
test("18. degrees with Int32Array", () => {
    const i32 = new Int32Array([0, 1, -1]);
    const df = $df.dataFrame({ val: i32 });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, 0, "Int32Array[0]");
    assertApproxEqual(res[1].d, 180 / Math.PI, 1e-12, "Int32Array[1]");
    assertApproxEqual(res[2].d, -180 / Math.PI, 1e-12, "Int32Array[2]");
    assertDeepEqual(i32, [0, 1, -1], "Int32Array immutable");
});

/** 19. degrees with Float64Array */
test("19. degrees with Float64Array", () => {
    const f64 = new Float64Array([0, Math.PI / 2, Math.PI]);
    const df = $df.dataFrame({ val: f64 });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, 0, "Float64Array[0]");
    assertApproxEqual(res[1].d, 90, 1e-12, "Float64Array[1]");
    assertApproxEqual(res[2].d, 180, 1e-12, "Float64Array[2]");
    assertDeepEqual(f64, [0, Math.PI / 2, Math.PI], "Float64Array immutable");
});

/** 20. degrees with Float32Array */
test("20. degrees with Float32Array", () => {
    const f32 = new Float32Array([0, Math.PI]);
    const df = $df.dataFrame({ val: f32 });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, 0, "Float32Array[0]");
    assertApproxEqual(res[1].d, 180, 1e-4, "Float32Array[1]");
    assertEqual(f32[0], 0, "Float32Array[0] immutable");
    assertApproxEqual(f32[1], Math.PI, 1e-6, "Float32Array[1] immutable");
});

/** 21. degrees with TypedArray subarray (non-zero byteOffset) and backing buffer check */
test("21. degrees with TypedArray subarray (non-zero byteOffset) and backing buffer check", () => {
    const backing = new Float64Array([99, 0, Math.PI, -Math.PI, 77]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, 0, "subarray[0]");
    assertApproxEqual(res[1].d, 180, 1e-12, "subarray[1]");
    assertApproxEqual(res[2].d, -180, 1e-12, "subarray[2]");
    assertDeepEqual(backing, [99, 0, Math.PI, -Math.PI, 77], "backing buffer immutable");
});

/** 22. degrees on 0-row DataFrame preserves Float64 schema */
test("22. degrees on 0-row DataFrame preserves Float64 schema", () => {
    const df = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 });
    const out = df.select($df.col("val").degrees().alias("d"));
    assertEqual(out.height, 0, "0-row height");
    assertEqual(out.schema.d, DataTypeRegistry.Float64, "0-row output schema Float64");
});

/** 23. degrees on 1-row DataFrame */
test("23. degrees on 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [Math.PI] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res.length, 1, "1-row length");
    assertApproxEqual(res[0].d, 180, 1e-12, "1-row value");
});

/** 24. degrees after slice() */
test("24. degrees after slice()", () => {
    const df = $df.dataFrame({ val: [0, Math.PI / 2, Math.PI, 2 * Math.PI] });
    const res = df.slice(1, 3).select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res.length, 2, "sliced length");
    assertApproxEqual(res[0].d, 90, 1e-12, "sliced[0]");
    assertApproxEqual(res[1].d, 180, 1e-12, "sliced[1]");
});

/** 25. degrees after empty filter() */
test("25. degrees after empty filter()", () => {
    const df = $df.dataFrame({ val: [0, Math.PI] });
    const out = df.filter($df.col("val").gt(100)).select($df.col("val").degrees().alias("d"));
    const res = out.toDicts() as any[];
    assertEqual(res.length, 0, "empty filter length");
    assertEqual(out.schema.d, DataTypeRegistry.Float64, "empty filter output schema Float64");
});

/** 26. degrees inside interleaved groupBy().agg() */
test("26. degrees inside interleaved groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        val: [Math.PI, Math.PI / 6, Math.PI / 2, Math.PI / 3],
    });
    const res = df.groupBy("g").agg($df.col("val").degrees().sum().alias("d_sum")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy count");
    assertEqual(res[0].g, "a", "group a key");
    assertApproxEqual(res[0].d_sum, 90, 1e-12, "group a sum");
    assertEqual(res[1].g, "b", "group b key");
    assertApproxEqual(res[1].d_sum, 270, 1e-12, "group b sum");
});

/** 27. degrees inside null-key groupBy().agg() */
test("27. degrees inside null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: [null, "a", null],
        val: [Math.PI, Math.PI / 2, Math.PI],
    });
    const res = df.groupBy("g").agg($df.col("val").degrees().sum().alias("d_sum")).toDicts() as any[];
    const nullGroup = res.find((r) => r.g === null);
    const aGroup = res.find((r) => r.g === "a");
    assert(nullGroup !== undefined, "null group present");
    assertApproxEqual(nullGroup.d_sum, 360, 1e-12, "null group sum");
    assert(aGroup !== undefined, "a group present");
    assertApproxEqual(aGroup.d_sum, 90, 1e-12, "a group sum");
});

/** 28. degrees with window .over("g") including null key */
test("28. degrees with window .over(\"g\") including null key", () => {
    const df = $df.dataFrame({
        g: ["a", "b", null, "a", null],
        val: [Math.PI / 6, (3 * Math.PI) / 2, Math.PI, Math.PI / 3, Math.PI],
    });
    const res = df.select([
        $df.col("g"),
        $df.col("val").degrees().sum().over("g").alias("d_win"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].d_win, 90, 1e-12, "over row 0 (a)");
    assertApproxEqual(res[1].d_win, 270, 1e-12, "over row 1 (b)");
    assertApproxEqual(res[2].d_win, 360, 1e-12, "over row 2 (null)");
    assertApproxEqual(res[3].d_win, 90, 1e-12, "over row 3 (a)");
    assertApproxEqual(res[4].d_win, 360, 1e-12, "over row 4 (null)");
});

/** 29. degrees nested in .arr.eval() */
test("29. degrees nested in .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, Math.PI / 2, Math.PI], [], null] as (number[] | null)[] });
    const res = df.select($df.col("arr").arr.eval($df.element().degrees()).alias("d")).toDicts() as any[];
    assertEqual(res[0].d[0], 0, "arr.eval[0][0]");
    assertApproxEqual(res[0].d[1], 90, 1e-12, "arr.eval[0][1]");
    assertApproxEqual(res[0].d[2], 180, 1e-12, "arr.eval[0][2]");
    assertDeepEqual(res[1].d, [], "arr.eval empty array");
    assertEqual(res[2].d, null, "arr.eval null");
});

/** 30. degrees on $df.lit() */
test("30. degrees on $df.lit()", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select($df.lit(Math.PI).degrees().alias("d")).toDicts() as any[];
    assertEqual(res.length, 1, "lit degrees collapses to 1 row in select()");
    assertApproxEqual(res[0].d, 180, 1e-12, "lit row 0");
});

/** 31. degrees with withColumns() overwriting existing column and appending */
test("31. degrees with withColumns() overwriting existing column and appending", () => {
    const df = $df.dataFrame({ id: [1, 2], val: [0, Math.PI] });
    const out = df.withColumns({
        val: $df.col("val").degrees(),
        plus90: $df.col("val").add(Math.PI / 2).degrees(),
    });
    assertDeepEqual(out.columns, ["id", "val", "plus90"], "withColumns order preservation and append");
    const res = out.toDicts() as any[];
    assertEqual(res[0].id, 1, "withColumns id row 0");
    assertEqual(res[0].val, 0, "withColumns overwrite row 0");
    assertApproxEqual(res[1].val, 180, 1e-12, "withColumns overwrite row 1");
    assertApproxEqual(res[0].plus90, 90, 1e-12, "withColumns plus90 row 0");
    assertApproxEqual(res[1].plus90, 270, 1e-12, "withColumns plus90 row 1");
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].val, 0, "withColumns source row 0 intact");
    assertEqual(orig[1].val, Math.PI, "withColumns source row 1 intact");
});

/** 32. degrees preserves default unaliased column name */
test("32. degrees preserves default unaliased column name", () => {
    const df = $df.dataFrame({ val: [Math.PI] });
    const out = df.select($df.col("val").degrees());
    assertDeepEqual(out.columns, ["val"], "default unaliased name");
    assertApproxEqual((out.toDicts() as any[])[0].val, 180, 1e-12, "default unaliased value");
});

/** 33. degrees throws on missing column citing "missing" */
test("33. degrees throws on missing column citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [0] });
    let msg = "";
    try {
        df.select($df.col("missing").degrees());
    } catch (err) {
        msg = err instanceof Error ? err.message : String(err);
    }
    assert(msg.includes("missing"), `Expected error citing "missing", got: ${msg}`);
});

/** 34. degrees expression reuse across DataFrames */
test("34. degrees expression reuse across DataFrames", () => {
    const expr = $df.col("val").degrees().alias("d");
    const df1 = $df.dataFrame({ val: [Math.PI / 2] });
    const df2 = $df.dataFrame({ val: [Math.PI] });
    assertApproxEqual((df1.select(expr).toDicts() as any[])[0].d, 90, 1e-12, "reuse df1");
    assertApproxEqual((df2.select(expr).toDicts() as any[])[0].d, 180, 1e-12, "reuse df2");
});

/** 35. degrees does not mutate materialized source DataFrame or caller array */
test("35. degrees does not mutate materialized source DataFrame or caller array", () => {
    const raw = [0, Math.PI];
    const df = $df.dataFrame({ val: raw });
    df.select($df.col("val").degrees().alias("d")).toDicts();
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].val, 0, "source row 0 intact");
    assertEqual(orig[1].val, Math.PI, "source row 1 intact");
    assertDeepEqual(raw, [0, Math.PI], "caller JS array intact");
});

/** 36. degrees on 10,000-row DataFrame */
test("36. degrees on 10,000-row DataFrame", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        vals[i] = (i - 5000) * 0.001;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res.length, n, "10k row count");
    const factor = 180 / Math.PI;
    for (let i = 0; i < n; i++) {
        assertApproxEqual(res[i].d, vals[i] * factor, 1e-12, `10k row ${i}`);
    }
});

/** 37. degrees overflow and subnormal boundary */
test("37. degrees overflow and subnormal boundary", () => {
    const df = $df.dataFrame({
        val: [-Number.MAX_VALUE, Number.MAX_VALUE, -Number.MIN_VALUE, Number.MIN_VALUE],
    });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res[0].d, -Infinity, "degrees(-MAX_VALUE)");
    assertEqual(res[1].d, Infinity, "degrees(MAX_VALUE)");
    assertEqual(res[2].d, -Number.MIN_VALUE * (180 / Math.PI), "degrees(-MIN_VALUE)");
    assertEqual(res[3].d, Number.MIN_VALUE * (180 / Math.PI), "degrees(MIN_VALUE)");
});

/** 38. degrees with sparse array */
test("38. degrees with sparse array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [, Math.PI] as number[];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Object.is(res[0].d, null), `sparse hole should be null, got ${res[0].d}`);
    assertApproxEqual(res[1].d, 180, 1e-12, "sparse[1] -> 180");
});

/** 39. degrees with valid Date and "Infinity" string */
test("39. degrees with valid Date and \"Infinity\" string", () => {
    const df = $df.dataFrame({ val: [new Date(0), "Infinity"] as any[] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Object.is(res[0].d, null), `valid Date should be null, got ${res[0].d}`);
    assert(Object.is(res[1].d, null), `"Infinity" string should be null, got ${res[1].d}`);
});

/** 40. radians().degrees() round-trip */
test("40. radians().degrees() round-trip", () => {
    const df = $df.dataFrame({ val: [0, 30, 45, 90, 180, -90, 360] });
    const res = df.select($df.col("val").radians().degrees().alias("rt")).toDicts() as any[];
    const expected = [0, 30, 45, 90, 180, -90, 360];
    for (let i = 0; i < expected.length; i++) {
        assertApproxEqual(res[i].rt, expected[i], 1e-12, `round-trip ${expected[i]}`);
    }
});

/** 41. degrees with multi-key .over(["g1", "g2"]) */
test("41. degrees with multi-key .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "b", "a"],
        g2: [1, 2, 1, 1],
        val: [Math.PI / 6, Math.PI, (3 * Math.PI) / 2, Math.PI / 3],
    });
    const res = df.select([
        $df.col("g1"),
        $df.col("g2"),
        $df.col("val").degrees().sum().over(["g1", "g2"]).alias("d_win"),
    ]).toDicts() as any[];
    assertApproxEqual(res[0].d_win, 90, 1e-12, "over [a,1] row 0");
    assertApproxEqual(res[1].d_win, 180, 1e-12, "over [a,2] row 1");
    assertApproxEqual(res[2].d_win, 270, 1e-12, "over [b,1] row 2");
    assertApproxEqual(res[3].d_win, 90, 1e-12, "over [a,1] row 3");
});

/** 42. degrees with empty Int32Array and Float64Array */
test("42. degrees with empty Int32Array and Float64Array", () => {
    const dfI32 = $df.dataFrame({ val: new Int32Array(0) });
    const outI32 = dfI32.select($df.col("val").degrees().alias("d"));
    assertEqual(outI32.height, 0, "empty Int32Array height");
    assertEqual(outI32.schema.d, DataTypeRegistry.Float64, "empty Int32Array schema");

    const dfF64 = $df.dataFrame({ val: new Float64Array(0) });
    const outF64 = dfF64.select($df.col("val").degrees().alias("d"));
    assertEqual(outF64.height, 0, "empty Float64Array height");
    assertEqual(outF64.schema.d, DataTypeRegistry.Float64, "empty Float64Array schema");
});

/** 43. Premature-overflow threshold (±2e306 stays finite via x * (180 / Math.PI)) */
{
    const df = $df.dataFrame({ val: [2e306, -2e306] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Number.isFinite(res[0].d), `degrees(2e306) should be finite, got ${res[0].d}`);
    assert(Number.isFinite(res[1].d), `degrees(-2e306) should be finite, got ${res[1].d}`);
    assertApproxEqual(res[0].d, 2e306 * (180 / Math.PI), 1e295, "degrees(2e306)");
    assertApproxEqual(res[1].d, -2e306 * (180 / Math.PI), 1e295, "degrees(-2e306)");
}

/** 44. No angle wrapping (4*pi -> 720, -4*pi -> -720) */
{
    const df = $df.dataFrame({ val: [4 * Math.PI, -4 * Math.PI] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 720, 1e-12, "degrees(4*pi)");
    assertApproxEqual(res[1].d, -720, 1e-12, "degrees(-4*pi)");
}

/** 45. Missing standard angles & odd symmetry */
test("45. Missing standard angles & odd symmetry", () => {
    const inputs = [Math.PI / 3, (3 * Math.PI) / 2, 1];
    const df = $df.dataFrame({ val: [...inputs, -inputs[0], -inputs[1], -inputs[2]] });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertApproxEqual(res[0].d, 60, 1e-12, "degrees(pi/3)");
    assertApproxEqual(res[1].d, 270, 1e-12, "degrees(3*pi/2)");
    assertApproxEqual(res[2].d, 180 / Math.PI, 1e-12, "degrees(1)");
    for (let i = 0; i < inputs.length; i++) {
        assertEqual(res[i + inputs.length].d, -res[i].d, `odd symmetry index ${i}`);
    }
});

/** 46. Reverse round-trip degrees().radians() including null, NaN, ±Infinity, 1000, -720 */
test("46. Reverse round-trip degrees().radians() including null, NaN, ±Infinity, 1000, -720", () => {
    const vals: (number | null)[] = [null, NaN, Infinity, -Infinity, 1000, -720];
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").degrees().radians().alias("rt")).toDicts() as any[];
    assert(Object.is(res[0].rt, null), "reverse rt null");
    assert(Number.isNaN(res[1].rt), "reverse rt NaN");
    assertEqual(res[2].rt, Infinity, "reverse rt Infinity");
    assertEqual(res[3].rt, -Infinity, "reverse rt -Infinity");
    assertApproxEqual(res[4].rt, 1000, 1e-11, "reverse rt 1000");
    assertApproxEqual(res[5].rt, -720, 1e-11, "reverse rt -720");
});

/** 47. Linearity/periodicity: degrees(x + 2*pi) ≈ degrees(x) + 360 */
{
    const xs = [-Math.PI, -0.5, 0, Math.PI / 4, Math.PI / 2, 1.23];
    const df = $df.dataFrame({
        x: xs,
        x2pi: xs.map((x) => x + 2 * Math.PI),
    });
    const res = df.select([
        $df.col("x").degrees().alias("dx"),
        $df.col("x2pi").degrees().alias("dx2pi"),
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].dx2pi, res[i].dx + 360, 1e-12, `periodicity index ${i}`);
    }
}

/** 48. Middle & trailing sparse holes */
test("48. Middle & trailing sparse holes", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [Math.PI / 2, , Math.PI, ,] as number[];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(res.length, 4, "sparse length with middle and trailing holes");
    assertApproxEqual(res[0].d, 90, 1e-12, "sparse[0]");
    assert(Object.is(res[1].d, null), `sparse[1] hole should be null, got ${res[1].d}`);
    assertApproxEqual(res[2].d, 180, 1e-12, "sparse[2]");
    assert(Object.is(res[3].d, null), `sparse[3] trailing hole should be null, got ${res[3].d}`);
});

/** 49. Non-finite & -0 inside Float64Array and Float32Array */
test("49. Non-finite & -0 inside Float64Array and Float32Array", () => {
    const f64 = new Float64Array([-0, NaN, Infinity, -Infinity]);
    const res64 = $df.dataFrame({ val: f64 }).select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Object.is(res64[0].d, -0), `Float64Array(-0) preserves -0, got ${res64[0].d}`);
    assert(Number.isNaN(res64[1].d), "Float64Array(NaN)");
    assertEqual(res64[2].d, Infinity, "Float64Array(Infinity)");
    assertEqual(res64[3].d, -Infinity, "Float64Array(-Infinity)");

    const f32 = new Float32Array([-0, NaN, Infinity, -Infinity]);
    const res32 = $df.dataFrame({ val: f32 }).select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assert(Object.is(res32[0].d, -0), `Float32Array(-0) preserves -0, got ${res32[0].d}`);
    assert(Number.isNaN(res32[1].d), "Float32Array(NaN)");
    assertEqual(res32[2].d, Infinity, "Float32Array(Infinity)");
    assertEqual(res32[3].d, -Infinity, "Float32Array(-Infinity)");
});

/** 50. Empty slice(2, 2), non-empty filter(), and filter() on .degrees() */
test("50. Empty slice(2, 2), non-empty filter(), and filter() on .degrees()", () => {
    const df = $df.dataFrame({ val: [0, Math.PI / 2, Math.PI, 2 * Math.PI] });
    const slicedEmpty = df.slice(2, 2).select($df.col("val").degrees().alias("d"));
    assertEqual(slicedEmpty.height, 0, "empty slice(2,2) height");
    assertEqual(slicedEmpty.schema.d, DataTypeRegistry.Float64, "empty slice(2,2) schema");

    const filteredBefore = df.filter($df.col("val").gt(1)).select($df.col("val").degrees().alias("d")).toDicts() as any[];
    assertEqual(filteredBefore.length, 3, "non-empty filter before degrees length");
    assertApproxEqual(filteredBefore[0].d, 90, 1e-12, "filteredBefore[0]");
    assertApproxEqual(filteredBefore[1].d, 180, 1e-12, "filteredBefore[1]");
    assertApproxEqual(filteredBefore[2].d, 360, 1e-12, "filteredBefore[2]");

    const filteredOnDegrees = df.filter($df.col("val").degrees().gt(100)).toDicts() as any[];
    assertEqual(filteredOnDegrees.length, 2, "filter on .degrees() length");
    assertEqual(filteredOnDegrees[0].val, Math.PI, "filteredOnDegrees[0]");
    assertEqual(filteredOnDegrees[1].val, 2 * Math.PI, "filteredOnDegrees[1]");
});

/** 51. Multiple .degrees() calls in one select and pre-alias preservation */
test("51. Multiple .degrees() calls in one select and pre-alias preservation", () => {
    const df = $df.dataFrame({ val: [Math.PI / 2, Math.PI] });
    const out = df.select([
        $df.col("val").alias("ang").degrees(),
        $df.col("val").mul(-1).degrees().alias("negAng"),
    ]);
    assertDeepEqual(out.columns, ["ang", "negAng"], "pre-alias preserved");
    const res = out.toDicts() as any[];
    assertApproxEqual(res[0].ang, 90, 1e-12, "multi[0].ang");
    assertApproxEqual(res[0].negAng, -90, 1e-12, "multi[0].negAng");
    assertApproxEqual(res[1].ang, 180, 1e-12, "multi[1].ang");
    assertApproxEqual(res[1].negAng, -180, 1e-12, "multi[1].negAng");
});

/** 52. Extended cross-DF reuse (0-row -> NaN -> all-null -> Float64Array -> [Math.PI] -> 0-row) */
test("52. Extended cross-DF reuse (0-row -> NaN -> all-null -> Float64Array -> [Math.PI] -> 0-row)", () => {
    const expr = $df.col("val").degrees().alias("d");

    const r1 = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 }).select(expr);
    assertEqual(r1.height, 0, "reuse 1 (0-row) height");
    assertEqual(r1.schema.d, DataTypeRegistry.Float64, "reuse 1 (0-row) schema");

    const r2 = $df.dataFrame({ val: [NaN] }).select(expr).toDicts() as any[];
    assert(Number.isNaN(r2[0].d), "reuse 2 (NaN)");

    const r3 = $df.dataFrame({ val: [null, null] }).select(expr).toDicts() as any[];
    assert(Object.is(r3[0].d, null) && Object.is(r3[1].d, null), "reuse 3 (all-null)");

    const r4 = $df.dataFrame({ val: new Float64Array([Math.PI / 2]) }).select(expr).toDicts() as any[];
    assertApproxEqual(r4[0].d, 90, 1e-12, "reuse 4 (Float64Array)");

    const r5 = $df.dataFrame({ val: [Math.PI] }).select(expr).toDicts() as any[];
    assertApproxEqual(r5[0].d, 180, 1e-12, "reuse 5 ([Math.PI])");

    const r6 = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 }).select(expr);
    assertEqual(r6.height, 0, "reuse 6 (0-row) height");
    assertEqual(r6.schema.d, DataTypeRegistry.Float64, "reuse 6 (0-row) schema");
});

console.log("columnExpressions/mixins/standardExpr/degrees.test.ts passed!");
