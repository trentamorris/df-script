import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/isInfinite.test.ts...");

/** 1. Basic isInfinite behavior */
test("1. Basic isInfinite behavior", () => {
    const df = $df.dataFrame([{ val: 10 }, { val: Infinity }, { val: -Infinity }, { val: NaN }]);
    const res = df.select($df.col("val").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, true, true, false], "basic isInfinite");
});

/** 2. 0 and -0 are not infinite */
test("2. 0 and -0 are not infinite", () => {
    const df = $df.dataFrame({ a: [0, -0] });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, false], "0 and -0 are not infinite");
});

/** 3. Number.MIN_VALUE and Number.MAX_VALUE are not infinite */
test("3. Number.MIN_VALUE and Number.MAX_VALUE are not infinite", () => {
    const df = $df.dataFrame({ a: [Number.MIN_VALUE, Number.MAX_VALUE, -Number.MAX_VALUE] });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, false, false], "MIN_VALUE and MAX_VALUE are not infinite");
});

/** 4. Strict null and undefined yield null (Object.is check) */
test("4. Strict null and undefined yield null (Object.is check)", () => {
    const df = $df.dataFrame({ a: [null, undefined, Infinity] });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assert(Object.is(res[0].i, null), "null should yield strictly null");
    assert(Object.is(res[1].i, null), "undefined should yield strictly null");
    assertEqual(res[2].i, true, "Infinity is infinite");
});

/** 5. All-null column preserves null output */
test("5. All-null column preserves null output", () => {
    const df = $df.dataFrame({ a: [null, null, null] as (number | null)[] });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    for (let i = 0; i < res.length; i++) {
        assert(Object.is(res[i].i, null), `all-null row ${i} should be strictly null`);
    }
});

/** 6. Non-numeric coercion guards (strings, booleans, invalid Date) */
test("6. Non-numeric coercion guards (strings, booleans, invalid Date)", () => {
    const df = $df.dataFrame({ a: ["Infinity", "", true, false, new Date("invalid")] as any[] });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, false, false, false, false], "non-numeric values are not infinite");
});

/** 7. BigInt inputs */
test("7. BigInt inputs", () => {
    const df = $df.dataFrame({ a: [0n, 42n, -100n] as any[] });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, false, false], "BigInt values are not infinite");
});

/** 8. Sparse array holes treated as null */
test("8. Sparse array holes treated as null", () => {
    const a: (number | null)[] = new Array(3);
    a[0] = 5;
    a[2] = -Infinity;
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertEqual(res[0].i, false, "sparse index 0");
    assert(Object.is(res[1].i, null), "sparse hole index 1 should be null");
    assertEqual(res[2].i, true, "sparse index 2");
});

/** 9. TypedArray Int32Array input */
test("9. TypedArray Int32Array input", () => {
    const a = new Int32Array([-5, 0, 5]);
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, false, false], "Int32Array");
});

/** 10. TypedArray Float64Array input */
test("10. TypedArray Float64Array input", () => {
    const a = new Float64Array([1.5, NaN, Infinity, -Infinity]);
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, false, true, true], "Float64Array");
});

/** 11. TypedArray Float32Array input */
test("11. TypedArray Float32Array input", () => {
    const a = new Float32Array([2.5, NaN, Infinity, -Infinity]);
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, false, true, true], "Float32Array");
});

/** 12. TypedArray subarray with non-zero byteOffset and full backing buffer immutability */
test("12. TypedArray subarray with non-zero byteOffset and full backing buffer immutability", () => {
    const backing = new Float64Array([99, 1.0, Infinity, 88]);
    const sub = backing.subarray(1, 3);
    assert(sub.byteOffset > 0, "sub should have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, true], "subarray isInfinite");
    assertDeepEqual(backing, [99, 1.0, Infinity, 88], "backing buffer unchanged");
});

/** 13. 0-row DataFrame schema check (Boolean) */
test("13. 0-row DataFrame schema check (Boolean)", () => {
    const df = $df.dataFrame({ a: [] as number[] }, { a: DataTypeRegistry.Float64 });
    const out = df.select($df.col("a").isInfinite().alias("i"));
    assertEqual(out.height, 0, "0-row height");
    assertEqual(out.schema.i, DataTypeRegistry.Boolean, "0-row schema should be Boolean");
});

/** 14. 1-row DataFrame */
test("14. 1-row DataFrame", () => {
    const df = $df.dataFrame({ a: [-Infinity] });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertEqual(res.length, 1, "1-row height");
    assertEqual(res[0].i, true, "1-row value");
});

/** 15. df.slice(start, end) end-exclusive */
test("15. df.slice(start, end) end-exclusive", () => {
    const df = $df.dataFrame({ a: [1, Infinity, 2, -Infinity] });
    const res = df.slice(1, 3).select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [true, false], "slice(1, 3) end-exclusive");
});

/** 16. Empty filter() result preserves schema */
test("16. Empty filter() result preserves schema", () => {
    const df = $df.dataFrame({ a: [1, Infinity] });
    const out = df.filter($df.col("a").lt(-1e9)).select($df.col("a").isInfinite().alias("i"));
    assertEqual(out.height, 0, "empty filter height");
    assertEqual(out.schema.i, DataTypeRegistry.Boolean, "empty filter schema");
});

/** 17. Interleaved and null-key groupBy().agg() */
test("17. Interleaved and null-key groupBy().agg()", () => {
    const df = $df.dataFrame({
        g: ["x", null, "y", "x", null, "y"],
        a: [1, NaN, 5, Infinity, -Infinity, 6],
    });
    const res = df.groupBy("g")
        .agg($df.col("a").isInfinite().any().alias("any_inf"))
        .sort({ by: "g" })
        .toDicts() as any[];
    const byKey = new Map(res.map((r) => [r.g, r.any_inf]));
    assertEqual(byKey.get("x"), true, "group x");
    assertEqual(byKey.get("y"), false, "group y");
    assertEqual(byKey.get(null), true, "group null");
});

/** 18. Window function .any().over("g") with interleaved and null keys */
test("18. Window function .any().over(\"g\") with interleaved and null keys", () => {
    const df = $df.dataFrame({
        g: ["x", null, "y", "x", null, "y"],
        a: [1, NaN, 5, Infinity, -Infinity, 6],
    });
    const res = df.select($df.col("a").isInfinite().any().over("g").alias("w")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [true, true, false, true, true, false], "any().over('g')");
});

/** 19. Multi-column window .over(["g1", "g2"]) */
test("19. Multi-column window .over([\"g1\", \"g2\"])", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "b", "b"],
        g2: [1, 2, 1, 2],
        a: [Infinity, 1, -Infinity, NaN],
    });
    const res = df.select($df.col("a").isInfinite().any().over(["g1", "g2"]).alias("w")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.w), [true, false, true, false], "multi-col over");
});

/** 20. Nested array evaluation with arr.eval() */
test("20. Nested array evaluation with arr.eval()", () => {
    const df = $df.dataFrame({ a: [[1, Infinity, -Infinity, NaN, null], [], null] });
    const res = df.select($df.col("a").arr.eval($df.element().isInfinite()).alias("i")).toDicts() as any[];
    assertDeepEqual(res[0].i, [false, true, true, false, null], "arr.eval elements");
    assertDeepEqual(res[1].i, [], "arr.eval empty array");
    assert(Object.is(res[2].i, null), "arr.eval null array");
});

/** 21. withColumns() overwrite and append */
test("21. withColumns() overwrite and append", () => {
    const df = $df.dataFrame({ a: [1, Infinity] });
    const appended = df.withColumns($df.col("a").isInfinite().alias("flag")).toDicts() as any[];
    assertDeepEqual(appended.map((r) => r.flag), [false, true], "withColumns append");
    const overwritten = df.withColumns($df.col("a").isInfinite().alias("a")).toDicts() as any[];
    assertDeepEqual(overwritten.map((r) => r.a), [false, true], "withColumns overwrite");
});

/** 22. Default unaliased column name matches source column */
test("22. Default unaliased column name matches source column", () => {
    const df = $df.dataFrame({ a: [1, Infinity] });
    const out = df.select($df.col("a").isInfinite());
    assertEqual(out.columns[0], "a", "default unaliased name is 'a'");
});

/** 23. Missing column error cites "missing_lhs" */
test("23. Missing column error cites \"missing_lhs\"", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let msg = "";
    try {
        df.select($df.col("missing_lhs").isInfinite());
    } catch (e) {
        msg = e instanceof Error ? e.message : String(e);
    }
    assert(msg.includes("missing_lhs"), `expected error citing 'missing_lhs', got: ${msg}`);
});

/** 24. Cross-DF expression reuse */
test("24. Cross-DF expression reuse", () => {
    const expr = $df.col("a").isInfinite().alias("i");
    const df1 = $df.dataFrame({ a: [1] });
    const df2 = $df.dataFrame({ a: [Infinity] });
    assertEqual((df1.select(expr).toDicts() as any[])[0].i, false, "reuse on df1");
    assertEqual((df2.select(expr).toDicts() as any[])[0].i, true, "reuse on df2");
});

/** 25. Materialized source immutability */
test("25. Materialized source immutability", () => {
    const src = [1, Infinity, NaN];
    const df = $df.dataFrame({ a: src });
    const _res = df.select($df.col("a").isInfinite().alias("i")).toDicts();
    assertEqual(src[0], 1, "src[0] unchanged");
    assertEqual(src[1], Infinity, "src[1] unchanged");
    assert(Number.isNaN(src[2]), "src[2] still NaN");
});

/** 26. Full 10,000-row loop */
test("26. Full 10,000-row loop", () => {
    const n = 10_000;
    const a = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        a[i] = i % 4 === 0 ? Infinity : i % 4 === 1 ? -Infinity : i % 4 === 2 ? NaN : i;
    }
    const df = $df.dataFrame({ a });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertEqual(res.length, n, "10k rows height");
    for (let i = 0; i < n; i++) {
        const expected = i % 4 === 0 || i % 4 === 1;
        if (res[i].i !== expected) {
            throw new Error(`10k row mismatch at index ${i}: expected ${expected}, got ${res[i].i}`);
        }
    }
});

/** 27. BigInt double-overflow, extra coercion guards, numeric boundaries, 1-row/all-true/all-false, and sparse holes */
test("27. BigInt double-overflow, extra coercion guards, numeric boundaries, 1-row/all-true/all-false, and sparse holes", () => {
    // Number(10n ** 400n) === Infinity; must still return false for BigInt
    const bigRes = $df.dataFrame({ a: [10n ** 400n, -(10n ** 400n), null] as any[] }, { a: DataTypeRegistry.Object })
        .select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertEqual(bigRes[0].i, false, "10n ** 400n must not coerce to Infinity");
    assertEqual(bigRes[1].i, false, "-(10n ** 400n) must not coerce to -Infinity");
    assert(Object.is(bigRes[2].i, null), "null in BigInt column stays null");

    const guards: any[] = [
        "-Infinity", "+Infinity", "1e309", "null", "undefined",
        "__proto__", "constructor", "toString", "valueOf", "hasOwnProperty",
        new Date(0), new Date(Infinity), [], [Infinity], {}, { valueOf: () => Infinity },
    ];
    const guardRes = $df.dataFrame({ a: guards as any[] })
        .select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(guardRes.map((r) => r.i), guards.map(() => false), "extra coercion guards");

    const bounds = [-Number.MIN_VALUE, Number.EPSILON, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER];
    const boundRes = $df.dataFrame({ a: bounds })
        .select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(boundRes.map((r) => r.i), [false, false, false, false], "subnormal and safe-int bounds");

    assertDeepEqual(
        ($df.dataFrame({ a: [Infinity, -Infinity, Infinity] }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [true, true, true],
        "all-infinite column"
    );
    assertDeepEqual(
        ($df.dataFrame({ a: [1, 2, NaN] }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [false, false, false],
        "all-finite/NaN column"
    );

    assertEqual(($df.dataFrame({ a: [42] }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[])[0].i, false, "1-row finite");
    assertEqual(($df.dataFrame({ a: [NaN] }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[])[0].i, false, "1-row NaN");
    assert(Object.is(($df.dataFrame({ a: [null] }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[])[0].i, null), "1-row null");
    assert(Object.is(($df.dataFrame({ a: [undefined] }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[])[0].i, null), "1-row undefined");

    const leadHole: (number | null)[] = [];
    leadHole[1] = Infinity;
    leadHole[2] = 1;
    const leadRes = $df.dataFrame({ a: leadHole }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assert(Object.is(leadRes[0].i, null), "leading sparse hole");
    assertEqual(leadRes[1].i, true, "sparse index 1");
    assertEqual(leadRes[2].i, false, "sparse index 2");

    const allHoles: (number | null)[] = new Array(3);
    const allHoleRes = $df.dataFrame({ a: allHoles }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    for (let i = 0; i < 3; i++) {
        assert(Object.is(allHoleRes[i].i, null), `all-hole row ${i}`);
    }
});

/** 28. TypedArray extremes, IEEE 754 bit patterns, Float32 overflow/subarray, and empty non-zero-offset subarray */
test("28. TypedArray extremes, IEEE 754 bit patterns, Float32 overflow/subarray, and empty non-zero-offset subarray", () => {
    const i32 = new Int32Array([-2147483648, 2147483647, 0]);
    assertDeepEqual(
        ($df.dataFrame({ a: i32 }, { a: DataTypeRegistry.Int32 }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [false, false, false],
        "Int32Array min/max boundaries"
    );

    const f64 = new Float64Array([0, -0, Number.MAX_VALUE, -Number.MAX_VALUE, Infinity, -Infinity]);
    assertDeepEqual(
        ($df.dataFrame({ a: f64 }, { a: DataTypeRegistry.Float64 }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [false, false, false, false, true, true],
        "Float64Array extremes"
    );

    const f32 = new Float32Array([1e39, -1e39, 3.4028234e38, 0, -0]);
    assertDeepEqual(
        ($df.dataFrame({ a: f32 }, { a: DataTypeRegistry.Float32 }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [true, true, false, false, false],
        "Float32Array overflow to +/-Infinity and max finite"
    );

    // Verify mantissa === 0 is required (signaling/payload NaNs share exponent mask with Infinity)
    const buf64 = new ArrayBuffer(48);
    const bits64 = new BigUint64Array(buf64);
    bits64[0] = 0x7ff0000000000000n; // +Infinity
    bits64[1] = 0xfff0000000000000n; // -Infinity
    bits64[2] = 0x7fefffffffffffffn; // MAX_VALUE
    bits64[3] = 0x7ff0000000000001n; // signaling NaN
    bits64[4] = 0x7ff8000000000001n; // quiet NaN with payload
    bits64[5] = 0xfff8000000000000n; // negative quiet NaN
    assertDeepEqual(
        ($df.dataFrame({ a: new Float64Array(buf64) }, { a: DataTypeRegistry.Float64 }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [true, true, false, false, false, false],
        "Float64 IEEE 754 infinity vs MAX_VALUE vs NaN bit patterns"
    );

    const buf32 = new ArrayBuffer(24);
    const bits32 = new Uint32Array(buf32);
    bits32[0] = 0x7f800000; // +Infinity
    bits32[1] = 0xff800000; // -Infinity
    bits32[2] = 0x7f7fffff; // max finite float32
    bits32[3] = 0x7f800001; // signaling NaN
    bits32[4] = 0x7fc00001; // quiet NaN with payload
    bits32[5] = 0xffc00000; // negative quiet NaN
    assertDeepEqual(
        ($df.dataFrame({ a: new Float32Array(buf32) }, { a: DataTypeRegistry.Float32 }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [true, true, false, false, false, false],
        "Float32 IEEE 754 infinity vs max finite vs NaN bit patterns"
    );

    // Infinity placed outside slice bounds to catch ignored byteOffset
    const backing32 = new Float32Array([Infinity, 1.5, -Infinity, Infinity]);
    const sub32 = backing32.subarray(1, 3);
    assert(sub32.byteOffset > 0, "sub32 should have non-zero byteOffset");
    assertDeepEqual(
        ($df.dataFrame({ a: sub32 }, { a: DataTypeRegistry.Float32 }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [false, true],
        "Float32 subarray with Infinity sentinels outside slice"
    );
    assertDeepEqual(Array.from(backing32), [Infinity, 1.5, -Infinity, Infinity], "backing32 untouched");

    const emptySub = new Float64Array([Infinity, 1, 2, Infinity]).subarray(2, 2);
    assert(emptySub.byteOffset > 0, "emptySub should have non-zero byteOffset");
    const emptyOut = $df.dataFrame({ a: emptySub }, { a: DataTypeRegistry.Float64 }).select($df.col("a").isInfinite().alias("i"));
    assertEqual(emptyOut.height, 0, "empty subarray height");
    assertEqual(emptyOut.schema.i, DataTypeRegistry.Boolean, "empty subarray schema is Boolean");
});

/** 29. slice() edge cases: empty slice, Float64Array slice, and mixed null/undefined/NaN/Infinity */
test("29. slice() edge cases: empty slice, Float64Array slice, and mixed null/undefined/NaN/Infinity", () => {
    const emptySlice = $df.dataFrame({ a: [1, Infinity, 2] }).slice(2, 2).select($df.col("a").isInfinite().alias("i"));
    assertEqual(emptySlice.height, 0, "empty slice height");
    assertEqual(emptySlice.schema.i, DataTypeRegistry.Boolean, "empty slice schema is Boolean");

    const typedSlice = $df.dataFrame({ a: new Float64Array([Infinity, 1, -Infinity, 2, Infinity]) }, { a: DataTypeRegistry.Float64 }).slice(1, 4);
    assertDeepEqual(
        (typedSlice.select($df.col("a").isInfinite().alias("i")).toDicts() as any[]).map((r) => r.i),
        [false, true, false],
        "slice over Float64Array"
    );

    const mixedSlice = $df.dataFrame({ a: [Infinity, null, -Infinity, undefined, NaN, Infinity] }).slice(1, 5);
    const mixedRes = mixedSlice.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assert(Object.is(mixedRes[0].i, null), "slice row 0 null");
    assert(Object.is(mixedRes[1].i, true), "slice row 1 -Infinity");
    assert(Object.is(mixedRes[2].i, null), "slice row 2 undefined");
    assert(Object.is(mixedRes[3].i, false), "slice row 3 NaN");
});

/** 30. Non-empty filter(), sort(), and isInfinite() as a filter() predicate */
test("30. Non-empty filter(), sort(), and isInfinite() as a filter() predicate", () => {
    const dfFiltered = $df.dataFrame({
        k: [10, 1, 20, 2, 30, 40],
        a: [Infinity, 1, null, -Infinity, NaN, 5],
    }).filter($df.col("k").gt(5));
    const filtRes = dfFiltered.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assert(Object.is(filtRes[0].i, true), "filtered row 0 Infinity");
    assert(Object.is(filtRes[1].i, null), "filtered row 1 null");
    assert(Object.is(filtRes[2].i, false), "filtered row 2 NaN");
    assert(Object.is(filtRes[3].i, false), "filtered row 3 finite");

    const dfPred = $df.dataFrame({ a: [1, Infinity, null, undefined, NaN, -Infinity, 2] })
        .filter($df.col("a").isInfinite());
    assertDeepEqual(dfPred.toDict().a, [Infinity, -Infinity], "filter predicate keeps only +/-Infinity");

    const dfSorted = $df.dataFrame({
        k: [4, 1, 3, 2, 5],
        a: [NaN, Infinity, null, -Infinity, 10],
    }).sort({ by: "k" });
    const sortRes = dfSorted.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assert(Object.is(sortRes[0].i, true), "sorted row 0 Infinity");
    assert(Object.is(sortRes[1].i, true), "sorted row 1 -Infinity");
    assert(Object.is(sortRes[2].i, null), "sorted row 2 null");
    assert(Object.is(sortRes[3].i, false), "sorted row 3 NaN");
    assert(Object.is(sortRes[4].i, false), "sorted row 4 finite");
});

/** 31. Direct unaggregated over(), multi-row/null-key multi-col over(), groupBy().agg(), slice+over, and 0-row windows */
test("31. Direct unaggregated over(), multi-row/null-key multi-col over(), groupBy().agg(), slice+over, and 0-row windows", () => {
    const df = $df.dataFrame({
        g: ["x", null, "y", "x", null, "y"],
        a: [1, NaN, 5, Infinity, -Infinity, null],
    });
    const overOut = df.select($df.col("a").isInfinite().over("g").alias("i"));
    assertDeepEqual((overOut.toDicts() as any[]).map((r) => r.i), [false, false, false, true, true, null], "direct over('g')");
    assertEqual(overOut.schema.i, DataTypeRegistry.Boolean, "over schema is Boolean");

    const agg = df.groupBy("g").agg($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    const gMap = new Map(agg.map((r) => [r.g, r.i]));
    assertDeepEqual(gMap.get("x"), [false, true], "groupBy x preserves order");
    assertDeepEqual(gMap.get(null), [false, true], "groupBy null preserves NaN vs -Infinity");
    assertDeepEqual(gMap.get("y"), [false, null], "groupBy y preserves finite vs null");

    const dfMulti = $df.dataFrame({
        g1: ["a", null, "a", null, "b"],
        g2: [1, null, 1, 2, 1],
        a: [Infinity, NaN, null, -Infinity, 2],
    });
    assertDeepEqual(
        (dfMulti.select($df.col("a").isInfinite().over(["g1", "g2"]).alias("i")).toDicts() as any[]).map((r) => r.i),
        [true, false, null, true, false],
        "direct multi-col over with multi-row and null keys"
    );

    assertDeepEqual(
        (df.slice(1, 5).select($df.col("a").isInfinite().over("g").alias("i")).toDicts() as any[]).map((r) => r.i),
        [false, false, true, true],
        "slice followed by over"
    );

    const dfEmpty = $df.dataFrame({ g: [] as string[], a: [] as (number | null)[] });
    const emptyOver = dfEmpty.select($df.col("a").isInfinite().over("g").alias("i"));
    assertEqual(emptyOver.height, 0, "0-row over height");
    assertEqual(emptyOver.schema.i, DataTypeRegistry.Boolean, "0-row over schema is Boolean");
    assertEqual(dfEmpty.groupBy("g").agg($df.col("a").isInfinite().alias("i")).height, 0, "0-row groupBy height");
});

/** 32. arr.eval() cross-row isolation and inner undefined / non-numeric string values */
test("32. arr.eval() cross-row isolation and inner undefined / non-numeric string values", () => {
    const df = $df.dataFrame({
        a: [[1, 2], [Infinity, 1], [1, -Infinity], [undefined, "Infinity", NaN, null], [], [1]],
    }, { a: DataTypeRegistry.Object });
    const res = df.select($df.col("a").arr.eval($df.element().isInfinite()).alias("i")).toDicts() as any[];
    assertDeepEqual(
        res.map((r) => r.i),
        [[false, false], [true, false], [false, true], [null, false, false, null], [], [false]],
        "arr.eval isolates rows and handles undefined/string/NaN/null"
    );
});

/** 33. Multi-expression isolation, original-column/schema checks, unaliased values, and three-valued .not() */
test("33. Multi-expression isolation, original-column/schema checks, unaliased values, and three-valued .not()", () => {
    const dfMulti = $df.dataFrame({ a: [Infinity, 1, null], b: [NaN, -Infinity, Infinity] });
    const multiOut = dfMulti.select([
        $df.col("a").isInfinite().alias("ia"),
        $df.col("b").isInfinite().alias("ib"),
        $df.col("a"),
    ]);
    assertDeepEqual(multiOut.toDict().ia, [true, false, null], "ia independent");
    assertDeepEqual(multiOut.toDict().ib, [false, true, true], "ib independent");
    assertDeepEqual(multiOut.toDict().a, [Infinity, 1, null], "original column preserved");
    assertEqual(multiOut.schema.ia, DataTypeRegistry.Boolean, "ia schema is Boolean");
    assertEqual(multiOut.schema.ib, DataTypeRegistry.Boolean, "ib schema is Boolean");

    const dfWith = $df.dataFrame({ a: [1, Infinity] });
    const appended = dfWith.withColumns($df.col("a").isInfinite().alias("flag"));
    assertDeepEqual(appended.toDict().a, [1, Infinity], "withColumns append preserves original column");
    assertEqual(appended.schema.flag, DataTypeRegistry.Boolean, "append schema is Boolean");
    assertEqual(dfWith.withColumns($df.col("a").isInfinite().alias("a")).schema.a, DataTypeRegistry.Boolean, "overwrite schema is Boolean");

    const unaliased = $df.dataFrame({ a: [1, Infinity, null] }).select($df.col("a").isInfinite());
    assertEqual(unaliased.columns[0], "a", "unaliased name is 'a'");
    assertDeepEqual(unaliased.toDict().a, [false, true, null], "unaliased values");

    const notRes = $df.dataFrame({ a: [Infinity, -Infinity, NaN, null, undefined, 1] })
        .select($df.col("a").isInfinite().not().alias("i")).toDicts() as any[];
    assertDeepEqual(notRes.map((r) => r.i), [false, false, true, null, null, true], "three-valued .not()");

    const schemaChecks = [
        $df.dataFrame({ a: new Int32Array([1, 2]) }, { a: DataTypeRegistry.Int32 }),
        $df.dataFrame({ a: new Float64Array([1.5, Infinity]) }, { a: DataTypeRegistry.Float64 }),
        $df.dataFrame({ a: new Float32Array([-Infinity, 0]) }, { a: DataTypeRegistry.Float32 }),
        $df.dataFrame({ a: ["Infinity", "x"] }),
        $df.dataFrame({ a: [0n, 1n] }),
        $df.dataFrame({ a: [new Date(0), new Date(Infinity)] }),
        $df.dataFrame({ a: [null, null] }),
        $df.dataFrame({ a: [] as number[] }, { a: DataTypeRegistry.Int32 }),
        $df.dataFrame({ a: [] as string[] }, { a: DataTypeRegistry.Utf8 }),
    ];
    for (const sDf of schemaChecks) {
        assertEqual(sDf.select($df.col("a").isInfinite().alias("i")).schema.i, DataTypeRegistry.Boolean, "output schema must be Boolean");
    }
});

/** 34. Cross-DF expression reuse across heterogeneous column types */
test("34. Cross-DF expression reuse across heterogeneous column types", () => {
    const expr = $df.col("a").isInfinite().alias("i");
    assertDeepEqual(($df.dataFrame({ a: new Int32Array([1, 2]) }, { a: DataTypeRegistry.Int32 }).select(expr).toDicts() as any[]).map((r) => r.i), [false, false], "reuse Int32");
    assertDeepEqual(($df.dataFrame({ a: new Float64Array([Infinity, 0]) }, { a: DataTypeRegistry.Float64 }).select(expr).toDicts() as any[]).map((r) => r.i), [true, false], "reuse Float64");
    assertDeepEqual(($df.dataFrame({ a: new Float32Array([1.5, -Infinity]) }, { a: DataTypeRegistry.Float32 }).select(expr).toDicts() as any[]).map((r) => r.i), [false, true], "reuse Float32");
    assertDeepEqual(($df.dataFrame({ a: ["Infinity", null] }).select(expr).toDicts() as any[]).map((r) => r.i), [false, null], "reuse string/null");
    assertDeepEqual(($df.dataFrame({ a: [null, undefined, Infinity] }).select(expr).toDicts() as any[]).map((r) => r.i), [null, null, true], "reuse nullable");
    const emptyOut = $df.dataFrame({ a: [] as number[] }, { a: DataTypeRegistry.Float64 }).select(expr);
    assertEqual(emptyOut.height, 0, "reuse 0-row height");
    assertEqual(emptyOut.schema.i, DataTypeRegistry.Boolean, "reuse 0-row schema is Boolean");
});

/** 35. Source result and DataFrame immutability check */
test("35. Source result and DataFrame immutability check", () => {
    const df = $df.dataFrame({ a: [1, Infinity, NaN] });
    const res = df.select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.i), [false, true, false], "isInfinite result");
    const after = df.toDict().a as number[];
    assertEqual(after[0], 1, "df[0] unchanged");
    assertEqual(after[1], Infinity, "df[1] unchanged");
    assert(Number.isNaN(after[2]), "df[2] still NaN");
});

/** 36. 10,000-row tail-infinity and mixed nullable plain-array word-boundary checks */
test("36. 10,000-row tail-infinity and mixed nullable plain-array word-boundary checks", () => {
    const N = 10_000;
    const onlyLast = new Float64Array(N).fill(1);
    onlyLast[N - 1] = -Infinity;
    const resLast = $df.dataFrame({ a: onlyLast }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertEqual(resLast.length, N, "10k tail-infinity length");
    assertEqual(resLast[N - 1].i, true, "last row is -Infinity");
    for (let i = 0; i < N - 1; i++) {
        assertEqual(resLast[i].i, false, `10k tail-infinity row ${i}`);
    }

    const posInfIndices = new Set([31, 64, N - 1]);
    const negInfIndices = new Set([0, 32, 63]);
    const nullIndices = new Set([15, 33, N - 2]);
    const nanIndices = new Set([16, 65, N - 3]);
    const mixed: (number | null)[] = new Array(N).fill(0);
    for (const idx of posInfIndices) mixed[idx] = Infinity;
    for (const idx of negInfIndices) mixed[idx] = -Infinity;
    for (const idx of nullIndices) mixed[idx] = null;
    for (const idx of nanIndices) mixed[idx] = NaN;

    const resMixed = $df.dataFrame({ a: mixed }).select($df.col("a").isInfinite().alias("i")).toDicts() as any[];
    assertEqual(resMixed.length, N, "10k mixed boundary length");
    for (let i = 0; i < N; i++) {
        const expected =
            posInfIndices.has(i) || negInfIndices.has(i) ? true :
            nullIndices.has(i) ? null :
            false;
        assert(Object.is(resMixed[i].i, expected), `10k mixed row ${i}`);
    }
});

console.log("columnExpressions/mixins/standardExpr/isInfinite.test.ts passed!");
