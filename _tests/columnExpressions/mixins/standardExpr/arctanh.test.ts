import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Exact domain value arctanh(0) === 0", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctanh(0) should be 0");
});

test("Exact domain value arctanh(-0) === 0", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -0, "arctanh(-0) should be -0");
});

test("Exact domain value arctanh(0.5)", () => {
    const df = $df.dataFrame({ val: [0.5] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atanh(0.5), 1e-12, "arctanh(0.5) failed");
});

test("Exact domain value arctanh(-0.5)", () => {
    const df = $df.dataFrame({ val: [-0.5] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "arctanh(-0.5) failed");
});

test("Boundary arctanh(1) returns Infinity", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, Infinity, "arctanh(1) should be Infinity");
});

test("Boundary arctanh(-1) returns -Infinity", () => {
    const df = $df.dataFrame({ val: [-1] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, -Infinity, "arctanh(-1) should be -Infinity");
});

test("Out-of-domain 1.0001 returns NaN", () => {
    const df = $df.dataFrame({ val: [1.0001] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(1.0001) should be NaN");
});

test("Out-of-domain -1.0001 returns NaN", () => {
    const df = $df.dataFrame({ val: [-1.0001] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(-1.0001) should be NaN");
});

test("Out-of-domain 2 returns NaN", () => {
    const df = $df.dataFrame({ val: [2] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(2) should be NaN");
});

test("Out-of-domain -2 returns NaN", () => {
    const df = $df.dataFrame({ val: [-2] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(-2) should be NaN");
});

test("Out-of-domain Infinity returns NaN", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(Infinity) should be NaN");
});

test("Out-of-domain -Infinity returns NaN", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(-Infinity) should be NaN");
});

test("NaN retains NaN", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(NaN) should be NaN");
});

test("Positive subnormal Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Number.MIN_VALUE, 1e-12, "arctanh(Number.MIN_VALUE) failed");
});

test("Negative subnormal -Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ val: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -Number.MIN_VALUE, 1e-12, "arctanh(-Number.MIN_VALUE) failed");
});

test("Number.MAX_VALUE returns NaN", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "arctanh(Number.MAX_VALUE) should be NaN");
});

test("-Number.MAX_VALUE returns null", () => {
    const df = $df.dataFrame({ val: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(-Number.MAX_VALUE) should be null");
});

test("Non-numeric coercion guard: empty string \"\"", () => {
    const df = $df.dataFrame({ val: ["" as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, 'arctanh("") should be null');
});

test("Non-numeric coercion guard: numeric string \"1\"", () => {
    const df = $df.dataFrame({ val: ["1" as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, 'arctanh("1") should be null');
});

test("Non-numeric coercion guard: boolean true", () => {
    const df = $df.dataFrame({ val: [true as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(true) should be null");
});

test("Non-numeric coercion guard: boolean false", () => {
    const df = $df.dataFrame({ val: [false as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(false) should be null");
});

test("Non-numeric coercion guard: empty array []", () => {
    const df = $df.dataFrame({ val: [[] as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh([]) should be null");
});

test("Non-numeric coercion guard: plain object {}", () => {
    const df = $df.dataFrame({ val: [{} as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh({}) should be null");
});

test("Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame({ val: [new Date("invalid") as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(invalid Date) should be null");
});

test("Null input returns null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(null) should be null");
});

test("Undefined input returns null", () => {
    const df = $df.dataFrame({ val: [undefined as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(undefined) should be null");
});

test("All-null column returns all nulls", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [null, null, null], "All-null column should stay all null");
});

test("Empty 0-row DataFrame returns 0 rows", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 0, "Empty DataFrame should return 0 rows");
});

test("Float64Array input and buffer immutability", () => {
    const src = new Float64Array([-0.5, 0, 0.5, 1]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "Float64Array arctanh(-0.5) failed");
    assertEqual(res[1].a, 0, "Float64Array arctanh(0) failed");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-12, "Float64Array arctanh(0.5) failed");
    assertEqual(res[3].a, null, "Float64Array arctanh(1) should be null");
    assertEqual(src[0], -0.5, "Float64Array buffer should not be mutated");
    assertEqual(src[3], 1, "Float64Array buffer should not be mutated");
});

test("Float32Array input and buffer immutability", () => {
    const src = new Float32Array([-0.5, 0, 0.5, -1]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-6, "Float32Array arctanh(-0.5) failed");
    assertEqual(res[1].a, 0, "Float32Array arctanh(0) failed");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-6, "Float32Array arctanh(0.5) failed");
    assertEqual(res[3].a, null, "Float32Array arctanh(-1) should be null");
    assertEqual(src[0], -0.5, "Float32Array buffer should not be mutated");
});

test("Int32Array input and buffer immutability", () => {
    const src = new Int32Array([0, 1, -1, 2]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "Int32Array arctanh(0) failed");
    assertEqual(res[1].a, null, "Int32Array arctanh(1) should be null");
    assertEqual(res[2].a, null, "Int32Array arctanh(-1) should be null");
    assertEqual(res[3].a, null, "Int32Array arctanh(2) should be null");
    assertEqual(src[0], 0, "Int32Array buffer should not be mutated");
});

test("TypedArray subarray with non-zero byteOffset", () => {
    const backing = new Float64Array([99, -0.5, 0, 0.5, 88]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "Subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 3, "Subarray length should be 3");
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "Subarray arctanh(-0.5) failed");
    assertEqual(res[1].a, 0, "Subarray arctanh(0) failed");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-12, "Subarray arctanh(0.5) failed");
    assertEqual(backing[1], -0.5, "Backing buffer should not be mutated");
});

test("Output schema dtype check", () => {
    const df = $df.dataFrame({ val: [-0.5, 0, 0.5] });
    const out = df.select([$df.col("val").arctanh().alias("a")]);
    assertEqual(String(out.schema.a?.name), "Float64", "arctanh output schema dtype should be Float64");
});

test("Works with $df.lit() (scalar lit returns 1 row)", () => {
    const df = $df.dataFrame({ x: [1, 2, 3] });
    const res = df.select([$df.lit(0.5).arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 1, "lit(0.5).arctanh() in select returns 1 row");
    assertApproxEqual(res[0].a, Math.atanh(0.5), 1e-12, "lit(0.5).arctanh() row 0 failed");
});

test("Sliced DataFrame df.slice(1, 3)", () => {
    const df = $df.dataFrame({ val: [2, -0.5, 0, 0.5, -2] });
    const res = df.slice(1, 3).select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice(1, 3) should have 2 rows");
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "slice row 0 arctanh(-0.5) failed");
    assertEqual(res[1].a, 0, "slice row 1 arctanh(0) failed");
});

test("Empty slice and empty filter", () => {
    const df = $df.dataFrame({ val: [-0.5, 0, 0.5] });
    const resSlice = df.slice(2, 2).select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(resSlice.length, 0, "Empty slice should return 0 rows");
    const resFilter = df.filter($df.col("val").gt(100)).select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(resFilter.length, 0, "Empty filter should return 0 rows");
});

test("Discriminating groupBy().agg() sorted by group key", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        val: [0.5, 0, 0.25, 0]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("val").arctanh().mean().alias("m"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 2, "Should have 2 groups");
    assertEqual(res[0].g, "a", "First group should be a");
    assertEqual(res[0].m, 0, "Group a mean arctanh should be 0");
    assertEqual(res[1].g, "b", "Second group should be b");
    assertApproxEqual(res[1].m, (Math.atanh(0.5) + Math.atanh(0.25)) / 2, 1e-12, "Group b mean arctanh failed");
});

test("Window expression with .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "b", "b"],
        val: [-0.5, 0, 0.5, 0.25]
    });
    const res = df.withColumns($df.col("val").arctanh().over("g").alias("a")).toDicts() as any[];
    assertEqual(res.length, 4, "over() should preserve row count");
    assertApproxEqual(res[0].a, Math.atanh(-0.5), 1e-12, "over() row 0 failed");
    assertEqual(res[1].a, 0, "over() row 1 failed");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-12, "over() row 2 failed");
    assertApproxEqual(res[3].a, Math.atanh(0.25), 1e-12, "over() row 3 failed");
});

test("Nested array evaluation with arr.eval() (inner nulls, empty array, outer null)", () => {
    const df = $df.dataFrame({ val: [[-0.5, 0, 1, null], [], null] });
    const res = df.select([$df.col("val").arr.eval($df.element().arctanh()).alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a[0], Math.atanh(-0.5), 1e-12, "arr.eval arctanh(-0.5) failed");
    assertEqual(res[0].a[1], 0, "arr.eval arctanh(0) failed");
    assertEqual(res[0].a[2], null, "arr.eval arctanh(1) should be null");
    assertEqual(res[0].a[3], null, "arr.eval arctanh(null) should be null");
    assertDeepEqual(res[1].a, [], "Empty array should stay []");
    assertEqual(res[2].a, null, "Outer null array should stay null");
});

test("Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").arctanh().alias("a");
    const df1 = $df.dataFrame({ val: [0, 0.5] });
    const df2 = $df.dataFrame({ val: [-0.5, 1] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].a, 0, "Reuse on df1 failed");
    assertApproxEqual(r2[0].a, Math.atanh(-0.5), 1e-12, "Reuse on df2 failed");
    assertEqual(r2[1].a, null, "Reuse on df2 boundary failed");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [0, 0.5] });
    let errMsg = "";
    try {
        df.select([$df.col("missing").arctanh()]);
    } catch (e: any) {
        errMsg = String(e?.message ?? e);
    }
    assert(errMsg.length > 0 && errMsg.includes("missing"), "Expected missing column in arctanh() to throw with column name");
});

test("Large 10k-row DataFrame", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = ((i / n) - 0.5) * 1.9;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, n, "10k-row result length mismatch");
    assertApproxEqual(res[0].a, Math.atanh(vals[0]), 1e-12, "10k-row index 0 failed");
    assertApproxEqual(res[n - 1].a, Math.atanh(vals[n - 1]), 1e-12, "10k-row last index failed");
});

test("Round-trip identity tanh(arctanh(x)) === x", () => {
    const df = $df.dataFrame({ val: [-0.5, 0, 0.5] });
    const res = df.select([$df.col("val").arctanh().tanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[0].a, -0.5, 1e-12, "tanh(arctanh(-0.5)) failed");
    assertEqual(res[1].a, 0, "tanh(arctanh(0)) failed");
    assertApproxEqual(res[2].a, 0.5, 1e-12, "tanh(arctanh(0.5)) failed");
});

test("Odd symmetry arctanh(-x) === -arctanh(x)", () => {
    const df = $df.dataFrame({ val: [0.5, -0.5] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertApproxEqual(res[1].a, -res[0].a, 1e-12, "arctanh(-0.5) should equal -arctanh(0.5)");
});

test("Sparse JS array input", () => {
    // eslint-disable-next-line no-sparse-arrays
    const df = $df.dataFrame({ val: [0, , 0.5] as any[] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res.length, 3, "Sparse array length should be 3");
    assertEqual(res[0].a, 0, "Sparse array index 0 failed");
    assertEqual(res[1].a, null, "Sparse array hole should be null");
    assertApproxEqual(res[2].a, Math.atanh(0.5), 1e-12, "Sparse array index 2 failed");
});

test("BigInt input coerces to number before calling Math.atanh", () => {
    const df = $df.dataFrame({ val: [0n, 1n] as any[] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctanh(0n) should be 0");
    assertEqual(res[1].a, null, "arctanh(1n) should be null (out of domain)");
});

test("BigInt64Array input coerces to number before calling Math.atanh", () => {
    const df = $df.dataFrame({ val: new BigInt64Array([-1n, 0n, 1n]) as any });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh(-1n) should be null (out of domain)");
    assertEqual(res[1].a, 0, "arctanh(0n) should be 0");
    assertEqual(res[2].a, null, "arctanh(1n) should be null (out of domain)");
});

test("BigUint64Array input coerces to number before calling Math.atanh", () => {
    const df = $df.dataFrame({ val: new BigUint64Array([0n, 1n, 2n]) as any });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, 0, "arctanh(0n) should be 0");
    assertEqual(res[1].a, null, "arctanh(1n) should be null (out of domain)");
    assertEqual(res[2].a, null, "arctanh(2n) should be null (out of domain)");
});

test("ObjectType coercion trap: single-element array [1]", () => {
    const df = $df.dataFrame({ val: [[1] as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh([1]) should be null");
});

test("ObjectType coercion trap: object with valueOf() => 1", () => {
    const df = $df.dataFrame({ val: [{ valueOf: () => 1 } as any] });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assertEqual(res[0].a, null, "arctanh({ valueOf: () => 1 }) should be null");
});

test("Float32Array special values (NaN, Infinity, -Infinity, -0)", () => {
    const src = new Float32Array([NaN, Infinity, -Infinity, -0]);
    const df = $df.dataFrame({ val: src });
    const res = df.select([$df.col("val").arctanh().alias("a")]).toDicts() as any[];
    assert(Number.isNaN(res[0].a), "Float32Array arctanh(NaN) should be NaN");
    assertEqual(res[1].a, null, "Float32Array arctanh(Infinity) should be null");
    assertEqual(res[2].a, null, "Float32Array arctanh(-Infinity) should be null");
    assertEqual(res[3].a, -0, "Float32Array arctanh(-0) should be -0");
});

test("Multiple arctanh() calls in one select", () => {
    const df = $df.dataFrame({ x: [0, 0.5], y: [-0.5, 0.25] });
    const res = df.select([
        $df.col("x").arctanh().alias("ax"),
        $df.col("y").arctanh().alias("ay"),
    ]).toDicts() as any[];
    assertEqual(res[0].ax, 0, "Multi-select ax[0] failed");
    assertApproxEqual(res[0].ay, Math.atanh(-0.5), 1e-12, "Multi-select ay[0] failed");
    assertApproxEqual(res[1].ax, Math.atanh(0.5), 1e-12, "Multi-select ax[1] failed");
    assertApproxEqual(res[1].ay, Math.atanh(0.25), 1e-12, "Multi-select ay[1] failed");
});

test("0-row groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").arctanh().mean().alias("m")).toDicts() as any[];
    assertEqual(res.length, 0, "0-row groupBy().agg() should return 0 rows");
});
