import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";


const dfCol = $df.dataFrame([
    { a: true, b: false },
    { a: false, b: false },
    { a: true, b: true },
    { a: false, b: true }
]);

test("Column vs Column boolean logic", () => {
    const res = dfCol.select([
        $df.col("a").or($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [true, false, true, true], "col vs col or");
});

test("Boolean scalar true", () => {
    const res = dfCol.select([
        $df.col("a").or(true).alias("or_true")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.or_true), [true, true, true, true], "or with scalar true");
});

test("Boolean scalar false", () => {
    const res = dfCol.select([
        $df.col("a").or(false).alias("or_false")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.or_false), [true, false, true, false], "or with scalar false");
});

test("lit(true) and lit(false)", () => {
    const res = dfCol.select([
        $df.col("a").or($df.lit(true)).alias("or_lit_true"),
        $df.col("a").or($df.lit(false)).alias("or_lit_false")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.or_lit_true), [true, true, true, true], "or with lit(true)");
    assertDeepEqual(res.map(r => r.or_lit_false), [true, false, true, false], "or with lit(false)");
});

test("Vector / Array boolean argument", () => {
    const res = dfCol.select([
        $df.col("a").or([false, true, false, false]).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [true, true, true, false], "vector array or");
});

test("Kleene truth table: true | true -> true", () => {
    const df = $df.dataFrame([{ a: true, b: true }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, true, "true | true === true");
});

test("Kleene truth table: true | false -> true", () => {
    const df = $df.dataFrame([{ a: true, b: false }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, true, "true | false === true");
});

test("Kleene truth table: true | null -> true", () => {
    const df = $df.dataFrame([{ a: true, b: null }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, true, "true | null === true");
});

test("Kleene truth table: false | true -> true", () => {
    const df = $df.dataFrame([{ a: false, b: true }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, true, "false | true === true");
});

test("Kleene truth table: false | false -> false", () => {
    const df = $df.dataFrame([{ a: false, b: false }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, false, "false | false === false");
});

test("Kleene truth table: false | null -> null", () => {
    const df = $df.dataFrame([{ a: false, b: null }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "false | null === null");
});

test("Kleene truth table: null | true -> true", () => {
    const df = $df.dataFrame([{ a: null, b: true }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, true, "null | true === true");
});

test("Kleene truth table: null | false -> null", () => {
    const df = $df.dataFrame([{ a: null, b: false }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "null | false === null");
});

test("Kleene truth table: null | null -> null", () => {
    const df = $df.dataFrame([{ a: null, b: null }]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, null, "null | null === null");
});

test("Scalar null with true / false / null column", () => {
    const df = $df.dataFrame([{ a: true }, { a: false }, { a: null }]);
    const res = df.select([$df.col("a").or(null).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [true, null, null], "col or scalar null");
});

test("undefined propagation", () => {
    const df = $df.dataFrame([
        { a: true, b: undefined },
        { a: false, b: undefined },
        { a: undefined, b: true },
        { a: undefined, b: false },
        { a: undefined, b: undefined }
    ]);
    const res = df.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [true, null, true, null, null], "undefined propagation");
});

test("Strict boolean evaluation (non-boolean truthy values)", () => {
    const dfNonBool = $df.dataFrame([
        { a: 0, b: 0 },
        { a: 1, b: false },
        { a: "true", b: false }
    ]);
    const res = dfNonBool.select([
        $df.col("a").or($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [false, false, false], "non-boolean strict evaluation");
});

test("Multi-column projection", () => {
    const dfMulti = $df.dataFrame([
        { a: true, b: false },
        { a: false, b: true }
    ]);
    const res = dfMulti.select([
        $df.col(["a", "b"]).or(false)
    ]).toDicts() as any[];
    assertEqual(res[0].a, true, "multi-col row 0 a");
    assertEqual(res[0].b, false, "multi-col row 0 b");
    assertEqual(res[1].a, false, "multi-col row 1 a");
    assertEqual(res[1].b, true, "multi-col row 1 b");
});

test("Expression chaining after or (with not)", () => {
    const res = dfCol.select([
        $df.col("a").or($df.col("b")).not().alias("c_not")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c_not), [false, true, false, false], "chaining or().not()");
});

test("De Morgan's law: not(a or b) === not(a) and not(b)", () => {
    const dfAll = $df.dataFrame([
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
    const res = dfAll.select([
        $df.col("a").or($df.col("b")).not().alias("lhs"),
        $df.col("a").not().and($df.col("b").not()).alias("rhs")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.lhs), res.map(r => r.rhs), "De Morgan law: !(a|b) === !a & !b");
});

test("Single-row DataFrame", () => {
    const dfSingle = $df.dataFrame([{ a: false, b: true }]);
    const res = dfSingle.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res[0].c, true, "single row or");
});

test("Empty DataFrame preserves schema", () => {
    const dfEmpty = $df.dataFrame([{ a: true, b: false }]).filter($df.col("a").eq(false));
    const res = dfEmpty.select([$df.col("a").or($df.col("b")).alias("c")]);
    assertEqual(res.height, 0, "empty DataFrame height");
});

test("Output dtype is Boolean", () => {
    const res = dfCol.select([$df.col("a").or($df.col("b")).alias("c")]);
    const dtype = (res.schema as Record<string, any>)["c"];
    assertEqual(dtype?.name ?? String(dtype), "Boolean", "output dtype is Boolean");
});

test("Triple chained OR: a.or(b).or(c)", () => {
    const dfTriple = $df.dataFrame([
        { a: false, b: false, c: false },
        { a: false, b: false, c: true },
        { a: false, b: true, c: false },
        { a: true, b: false, c: false }
    ]);
    const res = dfTriple.select([
        $df.col("a").or($df.col("b")).or($df.col("c")).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [false, true, true, true], "triple chained or");
});

test("Idempotency: a.or(a) === a", () => {
    const df = $df.dataFrame([{ a: true }, { a: false }, { a: null }]);
    const res = df.select([$df.col("a").or($df.col("a")).alias("c")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [true, false, null], "idempotency a|a === a");
});

test("Used inside filter()", () => {
    const df = $df.dataFrame([
        { id: 1, a: true, b: false },
        { id: 2, a: false, b: false },
        { id: 3, a: false, b: true },
        { id: 4, a: null, b: false }
    ]);
    const res = df.filter($df.col("a").or($df.col("b"))).sort({ by: "id" }).toDicts() as any[];
    assertDeepEqual(res.map(r => r.id), [1, 3], "filter with or()");
});

test("Used inside .over() window context", () => {
    const df = $df.dataFrame([
        { g: "A", a: true, b: false },
        { g: "A", a: false, b: false },
        { g: "B", a: false, b: true },
        { g: "B", a: false, b: false }
    ]);
    const res = df.withColumns(
        $df.col("a").or($df.col("b")).over("g").alias("c")
    ).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 4, "over() row count");
    assertDeepEqual(
        res.map(r => r.c),
        [true, false, true, false],
        "or().over() preserves row-level result"
    );
});

test("Expression reuse across DataFrames of different sizes", () => {
    const expr = $df.col("a").or($df.col("b")).alias("c");
    const dfSmall = $df.dataFrame([{ a: false, b: true }]);
    const dfLarge = $df.dataFrame([
        { a: false, b: false },
        { a: true, b: false },
        { a: null, b: true }
    ]);
    const rSmall = dfSmall.select([expr]).toDicts() as any[];
    const rLarge = dfLarge.select([expr]).toDicts() as any[];
    assertDeepEqual(rSmall.map(r => r.c), [true], "reused expr on small df");
    assertDeepEqual(rLarge.map(r => r.c), [false, true, true], "reused expr on large df");
});

test("Unaliased or() retains left column name", () => {
    const res = dfCol.select([$df.col("a").or($df.col("b"))]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [true, false, true, true], "unaliased or() keeps column name 'a'");
});

test("Missing column throws error", () => {
    let errMsg = "";
    try {
        dfCol.select([$df.col("a").or($df.col("missing_col")).alias("c")]);
    } catch (e: any) {
        errMsg = e?.message ?? String(e);
    }
    assert(errMsg.length > 0 && /missing_col|not found/i.test(errMsg), `missing column should throw descriptive error, got: ${errMsg}`);
});

test("Special column names", () => {
    const dfSpecial = $df.dataFrame([
        { "col with spaces": true, "col.with.dots": false },
        { "col with spaces": false, "col.with.dots": false }
    ]);
    const res = dfSpecial.select([
        $df.col("col with spaces").or($df.col("col.with.dots")).alias("res-1")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r["res-1"]), [true, false], "special column names");
});

test("10,000-row dataset", () => {
    const n = 10_000;
    const a: (boolean | null)[] = new Array(n);
    const b: (boolean | null)[] = new Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i % 3 === 0 ? true : i % 3 === 1 ? false : null;
        b[i] = i % 2 === 0 ? true : false;
    }
    const dfBig = $df.dataFrame({ a, b });
    const res = dfBig.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "10k row count");
    for (let i = 0; i < n; i++) {
        const expected = a[i] === true || b[i] === true ? true : a[i] == null || b[i] == null ? null : false;
        assertEqual(res[i].c, expected, `10k row ${i}`);
    }
});

test("Strict non-coercion guards for \"\", \"false\", NaN, 0n, 1n, {}", () => {
    const dfNonBool = $df.dataFrame([
        { a: "", b: false },
        { a: "false", b: false },
        { a: NaN, b: false },
        { a: 0n, b: false },
        { a: 1n, b: false },
        { a: {}, b: false }
    ]);
    const res = dfNonBool.select([
        $df.col("a").or($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [false, false, false, false, false, false], "non-boolean values are not coerced to true");
});

test("null vs undefined asymmetry with boolean and literal null", () => {
    const df = $df.dataFrame([
        { a: null, b: false },
        { a: undefined, b: false },
        { a: null, b: true },
        { a: undefined, b: true }
    ]);
    const res = df.select([
        $df.col("a").or($df.col("b")).alias("col_or"),
        $df.col("a").or(null).alias("null_or")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.col_or), [null, null, true, true], "null and undefined both behave as unknown");
    assertDeepEqual(res.map(r => r.null_or), [null, null, null, null], "null/undefined or literal null is null");
});

test("withColumns(or().over()).filter() combined pipeline", () => {
    const df = $df.dataFrame([
        { g: "A", id: 1, a: true, b: false },
        { g: "A", id: 2, a: false, b: false },
        { g: "B", id: 3, a: false, b: true },
        { g: "B", id: 4, a: null, b: false }
    ]);
    const res = df
        .withColumns($df.col("a").or($df.col("b")).over("g").alias("flag"))
        .filter($df.col("flag").eq(true))
        .sort({ by: "id" })
        .toDicts() as any[];
    assertDeepEqual(res.map(r => r.id), [1, 3], "withColumns(or().over()).filter()");
});

test("arr.eval() with or() on arrays containing nulls and booleans", () => {
    const df = $df.dataFrame([
        { arr: [true, false, null] },
        { arr: [false, null, true] }
    ]);
    const res = df.select([
        $df.col("arr").arr.eval($df.element().or(false)).alias("out")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].out, [true, false, null], "arr.eval row 0");
    assertDeepEqual(res[1].out, [false, null, true], "arr.eval row 1");
});

test("Uint8Array typed-array column input with or()", () => {
    const df = $df.dataFrame({
        a: new Uint8Array([0, 1, 0, 1]),
        b: [false, false, true, true]
    });
    const res = df.select([
        $df.col("a").or($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [false, false, true, true], "Uint8Array strict boolean evaluation");
});

test("Double negation not().not() and chained not().or().not()", () => {
    const df = $df.dataFrame([
        { a: true, b: false },
        { a: false, b: false },
        { a: null, b: false },
        { a: null, b: true }
    ]);
    const res = df.select([
        $df.col("a").or($df.col("b")).not().not().alias("dbl_not"),
        $df.col("a").not().or($df.col("b")).not().alias("nor_lhs")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.dbl_not), [true, false, null, true], "double negation preserves Kleene values");
    assertDeepEqual(res.map(r => r.nor_lhs), [true, false, null, false], "not(not(a) or b)");
});

test("Leading null row across multiple rows", () => {
    const df = $df.dataFrame([
        { a: null, b: null },
        { a: true, b: false },
        { a: false, b: false },
        { a: null, b: true }
    ]);
    const res = df.select([
        $df.col("a").or($df.col("b")).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [null, true, false, true], "leading null row");
});

test("Computed LHS & RHS expressions", () => {
    const df = $df.dataFrame([
        { x: 1, y: 10 },
        { x: 5, y: 2 },
        { x: 2, y: 2 }
    ]);
    const res = df.select([
        $df.col("x").gt(3).or($df.col("y").eq(10)).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [true, true, false], "computed LHS & RHS");
});

test("or() with eq(), gt(), and isNull() on nullable numeric column", () => {
    const df = $df.dataFrame([
        { x: null },
        { x: 0 },
        { x: 5 },
        { x: 10 }
    ]);
    const res = df.select([
        $df.col("x").isNull().or($df.col("x").gt(8)).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [true, false, false, true], "isNull() or gt()");
});

test("Vector / array argument containing null values", () => {
    const df = $df.dataFrame([
        { a: true },
        { a: false },
        { a: null }
    ]);
    const res = df.select([
        $df.col("a").or([null, null, true] as any).alias("c")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.c), [true, null, true], "vector array with nulls");
});

test("Empty DataFrame schema (direct & filtered), all-null column, and Boolean dtype check", () => {
    const dfEmptyDirect = $df.dataFrame(
        { a: [] as boolean[], b: [] as boolean[] },
        { a: DataTypeRegistry.Boolean, b: DataTypeRegistry.Boolean }
    );
    const directOut = dfEmptyDirect.select([$df.col("a").or($df.col("b")).alias("c")]);
    assertEqual(directOut.height, 0, "direct 0-row height");
    assertDeepEqual(directOut.columns, ["c"], "direct 0-row columns");
    assertEqual(directOut.schema.c, DataTypeRegistry.Boolean, "direct 0-row schema is Boolean");

    const filtOut = dfCol.filter($df.col("a").eq(false).and($df.col("a").eq(true)))
        .select([$df.col("a").or($df.col("b")).alias("c")]);
    assertEqual(filtOut.height, 0, "empty filter height");
    assertDeepEqual(filtOut.columns, ["c"], "empty filter columns");
    assertEqual(filtOut.schema.c, DataTypeRegistry.Boolean, "empty filter schema is Boolean");

    const allNullOut = $df.dataFrame([
        { a: null as boolean | null, b: null as boolean | null },
        { a: null as boolean | null, b: null as boolean | null }
    ]).select([$df.col("a").or($df.col("b")).alias("c")]);
    assertEqual(allNullOut.schema.c, DataTypeRegistry.Boolean, "all-null schema is Boolean");
    const nullRows = allNullOut.toDicts() as any[];
    assert(Object.is(nullRows[0].c, null) && Object.is(nullRows[1].c, null), "all-null rows strictly null");
});

test("Missing LHS column throws descriptive error", () => {
    let errMsg = "";
    try {
        dfCol.select([$df.col("missing_lhs").or($df.col("b")).alias("c")]);
    } catch (e: any) {
        errMsg = e?.message ?? String(e);
    }
    assert(errMsg.length > 0 && /missing_lhs|not found/i.test(errMsg), `missing LHS error, got: ${errMsg}`);
});

test("Non-boolean values on RHS, paired with true, and paired with null", () => {
    const dfNonBool = $df.dataFrame([
        { a: true as any, b: 1 as any },
        { a: false as any, b: 1 as any },
        { a: false as any, b: "true" as any },
        { a: false as any, b: {} as any },
        { a: false as any, b: 1n as any },
        { a: false as any, b: NaN as any },
        { a: null as any, b: 1 as any },
        { a: 1 as any, b: null as any },
        { a: 1 as any, b: true as any },
        { a: 1 as any, b: "true" as any }
    ]);
    const out = dfNonBool.select([$df.col("a").or($df.col("b")).alias("c")]);
    assertEqual(out.schema.c, DataTypeRegistry.Boolean, "non-boolean input schema is Boolean");
    const res = out.toDicts() as any[];
    const expected = [false, false, false, false, false, false, null, null, false, false];
    for (let i = 0; i < expected.length; i++) {
        assert(Object.is(res[i].c, expected[i]), `non-boolean RHS/mixed row ${i}: expected ${expected[i]}, got ${res[i].c}`);
    }
});

test("Kleene algebraic laws: commutativity, 27-triple associativity, absorption, and distributivity", () => {
    const vals: (boolean | null)[] = [true, false, null];

    const pairs: { a: boolean | null; b: boolean | null }[] = [];
    for (const a of vals) {
        for (const b of vals) pairs.push({ a, b });
    }
    const pairRes = $df.dataFrame(pairs).select([
        $df.col("a").or($df.col("b")).alias("ab"),
        $df.col("b").or($df.col("a")).alias("ba"),
        $df.col("a").or($df.col("a").and($df.col("b"))).alias("abs"),
        $df.col("a").alias("orig_a")
    ]).toDicts() as any[];
    for (let i = 0; i < pairRes.length; i++) {
        assert(Object.is(pairRes[i].ab, pairRes[i].ba), `commutativity row ${i}`);
        assert(Object.is(pairRes[i].abs, pairRes[i].orig_a), `absorption row ${i}`);
    }

    const triples: { a: boolean | null; b: boolean | null; c: boolean | null }[] = [];
    for (const a of vals) {
        for (const b of vals) {
            for (const c of vals) triples.push({ a, b, c });
        }
    }
    const tripleRes = $df.dataFrame(triples).select([
        $df.col("a").or($df.col("b")).or($df.col("c")).alias("assoc_l"),
        $df.col("a").or($df.col("b").or($df.col("c"))).alias("assoc_r"),
        $df.col("a").or($df.col("b").and($df.col("c"))).alias("dist_l"),
        $df.col("a").or($df.col("b")).and($df.col("a").or($df.col("c"))).alias("dist_r")
    ]).toDicts() as any[];
    for (let i = 0; i < tripleRes.length; i++) {
        assert(Object.is(tripleRes[i].assoc_l, tripleRes[i].assoc_r), `associativity triple ${i}`);
        assert(Object.is(tripleRes[i].dist_l, tripleRes[i].dist_r), `distributivity triple ${i}`);
    }
});

test("$df.lit(null) and undefined inside vector/array argument", () => {
    const df = $df.dataFrame([
        { a: true as boolean | null | undefined },
        { a: false as boolean | null | undefined },
        { a: null as boolean | null | undefined },
        { a: undefined as boolean | null | undefined }
    ]);
    const res = df.select([
        $df.col("a").or($df.lit(null)).alias("lit_null"),
        $df.col("a").or([undefined, undefined, true, false] as any).alias("vec_undef")
    ]).toDicts() as any[];
    const expLitNull = [true, null, null, null];
    const expVecUndef = [true, null, true, null];
    for (let i = 0; i < 4; i++) {
        assert(Object.is(res[i].lit_null, expLitNull[i]), `lit(null) row ${i}`);
        assert(Object.is(res[i].vec_undef, expVecUndef[i]), `vec undefined row ${i}`);
    }
});

test("Sparse array columns (LHS, RHS, both, all-holes) and sparse RHS vector argument", () => {
    const a: (boolean | null)[] = new Array(4);
    a[1] = true;
    a[2] = false;
    const b: (boolean | null)[] = new Array(4);
    b[0] = true;
    b[2] = false;
    const res = $df.dataFrame({ a, b }).select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    const exp = [true, true, false, null];
    for (let i = 0; i < 4; i++) {
        assert(Object.is(res[i].c, exp[i]), `sparse column row ${i}`);
    }

    const allHolesRes = $df.dataFrame({
        a: new Array(3) as (boolean | null)[],
        b: [true, false, null]
    }).select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assert(Object.is(allHolesRes[0].c, true), "all-hole or true");
    assert(Object.is(allHolesRes[1].c, null), "all-hole or false");
    assert(Object.is(allHolesRes[2].c, null), "all-hole or null");

    const sparseVec: (boolean | null)[] = new Array(3);
    sparseVec[1] = true;
    const vecRes = $df.dataFrame({ a: [true, false, false] })
        .select([$df.col("a").or(sparseVec as any).alias("c")]).toDicts() as any[];
    assert(Object.is(vecRes[0].c, true), "sparse vec row 0");
    assert(Object.is(vecRes[1].c, true), "sparse vec row 1");
    assert(Object.is(vecRes[2].c, null), "sparse vec row 2");
});

test("TypedArray subarrays (non-zero byteOffset), RHS Uint8Array, Int32/Float64 non-coercion, and immutability", () => {
    const backA = new Uint8Array([1, 0, 1, 0]);
    const backB = new Uint8Array([1, 1, 0, 1]);
    const subA = backA.subarray(1, 3);
    const subB = backB.subarray(1, 3);
    assert(subA.byteOffset > 0 && subB.byteOffset > 0, "subarrays have non-zero byteOffset");

    const subRes = $df.dataFrame({ a: subA, b: subB })
        .select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(subRes.map(r => r.c), [false, false], "Uint8Array subarrays strict non-coercion");

    const lhsSub = $df.dataFrame({ a: subA })
        .select([$df.col("a").or([false, true]).alias("c")]).toDicts() as any[];
    assertDeepEqual(lhsSub.map(r => r.c), [false, true], "Uint8Array subarray on LHS");

    const rhsSub = $df.dataFrame({ a: [false, true], b: subB })
        .select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(rhsSub.map(r => r.c), [false, true], "Uint8Array subarray on RHS");

    assertDeepEqual(Array.from(backA), [1, 0, 1, 0], "backA untouched");
    assertDeepEqual(Array.from(backB), [1, 1, 0, 1], "backB untouched");

    const numTyped = $df.dataFrame({
        a: new Int32Array([0, 1, -1]),
        b: new Float64Array([0, 1, NaN])
    }).select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertDeepEqual(numTyped.map(r => r.c), [false, false, false], "Int32Array / Float64Array strict non-coercion");
});

test("slice() (non-empty, vector sized to slice, empty) and sort() before or()", () => {
    const df = $df.dataFrame({
        k: [3, 1, 2, 4],
        a: [true, false, null, false],
        b: [false, false, true, true]
    });
    const sliced = df.slice(1, 3);
    assertDeepEqual(
        (sliced.select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[]).map(r => r.c),
        [false, true],
        "slice(1, 3) end-exclusive"
    );
    const slicedVec = sliced.select([$df.col("a").or([true, false]).alias("c")]).toDicts() as any[];
    assert(Object.is(slicedVec[0].c, true) && Object.is(slicedVec[1].c, null), "sliced DF with resized array literal");

    const emptySlice = df.slice(2, 2).select([$df.col("a").or($df.col("b")).alias("c")]);
    assertEqual(emptySlice.height, 0, "empty slice height");
    assertEqual(emptySlice.schema.c, DataTypeRegistry.Boolean, "empty slice schema is Boolean");

    const sorted = df.sort({ by: "k" }).select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assert(Object.is(sorted[0].c, false), "sorted k=1: false | false");
    assert(Object.is(sorted[1].c, true), "sorted k=2: null | true");
    assert(Object.is(sorted[2].c, true), "sorted k=3: true | false");
    assert(Object.is(sorted[3].c, true), "sorted k=4: false | true");
});

test("filter() with Kleene true/null pairs and reversed gt().or(isNull())", () => {
    const df = $df.dataFrame([
        { id: 1, a: null, b: true },
        { id: 2, a: true, b: null },
        { id: 3, a: false, b: null },
        { id: 4, a: null, b: false },
        { id: 5, a: null, b: null },
        { id: 6, a: false, b: false }
    ]);
    const kept = df.filter($df.col("a").or($df.col("b"))).sort({ by: "id" }).toDicts() as any[];
    assertDeepEqual(kept.map(r => r.id), [1, 2], "filter keeps null|true and true|null, drops false|null/null|false/null|null");

    const rev = $df.dataFrame([{ x: null }, { x: 0 }, { x: 5 }, { x: 10 }])
        .select([$df.col("x").gt(8).or($df.col("x").isNull()).alias("c")]).toDicts() as any[];
    assertDeepEqual(rev.map(r => r.c), [true, false, false, true], "gt() or isNull() (null | true -> true)");
});

test("Interleaved/null-key single-col & multi-col .over(), slice + .over(), and 0-row .over() schema", () => {
    const df = $df.dataFrame({
        g: ["A", null, "B", "A", null, "B"],
        a: [false, false, null, true, null, false],
        b: [false, true, true, null, false, false]
    });
    const overOut = df.select([$df.col("a").or($df.col("b")).over("g").alias("c")]);
    assertEqual(overOut.schema.c, DataTypeRegistry.Boolean, "over schema is Boolean");
    const overRows = overOut.toDicts() as any[];
    const expOver = [false, true, true, true, null, false];
    for (let i = 0; i < expOver.length; i++) {
        assert(Object.is(overRows[i].c, expOver[i]), `interleaved over row ${i}`);
    }

    const sliceOver = df.slice(1, 5).select([$df.col("a").or($df.col("b")).over("g").alias("c")]).toDicts() as any[];
    const expSliceOver = [true, true, true, null];
    for (let i = 0; i < expSliceOver.length; i++) {
        assert(Object.is(sliceOver[i].c, expSliceOver[i]), `slice + over row ${i}`);
    }

    const dfMulti = $df.dataFrame({
        g1: ["a", null, "a", null, "b"],
        g2: [1, null, 1, 2, 1],
        a: [true, false, null, false, null],
        b: [false, null, true, false, false]
    });
    const multiRows = dfMulti.select([$df.col("a").or($df.col("b")).over(["g1", "g2"]).alias("c")]).toDicts() as any[];
    const expMulti = [true, null, true, false, null];
    for (let i = 0; i < expMulti.length; i++) {
        assert(Object.is(multiRows[i].c, expMulti[i]), `multi-col over row ${i}`);
    }

    const emptyOver = $df.dataFrame(
        { g: [] as string[], a: [] as boolean[], b: [] as boolean[] },
        { g: DataTypeRegistry.Utf8, a: DataTypeRegistry.Boolean, b: DataTypeRegistry.Boolean }
    ).select([$df.col("a").or($df.col("b")).over("g").alias("c")]);
    assertEqual(emptyOver.height, 0, "0-row over height");
    assertEqual(emptyOver.schema.c, DataTypeRegistry.Boolean, "0-row over schema is Boolean");
});

test("arr.eval() with or(true), or(null), or(false), empty array, outer null, and row isolation", () => {
    const df = $df.dataFrame({
        arr: [[true, false, null, undefined], [], null, [false, null]]
    });
    const res = df.select([
        $df.col("arr").arr.eval($df.element().or(true)).alias("or_t"),
        $df.col("arr").arr.eval($df.element().or(null)).alias("or_n"),
        $df.col("arr").arr.eval($df.element().or(false)).alias("or_f")
    ]).toDicts() as any[];

    assertDeepEqual(res[0].or_t, [true, true, true, true], "arr.eval row 0 or(true)");
    assertDeepEqual(res[0].or_n, [true, null, null, null], "arr.eval row 0 or(null)");
    assertDeepEqual(res[0].or_f, [true, false, null, null], "arr.eval row 0 or(false)");
    assertDeepEqual(res[1].or_t, [], "arr.eval empty array");
    assert(Object.is(res[2].or_t, null) && Object.is(res[2].or_n, null) && Object.is(res[2].or_f, null), "arr.eval outer null");
    assertDeepEqual(res[3].or_t, [true, true], "arr.eval row 3 or(true)");
    assertDeepEqual(res[3].or_n, [null, null], "arr.eval row 3 or(null)");
    assertDeepEqual(res[3].or_f, [false, null], "arr.eval row 3 or(false)");
});

test("withColumns() schema/preservation, cross-DF reuse across empty/all-null, and source immutability", () => {
    const srcA: (boolean | null)[] = [true, false, null];
    const srcB: (boolean | null)[] = [false, false, true];
    const df = $df.dataFrame({ a: srcA, b: srcB });

    const appended = df.withColumns($df.col("a").or($df.col("b")).alias("flag"));
    assertEqual(appended.schema.flag, DataTypeRegistry.Boolean, "withColumns append schema is Boolean");
    assertDeepEqual(appended.toDict().a, [true, false, null], "withColumns append preserves a");
    assertDeepEqual(appended.toDict().b, [false, false, true], "withColumns append preserves b");
    assertDeepEqual(appended.toDict().flag, [true, false, true], "withColumns append values");

    const overwritten = df.withColumns($df.col("a").or($df.col("b")).alias("a"));
    assertEqual(overwritten.schema.a, DataTypeRegistry.Boolean, "withColumns overwrite schema is Boolean");
    assertDeepEqual(overwritten.toDict().a, [true, false, true], "withColumns overwrite values");
    assertDeepEqual(overwritten.toDict().b, [false, false, true], "withColumns overwrite preserves b");

    assertDeepEqual(srcA, [true, false, null], "srcA immutable");
    assertDeepEqual(srcB, [false, false, true], "srcB immutable");
    assertDeepEqual(df.toDict().a, [true, false, null], "df.a immutable");

    const expr = $df.col("a").or($df.col("b")).alias("c");
    const reuseEmpty = $df.dataFrame(
        { a: [] as boolean[], b: [] as boolean[] },
        { a: DataTypeRegistry.Boolean, b: DataTypeRegistry.Boolean }
    ).select([expr]);
    assertEqual(reuseEmpty.height, 0, "reuse on 0-row DF");
    assertEqual(reuseEmpty.schema.c, DataTypeRegistry.Boolean, "reuse 0-row schema");
    const reuseNull = $df.dataFrame([{ a: null, b: null }]).select([expr]).toDicts() as any[];
    assert(Object.is(reuseNull[0].c, null), "reuse on all-null DF");
    assertDeepEqual(
        ($df.dataFrame([{ a: false, b: true }]).select([expr]).toDicts() as any[]).map(r => r.c),
        [true],
        "reuse recovers after empty/all-null"
    );
});

test("10,000-row full 9-case Kleene cycle + undefined at 32/64-bit word boundaries (Object.is)", () => {
    const n = 10_000;
    const vals: (boolean | null)[] = [true, false, null];
    const a: (boolean | null)[] = new Array(n);
    const b: (boolean | null)[] = new Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = vals[i % 3];
        b[i] = vals[Math.floor(i / 3) % 3];
    }
    a[31] = undefined as any; b[31] = false;
    a[32] = false; b[32] = undefined as any;
    a[63] = undefined as any; b[63] = true;
    a[64] = true; b[64] = undefined as any;
    a[n - 1] = false; b[n - 1] = null;

    const res = $df.dataFrame({ a, b }).select([$df.col("a").or($df.col("b")).alias("c")]).toDicts() as any[];
    assertEqual(res.length, n, "10k Kleene length");
    for (let i = 0; i < n; i++) {
        const expected = a[i] === true || b[i] === true ? true : a[i] == null || b[i] == null ? null : false;
        assert(Object.is(res[i].c, expected), `10k Kleene row ${i}: expected ${expected}, got ${res[i].c}`);
    }
});

