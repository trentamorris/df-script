import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/isNan.test.ts...");

/** 1. Basic NaN detection */
test("1. Basic NaN detection", () => {
    const df = $df.dataFrame({ val: [10, NaN, -5, 0] });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false, false], "basic isNan");
});

/** 2. Null and undefined yield null (strict Object.is) */
test("2. Null and undefined yield null (strict Object.is)", () => {
    const df = $df.dataFrame({ val: [NaN, null, undefined, 1] });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assert(Object.is(res[0], true), "NaN should be true");
    assert(Object.is(res[1], null), "null should yield null");
    assert(Object.is(res[2], null), "undefined should yield null");
    assert(Object.is(res[3], false), "1 should be false");
});

/** 3. All-null column */
test("3. All-null column", () => {
    const df = $df.dataFrame({ val: [null, null, null] });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [null, null, null], "all-null column");
});

/** 4. 0 and -0 are not NaN */
test("4. 0 and -0 are not NaN", () => {
    const df = $df.dataFrame({ val: [0, -0] });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false], "0 and -0 are false");
});

/** 5. Infinity and -Infinity are not NaN */
test("5. Infinity and -Infinity are not NaN", () => {
    const df = $df.dataFrame({ val: [Infinity, -Infinity, NaN] });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, true], "infinities are false");
});

/** 6. Strings including "NaN", "__proto__", "constructor" are not NaN */
test("6. Strings including \"NaN\", \"__proto__\", \"constructor\" are not NaN", () => {
    const df = $df.dataFrame({ s: ["NaN", "__proto__", "constructor", ""] });
    const res = df.select($df.col("s").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, false, false], "strings are never NaN under Number.isNaN");
});

/** 7. Booleans are not NaN */
test("7. Booleans are not NaN", () => {
    const df = $df.dataFrame({ b: [true, false, null] });
    const res = df.select($df.col("b").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, null], "booleans are false");
});

/** 8. Date objects including invalid Date are not NaN */
test("8. Date objects including invalid Date are not NaN", () => {
    const df = $df.dataFrame({ d: [new Date("2025-01-01"), new Date(NaN), null] });
    const res = df.select($df.col("d").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, null], "Date objects are not NaN");
});

/** 9. BigInt values are not NaN */
test("9. BigInt values are not NaN", () => {
    const df = $df.dataFrame({ bi: [0n, 42n, null] });
    const res = df.select($df.col("bi").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, null], "BigInt values are false");
});

/** 10. Sparse array column */
test("10. Sparse array column", () => {
    const sparse: (number | null)[] = new Array(4);
    sparse[0] = NaN;
    sparse[2] = 5;
    const df = $df.dataFrame({ val: sparse });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, null, false, null], "sparse array column");
});

/** 11. Int32Array column */
test("11. Int32Array column", () => {
    const df = $df.dataFrame({ val: new Int32Array([0, 1, -1]) });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, false], "Int32Array has no NaN");
});

/** 12. Float64Array column */
test("12. Float64Array column", () => {
    const df = $df.dataFrame({ val: new Float64Array([1.5, NaN, Infinity, -Infinity]) });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false, false], "Float64Array column");
});

/** 13. Float32Array column */
test("13. Float32Array column", () => {
    const df = $df.dataFrame({ val: new Float32Array([NaN, 0, 1.5]) });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, false], "Float32Array column");
});

/** 14. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("14. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Float64Array([NaN, 1, NaN, 2, NaN]);
    const snapshot = Array.from(backing);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ val: sub });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false], "subarray isNan");
    assertDeepEqual(Array.from(backing), snapshot, "backing buffer untouched");
});

/** 15. Zero-row DataFrame preserves Boolean schema */
test("15. Zero-row DataFrame preserves Boolean schema", () => {
    const df = $df.dataFrame({ val: [] }, { val: DataTypeRegistry.Float64 });
    const out = df.select($df.col("val").isNan().alias("r"));
    assertEqual(out.height, 0, "0-row height");
    assertEqual(out.schema["r"], DataTypeRegistry.Boolean, "0-row Boolean schema");
});

/** 16. Single-row DataFrame */
test("16. Single-row DataFrame", () => {
    const df = $df.dataFrame({ val: [NaN] });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [true], "single-row NaN");
});

/** 17. Works after slice() */
test("17. Works after slice()", () => {
    const df = $df.dataFrame({ val: [NaN, 1, NaN, 2, NaN] }).slice(1, 4);
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false], "after slice(1, 4)");
});

/** 18. Works after empty filter() */
test("18. Works after empty filter()", () => {
    const df = $df.dataFrame({ val: [1, NaN, 3] }).filter($df.col("val").gt(100));
    const out = df.select($df.col("val").isNan().alias("r"));
    assertEqual(out.height, 0, "empty filter height");
    assertEqual(out.schema["r"], DataTypeRegistry.Boolean, "empty filter Boolean schema");
});

/** 19. Interleaved and null-key groupBy().agg() and .over("g") */
test("19. Interleaved and null-key groupBy().agg() and .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", null, "b", "a", null, "b"],
        val: [NaN, 2, NaN, 4, NaN, 6]
    });
    const overRes = df.withColumns($df.col("val").isNan().over("g").alias("r")).sort({ by: "g" });
    assertEqual(overRes.height, 6, "over height");
    const aggRes = df.groupBy("g").agg($df.col("val").isNan().sum().alias("cnt")).sort({ by: "g" });
    assertEqual(aggRes.height, 3, "groupBy agg height");
});

/** 20. Works inside arr.eval() */
test("20. Works inside arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[1, NaN, 3], [NaN, NaN]] });
    const res = df.select($df.col("arr").arr.eval($df.element().isNan()).alias("r")).toDict()["r"];
    assertDeepEqual(res, [[false, true, false], [true, true]], "arr.eval isNan");
});

/** 21. withColumns() overwrite and append */
test("21. withColumns() overwrite and append", () => {
    const df = $df.dataFrame({ val: [1, NaN, 3] });
    const appended = df.withColumns($df.col("val").isNan().alias("flag"));
    assertEqual(appended.toDict()["val"].length, 3, "append keeps original");
    assertDeepEqual(appended.toDict()["flag"], [false, true, false], "append adds flag");
    const overwritten = df.withColumns($df.col("val").isNan().alias("val"));
    assertDeepEqual(overwritten.toDict()["val"], [false, true, false], "overwrite replaces val");
});

/** 22. Default unaliased column name */
test("22. Default unaliased column name", () => {
    const df = $df.dataFrame({ val: [1, NaN] });
    const out = df.select($df.col("val").isNan());
    assertEqual(out.columns.length, 1, "single column");
    assertDeepEqual(out.toDict()[out.columns[0]], [false, true], "unaliased column values");
});

/** 23. Missing column throws error citing missing */
test("23. Missing column throws error citing missing", () => {
    const df = $df.dataFrame({ val: [1, NaN] });
    let threw = false;
    try {
        df.select($df.col("missing_col").isNan().alias("r"));
    } catch (e: any) {
        threw = /missing/i.test(String(e?.message ?? e));
    }
    assert(threw, "missing column error should mention missing");
});

/** 24. Cross-DataFrame expression reuse */
test("24. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("val").isNan().alias("r");
    const df1 = $df.dataFrame({ val: [NaN, 2] });
    const df2 = $df.dataFrame({ val: [3, NaN] });
    assertDeepEqual(df1.select(expr).toDict()["r"], [true, false], "reuse df1");
    assertDeepEqual(df2.select(expr).toDict()["r"], [false, true], "reuse df2");
});

/** 25. Materialized source immutability */
test("25. Materialized source immutability", () => {
    const src = [1, NaN, 3];
    const df = $df.dataFrame({ val: src });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false], "isNan result");
    assertEqual(src[0], 1, "src[0] unchanged");
    assert(Number.isNaN(src[1]), "src[1] still NaN");
    assertEqual(src[2], 3, "src[2] unchanged");
});

/** 26. Large 10,000-row DataFrame */
test("26. Large 10,000-row DataFrame", () => {
    const N = 10000;
    const vals = new Float64Array(N);
    for (let i = 0; i < N; i++) vals[i] = i % 4 === 0 ? NaN : i;
    const df = $df.dataFrame({ val: vals });
    const res = df.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assertEqual(res.length, N, "10k length");
    let count = 0;
    for (let i = 0; i < N; i++) {
        const expected = i % 4 === 0;
        if (res[i] !== expected) throw new Error(`Mismatch at row ${i}`);
        if (res[i]) count++;
    }
    assertEqual(count, 2500, "10k NaN count");
});

/** 27. All-NaN, all-non-NaN, numeric extremes, single-row false/null, and sparse hole variants */
test("27. All-NaN, all-non-NaN, numeric extremes, single-row false/null, and sparse hole variants", () => {
    assertDeepEqual(
        $df.dataFrame({ val: [NaN, NaN, NaN] }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [true, true, true],
        "all-NaN column"
    );
    assertDeepEqual(
        $df.dataFrame({ val: [1, 2, 3] }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [false, false, false],
        "all-non-NaN column"
    );
    assertDeepEqual(
        $df.dataFrame({
            val: [Number.MIN_VALUE, Number.MAX_VALUE, Number.EPSILON, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]
        }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [false, false, false, false, false],
        "numeric extremes and subnormal values are not NaN"
    );

    assertDeepEqual($df.dataFrame({ val: [42] }).select($df.col("val").isNan().alias("r")).toDict()["r"], [false], "1-row finite");
    assert(Object.is($df.dataFrame({ val: [null] }).select($df.col("val").isNan().alias("r")).toDict()["r"][0], null), "1-row null");
    assert(Object.is($df.dataFrame({ val: [undefined] }).select($df.col("val").isNan().alias("r")).toDict()["r"][0], null), "1-row undefined");

    const leadingHole: (number | null)[] = [];
    leadingHole[1] = NaN;
    leadingHole[2] = 1;
    assertDeepEqual(
        $df.dataFrame({ val: leadingHole }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [null, true, false],
        "single leading sparse hole"
    );
    const allHoles: (number | null)[] = new Array(3);
    assertDeepEqual(
        $df.dataFrame({ val: allHoles }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [null, null, null],
        "all-hole sparse array"
    );
});

/** 28. Global isNaN coercion traps (non-numeric strings, objects with valueOf->NaN, nested arrays, negative/large BigInt) */
test("28. Global isNaN coercion traps (non-numeric strings, objects with valueOf->NaN, nested arrays, negative/large BigInt)", () => {
    const strings = ["abc", " ", "\t", "0", "Infinity", "-Infinity", "null", "undefined", "toString", "valueOf", "hasOwnProperty"];
    assertDeepEqual(
        $df.dataFrame({ s: strings }).select($df.col("s").isNan().alias("r")).toDict()["r"],
        strings.map(() => false),
        "non-numeric and sentinel strings never coerce to NaN"
    );

    const objs: any[] = [{}, { valueOf: () => NaN }, [NaN], [], new Date("invalid"), null];
    assertDeepEqual(
        $df.dataFrame({ o: objs }).select($df.col("o").isNan().alias("r")).toDict()["r"],
        [false, false, false, false, false, null],
        "objects, valueOf->NaN, nested [NaN], and invalid Date are not NaN"
    );

    assertDeepEqual(
        $df.dataFrame({ bi: [-1n, 9007199254740993n, null] }).select($df.col("bi").isNan().alias("r")).toDict()["r"],
        [false, false, null],
        "negative and >MAX_SAFE_INTEGER BigInts are not NaN"
    );
});

/** 29. TypedArray specials, non-canonical NaN bit patterns, Float32 subarray, and empty non-zero-offset subarray */
test("29. TypedArray specials, non-canonical NaN bit patterns, Float32 subarray, and empty non-zero-offset subarray", () => {
    const i32 = new Int32Array([-2147483648, 2147483647, 0]);
    assertDeepEqual(
        $df.dataFrame({ val: i32 }, { val: DataTypeRegistry.Int32 }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [false, false, false],
        "Int32Array min/max boundaries"
    );

    const f64 = new Float64Array([0, -0, NaN, NaN, Infinity, -Infinity]);
    assertDeepEqual(
        $df.dataFrame({ val: f64 }, { val: DataTypeRegistry.Float64 }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [false, false, true, true, false, false],
        "Float64Array 0/-0/multi-NaN/infinities"
    );

    const f32 = new Float32Array([0, -0, NaN, Infinity, -Infinity]);
    assertDeepEqual(
        $df.dataFrame({ val: f32 }, { val: DataTypeRegistry.Float32 }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [false, false, true, false, false],
        "Float32Array 0/-0/NaN/infinities"
    );

    // Negative quiet NaN, quiet NaN with payload, and signaling NaN bit patterns
    const buf64 = new ArrayBuffer(24);
    const bits64 = new BigUint64Array(buf64);
    bits64[0] = 0xfff8000000000000n;
    bits64[1] = 0x7ff8000000000001n;
    bits64[2] = 0x7ff0000000000001n;
    assertDeepEqual(
        $df.dataFrame({ val: new Float64Array(buf64) }, { val: DataTypeRegistry.Float64 }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [true, true, true],
        "Float64 non-canonical, negative, and signaling NaN bit patterns"
    );

    const buf32 = new ArrayBuffer(12);
    const bits32 = new Uint32Array(buf32);
    bits32[0] = 0xffc00000;
    bits32[1] = 0x7fc00001;
    bits32[2] = 0x7f800001;
    assertDeepEqual(
        $df.dataFrame({ val: new Float32Array(buf32) }, { val: DataTypeRegistry.Float32 }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [true, true, true],
        "Float32 non-canonical, negative, and signaling NaN bit patterns"
    );

    const backing32 = new Float32Array([NaN, 1, NaN, 2, NaN]);
    const sub32 = backing32.subarray(1, 4);
    assert(sub32.byteOffset > 0, "Float32 subarray should have non-zero byteOffset");
    assertDeepEqual(
        $df.dataFrame({ val: sub32 }, { val: DataTypeRegistry.Float32 }).select($df.col("val").isNan().alias("r")).toDict()["r"],
        [false, true, false],
        "Float32 subarray isNan"
    );
    assert(Number.isNaN(backing32[0]) && Number.isNaN(backing32[2]) && Number.isNaN(backing32[4]), "backing32 NaNs untouched");
    assertEqual(backing32[1], 1, "backing32[1] untouched");
    assertEqual(backing32[3], 2, "backing32[3] untouched");

    const emptySub = new Float64Array([10, 20, 30, 40]).subarray(2, 2);
    assert(emptySub.byteOffset > 0, "empty subarray should have non-zero byteOffset");
    const emptyOut = $df.dataFrame({ val: emptySub }, { val: DataTypeRegistry.Float64 }).select($df.col("val").isNan().alias("r"));
    assertEqual(emptyOut.height, 0, "empty subarray height");
    assertEqual(emptyOut.schema["r"], DataTypeRegistry.Boolean, "empty subarray Boolean schema");
});

/** 30. slice() edge cases: empty slice, Float64Array slice, and mixed null/undefined/NaN slice */
test("30. slice() edge cases: empty slice, Float64Array slice, and mixed null/undefined/NaN slice", () => {
    const emptySlice = $df.dataFrame({ val: [1, NaN, 2] }).slice(2, 2).select($df.col("val").isNan().alias("r"));
    assertEqual(emptySlice.height, 0, "empty slice height");
    assertEqual(emptySlice.schema["r"], DataTypeRegistry.Boolean, "empty slice Boolean schema");

    const dfTypedSlice = $df.dataFrame({ val: new Float64Array([NaN, 1, NaN, 2, NaN]) }, { val: DataTypeRegistry.Float64 }).slice(1, 4);
    assertDeepEqual(dfTypedSlice.select($df.col("val").isNan().alias("r")).toDict()["r"], [false, true, false], "slice over Float64Array");

    const dfNullNan = $df.dataFrame({ val: [NaN, null, NaN, undefined, 1] }).slice(1, 4);
    const res = dfNullNan.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assert(Object.is(res[0], null), "slice row 0 null");
    assert(Object.is(res[1], true), "slice row 1 NaN");
    assert(Object.is(res[2], null), "slice row 2 undefined");
});

/** 31. Non-empty filter(), sort(), and isNan() as a filter() predicate */
test("31. Non-empty filter(), sort(), and isNan() as a filter() predicate", () => {
    const dfFiltered = $df.dataFrame({ k: [10, 1, 20, 2, 30], val: [NaN, 1, null, NaN, 5] }).filter($df.col("k").gt(5));
    const filtRes = dfFiltered.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assert(Object.is(filtRes[0], true), "filtered row 0 NaN");
    assert(Object.is(filtRes[1], null), "filtered row 1 null");
    assert(Object.is(filtRes[2], false), "filtered row 2 finite");

    const dfPred = $df.dataFrame({ val: [1, NaN, null, undefined, NaN, 2] }).filter($df.col("val").isNan());
    assertEqual(dfPred.height, 2, "isNan filter keeps only NaN rows (drops false and null/undefined)");
    const predVals = dfPred.toDict()["val"] as number[];
    assert(Number.isNaN(predVals[0]) && Number.isNaN(predVals[1]), "kept rows are NaN");

    const dfSorted = $df.dataFrame({ k: [3, 1, 4, 2], val: [NaN, 10, null, NaN] }).sort({ by: "k" });
    const sortRes = dfSorted.select($df.col("val").isNan().alias("r")).toDict()["r"];
    assert(Object.is(sortRes[0], false), "sorted row 0 finite");
    assert(Object.is(sortRes[1], true), "sorted row 1 NaN");
    assert(Object.is(sortRes[2], true), "sorted row 2 NaN");
    assert(Object.is(sortRes[3], null), "sorted row 3 null");
});

/** 32. Actual value assertions for over(), multi-column over(), unaggregated groupBy().agg(), slice+over, and 0-row windows */
test("32. Actual value assertions for over(), multi-column over(), unaggregated groupBy().agg(), slice+over, and 0-row windows", () => {
    const df = $df.dataFrame({
        g: ["a", null, "b", "a", null, "b"],
        val: [NaN, 2, NaN, 4, NaN, null]
    });
    const overOut = df.select($df.col("val").isNan().over("g").alias("r"));
    assertDeepEqual(overOut.toDict()["r"], [true, false, true, false, true, null], "over single-col values");
    assertEqual(overOut.schema["r"], DataTypeRegistry.Boolean, "over schema is Boolean");

    const agg = df.groupBy("g").agg($df.col("val").isNan().alias("r")).toDicts() as any[];
    const gMap = new Map(agg.map(row => [row.g, row.r]));
    assertDeepEqual(gMap.get("a"), [true, false], "groupBy a preserves order");
    assertDeepEqual(gMap.get(null), [false, true], "groupBy null preserves order");
    assertDeepEqual(gMap.get("b"), [true, null], "groupBy b preserves NaN vs null");

    const dfMulti = $df.dataFrame({
        g1: ["a", null, "a", null, "b"],
        g2: [1, null, 1, 2, 1],
        val: [NaN, 1, null, NaN, 2]
    });
    assertDeepEqual(
        dfMulti.select($df.col("val").isNan().over(["g1", "g2"]).alias("r")).toDict()["r"],
        [true, false, null, true, false],
        "over multi-column with null keys"
    );

    assertDeepEqual(
        df.slice(1, 4).select($df.col("val").isNan().over("g").alias("r")).toDict()["r"],
        [false, true, false],
        "slice followed by over"
    );

    const dfEmpty = $df.dataFrame({ g: [] as string[], val: [] as (number | null)[] });
    const emptyOver = dfEmpty.select($df.col("val").isNan().over("g").alias("r"));
    assertEqual(emptyOver.height, 0, "0-row over height");
    assertEqual(emptyOver.schema["r"], DataTypeRegistry.Boolean, "0-row over schema is Boolean");
    assertEqual(dfEmpty.groupBy("g").agg($df.col("val").isNan().alias("r")).height, 0, "0-row groupBy height");
});

/** 33. arr.eval() row isolation, empty inner array, inner null/undefined, and non-numeric strings/booleans */
test("33. arr.eval() row isolation, empty inner array, inner null/undefined, and non-numeric strings/booleans", () => {
    const df = $df.dataFrame({
        arr: [[1, 2], [NaN, 1], [1, NaN], [null, undefined, NaN], [], ["NaN", false]]
    }, { arr: DataTypeRegistry.Object });
    const res = df.select($df.col("arr").arr.eval($df.element().isNan()).alias("r")).toDict()["r"];
    assertDeepEqual(
        res,
        [[false, false], [true, false], [false, true], [null, null, true], [], [false, false]],
        "arr.eval isolates rows and handles empty/null/non-numeric inner values"
    );
});

/** 34. Multi-expression isolation, original-value preservation, three-valued .not(), and Boolean schema checks */
test("34. Multi-expression isolation, original-value preservation, three-valued .not(), and Boolean schema checks", () => {
    const dfMulti = $df.dataFrame({ a: [NaN, 1, null], b: [2, NaN, NaN] });
    const multiOut = dfMulti.select([
        $df.col("a").isNan().alias("ra"),
        $df.col("b").isNan().alias("rb"),
        $df.col("a")
    ]);
    assertDeepEqual(multiOut.toDict()["ra"], [true, false, null], "first column independent");
    assertDeepEqual(multiOut.toDict()["rb"], [false, true, true], "second column independent");
    const origA = multiOut.toDict()["a"];
    assert(Number.isNaN(origA[0]) && origA[1] === 1 && Object.is(origA[2], null), "original column preserved");
    assertEqual(multiOut.schema["ra"], DataTypeRegistry.Boolean, "ra schema is Boolean");
    assertEqual(multiOut.schema["rb"], DataTypeRegistry.Boolean, "rb schema is Boolean");

    const dfWith = $df.dataFrame({ val: [1, NaN, 3] });
    assertEqual(dfWith.withColumns($df.col("val").isNan().alias("flag")).schema["flag"], DataTypeRegistry.Boolean, "append schema is Boolean");
    assertEqual(dfWith.withColumns($df.col("val").isNan().alias("val")).schema["val"], DataTypeRegistry.Boolean, "overwrite schema is Boolean");

    const dfThree = $df.dataFrame({ val: [NaN, null, undefined, 1] });
    assertDeepEqual(
        dfThree.select($df.col("val").isNan().not().alias("r")).toDict()["r"],
        [false, null, null, true],
        "three-valued .not() preserves null/undefined"
    );

    const schemaChecks = [
        $df.dataFrame({ val: new Int32Array([1, 2]) }, { val: DataTypeRegistry.Int32 }),
        $df.dataFrame({ val: new Float64Array([1.5, NaN]) }, { val: DataTypeRegistry.Float64 }),
        $df.dataFrame({ val: new Float32Array([NaN, 0]) }, { val: DataTypeRegistry.Float32 }),
        $df.dataFrame({ val: ["NaN", "x"] }),
        $df.dataFrame({ val: [0n, 1n] }),
        $df.dataFrame({ val: [new Date(0), new Date(NaN)] }),
        $df.dataFrame({ val: [null, null] }),
        $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Int32 }),
        $df.dataFrame({ val: [] as string[] }, { val: DataTypeRegistry.Utf8 })
    ];
    for (const sDf of schemaChecks) {
        assertEqual(sDf.select($df.col("val").isNan().alias("r")).schema["r"], DataTypeRegistry.Boolean, "output schema must be Boolean");
    }
});

/** 35. Cross-DF expression reuse across heterogeneous column types */
test("35. Cross-DF expression reuse across heterogeneous column types", () => {
    const expr = $df.col("val").isNan().alias("r");
    assertDeepEqual($df.dataFrame({ val: new Int32Array([1, 2]) }, { val: DataTypeRegistry.Int32 }).select(expr).toDict()["r"], [false, false], "reuse Int32");
    assertDeepEqual($df.dataFrame({ val: new Float64Array([NaN, 0]) }, { val: DataTypeRegistry.Float64 }).select(expr).toDict()["r"], [true, false], "reuse Float64");
    assertDeepEqual($df.dataFrame({ val: new Float32Array([1.5, NaN]) }, { val: DataTypeRegistry.Float32 }).select(expr).toDict()["r"], [false, true], "reuse Float32");
    assertDeepEqual($df.dataFrame({ val: ["NaN", null] }).select(expr).toDict()["r"], [false, null], "reuse string/null");
    assertDeepEqual($df.dataFrame({ val: [null, undefined, NaN] }).select(expr).toDict()["r"], [null, null, true], "reuse nullable");
    const emptyOut = $df.dataFrame({ val: [] as number[] }, { val: DataTypeRegistry.Float64 }).select(expr);
    assertEqual(emptyOut.height, 0, "reuse 0-row height");
    assertEqual(emptyOut.schema["r"], DataTypeRegistry.Boolean, "reuse 0-row schema is Boolean");
});

/** 36. Source DataFrame immutability check */
test("36. Source DataFrame immutability check", () => {
    const df = $df.dataFrame({ val: [1, NaN, 3] });
    assertDeepEqual(df.select($df.col("val").isNan().alias("r")).toDict()["r"], [false, true, false], "isNan result");
    const after = df.toDict()["val"] as number[];
    assertEqual(after[0], 1, "df[0] unchanged");
    assert(Number.isNaN(after[1]), "df[1] still NaN");
    assertEqual(after[2], 3, "df[2] unchanged");
});

/** 37. 10,000-row tail-NaN and mixed nullable plain-array word-boundary checks */
test("37. 10,000-row tail-NaN and mixed nullable plain-array word-boundary checks", () => {
    const N = 10000;
    const onlyLast = new Float64Array(N).fill(1);
    onlyLast[N - 1] = NaN;
    const resLast = $df.dataFrame({ val: onlyLast }).select($df.col("val").isNan().alias("r")).toDict()["r"] as boolean[];
    assertEqual(resLast.length, N, "10k tail-NaN length");
    assertEqual(resLast[N - 1], true, "last row is NaN");
    for (let i = 0; i < N - 1; i++) {
        assertEqual(resLast[i], false, `10k tail-NaN row ${i}`);
    }

    const nanIndices = new Set([0, 31, 32, 63, 64, N - 1]);
    const nullIndices = new Set([15, 33, N - 2]);
    const mixed: (number | null)[] = new Array(N).fill(0);
    for (const idx of nanIndices) mixed[idx] = NaN;
    for (const idx of nullIndices) mixed[idx] = null;

    const resMixed = $df.dataFrame({ val: mixed }).select($df.col("val").isNan().alias("r")).toDict()["r"] as (boolean | null)[];
    assertEqual(resMixed.length, N, "10k mixed boundary length");
    for (let i = 0; i < N; i++) {
        const expected = nanIndices.has(i) ? true : nullIndices.has(i) ? null : false;
        assert(Object.is(resMixed[i], expected), `10k mixed row ${i}`);
    }
});

console.log("ALL columnExpressions/mixins/standardExpr/isNan.test.ts PASSED!");
