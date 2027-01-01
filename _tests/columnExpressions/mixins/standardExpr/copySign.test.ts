import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, assertApproxEqual, test } from "../../../testHelper";


test("Sign combination (+, +)", () => {
    const df = $df.dataFrame({ a: [5.5], b: [10] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 5.5, "copySign(5.5, 10) should be 5.5");
});

test("Sign combination (+, -)", () => {
    const df = $df.dataFrame({ a: [4.88], b: [-20] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -4.88, "copySign(4.88, -20) should be -4.88");
});

test("Sign combination (-, +)", () => {
    const df = $df.dataFrame({ a: [-5.5], b: [10] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 5.5, "copySign(-5.5, 10) should be 5.5");
});

test("Sign combination (-, -)", () => {
    const df = $df.dataFrame({ a: [-4.88], b: [-20] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -4.88, "copySign(-4.88, -20) should be -4.88");
});

test("Zero magnitude with positive sign", () => {
    const df = $df.dataFrame({ a: [0], b: [1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, 0), `copySign(0, 1) should be +0, got ${res[0].c}`);
});

test("Zero magnitude with negative sign", () => {
    const df = $df.dataFrame({ a: [0], b: [-1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `copySign(0, -1) should be -0, got ${res[0].c}`);
});

test("Negative zero magnitude with positive sign", () => {
    const df = $df.dataFrame({ a: [-0], b: [1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, 0), `copySign(-0, 1) should be +0, got ${res[0].c}`);
});

test("Negative zero magnitude with negative sign", () => {
    const df = $df.dataFrame({ a: [-0], b: [-1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `copySign(-0, -1) should be -0, got ${res[0].c}`);
});

test("Positive magnitude with positive zero sign", () => {
    const df = $df.dataFrame({ a: [3], b: [0] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 3, "copySign(3, +0) should be 3");
});

test("Positive magnitude with negative zero sign (current impl treats -0 as +1 via || 1)", () => {
    const df = $df.dataFrame({ a: [3], b: [-0] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -3, "copySign(3, -0) returns -3");
});

test("NaN in magnitude", () => {
    const df = $df.dataFrame({ a: [NaN], b: [-1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assert(Number.isNaN(res[0].c), "copySign(NaN, -1) should be NaN");
});

test("NaN in sign", () => {
    const df = $df.dataFrame({ a: [3], b: [NaN] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 3, "copySign(3, NaN) should be 3");
});

test("Infinity in magnitude with negative sign", () => {
    const df = $df.dataFrame({ a: [Infinity], b: [-1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -Infinity, "copySign(Infinity, -1) should be -Infinity");
});

test("Negative Infinity in magnitude with positive sign", () => {
    const df = $df.dataFrame({ a: [-Infinity], b: [1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Infinity, "copySign(-Infinity, 1) should be Infinity");
});

test("Infinity in sign", () => {
    const df = $df.dataFrame({ a: [-3], b: [Infinity] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, 3, "copySign(-3, Infinity) should be 3");
});

test("Negative Infinity in sign", () => {
    const df = $df.dataFrame({ a: [3], b: [-Infinity] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -3, "copySign(3, -Infinity) should be -3");
});

test("null in magnitude", () => {
    const df = $df.dataFrame({ a: [null], b: [-1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "copySign(null, -1) should be null");
});

test("null in sign", () => {
    const df = $df.dataFrame({ a: [3], b: [null] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "copySign(3, null) should be null");
});

test("undefined in magnitude", () => {
    const df = $df.dataFrame({ a: [undefined], b: [-1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "copySign(undefined, -1) should be null");
});

test("undefined in sign", () => {
    const df = $df.dataFrame({ a: [3], b: [undefined] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "copySign(3, undefined) should be null");
});

test("Subnormal Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [Number.MIN_VALUE], b: [-1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, -Number.MIN_VALUE, "copySign(Number.MIN_VALUE, -1) should be -Number.MIN_VALUE");
});

test("Extreme Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ a: [-Number.MAX_VALUE], b: [1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, Number.MAX_VALUE, "copySign(-Number.MAX_VALUE, 1) should be Number.MAX_VALUE");
});

test("Scalar sign operand", () => {
    const df = $df.dataFrame({ a: [5, -5, 0] });
    const res = df.select([$df.col("a").copySign(-2).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-5, -5, -0], "copySign with scalar -2");
});

test("$df.lit() sign operand", () => {
    const df = $df.dataFrame({ a: [5, -5] });
    const res = df.select([$df.col("a").copySign($df.lit(-10)).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-5, -5], "copySign with $df.lit(-10)");
});

test("Column expression sign operand", () => {
    const df = $df.dataFrame({ a: [2, -3, 4], b: [-1, 1, -1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-2, 3, -4], "copySign with column expression");
});

test("Non-numeric coercion guards on LHS", () => {
    const bad = ["", "-42", false, true, new Date("invalid")];
    const df = $df.dataFrame({ a: bad, b: [1, 1, 1, 1, 1] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].c, null, `copySign LHS non-numeric index ${i} should be null`);
    }
});

test("Non-numeric coercion guards on RHS", () => {
    const bad = ["", "-42", false, true, new Date("invalid")];
    const df = $df.dataFrame({ a: [3, 3, 3, 3, 3], b: bad });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].c, null, `copySign RHS non-numeric index ${i} should be null`);
    }
});

test("TypedArray Int32Array input", () => {
    const a = new Int32Array([-5, 4, 0]);
    const b = new Int32Array([2, -3, 1]);
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [5, -4, 0], "copySign with Int32Array");
});

test("TypedArray Float64Array input", () => {
    const a = new Float64Array([-5.5, 4.5]);
    const b = new Float64Array([2.1, -3.2]);
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [5.5, -4.5], "copySign with Float64Array");
});

test("TypedArray Float32Array input", () => {
    const a = new Float32Array([-2.5, 3.5]);
    const b = new Float32Array([1.0, -1.0]);
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertApproxEqual(res[0].c, 2.5, 1e-6, "Float32Array index 0");
    assertApproxEqual(res[1].c, -3.5, 1e-6, "Float32Array index 1");
});

test("TypedArray subarray with non-zero byteOffset", () => {
    const bufA = new Float64Array([99, -7.25, 8.5, 100]);
    const bufB = new Int32Array([99, 1, -1, 100]);
    const a = bufA.subarray(1, 3);
    const b = bufB.subarray(1, 3);
    assert(a.byteOffset > 0 && b.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [7.25, -8.5], "copySign with subarray non-zero byteOffset");
});

test("Source buffer immutability for TypedArrays", () => {
    const f64 = new Float64Array([-5.5, 4.5]);
    const i32 = new Int32Array([2, -3]);
    const df = $df.dataFrame({ f64, i32 });
    df.select([$df.col("f64").copySign($df.col("i32")).alias("c")]).toDicts();
    assert(f64[0] === -5.5 && f64[1] === 4.5 && i32[0] === 2 && i32[1] === -3, "copySign must not mutate source TypedArrays");
});

test("0-row DataFrame preserves Float64 schema", () => {
    const df = $df.dataFrame([{ a: 1, b: -1 }]).filter($df.col("a").eq(999));
    const out = df.select([$df.col("a").copySign($df.col("b")).alias("c")]);
    assertEqual(out.height, 0, "0-row DF should have height 0");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "0-row DF output schema should be Float64");
});

test("1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [-9.5], b: [4] });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res.length, 1, "1-row DF length should be 1");
    assertEqual(res[0].c, 9.5, "1-row DF copySign(-9.5, 4) should be 9.5");
});

test("slice() (end-exclusive)", () => {
    const df = $df.dataFrame({ a: [1, -2, 3, -4], b: [-1, 1, -1, 1] });
    const res = df.slice(1, 3).select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [2, -3], "copySign after slice(1, 3)");
});

test("Empty filter()", () => {
    const df = $df.dataFrame({ a: [1, 2], b: [-1, -2] }).filter($df.col("a").gt(100));
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts();
    assertEqual(res.length, 0, "empty filter() should return 0 rows");
});

test("groupBy().agg()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [1, 2, 3], b: [-1, -1, 1] });
    const res = df.groupBy("g").agg([$df.col("a").copySign($df.col("b")).sum().alias("s")]).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [-3, 3], "copySign inside groupBy().agg()");
});

test("Interleaved .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a", "b"],
        a: [1, 3, 4, 6],
        b: [-1, -1, -1, 1]
    });
    const res = df.withColumns([$df.col("a").copySign($df.col("b")).over("g").alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [-1, -3, -4, 6], "copySign with interleaved .over('g')");
});

test("Null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: [null, "a", null, "a"],
        a: [2, 1, 5, 4],
        b: [1, -1, -1, -1]
    });
    const res = df.withColumns([$df.col("a").copySign($df.col("b")).over("g").alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [2, -1, -5, -4], "copySign with null-key .over('g')");
});

test("Nested array evaluation with .arr.eval()", () => {
    const df = $df.dataFrame({ a: [[-5.5, 4.5], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().copySign(-1)).alias("c")]).toDicts() as any[];
    assertDeepEqual(res[0].c, [-5.5, -4.5], "arr.eval copySign on numeric array");
    assertDeepEqual(res[1].c, [], "arr.eval copySign on empty array");
    assertEqual(res[2].c, null, "arr.eval copySign on null array");
});

test("Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [-5], b: [2] });
    const out = df.select([$df.col("a").copySign($df.col("b"))]);
    assertEqual(out.columns.length, 1, "unaliased select should produce 1 column");
    assertEqual(out.toDicts()[0][out.columns[0]], 5, "unaliased copySign value should be 5");
});

test("Missing column error on LHS", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").copySign(1)]);
    } catch {
        threw = true;
    }
    assert(threw, "copySign with missing LHS column should throw");
});

test("Missing column error on RHS", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("a").copySign($df.col("missing"))]);
    } catch {
        threw = true;
    }
    assert(threw, "copySign with missing RHS column should throw");
});

test("Cross-DataFrame expression reuse", () => {
    const expr = $df.col("a").copySign($df.col("b")).alias("c");
    const df1 = $df.dataFrame({ a: [3, -4], b: [-1, 1] });
    const df2 = $df.dataFrame({ a: [-7, 8], b: [-1, -1] });
    const res1 = df1.select([expr]).toDicts() as any[];
    const res2 = df2.select([expr]).toDicts() as any[];
    assertDeepEqual(res1.map(r => r.c), [-3, 4], "reused expr on df1");
    assertDeepEqual(res2.map(r => r.c), [-7, -8], "reused expr on df2");
});

test("Source DataFrame immutability", () => {
    const df = $df.dataFrame({ a: [-5, 6], b: [1, -1] });
    df.withColumns([$df.col("a").copySign($df.col("b")).alias("c")]);
    assertDeepEqual(df.columns, ["a", "b"], "source DataFrame columns must remain unchanged");
    assertDeepEqual(df.toDicts(), [{ a: -5, b: 1 }, { a: 6, b: -1 }], "source DataFrame rows must remain unchanged");
});

test("10,000-row full loop check", () => {
    const n = 10000;
    const a = new Float64Array(n);
    const b = new Int32Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i % 2 === 0 ? i : -i;
        b[i] = i % 3 === 0 ? -1 : 1;
    }
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").copySign($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "10k-row result length");
    for (let i = 0; i < n; i++) {
        const expected = i === 0 ? -0 : (i % 3 === 0 ? -i : i);
        assert(Object.is(res[i].c, expected), `10k-row mismatch at index ${i}: got ${res[i].c}, expected ${expected}`);
    }
});

