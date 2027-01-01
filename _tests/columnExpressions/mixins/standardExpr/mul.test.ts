import { $df } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";


test("Basic integer column-by-column multiplication", () => {
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: -20, b: 5 }, { a: -4, b: -6 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 30, "10 * 3");
    assertEqual(res[1].m, -100, "-20 * 5");
    assertEqual(res[2].m, 24, "-4 * -6");
});

test("Basic decimal multiplication", () => {
    const df = $df.dataFrame([{ a: 0.1, b: 0.2 }, { a: 2.5, b: -1.4 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertApproxEqual(res[0].m, 0.02, 1e-12, "0.1 * 0.2");
    assertApproxEqual(res[1].m, -3.5, 1e-12, "2.5 * -1.4");
});

test("Scalar number RHS", () => {
    const df = $df.dataFrame([{ a: 3 }, { a: -7 }, { a: 0 }]);
    const res = df.select([$df.col("a").mul(5).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 15, "3 * 5");
    assertEqual(res[1].m, -35, "-7 * 5");
    assertEqual(res[2].m, 0, "0 * 5");
});

test("lit() number RHS", () => {
    const df = $df.dataFrame([{ a: 4 }, { a: -2 }]);
    const res = df.select([$df.col("a").mul($df.lit(3)).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 12, "4 * lit(3)");
    assertEqual(res[1].m, -6, "-2 * lit(3)");
});

test("lit(null) RHS", () => {
    const df = $df.dataFrame([{ a: 4 }, { a: -2 }]);
    const res = df.select([$df.col("a").mul($df.lit(null)).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "4 * lit(null)");
    assertEqual(res[1].m, null, "-2 * lit(null)");
});

test("0 * -1 -> -0 (Object.is) for Float64", () => {
    const df = $df.dataFrame({ a: new Float64Array([0, 1.5]), b: new Float64Array([-1, 1.0]) });
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Object.is(res[0].m, -0), "0 * -1 should be -0");
});

test("-0 * 1 -> -0 (Object.is)", () => {
    const df = $df.dataFrame([{ a: -0, b: 1 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Object.is(res[0].m, -0), "-0 * 1 should be -0");
});

test("-0 * -1 -> +0 (Object.is)", () => {
    const df = $df.dataFrame([{ a: -0, b: -1 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Object.is(res[0].m, 0), "-0 * -1 should be +0");
});

test("0 * Infinity -> NaN", () => {
    const df = $df.dataFrame([{ a: 0, b: Infinity }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "0 * Infinity should be NaN");
});

test("-0 * Infinity -> NaN", () => {
    const df = $df.dataFrame([{ a: -0, b: Infinity }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "-0 * Infinity should be NaN");
});

test("Infinity * -Infinity -> -Infinity", () => {
    const df = $df.dataFrame([{ a: Infinity, b: -Infinity }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -Infinity, "Infinity * -Infinity");
});

test("Infinity * 2 -> Infinity", () => {
    const df = $df.dataFrame([{ a: Infinity, b: 2 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "Infinity * 2");
});

test("-Infinity * 2 -> -Infinity", () => {
    const df = $df.dataFrame([{ a: -Infinity, b: 2 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, -Infinity, "-Infinity * 2");
});

test("Number.MAX_VALUE * 2 -> Infinity (overflow)", () => {
    const df = $df.dataFrame([{ a: Number.MAX_VALUE, b: 2 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, Infinity, "MAX_VALUE * 2 overflow");
});

test("Number.MIN_VALUE * 0.5 -> 0 (underflow)", () => {
    const df = $df.dataFrame([{ a: Number.MIN_VALUE, b: 0.5 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Object.is(res[0].m, 0), "MIN_VALUE * 0.5 underflow should be 0");
});

test("NaN * 1 -> NaN", () => {
    const df = $df.dataFrame([{ a: NaN, b: 1 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "NaN * 1 should be NaN");
});

test("1 * NaN -> NaN", () => {
    const df = $df.dataFrame([{ a: 1, b: NaN }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assert(Number.isNaN(res[0].m), "1 * NaN should be NaN");
});

test("null * 3 -> null", () => {
    const df = $df.dataFrame([{ a: null, b: 3 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "null * 3");
});

test("1 * null -> null", () => {
    const df = $df.dataFrame([{ a: 1, b: null }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "1 * null");
});

test("undefined * 3 -> null", () => {
    const df = $df.dataFrame([{ a: undefined, b: 3 }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "undefined * 3");
});

test("3 * undefined -> null", () => {
    const df = $df.dataFrame([{ a: 3, b: undefined }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "3 * undefined");
});

test("Non-numeric coercion guard: empty string", () => {
    const df = $df.dataFrame([{ a: "" as any, b: 1 }, { a: 1, b: "" as any }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "'' * 1");
    assertEqual(res[1].m, null, "1 * ''");
});

test("Non-numeric coercion guard: numeric string", () => {
    const df = $df.dataFrame([{ a: "-42" as any, b: 1 }, { a: 1, b: "-42" as any }]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "'-42' * 1");
    assertEqual(res[1].m, null, "1 * '-42'");
});

test("Non-numeric coercion guard: booleans", () => {
    const df = $df.dataFrame([
        { a: false as any, b: 1 },
        { a: true as any, b: 1 },
        { a: 1, b: false as any },
        { a: 1, b: true as any },
    ]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "false * 1");
    assertEqual(res[1].m, null, "true * 1");
    assertEqual(res[2].m, null, "1 * false");
    assertEqual(res[3].m, null, "1 * true");
});

test("Non-numeric coercion guard: invalid Date", () => {
    const df = $df.dataFrame([
        { a: new Date("invalid") as any, b: 1 },
        { a: 1, b: new Date("invalid") as any },
    ]);
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "invalid Date * 1");
    assertEqual(res[1].m, null, "1 * invalid Date");
});

test("BigInt multiplication", () => {
    const df = $df.dataFrame([{ a: 10n, b: 3n }, { a: -5n, b: 4n }]);
    const res = df.select([
        $df.col("a").mul($df.col("b")).alias("col_mul"),
        $df.col("a").mul(2n).alias("lit_mul"),
    ]).toDicts() as any[];
    assertEqual(res[0].col_mul, 30n, "10n * 3n");
    assertEqual(res[1].col_mul, -20n, "-5n * 4n");
    assertEqual(res[0].lit_mul, 20n, "10n * 2n");
    assertEqual(res[1].lit_mul, -10n, "-5n * 2n");
});

test("TypedArray inputs (Float64Array, Int32Array) & source buffer immutability", () => {
    const f64 = new Float64Array([2.5, -3.0]);
    const i32 = new Int32Array([4, 5]);
    const df = $df.dataFrame({ a: f64, b: i32 });
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 10, "f64[0] * i32[0]");
    assertEqual(res[1].m, -15, "f64[1] * i32[1]");
    assertEqual(f64[0], 2.5, "f64[0] immutable");
    assertEqual(i32[0], 4, "i32[0] immutable");
});

test("Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[3, -4], [0, 5]] as number[][] });
    const res = df.select([$df.col("arr").arr.eval($df.element().mul(2)).alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [6, -8], "arr.eval [3, -4] * 2");
    assertDeepEqual(res[1].m, [0, 10], "arr.eval [0, 5] * 2");
});

test("Nested array evaluation with empty array and null", () => {
    const df = $df.dataFrame({ arr: [[], null] as (number[] | null)[] });
    const res = df.select([$df.col("arr").arr.eval($df.element().mul(2)).alias("m")]).toDicts() as any[];
    assertDeepEqual(res[0].m, [], "arr.eval empty array");
    assertEqual(res[1].m, null, "arr.eval null");
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res.length, 0, "empty DataFrame length");
});

test("Single-row DataFrame", () => {
    const df = $df.dataFrame({ a: [7], b: [6] });
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res.length, 1, "single-row length");
    assertEqual(res[0].m, 42, "single-row 7 * 6");
});

test("withColumns immutability", () => {
    const df = $df.dataFrame({ a: [2, 3] });
    const df2 = df.withColumns($df.col("a").mul(10).alias("a_x10"));
    assertDeepEqual(df.columns, ["a"], "original columns unchanged");
    assertDeepEqual(df2.columns, ["a", "a_x10"], "new columns added");
    assertEqual((df2.toDicts() as any[])[0].a_x10, 20, "new col value");
});

test("Window function .over() context", () => {
    const df = $df.dataFrame({ g: ["A", "A", "B"], v: [2, 5, 3] });
    const res = df.select([
        $df.col("v").mul($df.col("v").max().over("g")).alias("scaled"),
    ]).toDicts() as any[];
    assertEqual(res[0].scaled, 10, "A: 2 * max(2,5)");
    assertEqual(res[1].scaled, 25, "A: 5 * max(2,5)");
    assertEqual(res[2].scaled, 9, "B: 3 * max(3)");
});

test("Filter pushdown / use inside df.filter()", () => {
    const df = $df.dataFrame({ a: [1, 2, 3, 4], b: [10, 5, 2, 1] });
    const res = df.filter($df.col("a").mul($df.col("b")).gt(6)).toDicts() as any[];
    assertEqual(res.length, 2, "filter rows where a*b > 6");
    assertEqual(res[0].a, 1, "first matching row");
    assertEqual(res[1].a, 2, "second matching row");
});

test("Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("a").mul(3).alias("m");
    const df1 = $df.dataFrame({ a: [2] });
    const df2 = $df.dataFrame({ a: [1, 2, 3, 4] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertEqual(r1[0].m, 6, "reused expr on df1");
    assertDeepEqual(r2.map((r) => r.m), [3, 6, 9, 12], "reused expr on df2");
});

test("Idempotency", () => {
    const df = $df.dataFrame({ a: [4, -5, 0] });
    const expr = $df.col("a").mul(2).alias("m");
    const r1 = df.select([expr]).toDicts() as any[];
    const r2 = df.select([expr]).toDicts() as any[];
    assertDeepEqual(r1, r2, "idempotent evaluation");
});

test("Missing column throws", () => {
    const df = $df.dataFrame([{ a: 1 }]);
    let threw = false;
    try {
        df.select([$df.col("missing").mul(2)]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

test("Special column names (spaces, dots, unicode)", () => {
    const df = $df.dataFrame([{ "col a": 3, "col.b": 4, "値": 5 }]);
    const res = df.select([
        $df.col("col a").mul($df.col("col.b")).alias("m1"),
        $df.col("値").mul(2).alias("m2"),
    ]).toDicts() as any[];
    assertEqual(res[0].m1, 12, "space and dot column names");
    assertEqual(res[0].m2, 10, "unicode column name");
});

test("Large dataset (10,000 rows)", () => {
    const n = 10_000;
    const a = new Array<number>(n);
    const b = new Array<number>(n);
    for (let i = 0; i < n; i++) {
        a[i] = i;
        b[i] = 2;
    }
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res.length, n, "10k rows length");
    assertEqual(res[0].m, 0, "10k row 0");
    assertEqual(res[5000].m, 10_000, "10k row 5000");
    assertEqual(res[9999].m, 19_998, "10k row 9999");
});

test("Sorting with df.sort({ by: \"...\" }) after mul", () => {
    const df = $df.dataFrame({ id: ["x", "y", "z"], a: [3, 1, 2], b: [10, 50, 20] });
    const res = df
        .withColumns($df.col("a").mul($df.col("b")).alias("prod"))
        .sort({ by: "prod" })
        .toDicts() as any[];
    assertDeepEqual(res.map((r) => r.prod), [30, 40, 50], "sorted products");
    assertDeepEqual(res.map((r) => r.id), ["x", "z", "y"], "sorted ids");
});

test("Scalar null RHS directly (without lit())", () => {
    const df = $df.dataFrame([{ a: 5 }, { a: -3 }]);
    const res = df.select([$df.col("a").mul(null).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, null, "5 * null");
    assertEqual(res[1].m, null, "-3 * null");
});

test("Chained mul() calls", () => {
    const df = $df.dataFrame([{ a: 2, b: 3, c: 4 }, { a: -1, b: 5, c: -2 }]);
    const res = df.select([
        $df.col("a").mul($df.col("b")).mul($df.col("c")).alias("m"),
    ]).toDicts() as any[];
    assertEqual(res[0].m, 24, "2 * 3 * 4");
    assertEqual(res[1].m, 10, "-1 * 5 * -2");
});

test("Float32Array input", () => {
    const df = $df.dataFrame({ a: new Float32Array([1.5, -2.5]), b: new Float32Array([2, 4]) });
    const res = df.select([$df.col("a").mul($df.col("b")).alias("m")]).toDicts() as any[];
    assertEqual(res[0].m, 3, "f32 1.5 * 2");
    assertEqual(res[1].m, -10, "f32 -2.5 * 4");
});
