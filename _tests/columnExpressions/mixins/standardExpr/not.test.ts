import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


test("true negates to false", () => {
    const df = $df.dataFrame({ val: [true] });
    const res = df.select($df.col("val").not().alias("n")).toDicts() as any[];
    assertEqual(res[0].n, false, "not(true) should be false");
});

test("false negates to true", () => {
    const df = $df.dataFrame({ val: [false] });
    const res = df.select($df.col("val").not().alias("n")).toDicts() as any[];
    assertEqual(res[0].n, true, "not(false) should be true");
});

test("null stays null", () => {
    const df = $df.dataFrame({ val: [null] });
    const res = df.select($df.col("val").not().alias("n")).toDicts() as any[];
    assertEqual(res[0].n, null, "not(null) should be null");
});

test("undefined becomes null", () => {
    const df = $df.dataFrame({ val: [undefined] });
    const res = df.select($df.col("val").not().alias("n")).toDicts() as any[];
    assertEqual(res[0].n, null, "not(undefined) should be null");
});

test("mixed true, false, null, undefined", () => {
    const df = $df.dataFrame({ val: [true, false, null, undefined] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [false, true, null, null], "mixed values");
});

test("double negation not().not() on true", () => {
    const df = $df.dataFrame({ val: [true] });
    const res = df.select($df.col("val").not().not().alias("nn")).toArray("nn");
    assertDeepEqual(res, [true], "not(not(true)) should be true");
});

test("double negation not().not() on false", () => {
    const df = $df.dataFrame({ val: [false] });
    const res = df.select($df.col("val").not().not().alias("nn")).toArray("nn");
    assertDeepEqual(res, [false], "not(not(false)) should be false");
});

test("double negation not().not() preserves null", () => {
    const df = $df.dataFrame({ val: [null, undefined] });
    const res = df.select($df.col("val").not().not().alias("nn")).toArray("nn");
    assertDeepEqual(res, [null, null], "not(not(null/undefined)) should be null");
});

test("empty DataFrame", () => {
    const df = $df.dataFrame({ val: [] as boolean[] });
    const res = df.select($df.col("val").not().alias("n"));
    assertEqual(res.height, 0, "empty DataFrame height should be 0");
    assertDeepEqual(res.toArray("n"), [], "empty DataFrame result should be []");
});

test("single-row DataFrame", () => {
    const df = $df.dataFrame({ val: [true] });
    const res = df.select($df.col("val").not().alias("n"));
    assertEqual(res.height, 1, "single-row height should be 1");
    assertDeepEqual(res.toArray("n"), [false], "single-row result should be [false]");
});

test("all-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null, null] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [null, null, null, null], "all-null should remain all-null");
});

test("all-true column", () => {
    const df = $df.dataFrame({ val: [true, true, true] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [false, false, false], "all-true should become all-false");
});

test("all-false column", () => {
    const df = $df.dataFrame({ val: [false, false, false] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [true, true, true], "all-false should become all-true");
});

test("non-boolean numeric 0 coerces via !0 -> true", () => {
    const df = $df.dataFrame({ val: [0] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [true], "not(0) should be true");
});

test("non-boolean numeric 1 coerces via !1 -> false", () => {
    const df = $df.dataFrame({ val: [1] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [false], "not(1) should be false");
});

test("non-boolean empty string \"\" coerces via !\"\" -> true", () => {
    const df = $df.dataFrame({ val: [""] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [true], 'not("") should be true');
});

test("non-boolean string \"true\" coerces via !\"true\" -> false", () => {
    const df = $df.dataFrame({ val: ["true"] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [false], 'not("true") should be false');
});

test("non-boolean string \"false\" is truthy so !\"false\" -> false", () => {
    const df = $df.dataFrame({ val: ["false"] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [false], 'not("false") should be false');
});

test("NaN coerces via !NaN -> true", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [true], "not(NaN) should be true");
});

test("object {} is truthy so !{} -> false", () => {
    const df = $df.dataFrame({ val: [{}] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [false], "not({}) should be false");
});

test("filter() with not()", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4], active: [true, false, null, false] });
    const res = df.filter($df.col("active").not()).sort({ by: "id" }).toArray("id");
    assertDeepEqual(res, [2, 4], "filter with not() should keep only false rows");
});

test("De Morgan's law: not(a and b) === not(a) or not(b)", () => {
    const df = $df.dataFrame({
        a: [true, true, false, false],
        b: [true, false, true, false]
    });
    const res = df.select([
        $df.col("a").and($df.col("b")).not().alias("lhs"),
        $df.col("a").not().or($df.col("b").not()).alias("rhs")
    ]);
    assertDeepEqual(res.toArray("lhs"), [false, true, true, true], "De Morgan law 1 lhs");
    assertDeepEqual(res.toArray("rhs"), [false, true, true, true], "De Morgan law 1 rhs");
});

test("De Morgan's law: not(a or b) === not(a) and not(b)", () => {
    const df = $df.dataFrame({
        a: [true, true, false, false],
        b: [true, false, true, false]
    });
    const res = df.select([
        $df.col("a").or($df.col("b")).not().alias("lhs"),
        $df.col("a").not().and($df.col("b").not()).alias("rhs")
    ]);
    assertDeepEqual(res.toArray("lhs"), [false, false, false, true], "De Morgan law 2 lhs");
    assertDeepEqual(res.toArray("rhs"), [false, false, false, true], "De Morgan law 2 rhs");
});

test("TypedArray input (Uint8Array)", () => {
    const df = $df.dataFrame({ val: new Uint8Array([0, 1, 2, 0]) });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [true, false, false, true], "Uint8Array coercion");
});

test("arr.eval() with not()", () => {
    const df = $df.dataFrame({ flags: [[true, false, null], [false, false]] });
    const res = df.select($df.col("flags").arr.eval($df.element().not()).alias("neg")).toArray("neg");
    assertDeepEqual(res, [[false, true, null], [true, true]], "arr.eval with not()");
});

test("withColumns immutability", () => {
    const df = $df.dataFrame({ val: [true, false, null] });
    const out = df.withColumns($df.col("val").not().alias("n"));
    assertDeepEqual(df.toArray("val"), [true, false, null], "original df unchanged");
    assertDeepEqual(out.toArray("n"), [false, true, null], "derived column present");
    assertEqual(df.width, 1, "original width unchanged");
    assertEqual(out.width, 2, "new width incremented");
});

test(".over() window context", () => {
    const df = $df.dataFrame({ g: ["a", "a", "b", "b"], val: [true, false, false, true] });
    const res = df.select([
        $df.col("g"),
        $df.col("val").not().over("g").alias("n")
    ]).toArray("n");
    assertDeepEqual(res, [false, true, true, false], "not().over() preserves elementwise negation");
});

test("Expr reuse across different DataFrame sizes", () => {
    const expr = $df.col("val").not().alias("n");
    const df1 = $df.dataFrame({ val: [true, false] });
    const df2 = $df.dataFrame({ val: [false, null, true, false] });
    assertDeepEqual(df1.select(expr).toArray("n"), [false, true], "reuse on size 2");
    assertDeepEqual(df2.select(expr).toArray("n"), [true, null, false, true], "reuse on size 4");
});

test("idempotency of repeated evaluation on the same DataFrame", () => {
    const df = $df.dataFrame({ val: [true, false, null] });
    const expr = $df.col("val").not().alias("n");
    const r1 = df.select(expr).toArray("n");
    const r2 = df.select(expr).toArray("n");
    assertDeepEqual(r1, [false, true, null], "first evaluation exact value");
    assertDeepEqual(r2, [false, true, null], "second evaluation exact value");
});

test("missing column throws", () => {
    const df = $df.dataFrame({ a: [true, false] });
    let errMsg = "";
    try {
        df.select($df.col("missing").not());
    } catch (e) {
        errMsg = e instanceof Error ? e.message : String(e);
    }
    assert(errMsg.includes("missing"), `expected error mentioning "missing", got: ${errMsg}`);
});

test("special column names", () => {
    const name = "flag with spaces & !@#$";
    const df = $df.dataFrame({ [name]: [true, false, null] });
    const res = df.select($df.col(name).not().alias("n")).toArray("n");
    assertDeepEqual(res, [false, true, null], "special column name");
});

test("10k-row dataset", () => {
    const N = 10_000;
    const vals = new Array<boolean | null>(N);
    for (let i = 0; i < N; i++) {
        vals[i] = i % 3 === 0 ? null : i % 2 === 0;
    }
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").not().alias("n")).toArray("n") as (boolean | null)[];
    assertEqual(res.length, N, "10k length");
    for (let i = 0; i < N; i++) {
        const expected = vals[i] === null ? null : !vals[i];
        if (res[i] !== expected) {
            throw new Error(`Mismatch at row ${i}: expected ${expected}, got ${res[i]}`);
        }
    }
});

test("output dtype is Boolean (incl. non-boolean inputs, empty df, all-null)", () => {
    const dfBool = $df.dataFrame({ val: [true, false, null] });
    assertEqual(dfBool.select($df.col("val").not().alias("n")).dtypes[0].name, "Boolean", "bool dtype");

    const dfNum = $df.dataFrame({ val: [0, 1, 2] });
    assertEqual(dfNum.select($df.col("val").not().alias("n")).dtypes[0].name, "Boolean", "num -> Boolean dtype");

    const dfEmpty = $df.dataFrame({ val: [] as boolean[] });
    assertEqual(dfEmpty.select($df.col("val").not().alias("n")).dtypes[0].name, "Boolean", "empty -> Boolean dtype");

    const dfNull = $df.dataFrame({ val: [null, null] });
    assertEqual(dfNull.select($df.col("val").not().alias("n")).dtypes[0].name, "Boolean", "all-null -> Boolean dtype");
});

test("default column name (no .alias())", () => {
    const df = $df.dataFrame({ val: [true, false] });
    const res = df.select($df.col("val").not());
    assertDeepEqual(res.columns, ["val"], "default column name preserved");
    assertDeepEqual(res.toArray("val"), [false, true], "default column values");
});

test("$df.lit(true/false/null).not()", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const res = df.select([
        $df.lit(true).not().alias("nt"),
        $df.lit(false).not().alias("nf"),
        $df.lit(null).not().alias("nn")
    ]);
    assertDeepEqual(res.toArray("nt"), [false], "lit(true).not()");
    assertDeepEqual(res.toArray("nf"), [true], "lit(false).not()");
    assertDeepEqual(res.toArray("nn"), [null], "lit(null).not()");
});

test("BigInt coercion (0n, 1n)", () => {
    const df = $df.dataFrame({ val: [0n, 1n] });
    const res = df.select($df.col("val").not().alias("n")).toArray("n");
    assertDeepEqual(res, [true, false], "BigInt coercion");
});

