import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("sign basic behavior", () => {
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: 0 }, { val: null }]);
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [-1, 1, 0, null], "sign basic behavior");
});

test("Non-numeric coercion guards", () => {
    const df = $df.dataFrame({ val: ["", "-42", false, true, new Date("invalid")] });
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [null, null, null, null, null], "sign non-numeric coerces to null");
});

test("IEEE-754 special floats", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity, -0, null] });
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    assert(Number.isNaN(res[0].s), "sign(NaN) should be NaN");
    assertEqual(res[1].s, 1, "sign(Infinity) should be 1");
    assertEqual(res[2].s, -1, "sign(-Infinity) should be -1");
    assertEqual(res[3].s, -0, "sign(-0) should be -0");
    assertEqual(res[4].s, null, "sign(null) should be null");
});

test("Extreme finite magnitudes and subnormals", () => {
    const df = $df.dataFrame({
        val: [Number.MAX_VALUE, -Number.MAX_VALUE, Number.MIN_VALUE, -Number.MIN_VALUE, Number.EPSILON, -Number.EPSILON]
    });
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [1, -1, 1, -1, 1, -1], "sign extreme finite and subnormal values");
});

test("TypedArray inputs and source buffer immutability", () => {
    const f64 = new Float64Array([1.8, -3.2, 0]);
    const i32 = new Int32Array([4, -5, 0]);
    const df = $df.dataFrame({ f64, i32 });
    const res = df.select([$df.col("f64").sign().alias("f"), $df.col("i32").sign().alias("i")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.f), [1, -1, 0], "sign Float64Array");
    assertDeepEqual(res.map(r => r.i), [1, -1, 0], "sign Int32Array");
    assert(f64[0] === 1.8 && f64[1] === -3.2 && i32[0] === 4 && i32[1] === -5, "sign must not mutate TypedArray source");
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame([{ val: 1.5 }]).filter($df.col("val").eq(999));
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts();
    assertEqual(res.length, 0, "sign empty DataFrame");
});

test("Single row DataFrame", () => {
    const df = $df.dataFrame([{ val: -0.0001 }]);
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, -1, "sign single row negative");
});

test("All nulls column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").sign().alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [null, null, null], "sign all nulls");
});

test("Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1.8, -3.2, 0], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().sign()).alias("s")]).toDicts() as any[];
    assertDeepEqual(res[0].s, [1, -1, 0], "sign arr.eval values");
    assertDeepEqual(res[1].s, [], "sign arr.eval empty array");
    assertEqual(res[2].s, null, "sign arr.eval null");
});

test("Chaining with alias() and arithmetic", () => {
    const df = $df.dataFrame({ val: [-10, 0, 10] });
    const res = df.select([$df.col("val").sign().add(1).alias("s")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.s), [0, 1, 2], "sign chained with add(1)");
});

test("Window partition (.over) and groupBy compatibility", () => {
    const df = $df.dataFrame({ g: ["A", "A", "B"], val: [-2, 3, 0] });
    const res = df.withColumns($df.col("val").sign().alias("s")).groupBy("g").agg($df.col("s").sum().alias("sum_s")).toDicts() as any[];
    assertEqual(res.find(r => r.g === "A").sum_s, 0, "sign group A sum");
    assertEqual(res.find(r => r.g === "B").sum_s, 0, "sign group B sum");
});

test("Missing column throws", () => {
    const df = $df.dataFrame({ val: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").sign()]);
    } catch {
        threw = true;
    }
    assert(threw, "sign missing column should throw");
});
