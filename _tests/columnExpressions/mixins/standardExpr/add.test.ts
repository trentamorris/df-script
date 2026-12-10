import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/add.test.ts...");

/** 1. add basic behavior */
{
    const df = $df.dataFrame([{ a: 10, b: 3 }, { a: -20, b: 5 }, { a: null, b: 5 }]);
    const res = df.select([
        $df.col("a").add($df.col("b")).alias("c1"),
        $df.col("a").add(5).alias("c2"),
        $df.col("a").add($df.lit(5)).alias("c3")
    ]).toDicts() as any[];
    if (res[0].c1 !== 13 || res[0].c2 !== 15 || res[0].c3 !== 15) throw new Error("add failed");
    if (res[1].c1 !== -15 || res[2].c1 !== null) throw new Error("add edge failed");
}

/** 2. Null & undefined propagation (scalar, lit(null), col-to-col, all-null) */
{
    const df = $df.dataFrame([
        { a: 10, b: null },
        { a: null, b: 20 },
        { a: null, b: null },
        { a: 5, b: undefined },
    ]);
    const res = df.select([
        $df.col("a").add(null).alias("add_null_scalar"),
        $df.col("a").add($df.lit(null)).alias("add_lit_null"),
        $df.col("a").add($df.col("b")).alias("add_col"),
    ]).toDicts() as any[];
    if (res.some(r => r.add_null_scalar !== null)) throw new Error("add(null) must return all nulls");
    if (res.some(r => r.add_lit_null !== null)) throw new Error("add(lit(null)) must return all nulls");
    if (res.some(r => r.add_col !== null)) throw new Error("col + null/undefined must propagate null");
}

/** 3. IEEE 754 special float values (NaN, Infinity, -Infinity, -0, overflow) */
{
    const df = $df.dataFrame([
        { a: Infinity, b: -Infinity },
        { a: Infinity, b: 10 },
        { a: NaN, b: 5 },
        { a: -0, b: -0 },
        { a: Number.MAX_VALUE, b: Number.MAX_VALUE },
    ]);
    const res = df.select([$df.col("a").add($df.col("b")).alias("r")]).toDicts() as any[];
    if (!Number.isNaN(res[0].r)) throw new Error("Infinity + -Infinity should be NaN");
    if (res[1].r !== Infinity) throw new Error("Infinity + 10 should be Infinity");
    if (!Number.isNaN(res[2].r)) throw new Error("NaN + 5 should be NaN");
    if (!Object.is(res[3].r, -0)) throw new Error("-0 + -0 should preserve -0");
    if (res[4].r !== Infinity) throw new Error("MAX_VALUE + MAX_VALUE should overflow to Infinity");
}

/** 4. BigInt precision beyond MAX_SAFE_INTEGER */
{
    const big = 9007199254740993n; // MAX_SAFE_INTEGER + 2
    const df = $df.dataFrame([{ a: big }, { a: -big }, { a: null }]);
    const res = df.select([$df.col("a").add(1n).alias("r")]).toDicts() as any[];
    if (res[0].r !== 9007199254740994n) throw new Error("BigInt lost precision");
    if (res[1].r !== -9007199254740992n) throw new Error("Negative BigInt add failed");
    if (res[2].r !== null) throw new Error("BigInt null propagation failed");
}

/** 5. Mixed BigInt + Number behavior */
{
    const df = $df.dataFrame([{ a: 10n, b: 5 }]);
    let threw = false;
    try {
        df.select([$df.col("a").add($df.col("b")).alias("r")]).toDicts();
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected TypeError when mixing BigInt and Number");
}

/** 6. Self-addition and source immutability */
{
    const df = $df.dataFrame([{ a: 2 }, { a: -3 }]);
    const res = df.withColumns([
        $df.col("a").add($df.col("a")).alias("doubled"),
        $df.col("a").add($df.col("a")).add(1).alias("chained"),
    ]).toDicts() as any[];
    if (res[0].a !== 2 || res[1].a !== -3) throw new Error("Source column was mutated");
    if (res[0].doubled !== 4 || res[1].doubled !== -6) throw new Error("Self-addition failed");
    if (res[0].chained !== 5 || res[1].chained !== -5) throw new Error("Chained add failed");
}

/** 7. Broadcasting a length-1 aggregation expression as RHS */
{
    const df = $df.dataFrame([{ a: 1 }, { a: 2 }, { a: 3 }]);
    const res = df.select([$df.col("a").add($df.col("a").sum()).alias("r")]).toDicts() as any[];
    if (res[0].r !== 7 || res[1].r !== 8 || res[2].r !== 9) {
        throw new Error("Broadcast aggregation add failed");
    }
}

/** 8. TypedArray overflow upcasting */
{
    const df = $df.dataFrame({ a: new Uint8Array([250, 255]) });
    const res = df.select([$df.col("a").add(10).alias("r")]).toDicts() as any[];
    if (res[0].r !== 260 || res[1].r !== 265) {
        throw new Error(`Uint8Array overflowed/wrapped instead of upcasting: got ${res[0].r}, ${res[1].r}`);
    }
}

/** 9. Empty DataFrame (0 rows) */
{
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select([$df.col("a").add(5).alias("r")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("Empty DataFrame should return 0 rows");
}

/** 10. Nested array evaluation with empty lists and nulls */
{
    const df = $df.dataFrame({ a: [[1, null, 3], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().add(10)).alias("r")]).toDicts() as any[];
    if (res[0].r[0] !== 11 || res[0].r[1] !== null || res[0].r[2] !== 13) throw new Error("arr.eval add failed");
    if (!Array.isArray(res[1].r) || res[1].r.length !== 0) throw new Error("Empty array should stay []");
    if (res[2].r !== null) throw new Error("Null array cell should stay null");
}

/** 11. Non-numeric coercion guard (strings, booleans, invalid Dates) */
{
    const df = $df.dataFrame([
        { a: 5 as any, b: "5" as any },
        { a: 5 as any, b: "abc" as any },
        { a: "5" as any, b: 5 as any },
        { a: "a" as any, b: "b" as any },
        { a: 5 as any, b: true as any },
        { a: true as any, b: false as any },
        { a: new Date("invalid") as any, b: 1 as any },
    ]);
    const res = df.select([$df.col("a").add($df.col("b")).alias("r")]).toDicts() as any[];
    if (res.some(row => row.r !== null)) {
        throw new Error(`add() coerced non-numeric input instead of returning null: ${JSON.stringify(res)}`);
    }
}

/** 12. Using add() inside filter() and groupBy().agg() */
{
    const df = $df.dataFrame([
        { g: "x", a: 4, b: 7 },
        { g: "x", a: 1, b: 2 },
        { g: "y", a: 10, b: 5 },
    ]);
    const filtered = df.filter($df.col("a").add($df.col("b")).gt(10)).toDicts() as any[];
    if (filtered.length !== 2) throw new Error("add() inside filter() failed");

    const grouped = df.groupBy("g").agg([
        $df.col("a").add($df.col("b")).sum().alias("sum_ab"),
    ]).sort({ by: "g" }).toDicts() as any[];
    if (grouped[0].sum_ab !== 14 || grouped[1].sum_ab !== 15) {
        throw new Error("add() inside groupBy().agg() failed");
    }
}

/** 13. All-null column */
{
    const df = $df.dataFrame([{ a: null }, { a: null }]);
    const res = df.select([
        $df.col("a").add(5).alias("r_scalar"),
        $df.col("a").add($df.col("a")).alias("r_col"),
    ]).toDicts() as any[];
    if (res.some(r => r.r_scalar !== null || r.r_col !== null)) {
        throw new Error("add() on all-null column must return all nulls");
    }
}

/** 14. Conditional expression (when/then/otherwise) */
{
    const df = $df.dataFrame([{ a: -5 }, { a: 3 }, { a: null }]);
    const res = df.select([
        $df.when($df.col("a").lt(0)).then($df.col("a").add(10)).otherwise($df.col("a")).alias("r"),
    ]).toDicts() as any[];
    if (res[0].r !== 5 || res[1].r !== 3 || res[2].r !== null) {
        throw new Error("add() inside when/then/otherwise failed");
    }
}

/** 15. Literal LHS, Date + number, and Window over() */
{
    const d0 = new Date(1_700_000_000_000);
    const df = $df.dataFrame([
        { g: "x", a: 2, d: d0 },
        { g: "x", a: 3, d: d0 },
    ]);
    const res = df.select([
        $df.lit(5).add($df.col("a")).alias("lit_lhs"),
        $df.col("d").add(500).alias("d_plus_ms"),
        $df.col("a").add($df.col("a").sum().over("g")).alias("win_add"),
    ]).toDicts() as any[];
    if (res[0].lit_lhs !== 7 || res[1].lit_lhs !== 8) throw new Error("lit().add(col) failed");
    if (Number(res[0].d_plus_ms) !== 1_700_000_000_500) throw new Error(`Date + number failed: got ${res[0].d_plus_ms}`);
    if (res[0].win_add !== 7 || res[1].win_add !== 8) throw new Error("add() with window over() failed");
}

/** 16. Missing column throws */
{
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("a").add($df.col("missing"))]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing RHS column in add() to throw");
}

/** 17. IEEE 754 special floats (NaN, Infinity, -Infinity) */
{
    const df = $df.dataFrame([
        { a: NaN, b: 1 },
        { a: Infinity, b: 1 },
        { a: -Infinity, b: 1 },
        { a: Infinity, b: -Infinity },
    ]);
    const res = df.select([$df.col("a").add($df.col("b")).alias("r")]).toDicts() as any[];
    if (!Number.isNaN(res[0].r)) throw new Error("NaN + 1 should be NaN");
    if (res[1].r !== Infinity) throw new Error("Infinity + 1 should be Infinity");
    if (res[2].r !== -Infinity) throw new Error("-Infinity + 1 should be -Infinity");
    if (!Number.isNaN(res[3].r)) throw new Error("Infinity + -Infinity should be NaN");
}
