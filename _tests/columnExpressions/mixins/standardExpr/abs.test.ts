import { $df } from "df-script";

console.log("Running columnExpressions/mixins/standardExpr/abs.test.ts...");

/** 1. abs basic behavior */
{
    const df = $df.dataFrame([{ val: -5.5 }, { val: 4.88 }, { val: null }]);
    const res = df.select([$df.col("val").abs().alias("a")]).toDicts() as any[];
    if (res[0].a !== 5.5 || res[1].a !== 4.88 || res[2].a !== null) throw new Error("abs failed");
}

/** 2. Null & undefined propagation (must not coerce null -> 0) */
{
    const df = $df.dataFrame([
        { a: null },
        { a: undefined },
        { a: -5 },
    ]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    if (res[0].r !== null) throw new Error(`Expected null, got ${res[0].r} (raw Math.abs(null) === 0 trap)`);
    if (res[1].r !== null) throw new Error(`Expected null for undefined, got ${res[1].r}`);
    if (res[2].r !== 5) throw new Error("Negative number abs failed");
}

/** 3. Signed zero normalization (-0 -> +0) */
{
    const df = $df.dataFrame([{ a: -0 }, { a: 0 }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    if (!Object.is(res[0].r, 0)) throw new Error("abs(-0) must normalize to +0, not -0");
    if (!Object.is(res[1].r, 0)) throw new Error("abs(+0) must remain +0");
}

/** 4. Signed TypedArray minimum-value overflow upcasting */
{
    const df = $df.dataFrame({
        i8: new Int8Array([-128, -127, 0]),
        i16: new Int16Array([-32768, -1, 0]),
        i32: new Int32Array([-2147483648, -1, 0]),
    });
    const res = df.select([
        $df.col("i8").abs().alias("r8"),
        $df.col("i16").abs().alias("r16"),
        $df.col("i32").abs().alias("r32"),
    ]).toDicts() as any[];
    if (res[0].r8 !== 128) throw new Error(`Int8Array(-128) wrapped instead of upcasting: got ${res[0].r8}`);
    if (res[0].r16 !== 32768) throw new Error(`Int16Array(-32768) wrapped: got ${res[0].r16}`);
    if (res[0].r32 !== 2147483648) throw new Error(`Int32Array(-2147483648) wrapped: got ${res[0].r32}`);
}

/** 5. BigInt precision and BigInt64Array min-value overflow */
{
    const bigNeg = -9007199254740993n; // -(MAX_SAFE_INTEGER + 2)
    const minI64 = -9223372036854775808n; // -2^63
    const df = $df.dataFrame({
        b: [bigNeg, 0n, null],
        i64: new BigInt64Array([minI64, -1n, 0n]),
    });
    const res = df.select([
        $df.col("b").abs().alias("rb"),
        $df.col("i64").abs().alias("ri64"),
    ]).toDicts() as any[];
    if (res[0].rb !== 9007199254740993n) throw new Error("BigInt abs lost precision");
    if (res[2].rb !== null) throw new Error("BigInt null propagation failed");
    if (res[0].ri64 !== 9223372036854775808n) throw new Error(`BigInt64Array min value wrapped: got ${res[0].ri64}`);
}

/** 6. IEEE 754 special floats & subnormals */
{
    const df = $df.dataFrame([
        { a: -Infinity },
        { a: Infinity },
        { a: NaN },
        { a: -Number.MAX_VALUE },
        { a: -Number.MIN_VALUE },
    ]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    if (res[0].r !== Infinity) throw new Error("abs(-Infinity) should be Infinity");
    if (res[1].r !== Infinity) throw new Error("abs(Infinity) should be Infinity");
    if (!Number.isNaN(res[2].r)) throw new Error("abs(NaN) should be NaN");
    if (res[3].r !== Number.MAX_VALUE) throw new Error("abs(-MAX_VALUE) failed");
    if (res[4].r !== Number.MIN_VALUE) throw new Error("abs(-MIN_VALUE) underflowed");
}

/** 7. Non-numeric coercion guard */
{
    const df = $df.dataFrame([
        { a: "" as any },
        { a: "-42" as any },
        { a: false as any },
        { a: true as any },
        { a: "abc" as any },
    ]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    if (res.some(row => row.r !== null)) {
        throw new Error(`abs() coerced non-numeric input instead of returning null: ${JSON.stringify(res)}`);
    }
}

/** 8. Source buffer immutability & idempotency */
{
    const backing = new Float64Array([-1.5, -2.5, 3.5]);
    const df = $df.dataFrame({ a: backing });
    const res = df.withColumns([
        $df.col("a").abs().alias("abs1"),
        $df.col("a").abs().abs().alias("abs2"),
    ]).toDicts() as any[];
    if (backing[0] !== -1.5) throw new Error("Input TypedArray buffer was mutated in-place");
    if (res[0].abs1 !== 1.5 || res[0].abs2 !== 1.5) throw new Error("abs() idempotency failed");
}

/** 9. Empty DataFrame */
{
    const df = $df.dataFrame({ a: [] as number[] });
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    if (res.length !== 0) throw new Error("Empty DataFrame should return 0 rows");
}

/** 10. Nested array evaluation with empty lists and nulls */
{
    const df = $df.dataFrame({ a: [[-1, null, -0, 3], [], null] });
    const res = df.select([$df.col("a").arr.eval($df.element().abs()).alias("r")]).toDicts() as any[];
    if (res[0].r[0] !== 1 || res[0].r[1] !== null || !Object.is(res[0].r[2], 0) || res[0].r[3] !== 3) {
        throw new Error("arr.eval abs failed");
    }
    if (!Array.isArray(res[1].r) || res[1].r.length !== 0) throw new Error("Empty array should stay []");
    if (res[2].r !== null) throw new Error("Null array cell should stay null");
}

/** 11. Chained expression composition (|x - mean(x)|) */
{
    const df = $df.dataFrame([{ a: 2 }, { a: 4 }, { a: 6 }]);
    const res = df.select([
        $df.col("a").sub($df.col("a").mean()).abs().alias("mad"),
    ]).toDicts() as any[];
    if (res[0].mad !== 2 || res[1].mad !== 0 || res[2].mad !== 2) {
        throw new Error("Composed expression .abs() failed");
    }
}

/** 12. Using abs() inside filter() and groupBy().agg() */
{
    const df = $df.dataFrame([
        { g: "x", a: -10 },
        { g: "x", a: 2 },
        { g: "y", a: -3 },
    ]);
    const filtered = df.filter($df.col("a").abs().gt(5)).toDicts() as any[];
    if (filtered.length !== 1 || filtered[0].a !== -10) throw new Error("abs() inside filter() failed");

    const grouped = df.groupBy("g").agg([
        $df.col("a").abs().sum().alias("sum_abs"),
    ]).sort({ by: "g" }).toDicts() as any[];
    if (grouped[0].sum_abs !== 12 || grouped[1].sum_abs !== 3) {
        throw new Error("abs() inside groupBy().agg() failed");
    }
}

/** 13. All-null column */
{
    const df = $df.dataFrame([{ a: null }, { a: null }]);
    const res = df.select([$df.col("a").abs().alias("r")]).toDicts() as any[];
    if (res.length !== 2 || res[0].r !== null || res[1].r !== null) {
        throw new Error("abs() on all-null column failed");
    }
}

/** 14. Unsigned TypedArrays (Uint8Array, Uint32Array) */
{
    const df = $df.dataFrame({
        u8: new Uint8Array([0, 255]),
        u32: new Uint32Array([0, 4294967295]),
    });
    const res = df.select([
        $df.col("u8").abs().alias("r8"),
        $df.col("u32").abs().alias("r32"),
    ]).toDicts() as any[];
    if (res[0].r8 !== 0 || res[1].r8 !== 255) throw new Error("abs() on Uint8Array failed");
    if (res[0].r32 !== 0 || res[1].r32 !== 4294967295) throw new Error("abs() on Uint32Array failed");
}

/** 15. Conditional expression (when/then/otherwise) */
{
    const df = $df.dataFrame([{ a: -5 }, { a: 3 }, { a: null }]);
    const res = df.select([
        $df.when($df.col("a").lt(0)).then($df.col("a").abs()).otherwise($df.col("a")).alias("r"),
    ]).toDicts() as any[];
    if (res[0].r !== 5 || res[1].r !== 3 || res[2].r !== null) {
        throw new Error("abs() inside when/then/otherwise failed");
    }
}

/** 16. Valid & invalid Date handling */
{
    const preEpoch = new Date(-5000);
    const invalidDate = new Date("invalid");
    const df = $df.dataFrame({ d: [preEpoch, invalidDate, null] });
    const res = df.select([$df.col("d").abs().alias("r")]).toDicts() as any[];
    if (res[0].r !== 5000 || res[1].r !== null || res[2].r !== null) {
        throw new Error(`abs() on Date/invalid Date failed: ${JSON.stringify(res)}`);
    }
}

/** 17. Window function over() */
{
    const df = $df.dataFrame([
        { g: "x", a: -4 },
        { g: "x", a: -1 },
        { g: "y", a: -7 },
    ]);
    const res = df.select([
        $df.col("a").abs().sum().over("g").alias("w"),
    ]).toDicts() as any[];
    if (res[0].w !== 5 || res[1].w !== 5 || res[2].w !== 7) {
        throw new Error("abs() inside window over() failed");
    }
}

/** 18. Missing column throws */
{
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select([$df.col("missing").abs()]);
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected missing column in abs() to throw");
}
