import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, assertApproxEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cot.test.ts...");

/** 1. Standard angles (pi/4, pi/6, pi/3, 1, 2, 3) */
test("1. Standard angles (pi/4, pi/6, pi/3, 1, 2, 3)", () => {
    const df = $df.dataFrame({
        val: [1, 2, 3, Math.PI / 4, Math.PI / 6, Math.PI / 3]
    });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertApproxEqual(res[0].c, 1 / Math.tan(1), 1e-12, "cot(1)");
    assertApproxEqual(res[1].c, 1 / Math.tan(2), 1e-12, "cot(2)");
    assertApproxEqual(res[2].c, 1 / Math.tan(3), 1e-12, "cot(3)");
    assertApproxEqual(res[3].c, 1, 1e-12, "cot(pi/4)");
    assertApproxEqual(res[4].c, Math.sqrt(3), 1e-12, "cot(pi/6)");
    assertApproxEqual(res[5].c, 1 / Math.sqrt(3), 1e-12, "cot(pi/3)");
});

/** 2. Asymptotic points near odd multiples of pi/2 (cot approaches 0) */
test("2. Asymptotic points near odd multiples of pi/2 (cot approaches 0)", () => {
    const df = $df.dataFrame({
        val: [Math.PI / 2, -Math.PI / 2, 3 * Math.PI / 2, -3 * Math.PI / 2]
    });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    for (let i = 0; i < res.length; i++) {
        assertApproxEqual(res[i].c, 0, 1e-12, `cot near odd pi/2 multiple at index ${i}`);
    }
});

/** 3. Second and third quadrant angles (3*pi/4, -3*pi/4) */
{
    const df = $df.dataFrame({
        val: [3 * Math.PI / 4, -3 * Math.PI / 4]
    });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertApproxEqual(res[0].c, -1, 1e-12, "cot(3*pi/4)");
    assertApproxEqual(res[1].c, 1, 1e-12, "cot(-3*pi/4)");
}

/** 4. Zero poles (0, -0) return null because Math.tan(+-0) === 0 */
test("4. Zero poles (0, -0) return null because Math.tan(+-0) === 0", () => {
    const df = $df.dataFrame({ val: [0, -0] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assert(Object.is(res[0].c, null), "cot(0) should be null");
    assert(Object.is(res[1].c, null), "cot(-0) should be null");
});

/** 5. pi and -pi (floating-point Math.tan(Math.PI) is non-zero) */
test("5. pi and -pi (floating-point Math.tan(Math.PI) is non-zero)", () => {
    const df = $df.dataFrame({ val: [Math.PI, -Math.PI] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertEqual(res[0].c, 1 / Math.tan(Math.PI), "cot(pi)");
    assertEqual(res[1].c, 1 / Math.tan(-Math.PI), "cot(-pi)");
});

/** 6. Odd-function symmetry: cot(-x) === -cot(x) */
test("6. Odd-function symmetry: cot(-x) === -cot(x)", () => {
    const angles = [0.25, 1, 2, Math.PI / 4, Math.PI / 6, Math.PI / 3];
    const df = $df.dataFrame({ pos: angles, neg: angles.map((a) => -a) });
    const res = df.select([
        $df.col("pos").cot().alias("p"),
        $df.col("neg").cot().alias("n")
    ]).toDicts() as any[];

    for (let i = 0; i < res.length; i++) {
        assertApproxEqual(res[i].n, -res[i].p, 1e-12, `odd symmetry at index ${i}`);
    }
});

/** 7. Very large angles / wrap-around */
test("7. Very large angles / wrap-around", () => {
    const df = $df.dataFrame({ val: [1000, -1000, 1e6] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertApproxEqual(res[0].c, 1 / Math.tan(1000), 1e-12, "cot(1000)");
    assertApproxEqual(res[1].c, 1 / Math.tan(-1000), 1e-12, "cot(-1000)");
    assertApproxEqual(res[2].c, 1 / Math.tan(1e6), 1e-12, "cot(1e6)");
});

/** 8. NaN returns NaN */
test("8. NaN returns NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assert(Number.isNaN(res[0].c), "cot(NaN) should be NaN");
});

/** 9. Infinity and -Infinity return null */
test("9. Infinity and -Infinity return null", () => {
    const df = $df.dataFrame({ val: [Infinity, -Infinity] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assert(Object.is(res[0].c, null), "cot(Infinity) should be null");
    assert(Object.is(res[1].c, null), "cot(-Infinity) should be null");
});

/** 10. Subnormals (Number.MIN_VALUE and -Number.MIN_VALUE) */
test("10. Subnormals (Number.MIN_VALUE and -Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, -Number.MIN_VALUE] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertEqual(res[0].c, Infinity, "cot(Number.MIN_VALUE) should be Infinity");
    assertEqual(res[1].c, -Infinity, "cot(-Number.MIN_VALUE) should be -Infinity");
});

/** 11. null and undefined return null */
test("11. null and undefined return null", () => {
    const df = $df.dataFrame({ val: [null, undefined, Math.PI / 4] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assert(Object.is(res[0].c, null), "cot(null) should be null");
    assert(Object.is(res[1].c, null), "cot(undefined) should be null");
    assertApproxEqual(res[2].c, 1, 1e-12, "cot(pi/4) after null/undefined");
});

/** 12. All-null column */
test("12. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertDeepEqual(res.map((r) => r.c), [null, null, null], "all-null column");
});

/** 13. Non-numeric coercion guards */
test("13. Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid"), {}, null] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `cot coercion guard at index ${i}`);
    }
});

/** 14. BigInt inputs */
test("14. BigInt inputs", () => {
    const df = $df.dataFrame({ val: [1n, 2n, 0n, -1n] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assert(Object.is(res[0].c, null), "cot(1n) coerces to null");
    assert(Object.is(res[1].c, null), "cot(2n) coerces to null");
    assert(Object.is(res[2].c, null), "cot(0n) coerces to null");
    assert(Object.is(res[3].c, null), "cot(-1n) coerces to null");
});

/** 15. Int32Array input */
test("15. Int32Array input", () => {
    const i32 = new Int32Array([1, 2, 0]);
    const df = $df.dataFrame({ i32 });
    const res = df.select([$df.col("i32").cot().alias("c")]).toDicts() as any[];

    assertApproxEqual(res[0].c, 1 / Math.tan(1), 1e-12, "Int32Array cot(1)");
    assertApproxEqual(res[1].c, 1 / Math.tan(2), 1e-12, "Int32Array cot(2)");
    assert(Object.is(res[2].c, null), "Int32Array cot(0)");
});

/** 16. Float64Array input */
test("16. Float64Array input", () => {
    const f64 = new Float64Array([1, Math.PI / 4, 0]);
    const df = $df.dataFrame({ f64 });
    const res = df.select([$df.col("f64").cot().alias("c")]).toDicts() as any[];

    assertApproxEqual(res[0].c, 1 / Math.tan(1), 1e-12, "Float64Array cot(1)");
    assertApproxEqual(res[1].c, 1, 1e-12, "Float64Array cot(pi/4)");
    assert(Object.is(res[2].c, null), "Float64Array cot(0)");
});

/** 17. Float32Array input */
test("17. Float32Array input", () => {
    const f32 = new Float32Array([1, Math.PI / 4, 0]);
    const df = $df.dataFrame({ f32 });
    const res = df.select([$df.col("f32").cot().alias("c")]).toDicts() as any[];

    assertApproxEqual(res[0].c, 1 / Math.tan(f32[0]), 1e-6, "Float32Array cot(1)");
    assertApproxEqual(res[1].c, 1, 1e-6, "Float32Array cot(pi/4)");
    assert(Object.is(res[2].c, null), "Float32Array cot(0)");
});

/** 18. TypedArray subarray with non-zero byteOffset */
test("18. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([99, Math.PI / 4, 1, 0, -99]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ sub });
    const res = df.select([$df.col("sub").cot().alias("c")]).toDicts() as any[];

    assertEqual(res.length, 3, "subarray length");
    assertApproxEqual(res[0].c, 1, 1e-12, "subarray cot(pi/4)");
    assertApproxEqual(res[1].c, 1 / Math.tan(1), 1e-12, "subarray cot(1)");
    assert(Object.is(res[2].c, null), "subarray cot(0)");
    assertDeepEqual(Array.from(backing), [99, Math.PI / 4, 1, 0, -99], "backing buffer unmodified");
});

/** 19. 0-row DataFrame preserves Float64 schema */
test("19. 0-row DataFrame preserves Float64 schema", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const out = df.select([$df.col("val").cot().alias("c")]);

    assertEqual(out.height, 0, "0-row height");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "0-row schema should be Float64");
});

/** 20. 1-row DataFrame */
test("20. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [Math.PI / 4] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertEqual(res.length, 1, "1-row length");
    assertApproxEqual(res[0].c, 1, 1e-12, "1-row cot(pi/4)");
});

/** 21. slice() end-exclusive */
test("21. slice() end-exclusive", () => {
    const df = $df.dataFrame({ val: [0, Math.PI / 4, -Math.PI / 4, 1] });
    const res = df.slice(1, 3).select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertEqual(res.length, 2, "slice(1, 3) length");
    assertApproxEqual(res[0].c, 1, 1e-12, "slice row 0");
    assertApproxEqual(res[1].c, -1, 1e-12, "slice row 1");
});

/** 22. Empty filter() result */
test("22. Empty filter() result", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const out = df.filter($df.col("val").gt(100)).select([$df.col("val").cot().alias("c")]);

    assertEqual(out.height, 0, "empty filter height");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "empty filter schema");
});

/** 23. Interleaved groupBy().agg() with distinct groups, null key, and all-pole group */
test("23. Interleaved groupBy().agg() with distinct groups, null key, and all-pole group", () => {
    const df = $df.dataFrame({
        g: ["B", "A", "P", null, "B", "A", "P"],
        val: [-Math.PI / 4, Math.PI / 6, 0, Math.PI / 4, Math.PI / 2, Math.PI / 3, 0]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").cot().mean().alias("m"))
        .toDicts() as any[];

    const byKey = new Map<any, any>();
    for (let i = 0; i < res.length; i++) {
        byKey.set(res[i].g, res[i].m);
    }

    const expectedA = (1 / Math.tan(Math.PI / 6) + 1 / Math.tan(Math.PI / 3)) / 2;
    const expectedB = (1 / Math.tan(-Math.PI / 4) + 1 / Math.tan(Math.PI / 2)) / 2;
    assertApproxEqual(byKey.get("A"), expectedA, 1e-12, "group A mean cot");
    assertApproxEqual(byKey.get("B"), expectedB, 1e-12, "group B mean cot");
    assert(Object.is(byKey.get("P"), null), "all-pole group mean cot should be null");
    assertApproxEqual(byKey.get(null), 1, 1e-12, "null group mean cot");
});

/** 24. Interleaved & null-key .over("g") with partition-dependent reduction */
test("24. Interleaved & null-key .over(\"g\") with partition-dependent reduction", () => {
    const df = $df.dataFrame({
        g: ["A", null, "B", "A", null],
        val: [Math.PI / 4, 0, -Math.PI / 4, Math.PI / 3, Math.PI / 6]
    });
    const res = df
        .withColumns($df.col("val").cot().mean().over("g").alias("m"))
        .toDicts() as any[];

    const expectedA = (1 / Math.tan(Math.PI / 4) + 1 / Math.tan(Math.PI / 3)) / 2;
    const expectedNull = 1 / Math.tan(Math.PI / 6);
    assertApproxEqual(res[0].m, expectedA, 1e-12, "over row 0 (group A)");
    assertApproxEqual(res[1].m, expectedNull, 1e-12, "over row 1 (null group with pole)");
    assertApproxEqual(res[2].m, -1, 1e-12, "over row 2 (group B)");
    assertApproxEqual(res[3].m, expectedA, 1e-12, "over row 3 (group A)");
    assertApproxEqual(res[4].m, expectedNull, 1e-12, "over row 4 (null group)");
});

/** 25. Nested array evaluation with arr.eval() */
test("25. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[Math.PI / 4, 0], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().cot()).alias("c")]).toDicts() as any[];

    assertApproxEqual(res[0].c[0], 1, 1e-12, "arr.eval cot(pi/4)");
    assert(Object.is(res[0].c[1], null), "arr.eval cot(0)");
    assertDeepEqual(res[1].c, [], "arr.eval empty array");
    assert(Object.is(res[2].c, null), "arr.eval null");
});

/** 26. Literal expression $df.lit().cot() */
test("26. Literal expression $df.lit().cot()", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const res = df.select([$df.lit(Math.PI / 4).cot().alias("c")]).toDicts() as any[];

    assertEqual(res.length, 1, "lit cot collapses to 1 row in select");
    assertApproxEqual(res[0].c, 1, 1e-12, "lit cot row 0");
});

/** 27. Default unaliased column name and computed value */
test("27. Default unaliased column name and computed value", () => {
    const df = $df.dataFrame({ val: [Math.PI / 4] });
    const out = df.select([$df.col("val").cot()]);

    assertEqual(out.columns.length, 1, "unaliased column count");
    assertEqual(out.columns[0], "val", "unaliased cot keeps source column name");
    const res = out.toDicts() as any[];
    assertApproxEqual(res[0].val, 1, 1e-12, "unaliased cot value");
});

/** 28. Missing column throws error citing "missing" */
test("28. Missing column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [1] });
    let errMsg = "";
    try {
        df.select([$df.col("missing").cot()]);
    } catch (e: any) {
        errMsg = e?.message ?? String(e);
    }
    assert(errMsg.includes("missing"), `Expected error citing "missing", got: ${errMsg}`);
});

/** 29. Cross-DataFrame expression reuse */
test("29. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").cot().alias("c");
    const df1 = $df.dataFrame({ val: [Math.PI / 4] });
    const df2 = $df.dataFrame({ val: [-Math.PI / 4] });

    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertApproxEqual(r1[0].c, 1, 1e-12, "reuse df1");
    assertApproxEqual(r2[0].c, -1, 1e-12, "reuse df2");
});

/** 30. Source DataFrame and TypedArray immutability */
test("30. Source DataFrame and TypedArray immutability", () => {
    const f64 = new Float64Array([1, Math.PI / 4]);
    const df = $df.dataFrame({ f64 });
    df.select([$df.col("f64").cot().alias("c")]).toDicts();

    assertEqual(f64[0], 1, "source TypedArray index 0 unchanged");
    assertEqual(f64[1], Math.PI / 4, "source TypedArray index 1 unchanged");
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].f64, 1, "source DataFrame row 0 unchanged");
    assertEqual(orig[1].f64, Math.PI / 4, "source DataFrame row 1 unchanged");
});

/** 31. Full 10,000-row loop verification with negative angles and relative tolerance */
test("31. Full 10,000-row loop verification with negative angles and relative tolerance", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        const sign = (i % 2 === 0) ? 1 : -1;
        vals[i] = (i % 10 === 0) ? 0 : sign * (i * 0.13 + 0.01);
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertEqual(res.length, n, "10k length");
    for (let i = 0; i < n; i++) {
        const expectedTan = Math.tan(vals[i]);
        const expected = expectedTan === 0 ? null : 1 / expectedTan;
        if (expected === null) {
            assert(Object.is(res[i].c, null), `10k row ${i} expected null`);
        } else {
            const tol = Math.max(1e-12, Math.abs(expected) * 1e-12);
            assertApproxEqual(res[i].c, expected, tol, `10k row ${i}`);
        }
    }
});

/** 32. Subnormal/overflow bracket around 1e-308, 1e-309, 1e-6, -1e-6 */
test("32. Subnormal/overflow bracket around 1e-308, 1e-309, 1e-6, -1e-6", () => {
    const vals = [1e-308, 1e-309, 1e-6, -1e-6];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertEqual(res[0].c, 1 / Math.tan(1e-308), "cot(1e-308)");
    assertEqual(res[1].c, Infinity, "cot(1e-309) overflows to Infinity");
    assertApproxEqual(res[2].c, 1 / Math.tan(1e-6), 1e-6, "cot(1e-6)");
    assertApproxEqual(res[3].c, 1 / Math.tan(-1e-6), 1e-6, "cot(-1e-6)");
});

/** 33. Integer multiples of pi: 2*Math.PI, -2*Math.PI, 3*Math.PI */
{
    const vals = [2 * Math.PI, -2 * Math.PI, 3 * Math.PI];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    for (let i = 0; i < vals.length; i++) {
        assertEqual(res[i].c, 1 / Math.tan(vals[i]), `cot(${vals[i]})`);
    }
}

/** 34. Extreme magnitudes: 1e10, 1e15, MAX_SAFE_INTEGER, MAX_VALUE, -MAX_VALUE */
test("34. Extreme magnitudes: 1e10, 1e15, MAX_SAFE_INTEGER, MAX_VALUE, -MAX_VALUE", () => {
    const vals = [1e10, 1e15, Number.MAX_SAFE_INTEGER, Number.MAX_VALUE, -Number.MAX_VALUE];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    for (let i = 0; i < vals.length; i++) {
        const t = Math.tan(vals[i]);
        const expected = t === 0 ? null : 1 / t;
        if (expected === null) {
            assert(Object.is(res[i].c, null), `extreme cot(${vals[i]}) null`);
        } else {
            assertEqual(res[i].c, expected, `extreme cot(${vals[i]})`);
        }
    }
});

/** 35. Periodicity: cot(x + Math.PI) ≈ cot(x) at 0.3, 0.8, 1.2 */
test("35. Periodicity: cot(x + Math.PI) ≈ cot(x) at 0.3, 0.8, 1.2", () => {
    const angles = [0.3, 0.8, 1.2];
    const df = $df.dataFrame({
        x: angles,
        xp: angles.map((a) => a + Math.PI)
    });
    const res = df.select([
        $df.col("x").cot().alias("a"),
        $df.col("xp").cot().alias("b")
    ]).toDicts() as any[];

    for (let i = 0; i < angles.length; i++) {
        assertApproxEqual(res[i].b, res[i].a, 1e-12, `periodicity at ${angles[i]}`);
    }
});

/** 36. Sign behavior near pi/2 (pi/2 - 1e-6 > 0, pi/2 + 1e-6 < 0) */
test("36. Sign behavior near pi/2 (pi/2 - 1e-6 > 0, pi/2 + 1e-6 < 0)", () => {
    const df = $df.dataFrame({ val: [Math.PI / 2 - 1e-6, Math.PI / 2 + 1e-6] });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assert(res[0].c > 0, "cot(pi/2 - 1e-6) should be > 0");
    assert(res[1].c < 0, "cot(pi/2 + 1e-6) should be < 0");
});

/** 37. Extended coercion guards */
test("37. Extended coercion guards", () => {
    const df = $df.dataFrame({
        val: [new Date(1), [], { valueOf: () => 1 }, "0", "1", "Infinity", "NaN", "__proto__"]
    });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `extended coercion guard at index ${i}`);
    }
});

/** 38. Sparse JS array */
test("38. Sparse JS array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [Math.PI / 4, , -Math.PI / 4];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").cot().alias("c")]).toDicts() as any[];

    assertEqual(res.length, 3, "sparse length");
    assertApproxEqual(res[0].c, 1, 1e-12, "sparse index 0");
    assert(Object.is(res[1].c, null), "sparse hole should be null");
    assertApproxEqual(res[2].c, -1, 1e-12, "sparse index 2");
});

/** 39. Negative integers, -0, NaN, +-Infinity inside TypedArrays */
test("39. Negative integers, -0, NaN, +-Infinity inside TypedArrays", () => {
    const i32 = new Int32Array([-1, -2, 0]);
    const f64 = new Float64Array([-0, NaN, Infinity, -Infinity]);
    const r1 = $df.dataFrame({ i32 }).select([$df.col("i32").cot().alias("c")]).toDicts() as any[];
    const r2 = $df.dataFrame({ f64 }).select([$df.col("f64").cot().alias("c")]).toDicts() as any[];

    assertApproxEqual(r1[0].c, 1 / Math.tan(-1), 1e-12, "Int32Array cot(-1)");
    assertApproxEqual(r1[1].c, 1 / Math.tan(-2), 1e-12, "Int32Array cot(-2)");
    assert(Object.is(r1[2].c, null), "Int32Array cot(0)");

    assert(Object.is(r2[0].c, null), "Float64Array cot(-0)");
    assert(Number.isNaN(r2[1].c), "Float64Array cot(NaN)");
    assert(Object.is(r2[2].c, null), "Float64Array cot(Infinity)");
    assert(Object.is(r2[3].c, null), "Float64Array cot(-Infinity)");
});

/** 40. $df.lit() edge cases (pole 0 and 0-row DataFrame) */
test("40. $df.lit() edge cases (pole 0 and 0-row DataFrame)", () => {
    const df = $df.dataFrame({ x: [1, 2] });
    const resZero = df.select([$df.lit(0).cot().alias("c")]).toDicts() as any[];
    assertEqual(resZero.length, 1, "lit(0).cot() collapses to 1 row in select");
    assert(Object.is(resZero[0].c, null), "lit(0).cot() row 0");

    const empty = $df.dataFrame({ x: [] as number[] });
    const outEmpty = empty.select([$df.lit(Math.PI / 4).cot().alias("c")]);
    assertEqual(outEmpty.height, 1, "lit cot on 0-row DF height");
});

/** 41. Empty slice df.slice(2, 2) and 0-row groupBy */
test("41. Empty slice df.slice(2, 2) and 0-row groupBy", () => {
    const df = $df.dataFrame({ g: ["A", "B", "C"], val: [1, 2, 3] });
    const emptySlice = df.slice(2, 2).select([$df.col("val").cot().alias("c")]);
    assertEqual(emptySlice.height, 0, "slice(2, 2) height");
    assertEqual(emptySlice.schema.c, DataTypeRegistry.Float64, "slice(2, 2) schema");

    const emptyGrouped = $df.dataFrame({ g: [] as string[], val: [] as number[] })
        .groupBy("g")
        .agg($df.col("val").cot().mean().alias("m"));
    assertEqual(emptyGrouped.height, 0, "0-row groupBy height");
});

/** 42. Multi-column .over(["g1", "g2"]) */
test("42. Multi-column .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["A", "A", "B", "A"],
        g2: [1, 2, 1, 1],
        val: [Math.PI / 4, Math.PI / 6, -Math.PI / 4, Math.PI / 3]
    });
    const res = df
        .withColumns($df.col("val").cot().mean().over(["g1", "g2"]).alias("m"))
        .toDicts() as any[];

    const expectedA1 = (1 + 1 / Math.sqrt(3)) / 2;
    assertApproxEqual(res[0].m, expectedA1, 1e-12, "over [A, 1] row 0");
    assertApproxEqual(res[1].m, Math.sqrt(3), 1e-12, "over [A, 2] row 1");
    assertApproxEqual(res[2].m, -1, 1e-12, "over [B, 1] row 2");
    assertApproxEqual(res[3].m, expectedA1, 1e-12, "over [A, 1] row 3");
});

/** 43. withColumns() overwrite and filter() directly on cot() */
test("43. withColumns() overwrite and filter() directly on cot()", () => {
    const df = $df.dataFrame({ val: [Math.PI / 4, -Math.PI / 4, 0, Math.PI / 6] });
    const overwritten = df.withColumns($df.col("val").cot()).toDicts() as any[];
    assertApproxEqual(overwritten[0].val, 1, 1e-12, "withColumns overwrite row 0");
    assertApproxEqual(overwritten[1].val, -1, 1e-12, "withColumns overwrite row 1");
    assert(Object.is(overwritten[2].val, null), "withColumns overwrite row 2");

    const filtered = df.filter($df.col("val").cot().gt(0)).toDicts() as any[];
    assertEqual(filtered.length, 2, "filter on cot() > 0 length");
    assertApproxEqual(filtered[0].val, Math.PI / 4, 1e-12, "filter row 0");
    assertApproxEqual(filtered[1].val, Math.PI / 6, 1e-12, "filter row 1");
});

/** 44. Chaining (.cot().cot(), .add(1).cot(), .cot().mul(2)) and multiple .cot() in one select */
test("44. Chaining (.cot().cot(), .add(1).cot(), .cot().mul(2)) and multiple .cot() in one select", () => {
    const df = $df.dataFrame({ a: [Math.PI / 4], b: [-Math.PI / 4] });
    const res = df.select([
        $df.col("a").cot().cot().alias("doubleCot"),
        $df.col("a").add(1).cot().alias("addCot"),
        $df.col("a").cot().mul(2).alias("cotMul"),
        $df.col("b").cot().alias("bCot")
    ]).toDicts() as any[];

    assertApproxEqual(res[0].doubleCot, 1 / Math.tan(1), 1e-12, "cot().cot()");
    assertApproxEqual(res[0].addCot, 1 / Math.tan(Math.PI / 4 + 1), 1e-12, "add(1).cot()");
    assertApproxEqual(res[0].cotMul, 2, 1e-12, "cot().mul(2)");
    assertApproxEqual(res[0].bCot, -1, 1e-12, "second cot() in select");
});

/** 45. Cross-DF dtype reuse: 0-row -> pole (0) -> Float64Array -> all-null -> [-pi/4] -> 0-row */
test("45. Cross-DF dtype reuse: 0-row -> pole (0) -> Float64Array -> all-null -> [-pi/4] -> 0-row", () => {
    const expr = $df.col("val").cot().alias("c");
    const dfs = [
        $df.dataFrame({ val: [] as number[] }),
        $df.dataFrame({ val: [0] }),
        $df.dataFrame({ val: new Float64Array([Math.PI / 4]) }),
        $df.dataFrame({ val: [null, null] }),
        $df.dataFrame({ val: [-Math.PI / 4] }),
        $df.dataFrame({ val: [] as number[] })
    ];

    const out0 = dfs[0].select([expr]);
    assertEqual(out0.height, 0, "reuse step 0 height");
    assertEqual(out0.schema.c, DataTypeRegistry.Float64, "reuse step 0 schema");

    const r1 = dfs[1].select([expr]).toDicts() as any[];
    assert(Object.is(r1[0].c, null), "reuse step 1 pole");

    const r2 = dfs[2].select([expr]).toDicts() as any[];
    assertApproxEqual(r2[0].c, 1, 1e-12, "reuse step 2 Float64Array");

    const r3 = dfs[3].select([expr]).toDicts() as any[];
    assert(Object.is(r3[0].c, null) && Object.is(r3[1].c, null), "reuse step 3 all-null");

    const r4 = dfs[4].select([expr]).toDicts() as any[];
    assertApproxEqual(r4[0].c, -1, 1e-12, "reuse step 4 [-pi/4]");

    const out5 = dfs[5].select([expr]);
    assertEqual(out5.height, 0, "reuse step 5 height");
    assertEqual(out5.schema.c, DataTypeRegistry.Float64, "reuse step 5 schema");
});

console.log("columnExpressions/mixins/standardExpr/cot.test.ts passed!");
