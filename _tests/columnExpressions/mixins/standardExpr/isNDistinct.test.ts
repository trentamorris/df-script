import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/isNDistinct.test.ts...");

/** 1. First (0), second (1), and last (-1) distinct values */
test("1. First (0), second (1), and last (-1) distinct values", () => {
    const df = $df.dataFrame({ a: [10, 20, 20, 30] });
    const res = df.select([
        $df.col("a").isNDistinct(0).alias("first"),
        $df.col("a").isNDistinct(1).alias("second"),
        $df.col("a").isNDistinct(-1).alias("last")
    ]);
    assertDeepEqual(res.toDict()["first"], [true, false, false, false], "first distinct");
    assertDeepEqual(res.toDict()["second"], [false, true, true, false], "second distinct");
    assertDeepEqual(res.toDict()["last"], [false, false, false, true], "last distinct");
});

/** 2. Negative indexing (-2, -3) */
test("2. Negative indexing (-2, -3)", () => {
    const df = $df.dataFrame({ a: [10, 20, 20, 30] });
    const res = df.select([
        $df.col("a").isNDistinct(-2).alias("second_last"),
        $df.col("a").isNDistinct(-3).alias("third_last")
    ]);
    assertDeepEqual(res.toDict()["second_last"], [false, true, true, false], "negative index -2");
    assertDeepEqual(res.toDict()["third_last"], [true, false, false, false], "negative index -3");
});

/** 3. Out of bounds with default nullOnOob=true */
test("3. Out of bounds with default nullOnOob=true", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    const res = df.select([
        $df.col("a").isNDistinct(99).alias("pos"),
        $df.col("a").isNDistinct(-99, { nullOnOob: true }).alias("neg")
    ]);
    assertDeepEqual(res.toDict()["pos"], [null, null, null], "OOB positive yields null");
    assertDeepEqual(res.toDict()["neg"], [null, null, null], "OOB negative yields null");
});

/** 4. Out of bounds with nullOnOob=false throws */
test("4. Out of bounds with nullOnOob=false throws", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    let threw = false;
    try {
        df.select($df.col("a").isNDistinct(99, { nullOnOob: false })).toDicts();
    } catch {
        threw = true;
    }
    assert(threw, "OOB with nullOnOob=false should throw");
});

/** 5. Null and undefined handling (three-valued logic) */
test("5. Null and undefined handling (three-valued logic)", () => {
    const df = $df.dataFrame({ a: [10, null, undefined, 20] });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assert(Object.is(res[0], true), "10 matches first distinct");
    assert(Object.is(res[1], null), "null yields null");
    assert(Object.is(res[2], null), "undefined yields null");
    assert(Object.is(res[3], false), "20 does not match first distinct");
});

/** 6. All-null column */
test("6. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [null, null, null], "all-null column");
});

/** 7. All identical values */
test("7. All identical values", () => {
    const df = $df.dataFrame({ a: [5, 5, 5] });
    assertDeepEqual(df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, true, true], "single distinct");
    assertDeepEqual(df.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [null, null, null], "second distinct OOB");
});

/** 8. 0 and -0 */
test("8. 0 and -0", () => {
    const df = $df.dataFrame({ a: [0, -0, 1] });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, true, false], "0 and -0 are equal");
});

/** 9. NaN and Infinity */
test("9. NaN and Infinity", () => {
    const df = $df.dataFrame({ a: [Infinity, -Infinity, NaN, Infinity] });
    assertDeepEqual(df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, false, false, true], "first is Infinity");
    assertDeepEqual(df.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, false], "second is -Infinity");
});

/** 10. Strings including prototype keys __proto__ and constructor */
test("10. Strings including prototype keys __proto__ and constructor", () => {
    const df = $df.dataFrame({ s: ["__proto__", "constructor", "__proto__", "apple"] });
    assertDeepEqual(df.select($df.col("s").isNDistinct(0).alias("r")).toDict()["r"], [true, false, true, false], "__proto__");
    assertDeepEqual(df.select($df.col("s").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, false], "constructor");
});

/** 11. Booleans */
test("11. Booleans", () => {
    const df = $df.dataFrame({ b: [false, true, false, null] });
    const res = df.select($df.col("b").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, null], "boolean distinct");
});

/** 12. Date objects including invalid Date */
test("12. Date objects including invalid Date", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2025-06-15T00:00:00Z");
    const invalid = new Date(NaN);
    const df = $df.dataFrame({ d: [d1, d2, d1, invalid] });
    const res = df.select($df.col("d").isNDistinct(0).alias("r")).toDict()["r"];
    assertEqual(res[0], true, "first date matches");
    assertEqual(res[1], false, "second date does not match");
    assertEqual(res[2], true, "duplicate first date matches");
});

/** 13. BigInt values */
test("13. BigInt values", () => {
    const df = $df.dataFrame({ bi: [10n, 20n, 10n, 30n] });
    const res = df.select($df.col("bi").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, false], "BigInt distinct");
});

/** 14. Sparse array column */
test("14. Sparse array column", () => {
    const sparse: (number | null)[] = new Array(4);
    sparse[0] = 10;
    sparse[2] = 20;
    const df = $df.dataFrame({ a: sparse });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, null, false, null], "sparse array column");
});

/** 15. Int32Array column */
test("15. Int32Array column", () => {
    const df = $df.dataFrame({ a: new Int32Array([10, 20, 10, 30]) });
    const res = df.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false, false], "Int32Array column");
});

/** 16. Float64Array column */
test("16. Float64Array column", () => {
    const df = $df.dataFrame({ a: new Float64Array([1.5, 2.5, 1.5, Infinity]) });
    const res = df.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, false, false, true], "Float64Array column");
});

/** 17. Float32Array column */
test("17. Float32Array column", () => {
    const df = $df.dataFrame({ a: new Float32Array([1, 2, 1, 3]) });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true, false], "Float32Array column");
});

/** 18. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("18. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Int32Array([99, 10, 20, 10, 88]);
    const snapshot = Array.from(backing);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray should have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "subarray isNDistinct");
    assertDeepEqual(Array.from(backing), snapshot, "backing buffer untouched");
});

/** 19. Zero-row DataFrame preserves Boolean schema */
test("19. Zero-row DataFrame preserves Boolean schema", () => {
    const df = $df.dataFrame({ a: [] }, { a: DataTypeRegistry.Float64 });
    const out = df.select($df.col("a").isNDistinct(0).alias("r"));
    assertEqual(out.height, 0, "0-row height");
    assertEqual(out.schema["r"], DataTypeRegistry.Boolean, "0-row Boolean schema");
});

/** 20. Single-row DataFrame */
test("20. Single-row DataFrame", () => {
    const df = $df.dataFrame({ a: [42] });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true], "single row");
});

/** 21. Works after slice() */
test("21. Works after slice()", () => {
    const df = $df.dataFrame({ a: [99, 10, 20, 10, 88] }).slice(1, 4);
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "after slice(1, 4)");
});

/** 22. Works after empty filter() */
test("22. Works after empty filter()", () => {
    const df = $df.dataFrame({ a: [1, 2, 3] }).filter($df.col("a").gt(100));
    const out = df.select($df.col("a").isNDistinct(0).alias("r"));
    assertEqual(out.height, 0, "empty filter height");
    assertEqual(out.schema["r"], DataTypeRegistry.Boolean, "empty filter Boolean schema");
});

/** 23. Interleaved and null-key groupBy().agg() and .over("g") */
test("23. Interleaved and null-key groupBy().agg() and .over(\"g\")", () => {
    const df = $df.dataFrame({
        g: ["a", null, "b", "a", null, "b"],
        a: [1, 2, 3, 1, 4, 3]
    });
    const overRes = df.withColumns($df.col("a").isNDistinct(0).over("g").alias("r")).sort({ by: "g" });
    assertEqual(overRes.height, 6, "over height");
    const aggRes = df.groupBy("g").agg($df.col("a").isNDistinct(0).sum().alias("cnt")).sort({ by: "g" });
    assertEqual(aggRes.height, 3, "groupBy agg height");
});

/** 24. Works inside arr.eval() */
test("24. Works inside arr.eval()", () => {
    const df = $df.dataFrame({ arr: [[1, 2, 1], [5, 6, 5]] });
    const res = df.select($df.col("arr").arr.eval($df.element().isNDistinct(0)).alias("r")).toDict()["r"];
    assertDeepEqual(res, [[true, false, true], [true, false, true]], "arr.eval isNDistinct");
});

/** 25. withColumns() overwrite and append */
test("25. withColumns() overwrite and append", () => {
    const df = $df.dataFrame({ a: [1, 2, 1] });
    const appended = df.withColumns($df.col("a").isNDistinct(0).alias("flag"));
    assertDeepEqual(appended.toDict()["a"], [1, 2, 1], "append keeps original");
    assertDeepEqual(appended.toDict()["flag"], [true, false, true], "append adds flag");
    const overwritten = df.withColumns($df.col("a").isNDistinct(0).alias("a"));
    assertDeepEqual(overwritten.toDict()["a"], [true, false, true], "overwrite replaces a");
});

/** 26. Default unaliased column name */
test("26. Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    const out = df.select($df.col("a").isNDistinct(0));
    assertEqual(out.columns.length, 1, "single column");
    assertDeepEqual(out.toDict()[out.columns[0]], [true, false], "unaliased values");
});

/** 27. Missing column throws error citing missing */
test("27. Missing column throws error citing missing", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing_col").isNDistinct(0).alias("r"));
    } catch (e: any) {
        threw = /missing/i.test(String(e?.message ?? e));
    }
    assert(threw, "missing column error should mention missing");
});

/** 28. Cross-DataFrame expression reuse */
test("28. Cross-DataFrame expression reuse", () => {
    const expr = $df.col("a").isNDistinct(0).alias("r");
    const df1 = $df.dataFrame({ a: [1, 2] });
    const df2 = $df.dataFrame({ a: [9, 9, 8] });
    assertDeepEqual(df1.select(expr).toDict()["r"], [true, false], "reuse df1");
    assertDeepEqual(df2.select(expr).toDict()["r"], [true, true, false], "reuse df2");
});

/** 29. Materialized source immutability */
test("29. Materialized source immutability", () => {
    const src = [10, 20, 10];
    const df = $df.dataFrame({ a: src });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertDeepEqual(res, [true, false, true], "result");
    assertDeepEqual(src, [10, 20, 10], "source unchanged");
    assertDeepEqual(df.toDict()["a"], [10, 20, 10], "df unchanged");
});

/** 30. Downstream expression chaining */
test("30. Downstream expression chaining", () => {
    const df = $df.dataFrame({ a: [10, 20, 10] });
    const res = df.select($df.col("a").isNDistinct(0).not().alias("r")).toDict()["r"];
    assertDeepEqual(res, [false, true, false], "chaining .not()");
});

/** 31. Large 10,000-row DataFrame */
test("31. Large 10,000-row DataFrame", () => {
    const N = 10000;
    const vals = new Int32Array(N);
    for (let i = 0; i < N; i++) vals[i] = i % 5;
    const df = $df.dataFrame({ a: vals });
    const res = df.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"];
    assertEqual(res.length, N, "10k length");
    let count = 0;
    for (let i = 0; i < N; i++) {
        const expected = i % 5 === 0;
        if (res[i] !== expected) throw new Error(`Mismatch at row ${i}`);
        if (res[i]) count++;
    }
    assertEqual(count, 2000, "10k count");
});

/** 32. Leading and trailing nulls excluded from distinct ordering and count */
test("32. Leading and trailing nulls excluded from distinct ordering and count", () => {
    const df = $df.dataFrame({ a: [null, undefined, 10, 20, null, 10] });
    const res = df.select([
        $df.col("a").isNDistinct(0).alias("d0"),
        $df.col("a").isNDistinct(1).alias("d1"),
        $df.col("a").isNDistinct(-1).alias("dm1"),
        $df.col("a").isNDistinct(-2).alias("dm2"),
        $df.col("a").isNDistinct(2).alias("oob_pos"),
        $df.col("a").isNDistinct(-3).alias("oob_neg")
    ]).toDict();
    assertDeepEqual(res["d0"], [null, null, true, false, null, true], "0 skips leading nulls");
    assertDeepEqual(res["d1"], [null, null, false, true, null, false], "1 skips nulls");
    assertDeepEqual(res["dm1"], [null, null, false, true, null, false], "-1 skips trailing/mid nulls");
    assertDeepEqual(res["dm2"], [null, null, true, false, null, true], "-2 skips nulls");
    assertDeepEqual(res["oob_pos"], [null, null, null, null, null, null], "2 is OOB when only 2 non-null distincts");
    assertDeepEqual(res["oob_neg"], [null, null, null, null, null, null], "-3 is OOB when only 2 non-null distincts");
});

/** 33. Exact OOB boundaries, negative OOB throw, and all-null/null-excluding throw */
test("33. Exact OOB boundaries, negative OOB throw, and all-null/null-excluding throw", () => {
    const df = $df.dataFrame({ a: [10, 20, 30] });
    assertDeepEqual(df.select($df.col("a").isNDistinct(2).alias("r")).toDict()["r"], [false, false, true], "exact upper in-bounds");
    assertDeepEqual(df.select($df.col("a").isNDistinct(3).alias("r")).toDict()["r"], [null, null, null], "exact upper OOB");
    assertDeepEqual(df.select($df.col("a").isNDistinct(-3).alias("r")).toDict()["r"], [true, false, false], "exact lower in-bounds");
    assertDeepEqual(df.select($df.col("a").isNDistinct(-4).alias("r")).toDict()["r"], [null, null, null], "exact lower OOB");

    const expectThrow = (fn: () => unknown, label: string) => {
        let threw = false;
        try {
            fn();
        } catch {
            threw = true;
        }
        assert(threw, label);
    };

    expectThrow(() => df.select($df.col("a").isNDistinct(3, { nullOnOob: false })).toDicts(), "exact upper OOB throws");
    expectThrow(() => df.select($df.col("a").isNDistinct(-4, { nullOnOob: false })).toDicts(), "exact lower OOB throws");
    expectThrow(
        () => $df.dataFrame({ a: [null, null] }).select($df.col("a").isNDistinct(0, { nullOnOob: false })).toDicts(),
        "all-null column with nullOnOob=false throws"
    );
    expectThrow(
        () => $df.dataFrame({ a: [null, 10, 20] }).select($df.col("a").isNDistinct(2, { nullOnOob: false })).toDicts(),
        "nulls do not count toward distinct length when checking OOB"
    );
});

/** 34. Unsorted first-appearance order, single-row negative/OOB, and boolean index 1 / -1 */
test("34. Unsorted first-appearance order, single-row negative/OOB, and boolean index 1 / -1", () => {
    const dfUnsorted = $df.dataFrame({ a: [30, 10, 20, 10] });
    assertDeepEqual(dfUnsorted.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, false, false, false], "unsorted 0");
    assertDeepEqual(dfUnsorted.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, true], "unsorted 1");
    assertDeepEqual(dfUnsorted.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, true, false], "unsorted -1");

    const dfSingle = $df.dataFrame({ a: [42] });
    assertDeepEqual(dfSingle.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [true], "1-row -1");
    assertDeepEqual(dfSingle.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [null], "1-row 1 OOB");
    assertDeepEqual(dfSingle.select($df.col("a").isNDistinct(-2).alias("r")).toDict()["r"], [null], "1-row -2 OOB");

    const dfSingleNull = $df.dataFrame({ a: [null] });
    assertDeepEqual(dfSingleNull.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [null], "1-row null 0");
    assertDeepEqual(dfSingleNull.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [null], "1-row null -1");

    const dfBool = $df.dataFrame({ b: [false, true, false, null] });
    assertDeepEqual(dfBool.select($df.col("b").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, null], "boolean 1");
    assertDeepEqual(dfBool.select($df.col("b").isNDistinct(-1).alias("r")).toDict()["r"], [false, true, false, null], "boolean -1 skips null");
    assertDeepEqual(dfBool.select($df.col("b").isNDistinct(2).alias("r")).toDict()["r"], [null, null, null, null], "boolean 2 OOB");
});

/** 35. 0/-0 deduplication slot count, -0 first, and NaN matching via SameValueZero */
test("35. 0/-0 deduplication slot count, -0 first, and NaN matching via SameValueZero", () => {
    const dfZero = $df.dataFrame({ a: [0, -0, 1] });
    assertDeepEqual(dfZero.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [false, false, true], "0 and -0 occupy one slot");
    assertDeepEqual(dfZero.select($df.col("a").isNDistinct(2).alias("r")).toDict()["r"], [null, null, null], "only 2 distincts with 0/-0/1");

    const dfNegZero = $df.dataFrame({ a: [-0, 0, 1] });
    assertDeepEqual(dfNegZero.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, true, false], "-0 first matches 0");
    assertDeepEqual(dfNegZero.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [false, false, true], "1 after -0/0 is index 1");

    const dfNaN = $df.dataFrame({ a: [Infinity, -Infinity, NaN, NaN, Infinity] });
    assertDeepEqual(dfNaN.select($df.col("a").isNDistinct(2).alias("r")).toDict()["r"], [false, false, true, true, false], "NaN matches NaN at index 2");
    assertDeepEqual(dfNaN.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, true, true, false], "NaN matches NaN at -1");
    assertDeepEqual(dfNaN.select($df.col("a").isNDistinct(3).alias("r")).toDict()["r"], [null, null, null, null, null], "duplicate NaNs occupy one slot");
});

/** 36. Cross-type collisions (number vs string vs BigInt vs boolean) */
test("36. Cross-type collisions (number vs string vs BigInt vs boolean)", () => {
    const values = [1, "1", 1n, true, 0, "0", 0n, false];
    const df = $df.dataFrame({ a: values }, { a: DataTypeRegistry.Object });
    for (const idx of [0, 1, 2, 3, 7]) {
        assertDeepEqual(
            df.select($df.col("a").isNDistinct(idx).alias("r")).toDict()["r"],
            values.map((_, i) => i === idx),
            `cross-type index ${idx}`
        );
    }
    assertDeepEqual(
        df.select($df.col("a").isNDistinct(8).alias("r")).toDict()["r"],
        values.map(() => null),
        "cross-type index 8 OOB"
    );
});

/** 37. String sentinels, key prefixes, prototype keys, whitespace, casing, Unicode NFC/NFD, null bytes, emoji */
test("37. String sentinels, key prefixes, prototype keys, whitespace, casing, Unicode NFC/NFD, null bytes, emoji", () => {
    const sValues = ["", " ", "null", "undefined", "s:1", "n:1", 1, "toString", "hasOwnProperty", "valueOf"];
    const dfSentinels = $df.dataFrame({ s: sValues });
    assertDeepEqual(dfSentinels.select($df.col("s").isNDistinct(0).alias("r")).toDict()["r"], sValues.map((_, i) => i === 0), "empty string distinct");
    assertDeepEqual(dfSentinels.select($df.col("s").isNDistinct(6).alias("r")).toDict()["r"], sValues.map((_, i) => i === 6), "number 1 distinct from prefixed strings");
    assertDeepEqual(dfSentinels.select($df.col("s").isNDistinct(8).alias("r")).toDict()["r"], sValues.map((_, i) => i === 8), "hasOwnProperty");
    assertDeepEqual(dfSentinels.select($df.col("s").isNDistinct(-1).alias("r")).toDict()["r"], sValues.map((_, i) => i === 9), "valueOf");
    assertDeepEqual(dfSentinels.select($df.col("s").isNDistinct(10).alias("r")).toDict()["r"], sValues.map(() => null), "sentinels OOB");

    const dfUnicode = $df.dataFrame({
        s: ["caf\u00e9", "cafe\u0301", "a", "A", "a\0b", "ab", "😀", "😃", "😀"]
    });
    assertDeepEqual(dfUnicode.select($df.col("s").isNDistinct(0).alias("r")).toDict()["r"], [true, false, false, false, false, false, false, false, false], "NFC café");
    assertDeepEqual(dfUnicode.select($df.col("s").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, false, false, false, false, false, false], "NFD café distinct from NFC");
    assertDeepEqual(dfUnicode.select($df.col("s").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, false, false, false, false, false, true, false], "emoji -1");
    assertDeepEqual(dfUnicode.select($df.col("s").isNDistinct(-2).alias("r")).toDict()["r"], [false, false, false, false, false, false, true, false, true], "emoji -2");
    assertDeepEqual(dfUnicode.select($df.col("s").isNDistinct(8).alias("r")).toDict()["r"], new Array(9).fill(null), "unicode OOB");
});

/** 38. Distinct Date instances, timezone-offset equivalence, Invalid Date matching, and Date vs number/NaN */
test("38. Distinct Date instances, timezone-offset equivalence, Invalid Date matching, and Date vs number/NaN", () => {
    const d1a = new Date("2025-01-01T00:00:00.000Z");
    const d1b = new Date("2025-01-01T01:00:00.000+01:00");
    const d2 = new Date("2025-06-15T00:00:00.000Z");
    const inv1 = new Date(NaN);
    const inv2 = new Date("invalid");
    const df = $df.dataFrame({ d: [d1a, d2, d1b, inv1, inv2] });
    assertDeepEqual(df.select($df.col("d").isNDistinct(0).alias("r")).toDict()["r"], [true, false, true, false, false], "distinct Date instances with equal UTC instant");
    assertDeepEqual(df.select($df.col("d").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, false, false], "second Date");
    assertDeepEqual(df.select($df.col("d").isNDistinct(2).alias("r")).toDict()["r"], [false, false, false, true, true], "Invalid Dates match each other");
    assertDeepEqual(df.select($df.col("d").isNDistinct(3).alias("r")).toDict()["r"], [null, null, null, null, null], "Date index 3 OOB");

    const dfMixed = $df.dataFrame({ a: [new Date(0), 0, new Date("1970-01-01T00:00:00.000Z"), new Date(NaN), NaN] });
    assertDeepEqual(dfMixed.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, false, true, false, false], "Date(0) distinct from 0");
    assertDeepEqual(dfMixed.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, false, false], "0 distinct from Date(0)");
    assertDeepEqual(dfMixed.select($df.col("a").isNDistinct(2).alias("r")).toDict()["r"], [false, false, false, true, false], "Invalid Date distinct from NaN");
    assertDeepEqual(dfMixed.select($df.col("a").isNDistinct(3).alias("r")).toDict()["r"], [false, false, false, false, true], "NaN distinct from Invalid Date");
});

/** 39. BigInt precision beyond MAX_SAFE_INTEGER, negatives, and 0n/-0n */
test("39. BigInt precision beyond MAX_SAFE_INTEGER, negatives, and 0n/-0n", () => {
    const df = $df.dataFrame({ bi: [9007199254740992n, 9007199254740993n, 9007199254740992n, -1n, 0n, -0n] });
    assertDeepEqual(df.select($df.col("bi").isNDistinct(0).alias("r")).toDict()["r"], [true, false, true, false, false, false], "BigInt 2^53");
    assertDeepEqual(df.select($df.col("bi").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, false, false, false], "BigInt 2^53+1 distinct");
    assertDeepEqual(df.select($df.col("bi").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, false, false, true, true], "BigInt 0n and -0n equal");
    assertDeepEqual(df.select($df.col("bi").isNDistinct(4).alias("r")).toDict()["r"], [null, null, null, null, null, null], "BigInt index 4 OOB");
});

/** 40. Sparse arrays: leading hole and all-hole column */
test("40. Sparse arrays: leading hole and all-hole column", () => {
    const leadingHole: (number | null)[] = [];
    leadingHole[1] = 10;
    leadingHole[2] = 20;
    const dfLead = $df.dataFrame({ a: leadingHole });
    assertDeepEqual(dfLead.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [null, true, false], "leading hole skipped for 0");
    assertDeepEqual(dfLead.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [null, false, true], "leading hole skipped for 1");
    assertDeepEqual(dfLead.select($df.col("a").isNDistinct(2).alias("r")).toDict()["r"], [null, null, null], "leading hole OOB at 2");

    const allHoles: (number | null)[] = new Array(3);
    assertDeepEqual($df.dataFrame({ a: allHoles }).select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [null, null, null], "all holes 0 yields null");
    let threw = false;
    try {
        $df.dataFrame({ a: allHoles }).select($df.col("a").isNDistinct(0, { nullOnOob: false })).toDicts();
    } catch {
        threw = true;
    }
    assert(threw, "all-hole sparse array with nullOnOob=false should throw");
});

/** 41. TypedArray specials: Int32 min/max, Float64/Float32 NaN/-0/Infinity, empty non-zero-offset subarray */
test("41. TypedArray specials: Int32 min/max, Float64/Float32 NaN/-0/Infinity, empty non-zero-offset subarray", () => {
    const i32 = new Int32Array([-2147483648, 2147483647, -2147483648, 0]);
    const dfI32 = $df.dataFrame({ a: i32 }, { a: DataTypeRegistry.Int32 });
    assertDeepEqual(dfI32.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, false, true, false], "Int32 min");
    assertDeepEqual(dfI32.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false, false], "Int32 max");
    assertDeepEqual(dfI32.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, false, true], "Int32 -1");
    assertDeepEqual(dfI32.select($df.col("a").isNDistinct(3).alias("r")).toDict()["r"], [null, null, null, null], "Int32 OOB");

    const f64 = new Float64Array([0, -0, NaN, NaN, -Infinity]);
    const dfF64 = $df.dataFrame({ a: f64 }, { a: DataTypeRegistry.Float64 });
    assertDeepEqual(dfF64.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, true, false, false, false], "Float64 0/-0");
    assertDeepEqual(dfF64.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [false, false, true, true, false], "Float64 NaN");
    assertDeepEqual(dfF64.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, false, false, true], "Float64 -Infinity");

    const f32 = new Float32Array([0, -0, Infinity, -Infinity, NaN, NaN]);
    const dfF32 = $df.dataFrame({ a: f32 }, { a: DataTypeRegistry.Float32 });
    assertDeepEqual(dfF32.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, true, false, false, false, false], "Float32 0/-0");
    assertDeepEqual(dfF32.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, false, false, true, true], "Float32 NaN");
    assertDeepEqual(dfF32.select($df.col("a").isNDistinct(4).alias("r")).toDict()["r"], [null, null, null, null, null, null], "Float32 OOB");

    const emptySub = new Float64Array([10, 20, 30, 40]).subarray(2, 2);
    assert(emptySub.byteOffset > 0, "empty subarray must have non-zero byteOffset");
    const emptyOut = $df.dataFrame({ a: emptySub }, { a: DataTypeRegistry.Float64 }).select($df.col("a").isNDistinct(0).alias("r"));
    assertEqual(emptyOut.height, 0, "empty subarray height");
    assertEqual(emptyOut.schema["r"], DataTypeRegistry.Boolean, "empty subarray schema is Boolean");
});

/** 42. slice() edge cases: tail exclusion, shifted index, empty slice, TypedArray slice */
test("42. slice() edge cases: tail exclusion, shifted index, empty slice, TypedArray slice", () => {
    const dfSlice = $df.dataFrame({ a: [99, 10, 20, 30, 88] }).slice(1, 4);
    assertDeepEqual(dfSlice.select($df.col("a").isNDistinct(1).alias("r")).toDict()["r"], [false, true, false], "slice shifted index 1");
    assertDeepEqual(dfSlice.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, true], "slice excludes trailing 88");
    assertDeepEqual(dfSlice.select($df.col("a").isNDistinct(3).alias("r")).toDict()["r"], [null, null, null], "slice excludes head/tail from count");

    const emptySlice = $df.dataFrame({ a: [1, 2, 3] }).slice(2, 2).select($df.col("a").isNDistinct(0).alias("r"));
    assertEqual(emptySlice.height, 0, "empty slice height");
    assertEqual(emptySlice.schema["r"], DataTypeRegistry.Boolean, "empty slice schema is Boolean");

    const dfTypedSlice = $df.dataFrame({ a: new Float64Array([99, 10, 20, 10, 88]) }, { a: DataTypeRegistry.Float64 }).slice(1, 4);
    assertDeepEqual(dfTypedSlice.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, false, true], "Float64 slice 0");
    assertDeepEqual(dfTypedSlice.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, true, false], "Float64 slice -1");
});

/** 43. Non-empty filter(), sort(), and isNDistinct() as a filter() predicate */
test("43. Non-empty filter(), sort(), and isNDistinct() as a filter() predicate", () => {
    const dfFiltered = $df.dataFrame({ a: [1, 2, 3, 2, 4] }).filter($df.col("a").gt(1));
    assertDeepEqual(dfFiltered.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, false, true, false], "non-empty filter excludes 1");
    assertDeepEqual(dfFiltered.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, false, true], "non-empty filter -1");
    assertDeepEqual(dfFiltered.select($df.col("a").isNDistinct(3).alias("r")).toDict()["r"], [null, null, null, null], "non-empty filter count is 3");

    const dfSorted = $df.dataFrame({ k: [4, 1, 3, 2], a: [10, 20, 30, 20] }).sort({ by: "k" });
    assertDeepEqual(dfSorted.select($df.col("a").isNDistinct(0).alias("r")).toDict()["r"], [true, true, false, false], "sort reorders before distinct 0");
    assertDeepEqual(dfSorted.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"], [false, false, false, true], "sort reorders before distinct -1");

    const dfPred = $df.dataFrame({ a: [10, null, 20, 10, 30] }).filter($df.col("a").isNDistinct(0));
    assertDeepEqual(dfPred.toDict()["a"], [10, 10], "filter predicate keeps matches and drops null/false");

    const dfPredOob = $df.dataFrame({ a: [10, 20] }).filter($df.col("a").isNDistinct(99));
    assertEqual(dfPredOob.height, 0, "all-null OOB predicate drops all rows");
});

/** 44. Actual value assertions for over(), multi-column over(), mixed-OOB groupBy().agg(), and empty/sliced windows */
test("44. Actual value assertions for over(), multi-column over(), mixed-OOB groupBy().agg(), and empty/sliced windows", () => {
    const df = $df.dataFrame({
        g: ["a", null, "b", "a", null, "b"],
        a: [1, 2, 3, 1, 4, 3]
    });
    assertDeepEqual(df.select($df.col("a").isNDistinct(0).over("g").alias("r")).toDict()["r"], [true, true, true, true, false, true], "over single-col 0 values");
    assertDeepEqual(df.select($df.col("a").isNDistinct(1).over("g").alias("r")).toDict()["r"], [null, false, null, null, true, null], "over single-col 1 mixed OOB");
    assertDeepEqual(df.select($df.col("a").isNDistinct(-1).over("g").alias("r")).toDict()["r"], [true, false, true, true, true, true], "over single-col -1 values");

    const agg0 = df.groupBy("g").agg($df.col("a").isNDistinct(0).alias("r")).toDicts() as any[];
    const map0 = new Map(agg0.map(row => [row.g, row.r]));
    assertDeepEqual(map0.get("a"), [true, true], "groupBy a index 0");
    assertDeepEqual(map0.get(null), [true, false], "groupBy null index 0");
    assertDeepEqual(map0.get("b"), [true, true], "groupBy b index 0");

    const agg1 = df.groupBy("g").agg($df.col("a").isNDistinct(1).alias("r")).toDicts() as any[];
    const map1 = new Map(agg1.map(row => [row.g, row.r]));
    assertDeepEqual(map1.get("a"), [null, null], "groupBy a index 1 OOB");
    assertDeepEqual(map1.get(null), [false, true], "groupBy null index 1 in-bounds");
    assertDeepEqual(map1.get("b"), [null, null], "groupBy b index 1 OOB");

    let threwMixed = false;
    try {
        df.select($df.col("a").isNDistinct(1, { nullOnOob: false }).over("g").alias("r")).toDicts();
    } catch {
        threwMixed = true;
    }
    assert(threwMixed, "over with nullOnOob=false throws when any partition is OOB");

    const dfMulti = $df.dataFrame({
        g1: ["a", "a", "b", "b"],
        g2: [1, 2, 1, 1],
        a: [10, 20, 20, 10]
    });
    assertDeepEqual(dfMulti.select($df.col("a").isNDistinct(0).over(["g1", "g2"]).alias("r")).toDict()["r"], [true, true, true, false], "over multi-col 0");
    assertDeepEqual(dfMulti.select($df.col("a").isNDistinct(1).over(["g1", "g2"]).alias("r")).toDict()["r"], [null, null, false, true], "over multi-col 1");

    const dfEmpty = $df.dataFrame({ g: [] as string[], a: [] as number[] });
    const emptyOver = dfEmpty.select($df.col("a").isNDistinct(0).over("g").alias("r"));
    assertEqual(emptyOver.height, 0, "0-row over height");
    assertEqual(emptyOver.schema["r"], DataTypeRegistry.Boolean, "0-row over schema is Boolean");
    assertEqual(dfEmpty.groupBy("g").agg($df.col("a").isNDistinct(0).alias("r")).height, 0, "0-row groupBy height");
});

/** 45. arr.eval() cross-row isolation, empty inner array, mixed OOB, inner nulls, and negative index */
test("45. arr.eval() cross-row isolation, empty inner array, mixed OOB, inner nulls, and negative index", () => {
    const df = $df.dataFrame({
        arr: [[1, 2], [2, 1], [null, 5, 6, 5], [], [7]]
    });
    assertDeepEqual(
        df.select($df.col("arr").arr.eval($df.element().isNDistinct(0)).alias("r")).toDict()["r"],
        [[true, false], [true, false], [null, true, false, true], [], [true]],
        "arr.eval index 0 resets per row and skips nulls"
    );
    assertDeepEqual(
        df.select($df.col("arr").arr.eval($df.element().isNDistinct(1)).alias("r")).toDict()["r"],
        [[false, true], [false, true], [null, false, true, false], [], [null]],
        "arr.eval index 1 handles mixed OOB per row"
    );
    assertDeepEqual(
        df.select($df.col("arr").arr.eval($df.element().isNDistinct(-1)).alias("r")).toDict()["r"],
        [[false, true], [false, true], [null, false, true, false], [], [true]],
        "arr.eval index -1"
    );
});

/** 46. Multi-expression isolation, three-valued .not(), and Boolean output schema checks */
test("46. Multi-expression isolation, three-valued .not(), and Boolean output schema checks", () => {
    const dfMulti = $df.dataFrame({ a: [1, 2, 1], b: [5, 5, 5] });
    const multiOut = dfMulti.select([
        $df.col("a").isNDistinct(0).alias("a0"),
        $df.col("a").isNDistinct(99).alias("a99"),
        $df.col("b").isNDistinct(0).alias("b0"),
        $df.col("b").isNDistinct(1).alias("b1")
    ]);
    assertDeepEqual(multiOut.toDict()["a0"], [true, false, true], "multi a0");
    assertDeepEqual(multiOut.toDict()["a99"], [null, null, null], "multi a99");
    assertDeepEqual(multiOut.toDict()["b0"], [true, true, true], "multi b0");
    assertDeepEqual(multiOut.toDict()["b1"], [null, null, null], "multi b1");
    for (const colName of ["a0", "a99", "b0", "b1"]) {
        assertEqual(multiOut.schema[colName], DataTypeRegistry.Boolean, `${colName} schema is Boolean`);
    }

    const dfThreeVal = $df.dataFrame({ a: [10, null, 20] });
    assertDeepEqual(dfThreeVal.select($df.col("a").isNDistinct(0).not().alias("r")).toDict()["r"], [false, null, true], "three-valued .not() preserves null");
    assertDeepEqual(dfThreeVal.select($df.col("a").isNDistinct(99).not().alias("r")).toDict()["r"], [null, null, null], "OOB .not() stays null");

    const schemaChecks = [
        $df.dataFrame({ a: new Int32Array([1, 2]) }, { a: DataTypeRegistry.Int32 }),
        $df.dataFrame({ a: new Float64Array([1.5, 2.5]) }, { a: DataTypeRegistry.Float64 }),
        $df.dataFrame({ a: ["x", "y"] }),
        $df.dataFrame({ a: [1n, 2n] }),
        $df.dataFrame({ a: [new Date(0), new Date(1)] }),
        $df.dataFrame({ a: [null, null] })
    ];
    for (const sDf of schemaChecks) {
        assertEqual(sDf.select($df.col("a").isNDistinct(0).alias("r")).schema["r"], DataTypeRegistry.Boolean, "non-empty schema is Boolean");
        assertEqual(sDf.select($df.col("a").isNDistinct(99).alias("r")).schema["r"], DataTypeRegistry.Boolean, "OOB schema is Boolean");
    }
});

/** 47. Cross-DF expression reuse across OOB transitions and heterogeneous types */
test("47. Cross-DF expression reuse across OOB transitions and heterogeneous types", () => {
    const expr1 = $df.col("a").isNDistinct(1).alias("r");
    assertDeepEqual($df.dataFrame({ a: [10, 20, 20] }).select(expr1).toDict()["r"], [false, true, true], "reuse in-bounds");
    assertDeepEqual($df.dataFrame({ a: [10, 10] }).select(expr1).toDict()["r"], [null, null], "reuse transitions to OOB");
    assertDeepEqual($df.dataFrame({ a: [5, 6, 5] }).select(expr1).toDict()["r"], [false, true, false], "reuse recovers from OOB");
    assertDeepEqual($df.dataFrame({ a: ["x", "y", "y"] }).select(expr1).toDict()["r"], [false, true, true], "reuse on strings");
    assertDeepEqual($df.dataFrame({ a: [null, 1, 2] }).select(expr1).toDict()["r"], [null, false, true], "reuse on nullable");
    const emptyOut = $df.dataFrame({ a: [] as number[] }, { a: DataTypeRegistry.Float64 }).select(expr1);
    assertEqual(emptyOut.height, 0, "reuse 0-row height");
    assertEqual(emptyOut.schema["r"], DataTypeRegistry.Boolean, "reuse 0-row schema is Boolean");
});

/** 48. 10,000-row high-cardinality nullable column with -1 and exact OOB boundary */
test("48. 10,000-row high-cardinality nullable column with -1 and exact OOB boundary", () => {
    const N = 10000;
    const data: (number | null)[] = new Array(N);
    data[0] = null;
    for (let i = 1; i < N; i++) {
        data[i] = i;
    }
    const df = $df.dataFrame({ a: data });
    const resLast = df.select($df.col("a").isNDistinct(-1).alias("r")).toDict()["r"] as (boolean | null)[];
    const resMax = df.select($df.col("a").isNDistinct(N - 2).alias("r")).toDict()["r"] as (boolean | null)[];
    const resOob = df.select($df.col("a").isNDistinct(N - 1).alias("r")).toDict()["r"] as (boolean | null)[];

    assertEqual(resLast.length, N, "10k length");
    assert(Object.is(resLast[0], null), "row 0 null stays null");
    assertEqual(resLast[N - 1], true, "last distinct is row N-1");
    assert(Object.is(resMax[0], null), "index N-2 row 0 is null");
    assertEqual(resMax[N - 1], true, "index N-2 matches row N-1");
    for (let i = 1; i < N - 1; i++) {
        assertEqual(resLast[i], false, `10k -1 row ${i}`);
        assertEqual(resMax[i], false, `10k N-2 row ${i}`);
    }
    for (let i = 0; i < N; i++) {
        assert(Object.is(resOob[i], null), `10k exact OOB row ${i} (null must not inflate distinct count)`);
    }
});

console.log("ALL columnExpressions/mixins/standardExpr/isNDistinct.test.ts PASSED!");
