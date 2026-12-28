import { $df, DataTypeRegistry } from "df-script";
import { assert, assertApproxEqual, assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/div.test.ts...");

/** 1. Positive division */
test("1. Positive division", () => {
    const df = $df.dataFrame({ a: [10, 20], b: [2, 5] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 5, "10 / 2");
    assertEqual(res[1].c, 4, "20 / 5");
});

/** 2. Negative division */
test("2. Negative division", () => {
    const df = $df.dataFrame({ a: [-20, 20, -20], b: [5, -5, -5] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, -4, "-20 / 5");
    assertEqual(res[1].c, -4, "20 / -5");
    assertEqual(res[2].c, 4, "-20 / -5");
});

/** 3. Fractional division */
test("3. Fractional division", () => {
    const df = $df.dataFrame({ a: [1, 7], b: [4, 2] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 0.25, "1 / 4");
    assertEqual(res[1].c, 3.5, "7 / 2");
});

/** 4. Division by 0 returns null */
test("4. Division by 0 returns null", () => {
    const df = $df.dataFrame({ a: [10, -10], b: [0, 0] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "10 / 0");
    assertEqual(res[1].c, null, "-10 / 0");
});

/** 5. Division by -0 returns null */
test("5. Division by -0 returns null", () => {
    const df = $df.dataFrame({ a: [10, -10], b: [-0, -0] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "10 / -0");
    assertEqual(res[1].c, null, "-10 / -0");
});

/** 6. 0 / 0 returns null */
test("6. 0 / 0 returns null", () => {
    const df = $df.dataFrame({ a: [0], b: [0] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "0 / 0");
});

/** 7. Infinity division */
test("7. Infinity division", () => {
    const df = $df.dataFrame({ a: [Infinity, 1], b: [2, Infinity] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, Infinity, "Infinity / 2");
    assertEqual(res[1].c, 0, "1 / Infinity");
});

/** 8. -Infinity division */
test("8. -Infinity division", () => {
    const df = $df.dataFrame({ a: [-Infinity, 1], b: [2, -Infinity] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, -Infinity, "-Infinity / 2");
    assert(Object.is(res[1].c, -0), `1 / -Infinity should be -0, got ${res[1].c}`);
});

/** 9. Infinity / Infinity returns NaN */
test("9. Infinity / Infinity returns NaN", () => {
    const df = $df.dataFrame({ a: [Infinity], b: [Infinity] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assert(Number.isNaN(res[0].c), `Infinity / Infinity should be NaN, got ${res[0].c}`);
});

/** 10. NaN propagation */
test("10. NaN propagation", () => {
    const df = $df.dataFrame({ a: [NaN, 1], b: [1, NaN] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assert(Number.isNaN(res[0].c), "NaN / 1");
    assert(Number.isNaN(res[1].c), "1 / NaN");
});

/** 11. -0 / 2 preserves -0 (Object.is check) */
test("11. -0 / 2 preserves -0 (Object.is check)", () => {
    const df = $df.dataFrame({ a: [-0], b: [2] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assert(Object.is(res[0].c, -0), `-0 / 2 should be -0, got ${res[0].c}`);
});

/** 12. null and undefined on LHS and RHS return null */
test("12. null and undefined on LHS and RHS return null", () => {
    const df = $df.dataFrame({
        a: [null, undefined, 10, 10],
        b: [2, 2, null, undefined],
    });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    for (let i = 0; i < 4; i++) {
        assertEqual(res[i].c, null, `null/undefined row ${i}`);
    }
});

/** 13. BigInt division (known bug: 10n / 0n throws RangeError because r === 0 misses 0n) */
test("13. BigInt division (known bug: 10n / 0n throws RangeError because r === 0 misses 0n)", () => {
    const df = $df.dataFrame({ a: [10n, -20n, 0n, -10n], b: [2n, 5n, 5n, 3n] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 5n, "10n / 2n");
    assertEqual(res[1].c, -4n, "-20n / 5n");
    assertEqual(res[2].c, 0n, "0n / 5n");
    assertEqual(res[3].c, -3n, "-10n / 3n truncates toward zero");
    const dfZero = $df.dataFrame({ a: [10n], b: [0n] });
    const resZero = dfZero.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(resZero[0].c, null, "div(10n, 0n) returns null");
});

/** 14. Scalar denominator */
test("14. Scalar denominator", () => {
    const df = $df.dataFrame({ a: [10, 20, -5] });
    const res = df.select($df.col("a").div(2).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 5, "10 / 2");
    assertEqual(res[1].c, 10, "20 / 2");
    assertEqual(res[2].c, -2.5, "-5 / 2");
});

/** 15. $df.lit() denominator */
test("15. $df.lit() denominator", () => {
    const df = $df.dataFrame({ a: [10, 20] });
    const res = df.select($df.col("a").div($df.lit(4)).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 2.5, "10 / lit(4)");
    assertEqual(res[1].c, 5, "20 / lit(4)");
});

/** 16. Computed expressions on both sides */
test("16. Computed expressions on both sides", () => {
    const df = $df.dataFrame({ a: [10, 28], b: [3, 6] });
    const res = df.select($df.col("a").add(2).div($df.col("b").sub(1)).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 6, "(10 + 2) / (3 - 1)");
    assertEqual(res[1].c, 6, "(28 + 2) / (6 - 1)");
});

/** 17. Non-numeric coercion guards (LHS and RHS) */
test("17. Non-numeric coercion guards (LHS and RHS)", () => {
    const df = $df.dataFrame({
        a: ["", "-42", false, true, new Date("invalid"), 1, 1, 1, 1, 1] as any[],
        b: [1, 1, 1, 1, 1, "", "-42", false, true, new Date("invalid")] as any[],
    });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        assertEqual(res[i].c, null, `non-numeric guard index ${i}`);
    }
});

/** 18. Int32Array inputs */
test("18. Int32Array inputs", () => {
    const a = new Int32Array([10, -9]);
    const b = new Int32Array([2, 3]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 5, "Int32Array[0]");
    assertEqual(res[1].c, -3, "Int32Array[1]");
    assertDeepEqual(a, [10, -9], "Int32Array a immutable");
    assertDeepEqual(b, [2, 3], "Int32Array b immutable");
});

/** 19. Float64Array inputs */
test("19. Float64Array inputs", () => {
    const a = new Float64Array([9.0, -10.0]);
    const b = new Float64Array([2.0, 4.0]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 4.5, "Float64Array[0]");
    assertEqual(res[1].c, -2.5, "Float64Array[1]");
    assertDeepEqual(a, [9.0, -10.0], "Float64Array a immutable");
    assertDeepEqual(b, [2.0, 4.0], "Float64Array b immutable");
});

/** 20. Float32Array inputs (including non-dyadic values) */
test("20. Float32Array inputs (including non-dyadic values)", () => {
    const a = new Float32Array([7.5, -3.0, 1, 0.1]);
    const b = new Float32Array([2.5, 1.5, 3, 0.3]);
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertApproxEqual(res[0].c, 3, 1e-6, "Float32Array[0]");
    assertApproxEqual(res[1].c, -2, 1e-6, "Float32Array[1]");
    assertApproxEqual(res[2].c, 1 / 3, 1e-6, "Float32Array 1 / 3");
    assertApproxEqual(res[3].c, 1 / 3, 1e-6, "Float32Array 0.1 / 0.3");
    assertEqual(a[0], 7.5, "Float32Array a[0] immutable");
    assertEqual(a[1], -3.0, "Float32Array a[1] immutable");
    assertEqual(a[2], 1, "Float32Array a[2] immutable");
    assertEqual(b[0], 2.5, "Float32Array b[0] immutable");
    assertEqual(b[1], 1.5, "Float32Array b[1] immutable");
    assertEqual(b[2], 3, "Float32Array b[2] immutable");
});

/** 21. TypedArray subarray (non-zero byteOffset) and backing buffer check */
test("21. TypedArray subarray (non-zero byteOffset) and backing buffer check", () => {
    const backA = new Float64Array([99, 10, 20, 77]);
    const backB = new Float64Array([88, 2, 5, 66]);
    const subA = backA.subarray(1, 3);
    const subB = backB.subarray(1, 3);
    assert(subA.byteOffset > 0 && subB.byteOffset > 0, "subarrays should have non-zero byteOffset");
    const df = $df.dataFrame({ a: subA, b: subB });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 5, "subarray[0]");
    assertEqual(res[1].c, 4, "subarray[1]");
    assertDeepEqual(backA, [99, 10, 20, 77], "backA immutable");
    assertDeepEqual(backB, [88, 2, 5, 66], "backB immutable");
});

/** 22. 0-row DataFrame schema check */
test("22. 0-row DataFrame schema check", () => {
    const df = $df.dataFrame(
        { a: [] as number[], b: [] as number[] },
        { a: DataTypeRegistry.Float64, b: DataTypeRegistry.Float64 },
    );
    const out = df.select($df.col("a").div($df.col("b")).alias("c"));
    assertEqual(out.height, 0, "0-row height");
    assert(out.columns.includes("c"), "0-row output has column c");
    assertEqual(out.schema.c, DataTypeRegistry.Float64, "0-row output schema Float64");
});

/** 23. 1-row DataFrame */
test("23. 1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [42], b: [6] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res.length, 1, "1-row length");
    assertEqual(res[0].c, 7, "1-row value");
});

/** 24. slice() */
test("24. slice()", () => {
    const df = $df.dataFrame({ a: [10, 20, 30, 40], b: [2, 4, 5, 8] });
    const res = df.slice(1, 3).select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res.length, 2, "sliced length");
    assertEqual(res[0].c, 5, "sliced[0]");
    assertEqual(res[1].c, 6, "sliced[1]");
});

/** 25. empty filter() */
test("25. empty filter()", () => {
    const df = $df.dataFrame({ a: [10, 20], b: [2, 4] });
    const out = df.filter($df.col("a").gt(100)).select($df.col("a").div($df.col("b")).alias("c"));
    assertEqual(out.height, 0, "empty filter height");
    assertEqual(out.schema.c, DataTypeRegistry.Int32, "empty filter schema.c");
});

/** 26. Interleaved groupBy().agg() */
test("26. Interleaved groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["b", "a", "b", "a"],
        a: [10, 20, 30, 40],
        b: [2, 4, 5, 8],
    });
    const res = df.groupBy("g").agg($df.col("a").div($df.col("b")).sum().alias("s")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 2, "groupBy count");
    assertEqual(res[0].g, "a", "group a key");
    assertEqual(res[0].s, 10, "group a sum (5+5)");
    assertEqual(res[1].g, "b", "group b key");
    assertEqual(res[1].s, 11, "group b sum (5+6)");
});

/** 27. Null-key groupBy().agg() */
test("27. Null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: [null, "a", null],
        a: [10, 20, 30],
        b: [2, 4, 5],
    });
    const res = df.groupBy("g").agg($df.col("a").div($df.col("b")).sum().alias("s")).toDicts() as any[];
    const nullGroup = res.find((r) => r.g === null);
    const aGroup = res.find((r) => r.g === "a");
    assert(nullGroup !== undefined, "null group present");
    assertEqual(nullGroup.s, 11, "null group sum");
    assert(aGroup !== undefined, "a group present");
    assertEqual(aGroup.s, 5, "a group sum");
});

/** 28. Window .over("g") */
test("28. Window .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", "b", "a"],
        a: [10, 20, 30],
        b: [2, 4, 5],
    });
    const res = df.select([
        $df.col("g"),
        $df.col("a").div($df.col("b")).sum().over("g").alias("w"),
    ]).toDicts() as any[];
    assertEqual(res[0].w, 11, "over row 0");
    assertEqual(res[1].w, 5, "over row 1");
    assertEqual(res[2].w, 11, "over row 2");
});

/** 29. Nested .arr.eval() */
test("29. Nested .arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[10, -4], [], null] as (number[] | null)[] });
    const res = df.select($df.col("arr").arr.eval($df.element().div(2)).alias("c")).toDicts() as any[];
    assertDeepEqual(res[0].c, [5, -2], "arr.eval[0]");
    assertDeepEqual(res[1].c, [], "arr.eval empty array");
    assertEqual(res[2].c, null, "arr.eval null");
});

/** 30. withColumns() overwrite and append */
test("30. withColumns() overwrite and append", () => {
    const df = $df.dataFrame({ a: [10, 20], b: [2, 5] });
    const overwritten = df.withColumns({ a: $df.col("a").div($df.col("b")) });
    assertDeepEqual(overwritten.columns, ["a", "b"], "withColumns overwrite keeps column order");
    const res = overwritten.toDicts() as any[];
    assertEqual(res[0].a, 5, "withColumns overwrite row 0");
    assertEqual(res[1].a, 4, "withColumns overwrite row 1");
    assertEqual(res[0].b, 2, "withColumns b[0] untouched");
    assertEqual(res[1].b, 5, "withColumns b[1] untouched");
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].a, 10, "source df a[0] unmutated");
    assertEqual(orig[1].a, 20, "source df a[1] unmutated");

    const appended = df.withColumns({ c: $df.col("a").div($df.col("b")) });
    assertDeepEqual(appended.columns, ["a", "b", "c"], "withColumns append column order");
    const appRes = appended.toDicts() as any[];
    assertEqual(appRes[0].c, 5, "withColumns append row 0");
    assertEqual(appRes[1].c, 4, "withColumns append row 1");
});

/** 31. Default unaliased column name */
test("31. Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [10] });
    const out = df.select($df.col("a").div(2));
    assertDeepEqual(out.columns, ["a"], "default unaliased name");
    assertEqual((out.toDicts() as any[])[0].a, 5, "default unaliased value");
});

/** 32. Missing LHS column error citing "missing" */
test("32. Missing LHS column error citing \"missing\"", () => {
    const df = $df.dataFrame({ a: [1] });
    let msg = "";
    try {
        df.select($df.col("missing").div(2));
    } catch (err) {
        msg = err instanceof Error ? err.message : String(err);
    }
    assert(msg.includes("missing"), `Expected LHS error citing "missing", got: ${msg}`);
});

/** 33. Missing RHS column error citing "missing" */
test("33. Missing RHS column error citing \"missing\"", () => {
    const df = $df.dataFrame({ a: [1] });
    let msg = "";
    try {
        df.select($df.col("a").div($df.col("missing")));
    } catch (err) {
        msg = err instanceof Error ? err.message : String(err);
    }
    assert(msg.includes("missing"), `Expected RHS error citing "missing", got: ${msg}`);
});

/** 34. Cross-DF expression reuse */
test("34. Cross-DF expression reuse", () => {
    const expr = $df.col("a").div(2).alias("c");
    const df1 = $df.dataFrame({ a: [10] });
    const df2 = $df.dataFrame({ a: [30] });
    assertEqual((df1.select(expr).toDicts() as any[])[0].c, 5, "reuse df1");
    assertEqual((df2.select(expr).toDicts() as any[])[0].c, 15, "reuse df2");
});

/** 35. Materialized source immutability */
test("35. Materialized source immutability", () => {
    const rawA = [10, 20];
    const rawB = [2, 5];
    const df = $df.dataFrame({ a: rawA, b: rawB });
    df.select($df.col("a").div($df.col("b")).alias("c")).toDicts();
    const orig = df.toDicts() as any[];
    assertEqual(orig[0].a, 10, "source a[0] intact");
    assertEqual(orig[1].a, 20, "source a[1] intact");
    assertEqual(orig[0].b, 2, "source b[0] intact");
    assertEqual(orig[1].b, 5, "source b[1] intact");
    assertDeepEqual(rawA, [10, 20], "caller rawA untouched");
    assertDeepEqual(rawB, [2, 5], "caller rawB untouched");
});

/** 36. Full 10,000-row loop */
test("36. Full 10,000-row loop", () => {
    const n = 10000;
    const a = new Float64Array(n);
    const b = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i - 5000;
        b[i] = (i % 7) + 1;
    }
    const df = $df.dataFrame({ a, b });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res.length, n, "10k row count");
    for (let i = 0; i < n; i++) {
        assertEqual(res[i].c, a[i] / b[i], `10k row ${i}`);
    }
});

/** 37. Overflow and underflow (MAX_VALUE / 0.5, MIN_VALUE / 2) */
test("37. Overflow and underflow (MAX_VALUE / 0.5, MIN_VALUE / 2)", () => {
    const df = $df.dataFrame({
        a: [Number.MAX_VALUE, -Number.MAX_VALUE, Number.MIN_VALUE],
        b: [0.5, 0.5, 2],
    });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, Infinity, "MAX_VALUE / 0.5 -> Infinity");
    assertEqual(res[1].c, -Infinity, "-MAX_VALUE / 0.5 -> -Infinity");
    assert(Object.is(res[2].c, 0), `MIN_VALUE / 2 should underflow to +0, got ${res[2].c}`);
});

/** 38. Full ±Infinity / ±0 matrix */
test("38. Full ±Infinity / ±0 matrix", () => {
    const df = $df.dataFrame({
        a: [Infinity, Infinity, -Infinity, -Infinity, Infinity, -Infinity, 0, -0],
        b: [0, -0, 0, -0, -Infinity, Infinity, Infinity, Infinity],
    });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "Infinity / 0 -> null");
    assertEqual(res[1].c, null, "Infinity / -0 -> null");
    assertEqual(res[2].c, null, "-Infinity / 0 -> null");
    assertEqual(res[3].c, null, "-Infinity / -0 -> null");
    assert(Number.isNaN(res[4].c), "Infinity / -Infinity -> NaN");
    assert(Number.isNaN(res[5].c), "-Infinity / Infinity -> NaN");
    assert(Object.is(res[6].c, 0), "0 / Infinity -> +0");
    assert(Object.is(res[7].c, -0), "-0 / Infinity -> -0");
});

/** 39. $df.lit(10).div(col) */
test("39. $df.lit(10).div(col)", () => {
    const df = $df.dataFrame({ b: [2, 5, 0, null] });
    const res = df.select($df.lit(10).div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 5, "lit(10) / 2");
    assertEqual(res[1].c, 2, "lit(10) / 5");
    assertEqual(res[2].c, null, "lit(10) / 0");
    assertEqual(res[3].c, null, "lit(10) / null");
});

/** 40. Scalar col.div(0 / -0 / null / NaN / Infinity) */
test("40. Scalar col.div(0 / -0 / null / NaN / Infinity)", () => {
    const df = $df.dataFrame({ a: [10, -10] });
    const res = df.select([
        $df.col("a").div(0).alias("d0"),
        $df.col("a").div(-0).alias("dm0"),
        $df.col("a").div(null).alias("dn"),
        $df.col("a").div(NaN).alias("dnan"),
        $df.col("a").div(Infinity).alias("dinf"),
    ]).toDicts() as any[];
    assertEqual(res[0].d0, null, "10 / 0");
    assertEqual(res[0].dm0, null, "10 / -0");
    assertEqual(res[0].dn, null, "10 / null");
    assert(Number.isNaN(res[0].dnan), "10 / NaN");
    assert(Object.is(res[0].dinf, 0), "10 / Infinity");
    assertEqual(res[1].d0, null, "-10 / 0");
    assertEqual(res[1].dm0, null, "-10 / -0");
    assertEqual(res[1].dn, null, "-10 / null");
    assert(Number.isNaN(res[1].dnan), "-10 / NaN");
    assert(Object.is(res[1].dinf, -0), "-10 / Infinity");
});

/** 41. Sparse arrays */
test("41. Sparse arrays", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparseA = [, 10] as number[];
    // eslint-disable-next-line no-sparse-arrays
    const sparseB = [2, ,] as number[];
    const df = $df.dataFrame({ a: sparseA, b: sparseB });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "sparse LHS hole -> null");
    assertEqual(res[1].c, null, "sparse RHS hole -> null");
});

/** 42. Chaining (.div().abs()) */
test("42. Chaining (.div().abs())", () => {
    const df = $df.dataFrame({ a: [-10, 20], b: [2, -5] });
    const res = df.select($df.col("a").div($df.col("b")).abs().alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 5, "(-10 / 2).abs()");
    assertEqual(res[1].c, 4, "(20 / -5).abs()");
});

/** 43. Empty TypedArrays (Int32Array, Float64Array) */
test("43. Empty TypedArrays (Int32Array, Float64Array)", () => {
    const dfI32 = $df.dataFrame({ a: new Int32Array(0), b: new Int32Array(0) });
    const outI32 = dfI32.select($df.col("a").div($df.col("b")).alias("c"));
    assertEqual(outI32.height, 0, "empty Int32Array height");
    assert(outI32.columns.includes("c"), "empty Int32Array has column c");
    assertEqual(outI32.schema.c, DataTypeRegistry.Utf8, "empty Int32Array schema");

    const dfF64 = $df.dataFrame({ a: new Float64Array(0), b: new Float64Array(0) });
    const outF64 = dfF64.select($df.col("a").div($df.col("b")).alias("c"));
    assertEqual(outF64.height, 0, "empty Float64Array height");
    assert(outF64.columns.includes("c"), "empty Float64Array has column c");
    assertEqual(outF64.schema.c, DataTypeRegistry.Utf8, "empty Float64Array schema");
});

/** 44. NaN / 0, NaN / -0, and 0 / NaN */
test("44. NaN / 0, NaN / -0, and 0 / NaN", () => {
    const df = $df.dataFrame({ a: [NaN, NaN, 0], b: [0, -0, NaN] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "NaN / 0 -> null");
    assertEqual(res[1].c, null, "NaN / -0 -> null");
    assert(Number.isNaN(res[2].c), "0 / NaN -> NaN");
});

/** 45. Self-division */
test("45. Self-division", () => {
    const df = $df.dataFrame({ a: [5, -3, 0, -0, NaN, Infinity, -Infinity, null] });
    const res = df.select($df.col("a").div($df.col("a")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 1, "5 / 5");
    assertEqual(res[1].c, 1, "-3 / -3");
    assertEqual(res[2].c, null, "0 / 0");
    assertEqual(res[3].c, null, "-0 / -0");
    assert(Number.isNaN(res[4].c), "NaN / NaN");
    assert(Number.isNaN(res[5].c), "Infinity / Infinity");
    assert(Number.isNaN(res[6].c), "-Infinity / -Infinity");
    assertEqual(res[7].c, null, "null / null");
});

/** 46. Left-to-right associativity */
test("46. Left-to-right associativity", () => {
    const df = $df.dataFrame({ a: [100], b: [10], c: [2] });
    const res = df.select($df.col("a").div($df.col("b")).div($df.col("c")).alias("r")).toDicts() as any[];
    assertEqual(res[0].r, 5, "(100 / 10) / 2 === 5");
});

/** 47. Extreme ratios */
test("47. Extreme ratios", () => {
    const df = $df.dataFrame({
        a: [Number.MAX_VALUE, Number.MIN_VALUE, Number.MAX_VALUE, Number.MIN_VALUE, 1e-308],
        b: [Number.MAX_VALUE, Number.MIN_VALUE, Number.MIN_VALUE, Number.MAX_VALUE, 1e10],
    });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, 1, "MAX_VALUE / MAX_VALUE");
    assertEqual(res[1].c, 1, "MIN_VALUE / MIN_VALUE");
    assertEqual(res[2].c, Infinity, "MAX_VALUE / MIN_VALUE");
    assert(Object.is(res[3].c, 0), "MIN_VALUE / MAX_VALUE -> +0");
    assertEqual(res[4].c, 1e-308 / 1e10, "1e-308 / 1e10 subnormal");
});

/** 48. All-null columns */
test("48. All-null columns", () => {
    const df = $df.dataFrame({ a: [null, null], b: [null, null] });
    const res = df.select($df.col("a").div($df.col("b")).alias("c")).toDicts() as any[];
    assertEqual(res[0].c, null, "all-null row 0");
    assertEqual(res[1].c, null, "all-null row 1");
});

/** 49. Multi-column .over(["g1", "g2"]) and null-key .over("g") */
test("49. Multi-column .over([\"g1\", \"g2\"]) and null-key .over(\"g\")", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "a", "b"],
        g2: [1, 2, 1, 1],
        g: [null, "x", null, "x"],
        a: [10, 20, 30, 40],
        b: [2, 4, 5, 8],
    });
    const res = df.select([
        $df.col("a").div($df.col("b")).sum().over(["g1", "g2"]).alias("w2"),
        $df.col("a").div($df.col("b")).sum().over("g").alias("wn"),
    ]).toDicts() as any[];
    assertEqual(res[0].w2, 11, "over [a, 1] row 0 (5+6)");
    assertEqual(res[1].w2, 5, "over [a, 2] row 1");
    assertEqual(res[2].w2, 11, "over [a, 1] row 2 (5+6)");
    assertEqual(res[3].w2, 5, "over [b, 1] row 3");
    assertEqual(res[0].wn, 11, "over null row 0 (5+6)");
    assertEqual(res[1].wn, 10, "over x row 1 (5+5)");
    assertEqual(res[2].wn, 11, "over null row 2 (5+6)");
    assertEqual(res[3].wn, 10, "over x row 3 (5+5)");
});

/** 50. filter() directly on .div() (drops div-by-0 nulls and NaNs) */
test("50. filter() directly on .div() (drops div-by-0 nulls and NaNs)", () => {
    const df = $df.dataFrame({ a: [10, 10, NaN, 20], b: [2, 0, 1, 4] });
    const res = df.filter($df.col("a").div($df.col("b")).gt(4)).toDicts() as any[];
    assertEqual(res.length, 2, "filter keeps only rows > 4");
    assertEqual(res[0].a, 10, "kept row 0");
    assertEqual(res[1].a, 20, "kept row 1");
});

/** 51. Aliased RHS precedence */
test("51. Aliased RHS precedence", () => {
    const df = $df.dataFrame({ a: [10], b: [2] });
    const out = df.select($df.col("a").div($df.col("b").alias("b_alias")));
    assertDeepEqual(out.columns, ["a"], "aliased RHS keeps LHS name");
    assertEqual((out.toDicts() as any[])[0].a, 5, "aliased RHS value");
});

/** 52. Multiple .div() calls in one select */
test("52. Multiple .div() calls in one select", () => {
    const df = $df.dataFrame({ a: [20, 40], b: [2, 5], c: [4, 8] });
    const res = df.select([
        $df.col("a").div($df.col("b")).alias("ab"),
        $df.col("a").div($df.col("c")).alias("ac"),
    ]).toDicts() as any[];
    assertEqual(res[0].ab, 10, "row 0 a/b");
    assertEqual(res[0].ac, 5, "row 0 a/c");
    assertEqual(res[1].ab, 8, "row 1 a/b");
    assertEqual(res[1].ac, 5, "row 1 a/c");
});

/** 53. Extended cross-DF reuse (0-row -> div-by-0 -> NaN -> valid -> all-null -> 0-row) */
test("53. Extended cross-DF reuse (0-row -> div-by-0 -> NaN -> valid -> all-null -> 0-row)", () => {
    const expr = $df.col("a").div($df.col("b")).alias("c");
    const dfEmpty = $df.dataFrame(
        { a: [] as number[], b: [] as number[] },
        { a: DataTypeRegistry.Float64, b: DataTypeRegistry.Float64 },
    );
    const dfZero = $df.dataFrame({ a: [10], b: [0] });
    const dfNaN = $df.dataFrame({ a: [NaN], b: [1] });
    const dfValid = $df.dataFrame({ a: [10], b: [2] });
    const dfNull = $df.dataFrame({ a: [null], b: [null] });

    assertEqual(dfEmpty.select(expr).height, 0, "reuse 0-row #1");
    assertEqual((dfZero.select(expr).toDicts() as any[])[0].c, null, "reuse div-by-0");
    assert(Number.isNaN((dfNaN.select(expr).toDicts() as any[])[0].c), "reuse NaN");
    assertEqual((dfValid.select(expr).toDicts() as any[])[0].c, 5, "reuse valid");
    assertEqual((dfNull.select(expr).toDicts() as any[])[0].c, null, "reuse all-null");
    assertEqual(dfEmpty.select(expr).height, 0, "reuse 0-row #2");
});

console.log("columnExpressions/mixins/standardExpr/div.test.ts passed!");
