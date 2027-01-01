import { $df } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


const dfCol = $df.dataFrame([
    { a: true, b: false },
    { a: true, b: true },
    { a: false, b: false },
    { a: false, b: true }
]);

test("Column vs Column boolean logic", () => {
    const res = dfCol.select([
        $df.col("a").xor($df.col("b")).alias("x")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.x), [true, false, false, true], "col vs col xor");
});

test("Boolean scalar true / false arguments", () => {
    const res = dfCol.select([
        $df.col("a").xor(true).alias("xor_true"),
        $df.col("a").xor(false).alias("xor_false")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.xor_true), [false, false, true, true], "xor with scalar true");
    assertDeepEqual(res.map(r => r.xor_false), [true, true, false, false], "xor with scalar false");
});

test("$df.lit(true) and $df.lit(false)", () => {
    const res = dfCol.select([
        $df.col("a").xor($df.lit(true)).alias("lit_true"),
        $df.col("a").xor($df.lit(false)).alias("lit_false")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.lit_true), [false, false, true, true], "xor with lit(true)");
    assertDeepEqual(res.map(r => r.lit_false), [true, true, false, false], "xor with lit(false)");
});

test("Boolean array / vector argument", () => {
    const res = dfCol.select([
        $df.col("a").xor([false, true, true, false]).alias("x")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.x), [true, false, true, false], "vector array xor");
});

test("Complete 9-cell truth table (true / false / null)", () => {
    const dfTable = $df.dataFrame([
        { a: true, b: true },
        { a: true, b: false },
        { a: true, b: null },
        { a: false, b: true },
        { a: false, b: false },
        { a: false, b: null },
        { a: null, b: true },
        { a: null, b: false },
        { a: null, b: null }
    ]);
    const res = dfTable.select([
        $df.col("a").xor($df.col("b")).alias("x")
    ]).toDicts() as any[];
    assertEqual(res[0].x, false, "true ^ true === false");
    assertEqual(res[1].x, true, "true ^ false === true");
    assertEqual(res[2].x, null, "true ^ null === null");
    assertEqual(res[3].x, true, "false ^ true === true");
    assertEqual(res[4].x, false, "false ^ false === false");
    assertEqual(res[5].x, null, "false ^ null === null");
    assertEqual(res[6].x, null, "null ^ true === null");
    assertEqual(res[7].x, null, "null ^ false === null");
    assertEqual(res[8].x, null, "null ^ null === null");
});

test("xor with literal null yields null", () => {
    const res = dfCol.select([
        $df.col("a").xor(null as any).alias("x")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.x), [null, null, null, null], "xor(null) yields all nulls");
});

test("Algebraic properties: commutativity, identity, self-cancellation", () => {
    const res = dfCol.select([
        $df.col("a").xor($df.col("b")).alias("ab"),
        $df.col("b").xor($df.col("a")).alias("ba"),
        $df.col("a").xor(false).alias("id"),
        $df.col("a").alias("a"),
        $df.col("a").xor($df.col("a")).alias("self")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.ab), res.map(r => r.ba), "commutativity: a^b === b^a");
    assertDeepEqual(res.map(r => r.id), res.map(r => r.a), "identity: a^false === a");
    assertDeepEqual(res.map(r => r.self), [false, false, false, false], "self-cancellation: a^a === false");
});

test("Associativity: (a ^ b) ^ c === a ^ (b ^ c)", () => {
    const dfAssoc = $df.dataFrame([
        { a: true, b: true, c: true },
        { a: true, b: true, c: false },
        { a: true, b: false, c: true },
        { a: true, b: false, c: false },
        { a: false, b: true, c: true },
        { a: false, b: true, c: false },
        { a: false, b: false, c: true },
        { a: false, b: false, c: false }
    ]);
    const res = dfAssoc.select([
        $df.col("a").xor($df.col("b")).xor($df.col("c")).alias("left"),
        $df.col("a").xor($df.col("b").xor($df.col("c"))).alias("right")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.left), res.map(r => r.right), "associativity of xor");
});

test("undefined handling yields null", () => {
    const dfUndef = $df.dataFrame([
        { a: undefined, b: true },
        { a: false, b: undefined },
        { a: undefined, b: undefined }
    ]);
    const res = dfUndef.select([
        $df.col("a").xor($df.col("b")).alias("x")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.x), [null, null, null], "undefined propagates as null in xor");
});

test("Truthy / falsy numeric coercion (1 and 0 via !!)", () => {
    const dfNumeric = $df.dataFrame([
        { a: 1, b: 0 },
        { a: 1, b: 1 },
        { a: 0, b: 0 }
    ]);
    const res = dfNumeric.select([
        $df.col("a").xor($df.col("b")).alias("x")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.x), [true, false, false], "truthy/falsy numeric xor");
});

test("Multi-column projection with xor", () => {
    const dfMulti = $df.dataFrame([
        { a: true, b: false },
        { a: false, b: true }
    ]);
    const res = dfMulti.select([
        $df.col(["a", "b"]).xor(true)
    ]).toDicts() as any[];
    assertEqual(res[0].a, false, "multi-column row 0 col a");
    assertEqual(res[0].b, true, "multi-column row 0 col b");
    assertEqual(res[1].a, true, "multi-column row 1 col a");
    assertEqual(res[1].b, false, "multi-column row 1 col b");
});

test("Expression chaining: xor().not()", () => {
    const res = dfCol.select([
        $df.col("a").xor($df.col("b")).not().alias("x_not")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.x_not), [false, true, true, false], "xor().not() chaining");
});

test("withColumns() and filter() usage", () => {
    const withRes = dfCol.withColumns({
        diff: $df.col("a").xor($df.col("b"))
    }).toDicts() as any[];
    assertDeepEqual(withRes.map(r => r.diff), [true, false, false, true], "withColumns xor");

    const filtered = dfCol.filter($df.col("a").xor($df.col("b"))).toDicts() as any[];
    assertEqual(filtered.length, 2, "filter xor keeps 2 rows");
});

test("Single-row, empty, and all-null DataFrames", () => {
    const dfSingle = $df.dataFrame([{ a: true, b: false }]);
    const resSingle = dfSingle.select([$df.col("a").xor($df.col("b")).alias("x")]).toDicts() as any[];
    assertEqual(resSingle[0].x, true, "single-row xor");

    const dfEmpty = $df.dataFrame([{ a: true, b: false }]).filter($df.col("a").eq(false));
    const resEmpty = dfEmpty.select([$df.col("a").xor($df.col("b")).alias("x")]).toDicts();
    assertEqual(resEmpty.length, 0, "empty DataFrame xor");

    const dfAllNull = $df.dataFrame([
        { a: null, b: null },
        { a: null, b: null }
    ]);
    const resNull = dfAllNull.select([$df.col("a").xor($df.col("b")).alias("x")]).toDicts() as any[];
    assertDeepEqual(resNull.map(r => r.x), [null, null], "all-null DataFrame xor");
});

test("10,000-row stress test", () => {
    const n = 10000;
    const a = new Array<boolean>(n);
    const b = new Array<boolean>(n);
    for (let i = 0; i < n; i++) {
        a[i] = i % 2 === 0;
        b[i] = i % 3 === 0;
    }
    const dfStress = $df.dataFrame({ a, b });
    const res = dfStress.select([
        $df.col("a").xor($df.col("b")).alias("x")
    ]).toDicts() as any[];
    assertEqual(res.length, n, "10,000-row xor length");
    for (let i = 0; i < n; i++) {
        if (res[i].x !== (a[i] !== b[i])) {
            throw new Error(`10,000-row xor mismatch at index ${i}`);
        }
    }
});

test("Missing column error", () => {
    let threw = false;
    try {
        dfCol.select([
            $df.col("a").xor($df.col("missing_col")).alias("x")
        ]);
    } catch {
        threw = true;
    }
    assert(threw, "missing column in xor throws error");
});
