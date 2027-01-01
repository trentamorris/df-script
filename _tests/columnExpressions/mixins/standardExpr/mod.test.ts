import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Scalar modulo", () => {
    const df = $df.dataFrame({ a: [10, 11, 12] });
    const res = df.select([$df.col("a").mod(3).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1);
    assertEqual(res[1].m, 2);
    assertEqual(res[2].m, 0);
});

test("Column-to-column modulo", () => {
    const df = $df.dataFrame({ a: [10, 14, 9], b: [3, 4, 5] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1);
    assertEqual(res[1].m, 2);
    assertEqual(res[2].m, 4);
});

test("lit() modulo", () => {
    const df = $df.dataFrame({ a: [10, 7] });
    const res = df.select([$df.col("a").mod($df.lit(4)).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 2);
    assertEqual(res[1].m, 3);
});

test("Negative dividend", () => {
    const df = $df.dataFrame({ a: [-7], b: [3] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -1);
});

test("Negative divisor", () => {
    const df = $df.dataFrame({ a: [7], b: [-3] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1);
});

test("Both dividend and divisor negative", () => {
    const df = $df.dataFrame({ a: [-7], b: [-3] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -1);
});

test("Exact division (zero remainder)", () => {
    const df = $df.dataFrame({ a: [9], b: [3] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 0);
});

test("Modulo by 0 returns null", () => {
    const df = $df.dataFrame({ a: [10], b: [0] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
});

test("Modulo by -0 returns null", () => {
    const df = $df.dataFrame({ a: [10], b: [-0] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
});

test("Zero dividend (0 % y)", () => {
    const df = $df.dataFrame({ a: [0], b: [5] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 0);
});

test("Negative zero dividend (-0 % y)", () => {
    const df = $df.dataFrame({ a: [-0], b: [2] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Object.is(res[0].m, -0), "mod(-0, 2) should be -0");
});

test("Infinity dividend (Infinity % y -> NaN)", () => {
    const df = $df.dataFrame({ a: [Infinity], b: [2] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "mod(Infinity, 2) should be NaN");
});

test("-Infinity dividend (-Infinity % y -> NaN)", () => {
    const df = $df.dataFrame({ a: [-Infinity], b: [2] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "mod(-Infinity, 2) should be NaN");
});

test("Infinity divisor (x % Infinity -> x)", () => {
    const df = $df.dataFrame({ a: [5], b: [Infinity] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 5);
});

test("-Infinity divisor (x % -Infinity -> x)", () => {
    const df = $df.dataFrame({ a: [5], b: [-Infinity] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 5);
});

test("NaN dividend propagation", () => {
    const df = $df.dataFrame({ a: [NaN], b: [2] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "mod(NaN, 2) should be NaN");
});

test("NaN divisor propagation", () => {
    const df = $df.dataFrame({ a: [5], b: [NaN] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "mod(5, NaN) should be NaN");
});

test("null dividend propagation", () => {
    const df = $df.dataFrame([{ a: null as number | null, b: 3 }]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
});

test("null divisor propagation", () => {
    const df = $df.dataFrame([{ a: 10, b: null as number | null }]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
});

test("undefined dividend propagation", () => {
    const df = $df.dataFrame([{ a: undefined as any, b: 3 }]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
});

test("undefined divisor propagation", () => {
    const df = $df.dataFrame([{ a: 10, b: undefined as any }]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
});

test("Non-numeric string dividend coerces to null", () => {
    const df = $df.dataFrame([
        { a: "" as any, b: 1 },
        { a: "-42" as any, b: 1 },
    ]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
    assertEqual(res[1].m, null);
});

test("Non-numeric boolean dividend coerces to null", () => {
    const df = $df.dataFrame([
        { a: false as any, b: 1 },
        { a: true as any, b: 1 },
    ]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
    assertEqual(res[1].m, null);
});

test("Non-numeric invalid Date dividend coerces to null", () => {
    const df = $df.dataFrame([{ a: new Date("invalid") as any, b: 1 }]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null);
});

test("Non-numeric divisor coerces to null", () => {
    const df = $df.dataFrame([
        { a: 1, b: "" as any },
        { a: 1, b: "-42" as any },
        { a: 1, b: false as any },
        { a: 1, b: true as any },
        { a: 1, b: new Date("invalid") as any },
    ]);
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assertEqual(res[i].m, null);
    }
});

test("Fractional floats", () => {
    const df = $df.dataFrame({ a: [5.5, 10.75], b: [2.2, 2.5] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertApproxEqual(res[0].m, 1.1, 1e-12);
    assertApproxEqual(res[1].m, 0.75, 1e-12);
});

test("Number.MIN_VALUE", () => {
    const df = $df.dataFrame({ a: [Number.MIN_VALUE, 1], b: [1, Number.MIN_VALUE] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MIN_VALUE);
    assertEqual(res[1].m, 1 % Number.MIN_VALUE);
});

test("Number.MAX_VALUE", () => {
    const df = $df.dataFrame({ a: [Number.MAX_VALUE, 10], b: [7, Number.MAX_VALUE] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Number.MAX_VALUE % 7);
    assertEqual(res[1].m, 10);
});

test("BigInt modulo", () => {
    const df = $df.dataFrame({ a: [10n, 15n, -7n] });
    const res = df.select([$df.col("a").mod(3n).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1n);
    assertEqual(res[1].m, 0n);
    assertEqual(res[2].m, -1n);
});

test("TypedArray inputs and buffer immutability", () => {
    const f64 = new Float64Array([10.5, 7.0]);
    const i32 = new Int32Array([3, 4]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 1.5);
    assertEqual(res[1].m, 3);
    assertEqual(f64[0], 10.5);
    assertEqual(i32[0], 3);
});

test("Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[10, 7], [], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().mod(3)).alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [1, 1]);
    assertDeepEqual(res[1].m, []);
    assertEqual(res[2].m, null);
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res.length, 0);
});

test("Single-row DataFrame", () => {
    const df = $df.dataFrame({ a: [13], b: [5] });
    const res = df.select([$df.col("a").mod($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res.length, 1);
    assertEqual(res[0].m, 3);
});

test("withColumns immutability", () => {
    const df = $df.dataFrame({ a: [10, 7, 5] });
    const next = df.withColumns([$df.col("a").mod(3).alias("m")]);
    assertDeepEqual(df.columns, ["a"]);
    assertDeepEqual(next.columns, ["a", "m"]);
    assertDeepEqual((next.toDicts() as any[]).map(r => r.m), [1, 1, 2]);
});

test("Windowed .over() evaluation", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y", "y"],
        a: [10, 11, 12, 13],
    });
    const res = df
        .withColumns([$df.col("a").mod(3).over("g").alias("m")])
        .sort({ by: "a" })
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [1, 2, 0, 1]);
});

test("Filter pushdown", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4, 5, 6] });
    const res = df.filter($df.col("a").mod(2).eq(0)).toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [2, 4, 6]);
});

test("Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("a").mod(4).alias("m");
    const dfSmall = $df.dataFrame({ a: [5, 6] });
    const dfLarge = $df.dataFrame({ a: [9, 10, 11, 12, 13] });
    assertDeepEqual((dfSmall.select([expr]).toDicts() as any[]).map(r => r.m), [1, 2]);
    assertDeepEqual((dfLarge.select([expr]).toDicts() as any[]).map(r => r.m), [1, 2, 3, 0, 1]);
});

test("Idempotency", () => {
    const df = $df.dataFrame({ a: [10, 7, -5, 0] });
    const expr = $df.col("a").mod(3).alias("m");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    assertDeepEqual(r1, r2);
});

test("Missing column throws", () => {
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").mod(2)]);
    } catch {
        threw = true;
    }
    assert(threw, "mod missing column should throw");
});

test("Special column names", () => {
    const df = $df.dataFrame([{ "col with spaces": 10, "a.b": 3, "123": 7 }]);
    const res = df.select([
        $df.col("col with spaces").mod($df.col("a.b")).alias("m1"),
        $df.col("123").mod(4).alias("m2"),
    ]).toDicts() as any[];
    assertEqual(res[0].m1, 1);
    assertEqual(res[0].m2, 3);
});

test("Large dataset (10,000 rows)", () => {
    const n = 10_000;
    const vals = new Array<number>(n);
    for (let i = 0; i < n; i++) vals[i] = i;
    const df = $df.dataFrame({ a: vals });
    const res = df.select([$df.col("a").mod(7).alias("m")]).toDicts() as any[];
    assertEqual(res.length, n);
    assertEqual(res[0].m, 0);
    assertEqual(res[9999].m, 9999 % 7);
});

test("BigInt modulo by 0n throws RangeError (current src checks r === 0, not 0n)", () => {
    const df = $df.dataFrame({ a: [10n, -7n] });
    let threw = false;
    try {
        df.select([$df.col("a").mod(0n).alias("m")]);
    } catch (e) {
        threw = e instanceof RangeError;
    }
    assert(threw, "mod(0n) should throw RangeError under current implementation");
});

test("Chaining mod() with add()", () => {
    const df = $df.dataFrame({ a: [10, 11, 12] });
    const res = df.select([$df.col("a").mod(3).add(10).alias("m")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.m), [11, 12, 10]);
});
