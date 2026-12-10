import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/isClose.test.ts...");

/** 1. Basic approximate comparison */
{
    const df = $df.dataFrame([{ a: 1.000001, b: 1.0 }, { a: 1.1, b: 1.0 }]);
    const res = df.select([$df.col("a").isClose($df.col("b"), { absTol: 1e-4 }).alias("c")]).toDicts() as any[];
    if (res[0].c !== true || res[1].c !== false) throw new Error("Test 1 Failed: basic comparison");
}

/** 2. Literal scalar comparison against column */
{
    const df = $df.dataFrame({ a: [10.000000001, 10.05, 9.999999999] });
    const res = df.select($df.col("a").isClose(10, { absTol: 1e-6 }).alias("c")).toDicts() as any[];
    if (res[0].c !== true || res[1].c !== false || res[2].c !== true) {
        throw new Error(`Test 2 Failed: literal comparison: ${JSON.stringify(res)}`);
    }
}

/** 3. Array literal comparison */
{
    const df = $df.dataFrame({ a: [1.0, 2.0, 3.0] });
    const res = df.select($df.col("a").isClose([1.000000001, 2.5, 3.0], { absTol: 1e-5 }).alias("c")).toDicts() as any[];
    if (res[0].c !== true || res[1].c !== false || res[2].c !== true) {
        throw new Error(`Test 3 Failed: array literal comparison: ${JSON.stringify(res)}`);
    }
}

/** 4. NaN comparisons with nansEqual: true vs false */
{
    const df = $df.dataFrame({ a: [NaN, 1.0], b: [NaN, 1.0] });
    const resEqual = df.select($df.col("a").isClose($df.col("b"), { nansEqual: true }).alias("c")).toDicts() as any[];
    const resNotEqual = df.select($df.col("a").isClose($df.col("b"), { nansEqual: false }).alias("c")).toDicts() as any[];
    if (resEqual[0].c !== true || resEqual[1].c !== true) throw new Error("Test 4a Failed: nansEqual: true");
    if (resNotEqual[0].c !== false || resNotEqual[1].c !== true) throw new Error("Test 4b Failed: nansEqual: false");
}

/** 5. Relative tolerance check (relTol) */
{
    const df = $df.dataFrame({ a: [1000, 1000], b: [1005, 1020] });
    // relTol: 0.01 (1%) -> threshold is 10.05 => 1005 is within 10, 1020 is not
    const res = df.select($df.col("a").isClose($df.col("b"), { relTol: 0.01, absTol: 0 }).alias("c")).toDicts() as any[];
    if (res[0].c !== true || res[1].c !== false) throw new Error("Test 5 Failed: relTol");
}

/** 6. Default options object (empty object passed) */
{
    const df = $df.dataFrame({ a: [1.0], b: [1.0] });
    const res = df.select($df.col("a").isClose($df.col("b"), {}).alias("c")).toDicts() as any[];
    if (res[0].c !== true) throw new Error("Test 6 Failed: empty options");
}

/** 7. Nullish values follow standard Kleene 3-valued logic (null compared to anything yields null) */
{
    const df = $df.dataFrame({ a: [null, "hello", null], b: [null, "hello", "world"] });
    const res = df.select($df.col("a").isClose($df.col("b") as any).alias("c")).toDicts() as any[];
    if (res[0].c !== null || res[1].c !== null || res[2].c !== null) {
        throw new Error(`Test 7 Failed: null/string Kleene logic: ${JSON.stringify(res)}`);
    }
}

/** 8. Empty DataFrame (0 rows) */
{
    const df = $df.dataFrame({ a: [] as number[], b: [] as number[] });
    const res = df.select($df.col("a").isClose($df.col("b")).alias("c")).toDicts();
    if (res.length !== 0) throw new Error(`Test 8 Failed: expected 0 rows, got ${res.length}`);
}

/** 9. Chained with logical operations (.isClose(...).not()) */
{
    const df = $df.dataFrame({ a: [1.0, 1.1], b: [1.0, 1.0] });
    const res = df.select($df.col("a").isClose($df.col("b"), { absTol: 1e-4 }).not().alias("not_c")).toDicts() as any[];
    if (res[0].not_c !== false || res[1].not_c !== true) throw new Error("Test 9 Failed: chained .not()");
}

/** 10. Non-numeric coercion guards (strings, booleans, invalid Dates on LHS and RHS) */
{
    const df = $df.dataFrame([
        { a: "" as any, b: 0 },
        { a: "1.0" as any, b: 1.0 },
        { a: false as any, b: 0 },
        { a: true as any, b: 1 },
        { a: new Date("invalid") as any, b: 0 },
        { a: 0, b: "" as any },
        { a: 1.0, b: "1.0" as any },
        { a: 0, b: false as any },
        { a: 1, b: true as any },
        { a: 0, b: new Date("invalid") as any },
    ]);
    const res = df.select([$df.col("a").isClose($df.col("b")).alias("c")]).toDicts() as any[];
    for (let i = 0; i < 10; i++) {
        if (res[i].c !== null) throw new Error(`Test 10 Failed: non-numeric guard at index ${i}`);
    }
}

/** 11. IEEE-754 special floats (NaN, Infinity, -Infinity, -0) */
{
    const df = $df.dataFrame([
        { a: Infinity, b: Infinity },
        { a: -Infinity, b: -Infinity },
        { a: Infinity, b: -Infinity },
        { a: -0, b: 0 },
        { a: NaN, b: NaN },
        { a: NaN, b: 1.0 },
    ]);
    const resDefault = df.select([$df.col("a").isClose($df.col("b")).alias("c")]).toDicts() as any[];
    if (resDefault[0].c !== true) throw new Error("Test 11 Failed: Infinity vs Infinity");
    if (resDefault[1].c !== true) throw new Error("Test 11 Failed: -Infinity vs -Infinity");
    if (resDefault[2].c !== false) throw new Error("Test 11 Failed: Infinity vs -Infinity");
    if (resDefault[3].c !== true) throw new Error("Test 11 Failed: -0 vs 0");
    if (resDefault[4].c !== false) throw new Error("Test 11 Failed: NaN vs NaN (default)");
    if (resDefault[5].c !== false) throw new Error("Test 11 Failed: NaN vs 1.0");
}

/** 12. TypedArray inputs & source buffer immutability */
{
    const a = new Float64Array([1.0, 2.0, 3.0]);
    const b = new Float64Array([1.0 + 1e-10, 2.5, 3.0]);
    const df = $df.dataFrame({ a, b });
    const res = df.select([$df.col("a").isClose($df.col("b")).alias("c")]).toDicts() as any[];
    if (a[0] !== 1.0 || b[0] !== 1.0 + 1e-10) throw new Error("Test 12 Failed: TypedArray mutated");
    if (res[0].c !== true || res[1].c !== false || res[2].c !== true) {
        throw new Error("Test 12 Failed: TypedArray isClose");
    }
}

/** 13. Nested array evaluation with arr.eval() */
{
    const df = $df.dataFrame({ a: [[1.0, 1.0 + 1e-10, 2.0, null], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().isClose(1.0)).alias("c")]).toDicts() as any[];
    if (res[0].c[0] !== true || res[0].c[1] !== true || res[0].c[2] !== false || res[0].c[3] !== null) {
        throw new Error("Test 13 Failed: arr.eval isClose");
    }
    if (!Array.isArray(res[1].c) || res[1].c.length !== 0) throw new Error("Test 13 Failed: empty array");
    if (res[2].c !== null) throw new Error("Test 13 Failed: null array");
}

/** 14. Missing column throws */
{
    const df = $df.dataFrame({ a: [1.0, 2.0] });
    let threw = false;
    try {
        df.select([$df.col("a").isClose($df.col("missing"))]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Test 14 Failed: expected missing column to throw");
}