import { $df, DataTypeRegistry } from "df-script";
import { assert, assertEqual, assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/standardExpr/isNull.test.ts...");

/** 1. Basic mixed values with null */
test("1. Basic mixed values with null", () => {
    const df = $df.dataFrame({ a: [10, null, 20, null] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false, true], "basic mixed values");
});

/** 2. Zero and negative zero are not null */
test("2. Zero and negative zero are not null", () => {
    const df = $df.dataFrame({ a: [0, -0, 1] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false], "0 and -0 are not null");
});

/** 3. NaN and +/-Infinity are not null */
test("3. NaN and +/-Infinity are not null", () => {
    const df = $df.dataFrame({ a: [NaN, Infinity, -Infinity, null] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, true], "NaN and +/-Infinity are not null");
});

/** 4. null and undefined are both treated as null */
test("4. null and undefined are both treated as null", () => {
    const df = $df.dataFrame({ a: [null, undefined, 1] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, true, false], "null and undefined are null");
});

/** 5. All-null column */
test("5. All-null column", () => {
    const df = $df.dataFrame({ a: [null, null, null] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, true, true], "all-null column");
});

/** 6. Falsy non-null values ("", false, 0) are not null */
test("6. Falsy non-null values (\"\", false, 0) are not null", () => {
    const df = $df.dataFrame({ a: ["", false, 0, null] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, true], "falsy non-null values");
});

/** 7. String values including "null", "undefined", "__proto__" */
test("7. String values including \"null\", \"undefined\", \"__proto__\"", () => {
    const df = $df.dataFrame({ a: ["null", "undefined", "__proto__", "constructor", "toString", ""] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, false, false, false], "string sentinel and prototype keys");
});

/** 8. Date values including invalid Date */
test("8. Date values including invalid Date", () => {
    const df = $df.dataFrame({ a: [new Date("2025-01-01"), new Date("invalid"), null] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, true], "Date and invalid Date");
});

/** 9. BigInt values */
test("9. BigInt values", () => {
    const df = $df.dataFrame({ a: [0n, 1n, -1n, null] });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, true], "BigInt values");
});

/** 10. Sparse arrays */
test("10. Sparse arrays", () => {
    const sparse: (number | null)[] = [];
    sparse[0] = 1;
    sparse[2] = 3;
    sparse.length = 4;
    const df = $df.dataFrame({ a: sparse });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false, true], "sparse array holes treated as null");
});

/** 11. Int32Array input */
test("11. Int32Array input", () => {
    const arr = new Int32Array([0, 1, -1, 42]);
    const df = $df.dataFrame({ a: arr }, { a: DataTypeRegistry.Int32 });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, false], "Int32Array values");
});

/** 12. Float64Array input with NaN and Infinity */
test("12. Float64Array input with NaN and Infinity", () => {
    const arr = new Float64Array([0, -0, NaN, Infinity, -Infinity]);
    const df = $df.dataFrame({ a: arr }, { a: DataTypeRegistry.Float64 });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false, false, false], "Float64Array values");
});

/** 13. Float32Array input */
test("13. Float32Array input", () => {
    const arr = new Float32Array([1.5, NaN, -Infinity]);
    const df = $df.dataFrame({ a: arr }, { a: DataTypeRegistry.Float32 });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false], "Float32Array values");
});

/** 14. TypedArray subarray with non-zero byteOffset and backing buffer immutability */
test("14. TypedArray subarray with non-zero byteOffset and backing buffer immutability", () => {
    const backing = new Float64Array([10, 20, NaN, 40, 50]);
    const sub = backing.subarray(1, 4);
    assert(sub.byteOffset > 0, "subarray must have non-zero byteOffset");
    const df = $df.dataFrame({ a: sub }, { a: DataTypeRegistry.Float64 });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, false, false], "subarray values");
    assertDeepEqual([backing[0], backing[1], backing[3], backing[4]], [10, 20, 40, 50], "backing buffer untouched");
    assert(Number.isNaN(backing[2]), "backing buffer NaN untouched");
});

/** 15. 0-row DataFrame schema check */
test("15. 0-row DataFrame schema check", () => {
    const df = $df.dataFrame({ a: [] as (number | null)[] }, { a: DataTypeRegistry.Float64 });
    const outDf = df.select($df.col("a").isNull().alias("out"));
    assertEqual(outDf.height, 0, "0-row height");
    assertEqual(outDf.schema.out, DataTypeRegistry.Boolean, "0-row schema is Boolean");
});

/** 16. 1-row DataFrame */
test("16. 1-row DataFrame", () => {
    const dfNull = $df.dataFrame({ a: [null] });
    assertDeepEqual(dfNull.select($df.col("a").isNull().alias("out")).toDict().out, [true], "1-row null");
    const dfVal = $df.dataFrame({ a: [42] });
    assertDeepEqual(dfVal.select($df.col("a").isNull().alias("out")).toDict().out, [false], "1-row non-null");
});

/** 17. slice() before isNull() */
test("17. slice() before isNull()", () => {
    const df = $df.dataFrame({ a: [null, 1, null, 2, null] }).slice(1, 4);
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false], "slice(1, 4) end-exclusive");
});

/** 18. Empty filter() result */
test("18. Empty filter() result", () => {
    const df = $df.dataFrame({ a: [1, null, 3] }).filter($df.col("a").gt(100));
    const outDf = df.select($df.col("a").isNull().alias("out"));
    assertEqual(outDf.height, 0, "empty filter height");
    assertEqual(outDf.schema.out, DataTypeRegistry.Boolean, "empty filter schema is Boolean");
});

/** 19. groupBy().agg() with interleaved and null keys */
test("19. groupBy().agg() with interleaved and null keys", () => {
    const df = $df.dataFrame({ g: ["b", null, "a", "b", null, "a"], a: [1, null, 2, null, 3, 4] });
    const res = df.groupBy("g").agg($df.col("a").isNull().sum().alias("out")).sort({ by: "g" }).toDicts() as any[];
    assertEqual(res.length, 3, "3 groups including null");
    const gMap = new Map(res.map(r => [r.g, r.out]));
    assertEqual(gMap.get(null), 1, "null group has 1 null");
    assertEqual(gMap.get("a"), 0, "group a has 0 nulls");
    assertEqual(gMap.get("b"), 1, "group b has 1 null");
});

/** 20. over("g") single-column window */
test("20. over(\"g\") single-column window", () => {
    const df = $df.dataFrame({ g: ["a", "b", "a", null], a: [null, 1, 2, null] });
    const res = df.select($df.col("a").isNull().over("g").alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, false, false, true], "over single column");
});

/** 21. over(["g1", "g2"]) multi-column window */
test("21. over([\"g1\", \"g2\"]) multi-column window", () => {
    const df = $df.dataFrame({
        g1: ["a", "a", "b", "b"],
        g2: [1, 2, 1, 1],
        a: [null, 5, 6, null]
    });
    const res = df.select($df.col("a").isNull().over(["g1", "g2"]).alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [true, false, false, true], "over multi column");
});

/** 22. arr.eval() element-wise */
test("22. arr.eval() element-wise", () => {
    const df = $df.dataFrame({ a: [[1, null, 3], [null, null], []] });
    const res = df.select($df.col("a").arr.eval($df.element().isNull()).alias("out")).toDict().out as boolean[][];
    assertDeepEqual(res, [[false, true, false], [true, true], []], "arr.eval with isNull");
});

/** 23. withColumns() overwrite existing column */
test("23. withColumns() overwrite existing column", () => {
    const df = $df.dataFrame({ a: [1, null, 3] });
    const res = df.withColumns($df.col("a").isNull().alias("a"));
    assertDeepEqual(res.toDict().a, [false, true, false], "withColumns overwrite");
    assertEqual(res.schema.a, DataTypeRegistry.Boolean, "overwritten schema is Boolean");
});

/** 24. withColumns() append new column */
test("24. withColumns() append new column", () => {
    const df = $df.dataFrame({ a: [1, null, 3] });
    const res = df.withColumns($df.col("a").isNull().alias("is_null"));
    assertDeepEqual(res.toDict().a, [1, null, 3], "original column preserved");
    assertDeepEqual(res.toDict().is_null, [false, true, false], "appended column values");
});

/** 25. Default unaliased column name */
test("25. Default unaliased column name", () => {
    const df = $df.dataFrame({ a: [1, null] });
    const res = df.select($df.col("a").isNull());
    assertDeepEqual(res.toDict().a, [false, true], "default unaliased name matches input column");
});

/** 26. Missing column error cites "missing" */
test("26. Missing column error cites \"missing\"", () => {
    const df = $df.dataFrame({ a: [1, 2] });
    let threw = false;
    try {
        df.select($df.col("missing").isNull());
    } catch (err: any) {
        threw = true;
        assert(String(err.message).includes("missing"), `error must cite "missing", got: ${err.message}`);
    }
    assert(threw, "should throw on missing column");
});

/** 27. Cross-DF expression reuse */
test("27. Cross-DF expression reuse", () => {
    const expr = $df.col("a").isNull().alias("out");
    const df1 = $df.dataFrame({ a: [1, null] });
    const df2 = $df.dataFrame({ a: [null, null, 5] });
    assertDeepEqual(df1.select(expr).toDict().out, [false, true], "df1 reuse");
    assertDeepEqual(df2.select(expr).toDict().out, [true, true, false], "df2 reuse");
});

/** 28. Materialized source immutability */
test("28. Materialized source immutability", () => {
    const src = [1, null, 3];
    const df = $df.dataFrame({ a: src });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertDeepEqual(res, [false, true, false], "result correct");
    assertDeepEqual(src, [1, null, 3], "source array unchanged");
    assertDeepEqual(df.toDict().a, [1, null, 3], "source DataFrame unchanged");
});

/** 29. Full 10,000-row loop */
test("29. Full 10,000-row loop", () => {
    const N = 10000;
    const data: (number | null)[] = new Array(N);
    for (let i = 0; i < N; i++) {
        data[i] = i % 3 === 0 ? null : i;
    }
    const df = $df.dataFrame({ a: data });
    const res = df.select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertEqual(res.length, N, "10k length");
    for (let i = 0; i < N; i++) {
        assertEqual(res[i], i % 3 === 0, `10k row ${i}`);
    }
});

/** 30. All non-null, all undefined, single leading hole, and all-hole sparse arrays */
test("30. All non-null, all undefined, single leading hole, and all-hole sparse arrays", () => {
    assertDeepEqual(
        $df.dataFrame({ a: [1, 2, 3] }).select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false, false],
        "all non-null plain array"
    );

    assertDeepEqual(
        $df.dataFrame({ a: [undefined, undefined, undefined] }).select($df.col("a").isNull().alias("out")).toDict().out,
        [true, true, true],
        "all undefined column"
    );

    const singleHole: (number | null)[] = [];
    singleHole[1] = 1;
    singleHole[2] = 2;
    assertDeepEqual(
        $df.dataFrame({ a: singleHole }).select($df.col("a").isNull().alias("out")).toDict().out,
        [true, false, false],
        "single leading sparse hole"
    );

    const allHoles: (number | null)[] = new Array(3);
    assertDeepEqual(
        $df.dataFrame({ a: allHoles }).select($df.col("a").isNull().alias("out")).toDict().out,
        [true, true, true],
        "all-hole sparse array"
    );
});

/** 31. Boolean column and outer null vs empty/null-containing nested arrays */
test("31. Boolean column and outer null vs empty/null-containing nested arrays", () => {
    const dfBool = $df.dataFrame({ a: [true, false, null, false] });
    assertDeepEqual(
        dfBool.select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false, true, false],
        "boolean column distinguishes false from null"
    );

    const dfNested = $df.dataFrame({ a: [[1, 2], [], [null], null] });
    assertDeepEqual(
        dfNested.select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false, false, true],
        "outer null vs empty or null-containing inner array"
    );
});

/** 32. Objects (including Object.create(null)) and whitespace/falsy-looking strings */
test("32. Objects (including Object.create(null)) and whitespace/falsy-looking strings", () => {
    const dfObj = $df.dataFrame({ a: [{}, { x: 1 }, Object.create(null), null] });
    assertDeepEqual(
        dfObj.select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false, false, true],
        "objects including null-prototype object are not null"
    );

    const dfStr = $df.dataFrame({ a: [" ", "\t", "\n", "0", "false", "NaN", "null"] });
    assertDeepEqual(
        dfStr.select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false, false, false, false, false, false],
        "whitespace and falsy-looking strings are not null"
    );
});

/** 33. TypedArray specials: Float32 0/-0/+Infinity, Int32 min/max sentinels, empty non-zero-offset subarray */
test("33. TypedArray specials: Float32 0/-0/+Infinity, Int32 min/max sentinels, empty non-zero-offset subarray", () => {
    const f32 = new Float32Array([0, -0, Infinity, -Infinity, NaN]);
    assertDeepEqual(
        $df.dataFrame({ a: f32 }, { a: DataTypeRegistry.Float32 }).select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false, false, false, false],
        "Float32Array 0/-0/+/-Infinity/NaN"
    );

    const i32 = new Int32Array([-2147483648, 2147483647, 0]);
    assertDeepEqual(
        $df.dataFrame({ a: i32 }, { a: DataTypeRegistry.Int32 }).select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false, false],
        "Int32Array min/max boundaries (catches INT32_MIN sentinel bugs)"
    );

    const backing = new Float64Array([10, 20, 30, 40]);
    const emptySub = backing.subarray(2, 2);
    assert(emptySub.byteOffset > 0, "empty subarray must have non-zero byteOffset");
    const emptySubOut = $df.dataFrame({ a: emptySub }, { a: DataTypeRegistry.Float64 }).select($df.col("a").isNull().alias("out"));
    assertEqual(emptySubOut.height, 0, "empty subarray height");
    assertEqual(emptySubOut.schema.out, DataTypeRegistry.Boolean, "empty subarray schema is Boolean");
});

/** 34. slice() edge cases: empty slice, Float64Array slice, stripping leading/trailing nulls */
test("34. slice() edge cases: empty slice, Float64Array slice, stripping leading/trailing nulls", () => {
    const dfEmptySlice = $df.dataFrame({ a: [1, null, 2] }).slice(2, 2).select($df.col("a").isNull().alias("out"));
    assertEqual(dfEmptySlice.height, 0, "empty slice height");
    assertEqual(dfEmptySlice.schema.out, DataTypeRegistry.Boolean, "empty slice schema is Boolean");

    const dfTypedSlice = $df.dataFrame({ a: new Float64Array([NaN, 1, 2, 3, 4]) }, { a: DataTypeRegistry.Float64 }).slice(1, 4);
    assertDeepEqual(
        dfTypedSlice.select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false, false],
        "slice over Float64Array"
    );

    const dfStripNulls = $df.dataFrame({ a: [null, 1, 2, null] }).slice(1, 3);
    assertDeepEqual(
        dfStripNulls.select($df.col("a").isNull().alias("out")).toDict().out,
        [false, false],
        "slice strips leading and trailing nulls"
    );
});

/** 35. Non-empty filter() before isNull(), and isNull() as a filter() predicate */
test("35. Non-empty filter() before isNull(), and isNull() as a filter() predicate", () => {
    const dfFiltered = $df.dataFrame({ k: [10, 1, 20, 2, 30], a: [null, 100, 200, null, 300] }).filter($df.col("k").gt(5));
    assertDeepEqual(
        dfFiltered.select($df.col("a").isNull().alias("out")).toDict().out,
        [true, false, false],
        "non-empty filter preserves row-to-null alignment"
    );

    const dfOnlyNulls = $df.dataFrame({ a: [1, null, 2, null, 3] }).filter($df.col("a").isNull());
    assertEqual(dfOnlyNulls.height, 2, "isNull filter height");
    assertDeepEqual(dfOnlyNulls.toDict().a, [null, null], "isNull used as filter predicate");
});

/** 36. sort() before isNull() */
test("36. sort() before isNull()", () => {
    const dfSorted = $df.dataFrame({ k: [3, 1, 4, 2], a: [null, 10, 20, null] }).sort({ by: "k" });
    assertDeepEqual(
        dfSorted.select($df.col("a").isNull().alias("out")).toDict().out,
        [false, true, true, false],
        "sort reorders rows before isNull"
    );
});

/** 37. groupBy().agg() unaggregated boolean arrays and empty DataFrame */
test("37. groupBy().agg() unaggregated boolean arrays and empty DataFrame", () => {
    const df = $df.dataFrame({
        g: ["b", null, "a", "b", null, "a", "c"],
        a: [1, null, 2, null, 3, 4, null]
    });
    const res = df.groupBy("g").agg($df.col("a").isNull().alias("out")).toDicts() as any[];
    const gMap = new Map(res.map(r => [r.g, r.out]));
    assertDeepEqual(gMap.get(null), [true, false], "null group preserves element order");
    assertDeepEqual(gMap.get("a"), [false, false], "all non-null group");
    assertDeepEqual(gMap.get("b"), [false, true], "group b preserves element order");
    assertDeepEqual(gMap.get("c"), [true], "1-row null group");

    const dfEmpty = $df.dataFrame({ g: [] as string[], a: [] as (number | null)[] });
    const emptyAgg = dfEmpty.groupBy("g").agg($df.col("a").isNull().alias("out"));
    assertEqual(emptyAgg.height, 0, "empty groupBy height");
});

/** 38. over() edge cases: null in multi-column key, slice + over, 0-row, Boolean schema */
test("38. over() edge cases: null in multi-column key, slice + over, 0-row, Boolean schema", () => {
    const df = $df.dataFrame({
        g1: ["a", null, "a", null, "b"],
        g2: [1, null, 1, 2, 1],
        a: [null, 10, 20, null, 30]
    });
    const winOut = df.select($df.col("a").isNull().over(["g1", "g2"]).alias("out"));
    assertDeepEqual(winOut.toDict().out, [true, false, false, true, false], "over multi-column with null keys");
    assertEqual(winOut.schema.out, DataTypeRegistry.Boolean, "over output schema is Boolean");

    assertDeepEqual(
        df.slice(1, 4).select($df.col("a").isNull().over("g1").alias("out")).toDict().out,
        [false, false, true],
        "slice followed by over"
    );

    const dfEmpty = $df.dataFrame({ g: [] as string[], a: [] as (number | null)[] });
    const emptyOut = dfEmpty.select($df.col("a").isNull().over("g").alias("out"));
    assertEqual(emptyOut.height, 0, "0-row over height");
    assertEqual(emptyOut.schema.out, DataTypeRegistry.Boolean, "0-row over schema is Boolean");
});

/** 39. arr.eval() row isolation and falsy/special inner values */
test("39. arr.eval() row isolation and falsy/special inner values", () => {
    const df = $df.dataFrame({
        a: [[1, 2], [null, undefined], [0, "", false, NaN], [null], [1]]
    });
    const res = df.select($df.col("a").arr.eval($df.element().isNull()).alias("out")).toDict().out as boolean[][];
    assertDeepEqual(
        res,
        [[false, false], [true, true], [false, false, false, false], [true], [false]],
        "arr.eval isolates rows and distinguishes falsy/NaN from null/undefined"
    );
});

/** 40. Multiple isNull() expressions in one select(), self-chaining, and non-empty output schema */
test("40. Multiple isNull() expressions in one select(), self-chaining, and non-empty output schema", () => {
    const dfMulti = $df.dataFrame({ a: [1, null, 2], b: [null, null, 3] });
    const multiOut = dfMulti.select(
        $df.col("a").isNull().alias("na"),
        $df.col("b").isNull().alias("nb"),
        $df.col("a")
    );
    assertDeepEqual(multiOut.toDict().na, [false, true, false], "first column independent");
    assertDeepEqual(multiOut.toDict().nb, [true, true, false], "second column independent");
    assertDeepEqual(multiOut.toDict().a, [1, null, 2], "original column unmutated in same select");
    assertEqual(multiOut.schema.na, DataTypeRegistry.Boolean, "na schema is Boolean");
    assertEqual(multiOut.schema.nb, DataTypeRegistry.Boolean, "nb schema is Boolean");

    const chained = $df.dataFrame({ a: [null, 1, undefined] })
        .select($df.col("a").isNull().alias("n"))
        .select($df.col("n").isNull().alias("nn"));
    assertDeepEqual(chained.toDict().nn, [false, false, false], "isNull output never contains null");

    const typedChecks = [
        $df.dataFrame({ a: new Int32Array([1, 2]) }, { a: DataTypeRegistry.Int32 }),
        $df.dataFrame({ a: new Float64Array([1.5, NaN]) }, { a: DataTypeRegistry.Float64 }),
        $df.dataFrame({ a: ["x", null] }),
        $df.dataFrame({ a: [1n, null] }),
        $df.dataFrame({ a: [new Date(0), null] })
    ];
    for (const typedDf of typedChecks) {
        const out = typedDf.select($df.col("a").isNull().alias("out"));
        assertEqual(out.schema.out, DataTypeRegistry.Boolean, "non-empty output schema must be Boolean");
    }
});

/** 41. Cross-DF expression reuse across heterogeneous column types */
test("41. Cross-DF expression reuse across heterogeneous column types", () => {
    const expr = $df.col("a").isNull().alias("out");
    assertDeepEqual($df.dataFrame({ a: new Int32Array([1, 2]) }, { a: DataTypeRegistry.Int32 }).select(expr).toDict().out, [false, false], "reuse on Int32");
    assertDeepEqual($df.dataFrame({ a: new Float64Array([NaN, 0]) }, { a: DataTypeRegistry.Float64 }).select(expr).toDict().out, [false, false], "reuse on Float64");
    assertDeepEqual($df.dataFrame({ a: ["a", null, "b"] }).select(expr).toDict().out, [false, true, false], "reuse on strings");
    assertDeepEqual($df.dataFrame({ a: [null, undefined, 1] }).select(expr).toDict().out, [true, true, false], "reuse on nullable");
    const emptyOut = $df.dataFrame({ a: [] as (number | null)[] }, { a: DataTypeRegistry.Float64 }).select(expr);
    assertEqual(emptyOut.height, 0, "reuse on 0-row DF");
    assertEqual(emptyOut.schema.out, DataTypeRegistry.Boolean, "reuse 0-row schema is Boolean");
});

/** 42. 10,000-row tail-null and 32/64-bit word-boundary checks */
test("42. 10,000-row tail-null and 32/64-bit word-boundary checks", () => {
    const N = 10000;
    const onlyLast: (number | null)[] = new Array(N).fill(1);
    onlyLast[N - 1] = null;
    const resLast = $df.dataFrame({ a: onlyLast }).select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertEqual(resLast.length, N, "10k tail-null length");
    assertEqual(resLast[N - 1], true, "last row is null");
    for (let i = 0; i < N - 1; i++) {
        assertEqual(resLast[i], false, `10k tail-null row ${i}`);
    }

    const wordBoundaries = new Set([0, 31, 32, 63, 64, N - 1]);
    const sparseNulls: (number | null)[] = new Array(N).fill(0);
    for (const idx of wordBoundaries) {
        sparseNulls[idx] = null;
    }
    const resBounds = $df.dataFrame({ a: sparseNulls }).select($df.col("a").isNull().alias("out")).toDict().out as boolean[];
    assertEqual(resBounds.length, N, "10k boundary length");
    for (let i = 0; i < N; i++) {
        assertEqual(resBounds[i], wordBoundaries.has(i), `10k boundary row ${i}`);
    }
});

console.log("All 42 isNull tests passed!");
