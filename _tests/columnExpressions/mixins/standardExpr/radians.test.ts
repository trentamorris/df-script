import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic positive degree values", () => {
    const df = $df.dataFrame({ val: [0, 90, 180, 360] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, 0, 1e-12, "radians(0)");
    assertApproxEqual(res[1].r, Math.PI / 2, 1e-12, "radians(90)");
    assertApproxEqual(res[2].r, Math.PI, 1e-12, "radians(180)");
    assertApproxEqual(res[3].r, 2 * Math.PI, 1e-12, "radians(360)");
});

test("Negative degree values", () => {
    const df = $df.dataFrame({ val: [-90, -180, -360] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, -Math.PI / 2, 1e-12, "radians(-90)");
    assertApproxEqual(res[1].r, -Math.PI, 1e-12, "radians(-180)");
    assertApproxEqual(res[2].r, -2 * Math.PI, 1e-12, "radians(-360)");
});

test("Fractional degree values", () => {
    const df = $df.dataFrame({ val: [45, 22.5, 0.5] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, Math.PI / 4, 1e-12, "radians(45)");
    assertApproxEqual(res[1].r, Math.PI / 8, 1e-12, "radians(22.5)");
    assertApproxEqual(res[2].r, 0.5 * (Math.PI / 180), 1e-12, "radians(0.5)");
});

test("Very large degree values", () => {
    const df = $df.dataFrame({ val: [720, 36000] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, 4 * Math.PI, 1e-11, "radians(720)");
    assertApproxEqual(res[1].r, 200 * Math.PI, 1e-9, "radians(36000)");
});

test("Null and undefined inputs yield null", () => {
    const df = $df.dataFrame({ val: [null, undefined, 180] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, "radians(null)");
    assertEqual(res[1].r, null, "radians(undefined)");
    assertApproxEqual(res[2].r, Math.PI, 1e-12, "radians(180)");
});

test("Non-numeric string coercion guard", () => {
    const df = $df.dataFrame({ val: ["", "180", "-42", "abc"] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertDeepEqual(res.map((row) => row.r), [null, null, null, null], "string coercion guards");
});

test("Boolean coercion guard", () => {
    const df = $df.dataFrame({ val: [false, true] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, "radians(false)");
    assertEqual(res[1].r, null, "radians(true)");
});

test("Invalid Date coercion guard", () => {
    const df = $df.dataFrame({ val: [new Date("invalid")] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, null, "radians(Invalid Date)");
});

test("IEEE-754 NaN handling", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assert(res[0].r === null || Number.isNaN(res[0].r), `radians(NaN) unexpected: ${res[0].r}`);
});

test("IEEE-754 Infinity handling", () => {
    const df = $df.dataFrame({ val: [Infinity] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assert(res[0].r === null || res[0].r === Infinity, `radians(Infinity) unexpected: ${res[0].r}`);
});

test("IEEE-754 -Infinity handling", () => {
    const df = $df.dataFrame({ val: [-Infinity] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assert(res[0].r === null || res[0].r === -Infinity, `radians(-Infinity) unexpected: ${res[0].r}`);
});

test("IEEE-754 -0 handling", () => {
    const df = $df.dataFrame({ val: [-0] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assert(res[0].r === 0, "radians(-0) should be 0");
});

test("Float64Array input and source buffer immutability", () => {
    const f64 = new Float64Array([0, 180]);
    const df = $df.dataFrame({ f64 });
    const res = df.select([$df.col("f64").radians().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 0, "radians(Float64Array[0])");
    assertApproxEqual(res[1].r, Math.PI, 1e-12, "radians(Float64Array[1])");
    assertEqual(f64[0], 0, "Float64Array[0] not mutated");
    assertEqual(f64[1], 180, "Float64Array[1] not mutated");
});

test("Int32Array input and source buffer immutability", () => {
    const i32 = new Int32Array([0, 180]);
    const df = $df.dataFrame({ i32 });
    const res = df.select([$df.col("i32").radians().alias("r")]).toDicts() as any[];
    assertEqual(res[0].r, 0, "radians(Int32Array[0])");
    assertApproxEqual(res[1].r, Math.PI, 1e-12, "radians(Int32Array[1])");
    assertEqual(i32[0], 0, "Int32Array[0] not mutated");
    assertEqual(i32[1], 180, "Int32Array[1] not mutated");
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 0, "radians on empty DataFrame");
});

test("Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[0, 180], [], null] });
    const res = df.select([$df.col("arr").arr.eval($df.element().radians()).alias("r")]).toDicts() as any[];
    assertEqual(res[0].r[0], 0, "arr.eval[0]");
    assertApproxEqual(res[0].r[1], Math.PI, 1e-12, "arr.eval[1]");
    assertDeepEqual(res[1].r, [], "arr.eval empty array");
    assertEqual(res[2].r, null, "arr.eval null");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [0] });
    let threw = false;
    try {
        df.select([$df.col("missing").radians()]);
    } catch {
        threw = true;
    }
    assert(threw, "radians on missing column should throw");
});

test("Chaining with withColumns, sort, and arithmetic", () => {
    const df = $df.dataFrame({ val: [180, 0, 90] });
    const res = df
        .withColumns($df.col("val").radians().alias("r"))
        .sort({ by: "r" })
        .toDicts() as any[];
    assertApproxEqual(res[0].r, 0, 1e-12, "sorted[0]");
    assertApproxEqual(res[1].r, Math.PI / 2, 1e-12, "sorted[1]");
    assertApproxEqual(res[2].r, Math.PI, 1e-12, "sorted[2]");
});

test("Output dtype check", () => {
    const df = $df.dataFrame({ val: [0, 90, 180] });
    const out = df.select([$df.col("val").radians().alias("r")]);
    assertEqual(out.dtypes[0].name, "Float64", "radians output dtype should be Float64");
});

test("Window evaluation with .over()", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b"], val: [0, 180, 90] });
    const res = df
        .select([$df.col("g"), $df.col("val").radians().over("g").alias("r")])
        .toDicts() as any[];
    assertApproxEqual(res[0].r, 0, 1e-12, "over row 0");
    assertApproxEqual(res[1].r, Math.PI, 1e-12, "over row 1");
    assertApproxEqual(res[2].r, Math.PI / 2, 1e-12, "over row 2");
});

test("Usage inside filter()", () => {
    const df = $df.dataFrame({ val: [0, 90, 180, 360] });
    const res = df.filter($df.col("val").radians().gt(Math.PI)).toDicts() as any[];
    assertEqual(res.length, 1, "filter count");
    assertEqual(res[0].val, 360, "filter value");
});

test("Usage after slice()", () => {
    const df = $df.dataFrame({ val: [0, 90, 180, 270] });
    const res = df.slice(1, 3).select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assertEqual(res.length, 2, "slice length");
    assertApproxEqual(res[0].r, Math.PI / 2, 1e-12, "slice[0]");
    assertApproxEqual(res[1].r, Math.PI, 1e-12, "slice[1]");
});

test("Expression reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").radians().alias("r");
    const df1 = $df.dataFrame({ val: [180] });
    const df2 = $df.dataFrame({ val: [0, 90, 360] });
    const r1 = df1.select([expr]).toDicts() as any[];
    const r2 = df2.select([expr]).toDicts() as any[];
    assertApproxEqual(r1[0].r, Math.PI, 1e-12, "reused expr df1");
    assertEqual(r2.length, 3, "reused expr df2 length");
    assertApproxEqual(r2[2].r, 2 * Math.PI, 1e-12, "reused expr df2[2]");
});

test("Special column name with spaces and punctuation", () => {
    const df = $df.dataFrame({ "angle (deg)!": [180] });
    const res = df.select([$df.col("angle (deg)!").radians().alias("r")]).toDicts() as any[];
    assertApproxEqual(res[0].r, Math.PI, 1e-12, "special column name");
});

test("Missing column error message contains column name", () => {
    const df = $df.dataFrame({ val: [0] });
    let message = "";
    try {
        df.select([$df.col("no_such_col").radians()]);
    } catch (e: any) {
        message = String(e?.message ?? e);
    }
    assert(message.includes("no_such_col"), `expected missing column name in error: ${message}`);
});

test("Number.MAX_VALUE and Number.MIN_VALUE boundaries", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, Number.MIN_VALUE] });
    const res = df.select([$df.col("val").radians().alias("r")]).toDicts() as any[];
    assert(Number.isFinite(res[0].r), `radians(MAX_VALUE) should be finite, got ${res[0].r}`);
    assert(res[1].r >= 0 && res[1].r <= Number.MIN_VALUE, `radians(MIN_VALUE) unexpected: ${res[1].r}`);
});

test("Non-idempotency check (radians(radians(x)) !== radians(x) for non-zero x)", () => {
    const df = $df.dataFrame({ val: [180] });
    const once = (df.select([$df.col("val").radians().alias("r")]).toDicts() as any[])[0].r;
    const twice = (df.select([$df.col("val").radians().radians().alias("r")]).toDicts() as any[])[0].r;
    assertApproxEqual(twice, once * (Math.PI / 180), 1e-12, "radians applied twice");
});
