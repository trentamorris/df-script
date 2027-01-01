import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("Positive fraction", () => {
    const df = $df.dataFrame({ v: [4.88] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 5, "ceil(4.88) should be 5");
});

test("Negative fraction", () => {
    const df = $df.dataFrame({ v: [-5.5] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -5, "ceil(-5.5) should be -5");
});

test("Exact positive integer", () => {
    const df = $df.dataFrame({ v: [7] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 7, "ceil(7) should be 7");
});

test("Exact negative integer", () => {
    const df = $df.dataFrame({ v: [-7] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -7, "ceil(-7) should be -7");
});

test("Positive zero preserves +0", () => {
    const df = $df.dataFrame({ v: [0] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, 0), `ceil(0) should be +0, got ${res[0].c}`);
});

test("Negative zero preserves -0", () => {
    const df = $df.dataFrame({ v: [-0] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-0) should be -0, got ${res[0].c}`);
});

test("Negative fraction between -1 and 0 returns -0", () => {
    const df = $df.dataFrame({ v: [-0.5] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-0.5) should be -0, got ${res[0].c}`);
});

test("Small positive fraction 0.0001", () => {
    const df = $df.dataFrame({ v: [0.0001] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(0.0001) should be 1");
});

test("Small negative fraction -0.0001 returns -0", () => {
    const df = $df.dataFrame({ v: [-0.0001] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-0.0001) should be -0, got ${res[0].c}`);
});

test("Large positive float 1e20", () => {
    const df = $df.dataFrame({ v: [1e20] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1e20, "ceil(1e20) should be 1e20");
});

test("Large negative float -1e20", () => {
    const df = $df.dataFrame({ v: [-1e20] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -1e20, "ceil(-1e20) should be -1e20");
});

test("Number.MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ v: [Number.MAX_SAFE_INTEGER] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Number.MAX_SAFE_INTEGER, "ceil(MAX_SAFE_INTEGER) should be unchanged");
});

test("Number.MIN_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ v: [Number.MIN_SAFE_INTEGER] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Number.MIN_SAFE_INTEGER, "ceil(MIN_SAFE_INTEGER) should be unchanged");
});

test("Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ v: [Number.MAX_VALUE] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Number.MAX_VALUE, "ceil(MAX_VALUE) should be unchanged");
});

test("-Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ v: [-Number.MAX_VALUE] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -Number.MAX_VALUE, "ceil(-MAX_VALUE) should be unchanged");
});

test("Positive subnormal Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ v: [Number.MIN_VALUE] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(Number.MIN_VALUE) should be 1");
});

test("Negative subnormal -Number.MIN_VALUE returns -0", () => {
    const df = $df.dataFrame({ v: [-Number.MIN_VALUE] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-Number.MIN_VALUE) should be -0, got ${res[0].c}`);
});

test("NaN propagates as NaN", () => {
    const df = $df.dataFrame({ v: [NaN] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Number.isNaN(res[0].c), `ceil(NaN) should be NaN, got ${res[0].c}`);
});

test("+Infinity propagates as +Infinity", () => {
    const df = $df.dataFrame({ v: [Infinity] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Infinity, "ceil(Infinity) should be Infinity");
});

test("-Infinity propagates as -Infinity", () => {
    const df = $df.dataFrame({ v: [-Infinity] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -Infinity, "ceil(-Infinity) should be -Infinity");
});

test("null returns null", () => {
    const df = $df.dataFrame({ v: [null] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(null) should be null");
});

test("undefined returns null", () => {
    const df = $df.dataFrame({ v: [undefined] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(undefined) should be null");
});

test("All-null column", () => {
    const df = $df.dataFrame({ v: [null, null, null] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [null, null, null], "all-null column should stay all null");
});

test("Zero-row DataFrame", () => {
    const df = $df.dataFrame({ v: [] as number[] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts();
    assertEqual(res.length, 0, "0-row DF should remain empty");
});

test("Non-numeric coercion guard: empty string", () => {
    const df = $df.dataFrame({ v: [""] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, 'ceil("") should be null');
});

test("Non-numeric coercion guard: numeric string", () => {
    const df = $df.dataFrame({ v: ["1.5"] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, 'ceil("1.5") should be null');
});

test("Non-numeric coercion guard: boolean true", () => {
    const df = $df.dataFrame({ v: [true] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(true) should be null");
});

test("Non-numeric coercion guard: boolean false", () => {
    const df = $df.dataFrame({ v: [false] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(false) should be null");
});

test("Non-numeric coercion guard: array", () => {
    const df = $df.dataFrame({ v: [[]] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil([]) should be null");
});

test("Non-numeric coercion guard: plain object", () => {
    const df = $df.dataFrame({ v: [{}] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil({}) should be null");
});

test("Non-numeric coercion guard: object with valueOf", () => {
    const df = $df.dataFrame({ v: [{ valueOf: () => 1.5 }] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil({ valueOf: () => 1.5 }) should be null");
});

test("Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame({ v: [new Date("invalid")] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "ceil(invalid Date) should be null");
});

test("Valid Date input", () => {
    const d = new Date(1000.2);
    const df = $df.dataFrame({ v: [d] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(res[0].c === null || res[0].c === Math.ceil(d.getTime()), `unexpected Date ceil result: ${res[0].c}`);
});

test("BigInt input coerces to number before calling Math.ceil", () => {
    const df = $df.dataFrame({ v: [5n, -5n] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 5, "ceil(5n) should be 5");
    assertEqual(res[1].c, -5, "ceil(-5n) should be -5");
});

test("BigInt64Array input coerces to number before calling Math.ceil", () => {
    const arr = new BigInt64Array([3n, -3n]);
    const df = $df.dataFrame({ v: arr });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 3, "ceil(3n) should be 3");
    assertEqual(res[1].c, -3, "ceil(-3n) should be -3");
});

test("BigUint64Array input coerces to number before calling Math.ceil", () => {
    const arr = new BigUint64Array([0n, 4n]);
    const df = $df.dataFrame({ v: arr });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 0, "ceil(0n) should be 0");
    assertEqual(res[1].c, 4, "ceil(4n) should be 4");
});

test("Sparse JS array", () => {
    const sparse = new Array(3);
    sparse[0] = 1.2;
    sparse[2] = -2.8;
    const df = $df.dataFrame({ v: sparse });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 2, "sparse[0] should be 2");
    assertEqual(res[1].c, null, "sparse hole should be null");
    assertEqual(res[2].c, -2, "sparse[2] should be -2");
});

test("Float64Array input", () => {
    const f64 = new Float64Array([1.2, -3.7, 0]);
    const df = $df.dataFrame({ v: f64 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2, -3, 0], "Float64Array ceil mismatch");
});

test("Float32Array with specials", () => {
    const f32 = new Float32Array([1.5, -0.5, NaN, Infinity, -Infinity]);
    const df = $df.dataFrame({ v: f32 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 2, "f32 1.5 -> 2");
    assert(Object.is(res[1].c, -0), "f32 -0.5 -> -0");
    assert(Number.isNaN(res[2].c), "f32 NaN -> NaN");
    assertEqual(res[3].c, Infinity, "f32 Infinity -> Infinity");
    assertEqual(res[4].c, -Infinity, "f32 -Infinity -> -Infinity");
});

test("Int32Array input", () => {
    const i32 = new Int32Array([4, -5, 0]);
    const df = $df.dataFrame({ v: i32 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [4, -5, 0], "Int32Array ceil mismatch");
});

test("Int8Array input", () => {
    const i8 = new Int8Array([-128, 0, 127]);
    const df = $df.dataFrame({ v: i8 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [-128, 0, 127], "Int8Array ceil mismatch");
});

test("Non-zero byteOffset subarray and buffer immutability", () => {
    const raw = new Float64Array([99.1, 1.2, -3.7, 88.9]);
    const sub = raw.subarray(1, 3);
    const df = $df.dataFrame({ v: sub });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2, -3], "subarray ceil mismatch");
    assertDeepEqual([raw[0], raw[1], raw[2], raw[3]], [99.1, 1.2, -3.7, 88.9], "source buffer must not mutate");
});

test("Schema dtype check", () => {
    const df = $df.dataFrame({ v: [1.2, 3.4] });
    const out = df.select([$df.col("v").ceil().alias("c")]);
    assert(String(out.schema.c.name).length > 0, "schema dtype name should be present");
});

test("Default unaliased column name", () => {
    const df = $df.dataFrame({ v: [1.2] });
    const out = df.select([$df.col("v").ceil()]);
    assertEqual(out.columns.length, 1, "should have 1 column");
    assertEqual(out.columns[0], "v", "unaliased ceil should keep column name 'v'");
});

test("$df.lit() usage", () => {
    const df = $df.dataFrame({ v: [1, 2] });
    const res = df.select([$df.lit(2.3).ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [3], "lit(2.3).ceil() should be [3]");
});

test("df.slice(1, 3)", () => {
    const df = $df.dataFrame({ v: [0.1, 1.1, 2.1, 3.1] }).slice(1, 3);
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [2, 3], "slice(1, 3) ceil mismatch");
});

test("Empty df.slice(2, 2)", () => {
    const df = $df.dataFrame({ v: [0.1, 1.1, 2.1] }).slice(2, 2);
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts();
    assertEqual(res.length, 0, "empty slice(2, 2) should yield 0 rows");
});

test("Empty filter()", () => {
    const df = $df.dataFrame({ v: [1.5, 2.5] }).filter($df.col("v").eq(999));
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts();
    assertEqual(res.length, 0, "empty filter should yield 0 rows");
});

test("Discriminating filter()", () => {
    const df = $df.dataFrame({ v: [-1.2, 0.1, 1.2] }).filter($df.col("v").ceil().gt(0));
    const res = df.toDicts() as any[];
    assertDeepEqual(res.map((r) => r.v), [0.1, 1.2], "discriminating filter mismatch");
});

test("groupBy().agg() + sort({ by: \"g\" })", () => {
    const df = $df.dataFrame({ g: ["b", "a", "b", "a"], v: [1.1, 2.1, 1.2, 2.2] });
    const res = df
        .groupBy("g")
        .agg($df.col("v").ceil().sum().alias("s"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res, [{ g: "a", s: 6 }, { g: "b", s: 4 }], "groupBy agg ceil mismatch");
});

test("Window function .over(\"g\")", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], v: [1.1, 2.1, 3.1] });
    const res = df.select([$df.col("v").ceil().sum().over("g").alias("w")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [5, 5, 4], "over('g') ceil mismatch");
});

test("arr.eval() with inner nulls, empty array, and outer null", () => {
    const df = $df.dataFrame({ a: [[1.2, null, -3.7], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().ceil()).alias("c")]).toDicts() as any[];
    assertDeepEqual(res[0].c, [2, null, -3], "arr.eval inner elements mismatch");
    assertDeepEqual(res[1].c, [], "arr.eval empty array mismatch");
    assertEqual(res[2].c, null, "arr.eval outer null mismatch");
});

test("Chaining .ceil().add(1)", () => {
    const df = $df.dataFrame({ v: [1.2, -3.7] });
    const res = df.select([$df.col("v").ceil().add(1).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [3, -2], "ceil().add(1) mismatch");
});

test("Idempotency ceil().ceil()", () => {
    const df = $df.dataFrame({ v: [1.2, -3.7, 0, -0.5] });
    const res = df.select([
        $df.col("v").ceil().alias("once"),
        $df.col("v").ceil().ceil().alias("twice"),
    ]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].once, res[i].twice), `idempotency failed at row ${i}`);
    }
});

test("Cross-DF expression reuse", () => {
    const expr = $df.col("v").ceil().alias("c");
    const df1 = $df.dataFrame({ v: [1.1] });
    const df2 = $df.dataFrame({ v: [-2.9] });
    assertEqual((df1.select([expr]).toDicts() as any[])[0].c, 2, "cross-DF df1 mismatch");
    assertEqual((df2.select([expr]).toDicts() as any[])[0].c, -2, "cross-DF df2 mismatch");
});

test("Multiple calls in one select", () => {
    const df = $df.dataFrame({ a: [1.1], b: [-2.9] });
    const res = df.select([
        $df.col("a").ceil().alias("ca"),
        $df.col("b").ceil().alias("cb"),
    ]).toDicts() as any[];
    assertDeepEqual(res[0], { ca: 2, cb: -2 }, "multiple ceil calls in one select mismatch");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ v: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").ceil()]);
    } catch {
        threw = true;
    }
    assert(threw, "ceil on missing column should throw");
});

test("Performance / scale with 10,000 rows", () => {
    const n = 10_000;
    const vals = new Float64Array(n);
    for (let i = 0; i < n; i++) vals[i] = i - 5000 + 0.25;
    const df = $df.dataFrame({ v: vals });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length mismatch");
    assertEqual(res[0].c, -4999, "10k first row mismatch");
    assertEqual(res[n - 1].c, 5000, "10k last row mismatch");
});

test("Invariant: ceil(x) >= x", () => {
    const vals = [-10.9, -1, -0.5, -Number.MIN_VALUE, 0, Number.MIN_VALUE, 0.1, 1, 10.1, 1e12 + 0.5];
    const df = $df.dataFrame({ v: vals });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assert(res[i].c >= vals[i], `ceil(${vals[i]}) = ${res[i].c} should be >= ${vals[i]}`);
    }
});

test("Invariant: floor(x) <= ceil(x)", () => {
    const vals = [-3.7, -2, -0.1, 0, 0.1, 2, 3.7];
    const df = $df.dataFrame({ v: vals });
    const res = df.select([
        $df.col("v").floor().alias("f"),
        $df.col("v").ceil().alias("c"),
    ]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assert(res[i].f <= res[i].c, `floor(${vals[i]}) = ${res[i].f} should be <= ceil = ${res[i].c}`);
    }
});

test("Duality: ceil(x) === -floor(-x)", () => {
    const vals = [-5.5, -1, -0.25, 0, 0.25, 1, 5.5];
    const df = $df.dataFrame({ v: vals });
    const res = df.select([
        $df.col("v").ceil().alias("c"),
        $df.col("v").mul(-1).floor().mul(-1).alias("negFloorNeg"),
    ]).toDicts() as any[];
    for (let i = 0; i < vals.length; i++) {
        assertEqual(res[i].c, res[i].negFloorNeg, `duality failed for ${vals[i]}`);
    }
});

test("Floating-point addition 0.1 + 0.2", () => {
    const df = $df.dataFrame({ v: [0.1 + 0.2] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(0.1 + 0.2) should be 1");
});

test("Number.EPSILON", () => {
    const df = $df.dataFrame({ v: [Number.EPSILON] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(Number.EPSILON) should be 1");
});

test("1 - Number.EPSILON", () => {
    const df = $df.dataFrame({ v: [1 - Number.EPSILON] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 1, "ceil(1 - Number.EPSILON) should be 1");
});

test("-1 + Number.EPSILON", () => {
    const df = $df.dataFrame({ v: [-1 + Number.EPSILON] });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `ceil(-1 + Number.EPSILON) should be -0, got ${res[0].c}`);
});

test("Float64Array with specials", () => {
    const f64 = new Float64Array([1.5, -0.5, -0, NaN, Infinity, -Infinity]);
    const df = $df.dataFrame({ v: f64 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 2, "f64 1.5 -> 2");
    assert(Object.is(res[1].c, -0), `f64 -0.5 -> -0, got ${res[1].c}`);
    assert(Object.is(res[2].c, -0), `f64 -0 -> -0, got ${res[2].c}`);
    assert(Number.isNaN(res[3].c), "f64 NaN -> NaN");
    assertEqual(res[4].c, Infinity, "f64 Infinity -> Infinity");
    assertEqual(res[5].c, -Infinity, "f64 -Infinity -> -Infinity");
});

test("Uint16Array input", () => {
    const u16 = new Uint16Array([0, 42, 65535]);
    const df = $df.dataFrame({ v: u16 });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [0, 42, 65535], "Uint16Array ceil mismatch");
});

test("Uint8ClampedArray input", () => {
    const u8c = new Uint8ClampedArray([0, 128, 255]);
    const df = $df.dataFrame({ v: u8c });
    const res = df.select([$df.col("v").ceil().alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.c), [0, 128, 255], "Uint8ClampedArray ceil mismatch");
});

test("Empty groupBy().agg()", () => {
    const df = $df.dataFrame({ g: [] as string[], v: [] as number[] });
    const res = df.groupBy("g").agg($df.col("v").ceil().sum().alias("s")).toDicts();
    assertEqual(res.length, 0, "empty groupBy agg should yield 0 rows");
});
