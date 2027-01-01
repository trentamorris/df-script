import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Symmetric distribution yields 0 skewness", () => {
    const df = $df.dataFrame([{ val: 1 }, { val: 2 }, { val: 3 }, { val: 4 }, { val: 5 }]);
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 0, 1e-12, "symmetric distribution skew should be 0");
});

test("Right-skewed (positive) distribution with bias=true (default) and bias=false", () => {
    const df = $df.dataFrame({ val: [1, 2, 2, 3, 10] });
    const res = df.select([
        $df.col("val").skew().alias("s_biased"),
        $df.col("val").skew({ bias: true }).alias("s_biased_explicit"),
        $df.col("val").skew({ bias: false }).alias("s_unbiased")
    ]).toDicts() as any[];
    // mean = 3.6, m2 = 10.64, m3 = 47.232 -> g1 = m3 / m2^(3/2)
    const m2 = 10.64;
    const m3 = 47.232;
    const g1 = m3 / (m2 * Math.sqrt(m2));
    const G1 = (Math.sqrt(5 * 4) / 3) * g1;
    assert(res[0].s_biased > 0, "right-skewed should be positive");
    assertApproxEqual(res[0].s_biased, g1, 1e-12, "biased skew matches formula");
    assertApproxEqual(res[0].s_biased_explicit, g1, 1e-12, "explicit bias=true matches default");
    assertApproxEqual(res[0].s_unbiased, G1, 1e-12, "unbiased skew matches formula");
});

test("Left-skewed (negative) distribution", () => {
    const df = $df.dataFrame({ val: [-10, -3, -2, -2, -1] });
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    const m2 = 10.64;
    const m3 = -47.232;
    const expected = m3 / (m2 * Math.sqrt(m2));
    assert(res[0].s < 0, "left-skewed should be negative");
    assertApproxEqual(res[0].s, expected, 1e-12, "left-skewed matches negated right-skew");
});

test("Empty DataFrame returns null", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] }).filter($df.col("val").gt(100));
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    assertEqual(res.length, 1, "empty agg yields 1 row");
    assertEqual(res[0].s, null, "empty DataFrame skew is null");
});

test("Single row returns null", () => {
    const df = $df.dataFrame({ val: [42] });
    const res = df.select([
        $df.col("val").skew().alias("s_biased"),
        $df.col("val").skew({ bias: false }).alias("s_unbiased")
    ]).toDicts() as any[];
    assertEqual(res[0].s_biased, null, "single row biased skew is null");
    assertEqual(res[0].s_unbiased, null, "single row unbiased skew is null");
});

test("Two rows: bias=true yields 0 (symmetric), bias=false yields null (count < 3)", () => {
    const df = $df.dataFrame({ val: [1, 5] });
    const res = df.select([
        $df.col("val").skew({ bias: true }).alias("s_biased"),
        $df.col("val").skew({ bias: false }).alias("s_unbiased")
    ]).toDicts() as any[];
    assertEqual(res[0].s_biased, 0, "2-row biased skew is 0");
    assertEqual(res[0].s_unbiased, null, "2-row unbiased skew is null");
});

test("Three rows: bias=false is defined", () => {
    const df = $df.dataFrame({ val: [1, 2, 10] });
    const res = df.select([
        $df.col("val").skew({ bias: false }).alias("s_unbiased")
    ]).toDicts() as any[];
    assert(typeof res[0].s_unbiased === "number" && res[0].s_unbiased > 0, "3-row unbiased skew is positive number");
});

test("Constant values (zero variance) returns null", () => {
    const df = $df.dataFrame({ val: [7, 7, 7, 7] });
    const res = df.select([
        $df.col("val").skew().alias("s_biased"),
        $df.col("val").skew({ bias: false }).alias("s_unbiased")
    ]).toDicts() as any[];
    assertEqual(res[0].s_biased, null, "constant column biased skew is null");
    assertEqual(res[0].s_unbiased, null, "constant column unbiased skew is null");
});

test("All nulls returns null", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "all null column skew is null");
});

test("Mixed nulls are ignored", () => {
    const df = $df.dataFrame({ val: [1, null, 2, 3, null, 4, 5] });
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 0, 1e-12, "mixed nulls ignored -> symmetric skew 0");
});

test("NaN and +/-Infinity handling (non-finite ignored via toValidNumber)", () => {
    const df = $df.dataFrame({ val: [1, NaN, 2, Infinity, 3, -Infinity, 4, 5] });
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    assertApproxEqual(res[0].s, 0, 1e-12, "NaN and +/-Infinity ignored");
});

test("All non-finite values returns null", () => {
    const df = $df.dataFrame({ val: [NaN, Infinity, -Infinity] });
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    assertEqual(res[0].s, null, "all non-finite values yield null");
});

test("Negative zero normalized to 0", () => {
    const df = $df.dataFrame({ val: [-5, -1, 0, 1, 5] });
    const res = df.select([$df.col("val").skew().alias("s")]).toDicts() as any[];
    assertEqual(Object.is(res[0].s, 0), true, "zero skewness is +0 not -0");
});

test("GroupBy aggregation with skew", () => {
    const df = $df.dataFrame({
        g: ["sym", "sym", "sym", "pos", "pos", "pos", "const", "const"],
        v: [1, 2, 3, 1, 1, 10, 5, 5]
    });
    const res = df.groupBy("g").agg($df.col("v").skew().alias("s")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(res.map(r => r.g), ["const", "pos", "sym"], "group keys");
    assertEqual(res[0].s, null, "const group skew is null");
    assert(res[1].s > 0, "pos group skew is positive");
    assertApproxEqual(res[2].s, 0, 1e-12, "sym group skew is 0");
});

test("Chaining after skew() and over() window usage", () => {
    const df = $df.dataFrame({
        g: ["a", "a", "a", "b", "b", "b"],
        v: [1, 2, 3, 1, 1, 10]
    });
    const res = df.select([
        $df.col("v").skew().over("g").alias("s_over")
    ]).toDicts() as any[];
    assertApproxEqual(res[0].s_over, 0, 1e-12, "over group a skew is 0");
    assert(res[3].s_over > 0, "over group b skew is positive");

    const chained = df.filter($df.col("g").eq("b")).select([
        $df.col("v").skew().round(2).alias("s_round")
    ]).toDicts() as any[];
    assert(typeof chained[0].s_round === "number", "chained round after skew");
});
