import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cos.test.ts...");

/** 1. Standard angles and values */
test("1. Standard angles and values", () => {
    const df = $df.dataFrame({
        val: [0, Math.PI / 6, Math.PI / 4, Math.PI / 3, Math.PI / 2, Math.PI, 2 * Math.PI, -5.5, 4.88]
    });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 1, 1e-12, "cos(0) should be 1");
    assertApproxEqual(res[1].c, Math.sqrt(3) / 2, 1e-12, "cos(pi/6)");
    assertApproxEqual(res[2].c, Math.SQRT1_2, 1e-12, "cos(pi/4)");
    assertApproxEqual(res[3].c, 0.5, 1e-12, "cos(pi/3)");
    assertApproxEqual(res[4].c, Math.cos(Math.PI / 2), 1e-12, "cos(pi/2)");
    assertApproxEqual(res[5].c, -1, 1e-12, "cos(pi) should be -1");
    assertApproxEqual(res[6].c, 1, 1e-12, "cos(2*pi) should be 1");
    assertApproxEqual(res[7].c, Math.cos(-5.5), 1e-12, "cos(-5.5)");
    assertApproxEqual(res[8].c, Math.cos(4.88), 1e-12, "cos(4.88)");
});

/** 2. Even-function symmetry: cos(-x) === cos(x) */
test("2. Even-function symmetry: cos(-x) === cos(x)", () => {
    const xs = [0.1, 0.7, 1.2345, Math.PI / 3, Math.PI, 10.5, -3.2];
    const df = $df.dataFrame({ pos: xs, neg: xs.map(x => -x) });
    const res = df.select([
        $df.col("pos").cos().alias("cp"),
        $df.col("neg").cos().alias("cn")
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertEqual(res[i].cp, res[i].cn, `cos(-x) === cos(x) at index ${i}`);
    }
});

/** 3. Zero and negative zero */
test("3. Zero and negative zero", () => {
    const df = $df.dataFrame({ val: [0, -0] });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, 1), `cos(0) should be 1, got ${res[0].c}`);
    assert(Object.is(res[1].c, 1), `cos(-0) should be 1, got ${res[1].c}`);
});

/** 4. NaN, Infinity, -Infinity */
test("4. NaN, Infinity, -Infinity", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity] });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assert(Number.isNaN(res[0].c), `cos(NaN) should be NaN, got ${res[0].c}`);
    assert(Number.isNaN(res[1].c), `cos(Infinity) should be NaN, got ${res[1].c}`);
    assert(Number.isNaN(res[2].c), `cos(-Infinity) should be NaN, got ${res[2].c}`);
});

/** 5. Subnormal value (Number.MIN_VALUE) */
test("5. Subnormal value (Number.MIN_VALUE)", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, -Number.MIN_VALUE] });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "cos(Number.MIN_VALUE) should be 1");
    assertEqual(res[1].c, 1, "cos(-Number.MIN_VALUE) should be 1");
});

/** 6. null and undefined inputs */
test("6. null and undefined inputs", () => {
    const df = $df.dataFrame({ val: [0, null, undefined, 1] });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "cos(0) should be 1");
    assertEqual(res[1].c, null, "cos(null) should be null");
    assertEqual(res[2].c, null, "cos(undefined) should be null");
    assertApproxEqual(res[3].c, Math.cos(1), 1e-12, "cos(1)");
});

/** 7. All-null column */
test("7. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [null, null, null], "all-null column should yield all nulls");
});

/** 8. Non-numeric coercion guards */
test("8. Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "0", "-42", false, true, new Date("invalid"), {}, [], null] });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `cos coercion guard ${i} should be null, got ${res[i].c}`);
    }
});

/** 9. BigInt input coerces to number before calling Math.cos */
test("9. BigInt input coerces to number before calling Math.cos", () => {
    const df = $df.dataFrame({ val: [0n, 1n, -1n, null] });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "cos(0n)");
    assertApproxEqual(res[1].c, Math.cos(1), 1e-12, "cos(1n)");
    assertApproxEqual(res[2].c, Math.cos(-1), 1e-12, "cos(-1n)");
    assertEqual(res[3].c, null, "cos(null)");
});

/** 10. TypedArray inputs (Int32Array, Float64Array, Float32Array) */
test("10. TypedArray inputs (Int32Array, Float64Array, Float32Array)", () => {
    const i32 = new Int32Array([0, 1, -2]);
    const f64 = new Float64Array([0, 1, Math.PI]);
    const f32 = new Float32Array([0, 0.5, -0.5]);
    const df = $df.dataFrame({ i32, f64, f32 });
    const res = df.select([
        $df.col("i32").cos().alias("c_i32"),
        $df.col("f64").cos().alias("c_f64"),
        $df.col("f32").cos().alias("c_f32")
    ]).toDicts() as any[];
    assertEqual(res[0].c_i32, 1, "Int32Array cos(0)");
    assertApproxEqual(res[1].c_i32, Math.cos(1), 1e-12, "Int32Array cos(1)");
    assertApproxEqual(res[2].c_i32, Math.cos(-2), 1e-12, "Int32Array cos(-2)");
    assertEqual(res[0].c_f64, 1, "Float64Array cos(0)");
    assertApproxEqual(res[1].c_f64, Math.cos(1), 1e-12, "Float64Array cos(1)");
    assertApproxEqual(res[2].c_f64, -1, 1e-12, "Float64Array cos(pi)");
    assertEqual(res[0].c_f32, 1, "Float32Array cos(0)");
    assertApproxEqual(res[1].c_f32, Math.cos(0.5), 1e-6, "Float32Array cos(0.5)");
    assertApproxEqual(res[2].c_f32, Math.cos(-0.5), 1e-6, "Float32Array cos(-0.5)");
});

/** 11. TypedArray subarray with non-zero byteOffset */
test("11. TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([99, 0, 1, Math.PI, 42]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 3, "subarray length should be 3");
    assertEqual(res[0].c, 1, "subarray cos(0)");
    assertApproxEqual(res[1].c, Math.cos(1), 1e-12, "subarray cos(1)");
    assertApproxEqual(res[2].c, -1, 1e-12, "subarray cos(pi)");
    assertDeepEqual(Array.from(backing), [99, 0, 1, Math.PI, 42], "subarray backing buffer must not be mutated");
});

/** 12. 0-row DataFrame verifies Float64 schema */
test("12. 0-row DataFrame verifies Float64 schema", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const out = df.select([$df.col("val").cos().alias("c")]);
    assertEqual(out.height, 0, "0-row DataFrame height should be 0");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "0-row cos schema should be Float64");
});

/** 13. 1-row DataFrame */
test("13. 1-row DataFrame", () => {
    const df = $df.dataFrame({ val: [Math.PI / 3] });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 1, "1-row DataFrame length should be 1");
    assertApproxEqual(res[0].c, 0.5, 1e-12, "1-row cos(pi/3)");
});

/** 14. slice() interaction */
test("14. slice() interaction", () => {
    const df = $df.dataFrame({ val: [0, 1, Math.PI, 2 * Math.PI] });
    const res = df.slice(1, 3).select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) length should be 2");
    assertApproxEqual(res[0].c, Math.cos(1), 1e-12, "sliced row 0 cos(1)");
    assertApproxEqual(res[1].c, -1, 1e-12, "sliced row 1 cos(pi)");
});

/** 15. Empty filter() interaction */
test("15. Empty filter() interaction", () => {
    const df = $df.dataFrame({ val: [0, 1, 2] });
    const out = df.filter($df.col("val").gt(100)).select([$df.col("val").cos().alias("c")]);
    assertEqual(out.height, 0, "empty filter height should be 0");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "empty filter cos schema should be Float64");
});

/** 16. Interleaved groupBy().agg() */
test("16. Interleaved groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], val: [0, Math.PI, 0, 0] });
    const res = df.groupBy("g").agg($df.col("val").cos().sum().alias("s")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy should have 2 groups");
    assertEqual(res[0].g, "a", "first group sorted should be a");
    assertApproxEqual(res[0].s, 0, 1e-12, "group a sum cos(pi)+cos(0)=0");
    assertEqual(res[1].g, "b", "second group sorted should be b");
    assertApproxEqual(res[1].s, 2, 1e-12, "group b sum cos(0)+cos(0)=2");
});

/** 17. Interleaved and null-key .over("g") */
test("17. Interleaved and null-key .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["b", null, "a", "b", null], val: [0, 1, Math.PI, 0, 1] });
    const res = df.select([
        $df.col("g"),
        $df.col("val").cos().sum().over("g").alias("win")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].win, 2, 1e-12, "group b window sum");
    assertApproxEqual(res[1].win, 2 * Math.cos(1), 1e-12, "null group window sum");
    assertApproxEqual(res[2].win, -1, 1e-12, "group a window sum");
    assertApproxEqual(res[3].win, 2, 1e-12, "group b window sum row 3");
    assertApproxEqual(res[4].win, 2 * Math.cos(1), 1e-12, "null group window sum row 4");
});

/** 18. Nested array evaluation with arr.eval() */
test("18. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 1], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().cos()).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c[0], 1, "arr.eval cos(0)");
    assertApproxEqual(res[0].c[1], Math.cos(1), 1e-12, "arr.eval cos(1)");
    assert(Array.isArray(res[1].c) && res[1].c.length === 0, "arr.eval empty array");
    assertEqual(res[2].c, null, "arr.eval null");
});

/** 19. Literal input via $df.lit() */
test("19. Literal input via $df.lit()", () => {
    const df = $df.dataFrame({ a: [10, 20] });
    const res = df.select([$df.lit(Math.PI).cos().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(pi).cos() in select() returns 1 row");
    assertApproxEqual(res[0].c, -1, 1e-12, "lit(pi).cos() row 0");
});

/** 20. Default unaliased column name */
test("20. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [0] });
    const out = df.select([$df.col("val").cos()]);
    assertDeepEqual(out.columns, ["val"], "default unaliased column names should be ['val']");
    assertEqual((out.toDicts() as any[])[0].val, 1, "default unaliased cos(0) should be 1");
});

/** 21. Missing column throws error citing "missing" */
test("21. Missing column throws error citing \"missing\"", () => {
    const df = $df.dataFrame({ val: [0] });
    let msg = "";
    try {
        df.select([$df.col("missing").cos()]);
    } catch (err: any) {
        msg = String(err?.message ?? err);
    }
    assert(msg.includes("missing"), `expected error citing 'missing', got: ${msg}`);
});

/** 22. Cross-DataFrame expression reuse */
test("22. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").cos().alias("c");
    const df1 = $df.dataFrame({ val: [0] });
    const df2 = $df.dataFrame({ val: [Math.PI] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].c, 1, "reused expr on df1");
    assertApproxEqual(r2[0].c, -1, 1e-12, "reused expr on df2");
});

/** 23. Source immutability */
test("23. Source immutability", () => {
    const typed = new Float64Array([0, 1, Math.PI]);
    const plain = [0, 1, Math.PI];
    const df = $df.dataFrame({ typed, plain });
    const out = df.select([
        $df.col("typed").cos().alias("c_typed"),
        $df.col("plain").cos().alias("c_plain")
    ]).toDicts() as any[];
    assertEqual(out[0].c_typed, 1, "materialized typed cos(0)");
    assertEqual(out[0].c_plain, 1, "materialized plain cos(0)");
    assertEqual(typed[0], 0, "source Float64Array[0] unchanged");
    assertEqual(typed[1], 1, "source Float64Array[1] unchanged");
    assertEqual(typed[2], Math.PI, "source Float64Array[2] unchanged");
    assertDeepEqual(plain, [0, 1, Math.PI], "source plain JS array unchanged");
    assertEqual((df.toDicts() as any[])[2].typed, Math.PI, "source df typed column unchanged");
    assertEqual((df.toDicts() as any[])[2].plain, Math.PI, "source df plain column unchanged");
});

/** 24. 10,000-row loop correctness */
test("24. 10,000-row loop correctness", () => {
    const n = 10000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = (i - 5000) * 0.01;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "10k row length");
    for (let i = 0; i < n; i++) {
        assertApproxEqual(res[i].c, Math.cos(vals[i]), 1e-12, `10k row ${i}`);
    }
});

/** 25. Large-angle range reduction and extreme magnitudes */
test("25. Large-angle range reduction and extreme magnitudes", () => {
    const vals = [1e6, 1e10, 1e15, Number.MAX_SAFE_INTEGER, Number.MAX_VALUE, -Number.MAX_VALUE];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        const expected = Math.cos(vals[i]);
        assertEqual(res[i].c, expected, `cos(${vals[i]}) should match Math.cos`);
        assert(res[i].c >= -1 && res[i].c <= 1, `cos(${vals[i]}) must be in [-1, 1]`);
    }
});

/** 26. Additional angles and small-angle boundary */
test("26. Additional angles and small-angle boundary", () => {
    const vals = [-Math.PI / 2, 3 * Math.PI / 2, -Math.PI, -2 * Math.PI, 1e-8, 1e-7];
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertApproxEqual(res[i].c, Math.cos(vals[i]), 1e-12, `cos(${vals[i]})`);
    }
    assertEqual(res[4].c, 1, "cos(1e-8) underflows to 1 in IEEE 754");
});

/** 27. Periodicity: cos(x + pi) ≈ -cos(x) and cos(x + 2*pi) ≈ cos(x) */
{
    const xs = [-3.5, -1.2, 0, 0.4, 1.9, 4.7];
    const df = $df.dataFrame({
        x: xs,
        xPlusPi: xs.map(x => x + Math.PI),
        xPlus2Pi: xs.map(x => x + 2 * Math.PI)
    });
    const res = df.select([
        $df.col("x").cos().alias("c0"),
        $df.col("xPlusPi").cos().alias("cPi"),
        $df.col("xPlus2Pi").cos().alias("c2Pi")
    ]).toDicts() as any[];
    for (let i = 0; i < xs.length; i++) {
        assertApproxEqual(res[i].cPi, -res[i].c0, 1e-12, `cos(x+pi) ≈ -cos(x) at ${i}`);
        assertApproxEqual(res[i].c2Pi, res[i].c0, 1e-12, `cos(x+2*pi) ≈ cos(x) at ${i}`);
    }
}

/** 28. Extended coercion guards (Date, valueOf, numeric-like strings, __proto__) */
test("28. Extended coercion guards (Date, valueOf, numeric-like strings, __proto__)", () => {
    const df = $df.dataFrame({
        val: [new Date(0), { valueOf: () => 0 }, "Infinity", "NaN", "1e3", "  0  ", "__proto__"]
    });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].c, null), `extended coercion guard ${i} should be null, got ${res[i].c}`);
    }
});

/** 29. Sparse JS array */
test("29. Sparse JS array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [0, , Math.PI];
    const df = $df.dataFrame({ val: sparse });
    const res = df.select([$df.col("val").cos().alias("c")]).toDicts() as any[];
    assertEqual(res.length, 3, "sparse array length should be 3");
    assertEqual(res[0].c, 1, "sparse[0] cos(0)");
    assert(Object.is(res[1].c, null), `sparse hole should be null, got ${res[1].c}`);
    assertApproxEqual(res[2].c, -1, 1e-12, "sparse[2] cos(pi)");
});

/** 30. Non-finite values and -0 inside Float64Array and Float32Array */
test("30. Non-finite values and -0 inside Float64Array and Float32Array", () => {
    const f64 = new Float64Array([NaN, Infinity, -Infinity, -0]);
    const f32 = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ f64, f32 });
    const res = df.select([
        $df.col("f64").cos().alias("c64"),
        $df.col("f32").cos().alias("c32")
    ]).toDicts() as any[];
    for (let i = 0; i < 3; i++) {
        assert(Number.isNaN(res[i].c64), `f64 non-finite[${i}] should be NaN, got ${res[i].c64}`);
        assert(Number.isNaN(res[i].c32), `f32 non-finite[${i}] should be NaN, got ${res[i].c32}`);
    }
    assert(Object.is(res[3].c64, 1), `f64 cos(-0) should be 1, got ${res[3].c64}`);
    assert(Object.is(res[3].c32, 1), `f32 cos(-0) should be 1, got ${res[3].c32}`);
});

/** 31. $df.lit() edge cases including 0-row DataFrame */
test("31. $df.lit() edge cases including 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([
        $df.lit(0).cos().alias("c0"),
        $df.lit(NaN).cos().alias("cNaN"),
        $df.lit(null).cos().alias("cNull")
    ]).toDicts() as any[];
    assertEqual(res[0].c0, 1, "lit(0).cos()");
    assert(Number.isNaN(res[0].cNaN), `lit(NaN).cos() should be NaN, got ${res[0].cNaN}`);
    assert(Object.is(res[0].cNull, null), `lit(null).cos() should be null, got ${res[0].cNull}`);

    const empty = $df.dataFrame({ a: [] as number[] });
    const emptyOut = empty.select([$df.lit(0).cos().alias("c")]);
    assertEqual(emptyOut.height, 1, "0-row lit().cos() height should be 1");
    assertEqual(emptyOut.schema.c, DataTypeRegistry.Float64, "0-row lit().cos() schema should be Float64");
});

/** 32. Empty slice df.slice(2, 2) and 0-row groupBy */
test("32. Empty slice df.slice(2, 2) and 0-row groupBy", () => {
    const df = $df.dataFrame({ g: ["a", "b", "c"], val: [0, 1, 2] });
    const sliced = df.slice(2, 2).select([$df.col("val").cos().alias("c")]);
    assertEqual(sliced.height, 0, "slice(2, 2) height should be 0");
    assertEqual(sliced.schema.c, DataTypeRegistry.Float64, "slice(2, 2) cos schema should be Float64");

    const empty = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const grouped = empty.groupBy("g").agg($df.col("val").cos().sum().alias("s"));
    assertEqual(grouped.height, 0, "0-row groupBy height should be 0");
});

/** 33. null group key in groupBy("g") and multi-column .over(["g1", "g2"]) */
test("33. null group key in groupBy(\"g\") and multi-column .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, "a"],
        val: [0, Math.PI, 0, 0]
    });
    const gRes = df.groupBy("g").agg($df.col("val").cos().sum().alias("s")).toDicts() as any[];
    assertEqual(gRes.length, 2, "groupBy with null key should produce 2 groups");
    const nullGroup = gRes.find(r => r.g === null);
    const aGroup = gRes.find(r => r.g === "a");
    assertApproxEqual(nullGroup.s, 2, 1e-12, "null group sum cos(0)+cos(0)=2");
    assertApproxEqual(aGroup.s, 0, 1e-12, "a group sum cos(pi)+cos(0)=0");

    const wdf = $df.dataFrame({
        g1: ["x", "x", "x", "y"],
        g2: [1, 2, 1, 1],
        val: [0, Math.PI, 0, 1]
    });
    const wRes = wdf.select([
        $df.col("val").cos().sum().over(["g1", "g2"]).alias("w")
    ]).toDicts() as any[];
    assertApproxEqual(wRes[0].w, 2, 1e-12, "multi-col over (x,1) row 0");
    assertApproxEqual(wRes[1].w, -1, 1e-12, "multi-col over (x,2) row 1");
    assertApproxEqual(wRes[2].w, 2, 1e-12, "multi-col over (x,1) row 2");
    assertApproxEqual(wRes[3].w, Math.cos(1), 1e-12, "multi-col over (y,1) row 3");
});

/** 34. arr.eval() with inner null, undefined, NaN, Infinity, -Infinity, and strings */
test("34. arr.eval() with inner null, undefined, NaN, Infinity, -Infinity, and strings", () => {
    const df = $df.dataFrame({
        num: [[null, undefined, NaN, Infinity, -Infinity, 0]],
        str: [["0", "1"]]
    });
    const res = df.select([
        $df.col("num").arr.eval($df.element().cos()).alias("cn"),
        $df.col("str").arr.eval($df.element().cos()).alias("cs")
    ]).toDicts() as any[];
    const inner = res[0].cn;
    assert(Object.is(inner[0], null), `arr.eval inner null should be null, got ${inner[0]}`);
    assert(Object.is(inner[1], null), `arr.eval inner undefined should be null, got ${inner[1]}`);
    assert(Number.isNaN(inner[2]), `arr.eval inner NaN should be NaN, got ${inner[2]}`);
    assert(Number.isNaN(inner[3]), `arr.eval inner Infinity should be NaN, got ${inner[3]}`);
    assert(Number.isNaN(inner[4]), `arr.eval inner -Infinity should be NaN, got ${inner[4]}`);
    assertEqual(inner[5], 1, "arr.eval inner 0 should be 1");
    assert(Object.is(res[0].cs[0], null), `arr.eval inner "0" should be null, got ${res[0].cs[0]}`);
    assert(Object.is(res[0].cs[1], null), `arr.eval inner "1" should be null, got ${res[0].cs[1]}`);
});

/** 35. withColumns() overwrite and filter() directly on cos() result */
test("35. withColumns() overwrite and filter() directly on cos() result", () => {
    const df = $df.dataFrame({ val: [0, Math.PI, Math.PI / 2] });
    const overwritten = df.withColumns([$df.col("val").cos()]).toDicts() as any[];
    assertEqual(overwritten[0].val, 1, "withColumns overwrite row 0");
    assertApproxEqual(overwritten[1].val, -1, 1e-12, "withColumns overwrite row 1");
    assertApproxEqual(overwritten[2].val, 0, 1e-12, "withColumns overwrite row 2");

    const filtered = df.filter($df.col("val").cos().gt(0.5)).toDicts() as any[];
    assertEqual(filtered.length, 1, "filter on cos(val) > 0.5 should keep 1 row");
    assertEqual(filtered[0].val, 0, "kept row should have val=0");
});

/** 36. Chaining and multiple cos() in one select */
test("36. Chaining and multiple cos() in one select", () => {
    const df = $df.dataFrame({ a: [0, 1], b: [Math.PI, 2] });
    const res = df.select([
        $df.col("a").cos().cos().alias("cc"),
        $df.col("a").add(1).cos().alias("ac"),
        $df.col("a").cos().mul(2).alias("cm"),
        $df.col("b").cos().alias("bc")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].cc, Math.cos(1), 1e-12, "cos(cos(0))");
    assertApproxEqual(res[1].cc, Math.cos(Math.cos(1)), 1e-12, "cos(cos(1))");
    assertApproxEqual(res[0].ac, Math.cos(1), 1e-12, "cos(0+1)");
    assertApproxEqual(res[1].ac, Math.cos(2), 1e-12, "cos(1+1)");
    assertEqual(res[0].cm, 2, "cos(0)*2");
    assertApproxEqual(res[1].cm, Math.cos(1) * 2, 1e-12, "cos(1)*2");
    assertApproxEqual(res[0].bc, -1, 1e-12, "cos(pi)");
    assertApproxEqual(res[1].bc, Math.cos(2), 1e-12, "cos(2)");
});

/** 37. Cross-DF dtype reuse: 0-row -> Int32Array -> Float64Array -> all-null -> 0-row */
test("37. Cross-DF dtype reuse: 0-row -> Int32Array -> Float64Array -> all-null -> 0-row", () => {
    const expr = $df.col("val").cos().alias("c");

    const r0 = $df.dataFrame({ val: [] as number[] }).select([expr]);
    assertEqual(r0.height, 0, "step 1: 0-row height");
    assertEqual(r0.schema.c, DataTypeRegistry.Float64, "step 1: 0-row schema Float64");

    const r1 = $df.dataFrame({ val: new Int32Array([0, 1]) }).select([expr]).toDicts() as any[];
    assertEqual(r1[0].c, 1, "step 2: Int32Array cos(0)");
    assertApproxEqual(r1[1].c, Math.cos(1), 1e-12, "step 2: Int32Array cos(1)");

    const r2 = $df.dataFrame({ val: new Float64Array([Math.PI]) }).select([expr]).toDicts() as any[];
    assertApproxEqual(r2[0].c, -1, 1e-12, "step 3: Float64Array cos(pi)");

    const r3 = $df.dataFrame({ val: [null, null] }).select([expr]).toDicts() as any[];
    assert(Object.is(r3[0].c, null) && Object.is(r3[1].c, null), "step 4: all-null");

    const r4 = $df.dataFrame({ val: [] as number[] }).select([expr]);
    assertEqual(r4.height, 0, "step 5: final 0-row height");
    assertEqual(r4.schema.c, DataTypeRegistry.Float64, "step 5: final 0-row schema Float64");
});

console.log("cos.test.ts passed!");
