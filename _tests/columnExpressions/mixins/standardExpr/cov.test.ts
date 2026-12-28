import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/cov.test.ts...");

/** 1. Positive sample covariance */
test("1. Positive sample covariance", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 2, 1e-12, "positive sample covariance");
});

/** 2. Negative sample covariance */
test("2. Negative sample covariance", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [6, 4, 2] });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, -2, 1e-12, "negative sample covariance");
});

/** 3. Zero covariance */
test("3. Zero covariance", () => {
    const df = $df.dataFrame({ a: [-1, 0, 1, 0], b: [0, 1, 0, -1] });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 0, 1e-12, "orthogonal series have zero covariance");
});

/** 4. Hand-calculated reference (N - 1 denominator) */
test("4. Hand-calculated reference (N - 1 denominator)", () => {
    const df = $df.dataFrame({ a: [2, 4, 6, 8], b: [1, 3, 7, 13] });
    // mean(a) = 5, mean(b) = 6
    // diffs: (-3,-5)=15, (-1,-3)=3, (1,1)=1, (3,7)=21 => sum = 40, cov = 40 / 3
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 40 / 3, 1e-12, "hand-calculated sample covariance");
});

/** 5. Constant column yields 0 covariance */
test("5. Constant column yields 0 covariance", () => {
    const df = $df.dataFrame({ a: [5, 5, 5, 5], b: [1, 2, 3, 4] });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 0, 1e-12, "constant column has zero covariance");
});

/** 6. Single valid pair (n = 1) returns null */
test("6. Single valid pair (n = 1) returns null", () => {
    const df = $df.dataFrame({ a: [10], b: [20] });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assert(Object.is(res[0].c, null), "single pair cannot compute sample covariance");
});

/** 7. Pairwise dropping of null on LHS and RHS */
test("7. Pairwise dropping of null on LHS and RHS", () => {
    const df = $df.dataFrame({
        a: [1, null, 2, 3],
        b: [2, 100, null, 6]
    });
    // valid pairs: (1, 2), (3, 6) => meanA=2, meanB=4, sum=(-1)(-2)+(1)(2)=4, cov=4/1=4
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 4, 1e-12, "pairwise drop of nulls");
});

/** 8. Pairwise dropping of undefined on LHS and RHS */
test("8. Pairwise dropping of undefined on LHS and RHS", () => {
    const df = $df.dataFrame({
        a: [1, undefined, 2, 3],
        b: [2, 50, undefined, 6]
    });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 4, 1e-12, "pairwise drop of undefined");
});

/** 9. Pairwise dropping of NaN on LHS and RHS */
test("9. Pairwise dropping of NaN on LHS and RHS", () => {
    const df = $df.dataFrame({
        a: [1, NaN, 2, 3],
        b: [2, 50, NaN, 6]
    });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 4, 1e-12, "pairwise drop of NaN");
});

/** 10. Pairwise dropping of Infinity on LHS and RHS */
test("10. Pairwise dropping of Infinity on LHS and RHS", () => {
    const df = $df.dataFrame({
        a: [1, Infinity, 2, 3],
        b: [2, 50, -Infinity, 6]
    });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 4, 1e-12, "pairwise drop of Infinity");
});

/** 11. Zero overlapping valid pairs returns null */
test("11. Zero overlapping valid pairs returns null", () => {
    const df = $df.dataFrame({
        a: [1, null, 3],
        b: [null, 2, null]
    });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assert(Object.is(res[0].c, null), "zero overlapping pairs returns null");
});

/** 12. Symmetry: cov(a, b) === cov(b, a) */
test("12. Symmetry: cov(a, b) === cov(b, a)", () => {
    const df = $df.dataFrame({ a: [2, 5, 7, 11], b: [3, 4, 9, 10] });
    const ab = (df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[])[0].c as number;
    const ba = (df.select($df.col("b").cov($df.col("a")).alias("c")).toDicts() as any[])[0].c as number;
    assertApproxEqual(ab, ba, 1e-12, "covariance is symmetric");
});

/** 13. Scaling and shift invariance: cov(k*a + c1, m*b + c2) = k*m*cov(a, b) */
{
    const df = $df.dataFrame({
        a: [1, 2, 3, 4],
        b: [5, 7, 6, 10],
        aT: [1 * 3 + 100, 2 * 3 + 100, 3 * 3 + 100, 4 * 3 + 100],
        bT: [5 * -2 + 50, 7 * -2 + 50, 6 * -2 + 50, 10 * -2 + 50]
    });
    const base = (df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[])[0].c as number;
    const scaled = (df.select($df.col("aT").cov($df.col("bT")).alias("c")).toDicts() as any[])[0].c as number;
    assertApproxEqual(scaled, base * -6, 1e-10, "scaling and shift invariance");
}

/** 14. TypedArray inputs (Int32Array, Float64Array, Float32Array) */
test("14. TypedArray inputs (Int32Array, Float64Array, Float32Array)", () => {
    const df = $df.dataFrame({
        i32: new Int32Array([1, 2, 3]),
        f64: new Float64Array([2, 4, 6]),
        f32: new Float32Array([6, 4, 2])
    });
    assertApproxEqual(
        (df.select($df.col("i32").cov($df.col("f64")).alias("c")).toDicts() as any[])[0].c,
        2,
        1e-12,
        "i32 vs f64"
    );
    assertApproxEqual(
        (df.select($df.col("f64").cov($df.col("f32")).alias("c")).toDicts() as any[])[0].c,
        -4,
        1e-6,
        "f64 vs f32"
    );
});

/** 15. TypedArray subarray with non-zero byteOffset */
test("15. TypedArray subarray with non-zero byteOffset", () => {
    const aBuf = new Float64Array([999, 1, 2, 3, 888]);
    const bBuf = new Float64Array([777, 2, 4, 6, 666]);
    const aSub = aBuf.subarray(1, 4);
    const bSub = bBuf.subarray(1, 4);
    assert(aSub.byteOffset > 0 && bSub.byteOffset > 0, "subarrays must have non-zero byteOffset");
    const df = $df.dataFrame({ a: aSub, b: bSub });
    assertApproxEqual(
        (df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[])[0].c,
        2,
        1e-12,
        "subarray cov"
    );
    assertDeepEqual(Array.from(aBuf), [999, 1, 2, 3, 888], "aBuf unchanged");
    assertDeepEqual(Array.from(bBuf), [777, 2, 4, 6, 666], "bBuf unchanged");
});

/** 16. 0-row DataFrame returns null with Float64 schema */
test("16. 0-row DataFrame returns null with Float64 schema", () => {
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c"));
    assertEqual(res.height, 1, "0-row DF cov has height 1");
    assert(Object.is((res.toDicts() as any[])[0].c, null), "0-row DF cov is null");
    assertEqual(res.schema.c, DataTypeRegistry.Float64, "output schema is Float64");
});

/** 17. Multi-row frame where pairwise dropping leaves only 1 valid pair */
test("17. Multi-row frame where pairwise dropping leaves only 1 valid pair", () => {
    const df = $df.dataFrame({ a: [1, null, NaN], b: [10, 20, 30] });
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assert(Object.is(res[0].c, null), "multi-row with 1 valid pair returns null");
});

/** 18. slice() before cov */
test("18. slice() before cov", () => {
    const df = $df.dataFrame({ a: [100, 1, 2, 3, 200], b: [500, 2, 4, 6, 600] });
    const res = df.slice(1, 4).select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 2, 1e-12, "sliced DF cov");
});

/** 19. Empty filter() before cov */
test("19. Empty filter() before cov", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const res = df.filter($df.col("a").gt(100)).select($df.col("a").cov($df.col("b")).alias("c"));
    assertEqual(res.height, 1, "empty filtered DF cov has height 1");
    assert(Object.is((res.toDicts() as any[])[0].c, null), "empty filtered DF cov is null");
    assertEqual(res.schema.c, DataTypeRegistry.Float64, "empty filtered DF cov schema is Float64");
});

/** 20. Interleaved groupBy().agg() with null keys, single-row/all-null groups, and 0-row groupBy */
test("20. Interleaved groupBy().agg() with null keys, single-row/all-null groups, and 0-row groupBy", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a"],
        a: [1, 1, 1, 3, 2, 2],
        b: [2, 5, 10, 6, 5, 20]
    });
    const res = df
        .groupBy("g")
        .agg($df.col("a").cov($df.col("b")).alias("c"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(res.length, 3, "groupBy returns 3 groups");
    assertDeepEqual(res.map(r => r.g), ["a", "b", null], "group keys sorted with null last");
    assertApproxEqual(res[0].c, 5, 1e-12, "group 'a' cov");
    assertApproxEqual(res[1].c, 4, 1e-12, "group 'b' cov");
    assertApproxEqual(res[2].c, 0, 1e-12, "group null cov");

    const dfEdge = $df.dataFrame({
        g: ["single", "allNull", "allNull"],
        a: [1, null, null],
        b: [2, null, null]
    });
    const edgeRes = dfEdge
        .groupBy("g")
        .agg($df.col("a").cov($df.col("b")).alias("c"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertEqual(edgeRes.length, 2, "edge groupBy returns 2 groups");
    assert(Object.is(edgeRes[0].c, null), "all-null group cov is null");
    assert(Object.is(edgeRes[1].c, null), "single-row group cov is null");

    const dfEmpty = $df.dataFrame({ g: [] as string[], a: [] as number[], b: [] as number[] });
    const emptyRes = dfEmpty.groupBy("g").agg($df.col("a").cov($df.col("b")).alias("c"));
    assertEqual(emptyRes.height, 0, "0-row groupBy returns height 0");
});

/** 21. Window .over("g") with interleaved and null keys */
test("21. Window .over(\"g\") with interleaved and null keys", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a"],
        a: [1, 1, 1, 3, 2, 2],
        b: [2, 5, 10, 6, 5, 20]
    });
    const res = df.withColumns($df.col("a").cov($df.col("b")).over("g").alias("c")).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.c),
        [4, 0, 5, 4, 0, 5],
        "over('g') broadcasts group cov"
    );
});

/** 22. Default unaliased column name */
test("22. Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const res = df.select($df.col("a").cov($df.col("b")));
    assertDeepEqual(res.columns, ["a"], "default unaliased column name is LHS name 'a'");
    const row = (res.toDicts() as any[])[0];
    assertApproxEqual(row[res.columns[0]], 2, 1e-12, "unaliased cov value");
});

/** 23. Missing column error on LHS */
test("23. Missing column error on LHS", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    let threw = false;
    try {
        df.select($df.col("missingLhs").cov($df.col("b")).alias("c"));
    } catch (err) {
        threw = true;
        const msg = err instanceof Error ? err.message : String(err);
        assert(msg.includes("missingLhs"), `error should mention missingLhs, got: ${msg}`);
    }
    assert(threw, "missing LHS column should throw");
});

/** 24. Missing column error on RHS */
test("24. Missing column error on RHS", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    let threw = false;
    try {
        df.select($df.col("a").cov($df.col("missingRhs")).alias("c"));
    } catch (err) {
        threw = true;
        const msg = err instanceof Error ? err.message : String(err);
        assert(msg.includes("missingRhs"), `error should mention missingRhs, got: ${msg}`);
    }
    assert(threw, "missing RHS column should throw");
});

/** 25. Cross-DataFrame expression reuse */
test("25. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("a").cov($df.col("b")).alias("c");
    const df1 = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const df2 = $df.dataFrame({ a: [1, 2, 3], b: [6, 4, 2] });
    assertApproxEqual((df1.select(expr).toDicts() as any[])[0].c, 2, 1e-12, "reused expr on df1");
    assertApproxEqual((df2.select(expr).toDicts() as any[])[0].c, -2, 1e-12, "reused expr on df2");
});

/** 26. Source DataFrame and caller array immutability */
test("26. Source DataFrame and caller array immutability", () => {
    const aArr = [1, 2, 3];
    const bArr = [2, 4, 6];
    const aBuf = new Float64Array([999, 1, 2, 3, 888]);
    const bBuf = new Float64Array([777, 2, 4, 6, 666]);
    const df = $df.dataFrame({ a: aArr, b: bArr, sa: aBuf.subarray(1, 4), sb: bBuf.subarray(1, 4) });
    const before = df.toDicts();
    const out = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(out[0].c, 2, 1e-12, "materialized cov result");
    assertDeepEqual(df.toDicts(), before, "source DataFrame unchanged");
    assertDeepEqual(aArr, [1, 2, 3], "caller JS array a unchanged");
    assertDeepEqual(bArr, [2, 4, 6], "caller JS array b unchanged");
    assertDeepEqual(Array.from(aBuf), [999, 1, 2, 3, 888], "backing buffer aBuf unchanged");
    assertDeepEqual(Array.from(bBuf), [777, 2, 4, 6, 666], "backing buffer bBuf unchanged");
});

/** 27. Large 10,000-row DataFrame check */
test("27. Large 10,000-row DataFrame check", () => {
    const n = 10_000;
    const a = new Float64Array(n);
    const b = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i;
        b[i] = 2 * i + 5;
    }
    // sample var(0..n-1) = n * (n + 1) / 12, cov(a, 2a+5) = 2 * var(a)
    const expected = 2 * ((n * (n + 1)) / 12);
    const df = $df.dataFrame({ a, b });
    assertApproxEqual(
        (df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[])[0].c,
        expected,
        1e-4,
        "10k-row cov"
    );
});

/** 28. Catastrophic cancellation resistance with large baseline offset */
test("28. Catastrophic cancellation resistance with large baseline offset", () => {
    const df = $df.dataFrame({
        a: [1e9 + 1, 1e9 + 2, 1e9 + 3, 1e9 + 4],
        b: [1e9 + 2, 1e9 + 4, 1e9 + 6, 1e9 + 8],
        cConst: [1e9, 1e9, 1e9, 1e9]
    });
    const res = df
        .select(
            $df.col("a").cov($df.col("b")).alias("ab"),
            $df.col("cConst").cov($df.col("cConst")).alias("cc")
        )
        .toDicts() as any[];
    assertApproxEqual(res[0].ab, 10 / 3, 1e-6, "large offset cov equals 10/3");
    assert(Object.is(res[0].cc, 0), "huge constant self-cov is strict +0");
});

/** 29. Self-covariance equals sample variance, and constant self-covariance is 0 */
test("29. Self-covariance equals sample variance, and constant self-covariance is 0", () => {
    const df = $df.dataFrame({
        x: [2, 4, 4, 4, 5, 5, 7, 9],
        k: [7, 7, 7, 7, 7, 7, 7, 7]
    });
    const res = df
        .select(
            $df.col("x").cov($df.col("x")).alias("covXX"),
            $df.col("x").std().alias("stdX"),
            $df.col("k").cov($df.col("k")).alias("covKK")
        )
        .toDicts() as any[];
    assertApproxEqual(res[0].covXX, res[0].stdX * res[0].stdX, 1e-12, "cov(x, x) === var(x)");
    assert(Object.is(res[0].covKK, 0), "constant cov(x, x) === 0");
});

/** 30. Relation to corr: cov(a, b) / (std(a) * std(b)) === corr(a, b) */
{
    const df = $df.dataFrame({ a: [2, 4, 6, 8, 11], b: [1, 3, 7, 13, 12] });
    const res = df
        .select(
            $df.col("a").cov($df.col("b")).alias("covAB"),
            $df.col("a").std().alias("stdA"),
            $df.col("b").std().alias("stdB"),
            $df.col("a").corr($df.col("b")).alias("corrAB")
        )
        .toDicts() as any[];
    assertApproxEqual(
        res[0].covAB / (res[0].stdA * res[0].stdB),
        res[0].corrAB,
        1e-12,
        "cov / (stdA * stdB) matches corr"
    );
}

/** 31. Order / permutation invariance */
test("31. Order / permutation invariance", () => {
    const df1 = $df.dataFrame({ a: [2, 4, 6, 8], b: [1, 3, 7, 13] });
    const df2 = $df.dataFrame({ a: [6, 2, 8, 4], b: [7, 1, 13, 3] });
    const c1 = (df1.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[])[0].c;
    const c2 = (df2.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[])[0].c;
    assertApproxEqual(c1, c2, 1e-12, "permutation invariance");
});

/** 32. Constant RHS and -0 values yield strict +0 */
test("32. Constant RHS and -0 values yield strict +0", () => {
    const df = $df.dataFrame({
        a: [1, 2, 3, 4],
        k: [5, 5, 5, 5],
        z1: [-0, 0, -0, 0],
        z2: [0, -0, 0, -0]
    });
    const res = df
        .select(
            $df.col("a").cov($df.col("k")).alias("constRhs"),
            $df.col("z1").cov($df.col("z2")).alias("negZero")
        )
        .toDicts() as any[];
    assert(Object.is(res[0].constRhs, 0), "constant RHS cov is strict +0");
    assert(Object.is(res[0].negZero, 0), "-0 cov is strict +0");
});

/** 33. All-null columns and outlier on dropped row */
test("33. All-null columns and outlier on dropped row", () => {
    const df = $df.dataFrame({
        a: [null, 2, 4, 6, 8],
        b: [1e9, 1, 3, 7, 13],
        n1: [null, null, null, null, null] as (number | null)[],
        n2: [null, null, null, null, null] as (number | null)[]
    });
    const res = df
        .select(
            $df.col("a").cov($df.col("b")).alias("droppedOutlier"),
            $df.col("n1").cov($df.col("n2")).alias("allNull")
        )
        .toDicts() as any[];
    assertApproxEqual(res[0].droppedOutlier, 40 / 3, 1e-12, "outlier on dropped row ignored");
    assert(Object.is(res[0].allNull, null), "all-null columns return null");
});

/** 34. Sparse JS array */
test("34. Sparse JS array", () => {
    // eslint-disable-next-line no-sparse-arrays
    const a = [1, , 2, 3] as (number | undefined)[];
    const df = $df.dataFrame({ a, b: [2, 999, 4, 6] });
    // valid pairs: (1, 2), (2, 4), (3, 6) => cov = 2
    const res = df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 2, 1e-12, "sparse JS array hole dropped");
});

/** 35. Raw array literal operand and length mismatch check */
test("35. Raw array literal operand and length mismatch check", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select($df.col("a").cov([2, 4, 6] as any).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 2, 1e-12, "raw array literal operand cov");

    // NOTE: length mismatch currently does not throw; it silently treats missing elements as undefined/null.
    // Valid pairs: (1, 2), (2, 4) => meanA=1.5, meanB=3, cov = 1 / 1 = 1
    const mismatch = df.select($df.col("a").cov([2, 4] as any).alias("c")).toDicts() as any[];
    assertApproxEqual(mismatch[0].c, 1, 1e-12, "raw array literal length mismatch drops missing tail");
});

/** 36. Computed operands and $df.lit() */
test("36. Computed operands and $df.lit()", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const res = df
        .select(
            $df.col("a").mul(2).cov($df.col("b").add(1)).alias("computed"),
            $df.lit(5).cov($df.col("a")).alias("litCov")
        )
        .toDicts() as any[];
    assertApproxEqual(res[0].computed, 4, 1e-12, "computed operands cov");
    assert(Object.is(res[0].litCov, 0), "lit(5).cov(col('a')) is 0");
});

/** 37. Multi-column LHS projection */
test("37. Multi-column LHS projection", () => {
    const df = $df.dataFrame({
        pos: [1, 2, 3],
        neg: [6, 4, 2],
        constant: [5, 5, 5],
        target: [2, 4, 6]
    });
    const res = df.select($df.col(["pos", "neg", "constant"]).cov($df.col("target")));
    assertDeepEqual(res.columns, ["pos", "neg", "constant"], "multi-col LHS column names");
    const row = (res.toDicts() as any[])[0];
    assertApproxEqual(row.pos, 2, 1e-12, "multi-col pos cov");
    assertApproxEqual(row.neg, -4, 1e-12, "multi-col neg cov");
    assert(Object.is(row.constant, 0), "multi-col constant cov");
});

/** 38. Aliased RHS precedence keeps LHS name */
test("38. Aliased RHS precedence keeps LHS name", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const res = df.select($df.col("a").cov($df.col("b").alias("bAlias")));
    assertDeepEqual(res.columns, ["a"], "aliased RHS keeps LHS name 'a'");
    const row = (res.toDicts() as any[])[0];
    assertApproxEqual(row.a, 2, 1e-12, "aliased RHS cov value");
});

/** 39. Multiple .cov() calls in one select */
test("39. Multiple .cov() calls in one select", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6], c: [6, 4, 2] });
    const res = df
        .select(
            $df.col("a").cov($df.col("b")).alias("ab"),
            $df.col("a").cov($df.col("c")).alias("ac"),
            $df.col("b").cov($df.col("c")).alias("bc")
        )
        .toDicts() as any[];
    assertApproxEqual(res[0].ab, 2, 1e-12, "select ab");
    assertApproxEqual(res[0].ac, -2, 1e-12, "select ac");
    assertApproxEqual(res[0].bc, -4, 1e-12, "select bc");
});

/** 40. withColumns() broadcast and immutability */
test("40. withColumns() broadcast and immutability", () => {
    const df = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const before = df.toDicts();
    const res = df.withColumns($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [2, 2, 2], "withColumns broadcasts cov");
    assertDeepEqual(df.toDicts(), before, "withColumns leaves source immutable");
});

/** 41. Multi-column .over(["g1", "g2"]) and null vs "null" vs "" group keys */
test("41. Multi-column .over([\"g1\", \"g2\"]) and null vs \"null\" vs \"\" group keys", () => {
    const df = $df.dataFrame({
        g1: ["x", "x", "x", "x", "y", "y"],
        g2: [null, null, "null", "null", "", ""],
        a: [1, 2, 1, 3, 2, 4],
        b: [2, 4, 1, 5, 10, 14]
    });
    const res = df
        .withColumns($df.col("a").cov($df.col("b")).over(["g1", "g2"]).alias("c"))
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [1, 1, 4, 4, 4, 4], "multi-col over distinguishes null, 'null', ''");
});

/** 42. Extended cross-DF reuse (0-row -> constant -> positive -> negative -> all-null -> 0-row) */
test("42. Extended cross-DF reuse (0-row -> constant -> positive -> negative -> all-null -> 0-row)", () => {
    const expr = $df.col("a").cov($df.col("b")).alias("c");
    const df0 = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const dfConst = $df.dataFrame({ a: [5, 5, 5], b: [1, 2, 3] });
    const dfPos = $df.dataFrame({ a: [1, 2, 3], b: [2, 4, 6] });
    const dfNeg = $df.dataFrame({ a: [1, 2, 3], b: [6, 4, 2] });
    const dfNull = $df.dataFrame({ a: [null, null] as (number | null)[], b: [null, null] as (number | null)[] });

    assert(Object.is((df0.select(expr).toDicts() as any[])[0].c, null), "reuse 0-row #1");
    assert(Object.is((dfConst.select(expr).toDicts() as any[])[0].c, 0), "reuse constant");
    assertApproxEqual((dfPos.select(expr).toDicts() as any[])[0].c, 2, 1e-12, "reuse positive");
    assertApproxEqual((dfNeg.select(expr).toDicts() as any[])[0].c, -2, 1e-12, "reuse negative");
    assert(Object.is((dfNull.select(expr).toDicts() as any[])[0].c, null), "reuse all-null");
    assert(Object.is((df0.select(expr).toDicts() as any[])[0].c, null), "reuse 0-row #2");
});

/** 43. 10k-row high-baseline offset test */
test("43. 10k-row high-baseline offset test", () => {
    const n = 10_000;
    const a = new Float64Array(n);
    const b = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = 1e9 + i;
        b[i] = 1e9 + 2 * i + 5;
    }
    const expected = 2 * ((n * (n + 1)) / 12);
    const df = $df.dataFrame({ a, b });
    assertApproxEqual(
        (df.select($df.col("a").cov($df.col("b")).alias("c")).toDicts() as any[])[0].c,
        expected,
        1e-2,
        "10k-row high-baseline offset cov"
    );
});

console.log("All columnExpressions/mixins/standardExpr/cov.test.ts tests passed!");
