import { $df } from "df-script";
import { assert, assertEqual, assertApproxEqual, assertDeepEqual, test } from "../../../testHelper";


test("Basic positive integers", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res.length, 1, "basic product row count");
    assertEqual(res[0].p, 24, "2 * 3 * 4 = 24");
});

test("Empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] as number[] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res.length, 1, "empty df agg row count");
    assertEqual(res[0].p, null, "empty df product is null");
});

test("Single row", () => {
    const df = $df.dataFrame({ val: [7] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res.length, 1, "single row agg row count");
    assertEqual(res[0].p, 7, "single row product equals value");
});

test("All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, null, "all-null product is null");
});

test("All-undefined column", () => {
    const df = $df.dataFrame({ val: [undefined, undefined] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, null, "all-undefined product is null");
});

test("All-NaN column", () => {
    const df = $df.dataFrame({ val: [NaN, NaN, NaN] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, null, "all-NaN product is null");
});

test("Mixed nulls, undefined, and NaN ignored", () => {
    const df = $df.dataFrame({ val: [2, null, 3, undefined, NaN, 5] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 30, "2 * 3 * 5 = 30 ignoring null/undefined/NaN");
});

test("Zero in middle of positive numbers", () => {
    const df = $df.dataFrame({ val: [5, 0, 3] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), `expected +0, got ${String(res[0].p)}`);
});

test("Zero multiplied by negative number yields -0", () => {
    const df = $df.dataFrame({ val: [0, -1] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, -0), `expected -0, got ${String(res[0].p)}`);
});

test("Negative zero input preserved (-0 * 1 = -0)", () => {
    const df = $df.dataFrame({ val: [-0, 1] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, -0), `expected -0, got ${String(res[0].p)}`);
});

test("Two negative zeros multiply to +0", () => {
    const df = $df.dataFrame({ val: [-0, -0] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), `expected +0, got ${String(res[0].p)}`);
});

test("Odd count of negative numbers", () => {
    const df = $df.dataFrame({ val: [-2, 3, -4, -5] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, -120, "odd negatives yield negative product");
});

test("Even count of negative numbers", () => {
    const df = $df.dataFrame({ val: [-2, -3, -4, -5] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 120, "even negatives yield positive product");
});

test("Floating-point values", () => {
    const df = $df.dataFrame({ val: [1.5, 2.5, 4.0] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertApproxEqual(res[0].p, 15.0, 1e-12, "1.5 * 2.5 * 4.0 = 15.0");
});

test("Positive Infinity (ignored as non-finite by getArrayStats)", () => {
    const df = $df.dataFrame({ val: [2, Infinity, 3] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 6, "Infinity is ignored by getArrayStats; 2 * 3 = 6");
});

test("Negative Infinity (ignored as non-finite by getArrayStats)", () => {
    const df = $df.dataFrame({ val: [2, -Infinity, 3] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 6, "-Infinity is ignored by getArrayStats; 2 * 3 = 6");
});

test("Two negative Infinities (all non-finite -> null)", () => {
    const df = $df.dataFrame({ val: [-Infinity, -Infinity] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, null, "all -Infinity values ignored -> null");
});

test("0 * Infinity (Infinity ignored -> 0)", () => {
    const df = $df.dataFrame({ val: [0, Infinity] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), `expected +0 (Infinity ignored), got ${String(res[0].p)}`);
});

test("Overflow to Infinity (MAX_VALUE * 2)", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, 2] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Infinity, "MAX_VALUE * 2 overflows to Infinity");
});

test("Underflow to 0 (MIN_VALUE * 0.5)", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, 0.5] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), `expected +0 for MIN_VALUE * 0.5, got ${String(res[0].p)}`);
});

test("TypedArray immutability (Float64Array)", () => {
    const raw = new Float64Array([2, 3, 5, 7]);
    const df = $df.dataFrame({ val: raw });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 210, "TypedArray product");
    assertDeepEqual(raw, [2, 3, 5, 7], "TypedArray must not be mutated");
});

test("groupBy().agg() basic", () => {
    const df = $df.dataFrame({ g: ["a", "b", "a", "b"], val: [2, 3, 5, 4] });
    const res = df
        .groupBy("g")
        .agg($df.col("val").product().alias("p"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res, [{ g: "a", p: 10 }, { g: "b", p: 12 }], "groupBy agg product");
});

test("groupBy().agg() on empty DataFrame", () => {
    const df = $df.dataFrame({ g: [] as string[], val: [] as number[] });
    const res = df.groupBy("g").agg($df.col("val").product().alias("p")).toDicts() as any[];
    assertEqual(res.length, 0, "groupBy agg on empty df returns 0 rows");
});

test("groupBy().agg() with all-null group", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b", "b"], val: [null, null, 3, 4] });
    const res = df
        .groupBy("g")
        .agg($df.col("val").product().alias("p"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(res, [{ g: "a", p: null }, { g: "b", p: 12 }], "groupBy agg all-null group is null");
});

test("groupBy().agg() with __proto__ group key", () => {
    const df = $df.dataFrame({ g: ["__proto__", "x", "__proto__"], val: [3, 5, 7] });
    const res = df
        .groupBy("g")
        .agg($df.col("val").product().alias("p"))
        .sort({ by: "g" })
        .toDicts() as any[];
    const protoRow = res.find(r => r.g === "__proto__");
    const xRow = res.find(r => r.g === "x");
    assert(protoRow !== undefined, "__proto__ group must exist");
    assertEqual(protoRow.p, 21, "__proto__ group product = 21");
    assertEqual(xRow.p, 5, "x group product = 5");
});

test(".over() window function with interleaved keys", () => {
    const df = $df.dataFrame({ g: ["a", "b", "a", "b"], val: [2, 3, 5, 4] });
    const res = df.withColumns($df.col("val").product().over("g").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), [10, 12, 10, 12], "over interleaved keys");
});

test(".over() window function with null group key", () => {
    const df = $df.dataFrame({ g: [null, "a", null, "a"], val: [2, 3, 6, 4] });
    const res = df.withColumns($df.col("val").product().over("g").alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), [12, 12, 12, 12], "over null group key");
});

test(".over() window function with multiple partition columns", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [2, 5, 3, 7]
    });
    const res = df.withColumns($df.col("val").product().over(["g1", "g2"]).alias("p")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.p), [10, 10, 3, 7], "over multi-col partition");
});

test("Filter then aggregate (predicate pushdown / subset)", () => {
    const df = $df.dataFrame({ flag: [true, false, true, false, true], val: [2, 100, 3, 200, 4] });
    const res = df
        .filter($df.col("flag").eq(true))
        .select([$df.col("val").product().alias("p")])
        .toDicts() as any[];
    assertEqual(res[0].p, 24, "filtered product = 2 * 3 * 4");
});

test("Expr reuse across DataFrames of different sizes", () => {
    const expr = $df.col("val").product().alias("p");
    const df1 = $df.dataFrame({ val: [2, 3] });
    const df2 = $df.dataFrame({ val: [2, 3, 4, 5] });
    const res1 = df1.select([expr]).toDicts() as any[];
    const res2 = df2.select([expr]).toDicts() as any[];
    assertEqual(res1[0].p, 6, "reused expr on size 2 df");
    assertEqual(res2[0].p, 120, "reused expr on size 4 df");
});

test("Idempotency across repeated evaluations", () => {
    const df = $df.dataFrame({ val: [2, 3, 5] });
    const r1 = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    const r2 = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(r1[0].p, r2[0].p, "repeated product evaluations match");
});

test("Unaliased product() keeps source column name", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").product()]).toDicts() as any[];
    assertEqual(res[0].val, 24, "unaliased product preserves column name");
});

test("Computed expression input", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    const res = df.select([$df.col("val").add(1).product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 24, "(1+1)*(2+1)*(3+1) = 24");
});

test("Special column name (spaces, punctuation)", () => {
    const colName = "weird col! (1/2)";
    const df = $df.dataFrame({ [colName]: [2, 4, 8] });
    const res = df.select([$df.col(colName).product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 64, "special column name product = 64");
});

test("Missing column throws an error", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let threw = false;
    try {
        df.select([$df.col("nonexistent").product().alias("p")]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column should throw");
});

test("Large 10,000-row dataset (all 1s with one 42)", () => {
    const n = 10_000;
    const vals = new Float64Array(n).fill(1);
    vals[5000] = 42;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 42, "10k-row product with single 42 and rest 1s");
});

test("Alternating signs [-1, 1, -1, 1]", () => {
    const df = $df.dataFrame({ val: [-1, 1, -1, 1] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, 1, "alternating signs even negatives yield +1");
});

test("Single 0 in 10k-row array of 1s", () => {
    const n = 10_000;
    const vals = new Float64Array(n).fill(1);
    vals[7500] = 0;
    const df = $df.dataFrame({ val: vals });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), `expected 0 in 10k-row array with single 0, got ${String(res[0].p)}`);
});

test("Subnormal underflow chain [1e-200, 1e-200]", () => {
    const df = $df.dataFrame({ val: [1e-200, 1e-200] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assert(Object.is(res[0].p, 0), `expected +0 for 1e-200 * 1e-200 underflow, got ${String(res[0].p)}`);
});

test("Overflow chain [1e200, 1e200]", () => {
    const df = $df.dataFrame({ val: [1e200, 1e200] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Infinity, "1e200 * 1e200 overflows to Infinity");
});

test("Number.MAX_VALUE * 1 does not overflow", () => {
    const df = $df.dataFrame({ val: [Number.MAX_VALUE, 1] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Number.MAX_VALUE, "MAX_VALUE * 1 preserves MAX_VALUE");
});

test("Number.MIN_VALUE * 2 doubles subnormal accurately", () => {
    const df = $df.dataFrame({ val: [Number.MIN_VALUE, 2] });
    const res = df.select([$df.col("val").product().alias("p")]).toDicts() as any[];
    assertEqual(res[0].p, Number.MIN_VALUE * 2, "MIN_VALUE * 2 matches IEEE-754 subnormal doubling");
});

test("groupBy().agg() with null group key", () => {
    const df = $df.dataFrame({ g: [null, "a", null, "a"], val: [2, 3, 5, 4] });
    const res = df.groupBy("g").agg($df.col("val").product().alias("p")).toDicts() as any[];
    const nullRow = res.find(r => r.g === null);
    const aRow = res.find(r => r.g === "a");
    assert(nullRow !== undefined, "null group row must exist");
    assertEqual(nullRow.p, 10, "null group product = 2 * 5");
    assertEqual(aRow.p, 12, "a group product = 3 * 4");
});

test("groupBy().agg() with multi-column keys", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 1, 2, 1],
        val: [2, 5, 3, 7]
    });
    const res = df
        .groupBy(["g1", "g2"])
        .agg($df.col("val").product().alias("p"))
        .sort({ by: ["g1", "g2"] })
        .toDicts() as any[];
    assertDeepEqual(
        res,
        [
            { g1: "a", g2: 1, p: 10 },
            { g1: "a", g2: 2, p: 3 },
            { g1: "b", g2: 1, p: 7 }
        ],
        "groupBy multi-col keys product"
    );
});

test("withColumns(col.product()) scalar broadcast without .over()", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.withColumns($df.col("val").product().alias("p")).toDicts() as any[];
    assertEqual(res.length, 3, "withColumns preserves row count");
    assertDeepEqual(res.map(r => r.p), [24, 24, 24], "scalar product broadcasts to all rows");
});

test("product().add(1) downstream numeric chaining", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").product().add(1).alias("p1")]).toDicts() as any[];
    assertEqual(res[0].p1, 25, "product().add(1) = 24 + 1 = 25");
});

test("Output dtype check", () => {
    const df = $df.dataFrame({ val: [2, 3, 4] });
    const res = df.select([$df.col("val").product().alias("p")]);
    assertEqual(res.schema.p.name, "Float64", "product output dtype is Float64");
});

test("Missing column error message check", () => {
    const df = $df.dataFrame({ val: [1, 2, 3] });
    let msg = "";
    try {
        df.select([$df.col("nonexistent_col").product().alias("p")]);
    } catch (e: any) {
        msg = String(e?.message ?? e);
    }
    assert(msg.length > 0, "missing column error must have a message");
    assert(msg.includes("nonexistent_col"), `error message should mention missing column, got: ${msg}`);
});

