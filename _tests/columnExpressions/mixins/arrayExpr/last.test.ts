import { $df } from "df-script";
import { assertDeepEqual, assertEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/last.test.ts...");

/** 1. Get last element of array */
test("1. Get last element of array", () => {
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: [] },
        { tags: null }
    ]);

    const res = df.select([$df.col("tags").arr.last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, "cherry", "Expected 'cherry'");
    assertEqual(res[1].l, null, "Expected null for empty array");
    assertEqual(res[2].l, null, "Expected null for null array");
});

/** 2. Explicit nullOnOob: true */
test("2. Explicit nullOnOob: true", () => {
    const df = $df.dataFrame({ a: [[10, 20], [], null] });
    const res = df.select([$df.col("a").arr.last(true).alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [20, null, null], "nullOnOob: true returns null for empty and null rows");
});

/** 3. nullOnOob: false throws on empty array */
test("3. nullOnOob: false throws on empty array", () => {
    const df = $df.dataFrame({ a: [[]] });
    let threw = false;
    try {
        df.select([$df.col("a").arr.last(false).alias("l")]);
    } catch (e: any) {
        threw = true;
        assertEqual(e.name, "ComputeError", "Expected ComputeError");
        assertEqual(e.message, "Index -1 is out of bounds for array of length 0", "Expected exact OOB message");
    }
    assertEqual(threw, true, "Expected nullOnOob: false to throw on empty array");
});

/** 4. nullOnOob: false throws on empty TypedArray */
test("4. nullOnOob: false throws on empty TypedArray", () => {
    const df = $df.dataFrame({ a: [new Int32Array([])] });
    let threw = false;
    try {
        df.select([$df.col("a").arr.last(false).alias("l")]);
    } catch (e: any) {
        threw = true;
        assertEqual(e.name, "ComputeError", "Expected ComputeError for empty TypedArray");
    }
    assertEqual(threw, true, "Expected throw on empty TypedArray");
});

/** 5. nullOnOob: false throws on 0-length subarray */
test("5. nullOnOob: false throws on 0-length subarray", () => {
    const base = new Int32Array([1, 2, 3]);
    const emptySub = base.subarray(1, 1);
    const df = $df.dataFrame({ a: [emptySub] });
    let threw = false;
    try {
        df.select([$df.col("a").arr.last(false).alias("l")]);
    } catch (e: any) {
        threw = true;
        assertEqual(e.name, "ComputeError", "Expected ComputeError for 0-length subarray");
    }
    assertEqual(threw, true, "Expected throw on 0-length subarray");
});

/** 6. nullOnOob: false throws on later empty row */
test("6. nullOnOob: false throws on later empty row", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3], []] });
    let threw = false;
    try {
        df.select([$df.col("a").arr.last(false).alias("l")]);
    } catch (e: any) {
        threw = true;
        assertEqual(e.name, "ComputeError", "Expected ComputeError on later empty row");
    }
    assertEqual(threw, true, "Expected throw on later empty row");
});

/** 7. nullOnOob: false returns null for null, undefined, scalar, and trailing-hole sparse rows */
test("7. nullOnOob: false returns null for null, undefined, scalar, and trailing-hole sparse rows", () => {
    const sparseTrailing = [1, 2, ,]; // length 3, index 2 is a hole
    const df = $df.dataFrame({ a: [null, undefined, 42, "str", sparseTrailing] });
    const res = df.select([$df.col("a").arr.last(false).alias("l")]).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.l),
        [null, null, null, null, null],
        "nullOnOob: false returns null for non-arrays and trailing-hole sparse arrays"
    );
});

/** 8. Single-element array */
test("8. Single-element array", () => {
    const df = $df.dataFrame({ a: [[99], ["only"]] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), ["99", "only"], "Single-element array returns its sole element");
});

/** 9. Undefined row and non-array scalars */
test("9. Undefined row and non-array scalars", () => {
    const df = $df.dataFrame({ a: [undefined, 0, 123, "hello", true, { length: 1, 0: "fake" }] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertDeepEqual(
        res.map(r => r.l),
        [null, null, null, null, null, null],
        "Undefined, scalars, and array-like objects return null"
    );
});

/** 10. Sparse arrays (trailing hole vs leading hole) */
test("10. Sparse arrays (trailing hole vs leading hole)", () => {
    const trailingHole = [10, 20, ,]; // length 3
    const leadingHole = [, 10, 20]; // length 3
    const df = $df.dataFrame({ a: [trailingHole, leadingHole] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null, "Trailing hole yields null");
    assertEqual(res[1].l, 20, "Leading hole still returns last valid element");
});

/** 11. Frozen array */
test("11. Frozen array", () => {
    const frozen = Object.freeze([1, 2, 3]);
    const df = $df.dataFrame({ a: [frozen] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 3, "Object.freeze array returns last element");
});

/** 12. Inner null and undefined as last element */
test("12. Inner null and undefined as last element", () => {
    const df = $df.dataFrame({ a: [[1, null], [2, undefined]] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, null, "Inner null returns null");
    assertEqual(res[1].l, null, "Inner undefined coalesces to null");
});

/** 13. Falsy last values (0, -0, "", false, 0n) */
test("13. Falsy last values (0, -0, \"\", false, 0n)", () => {
    const df = $df.dataFrame({
        a: [[1, 0], [1, -0], ["a", ""], [true, false], [1n, 0n]]
    });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, "0", "Preserves 0");
    assertEqual(res[1].l, "0", "Preserves -0");
    assertEqual(res[2].l, "", "Preserves empty string");
    assertEqual(res[3].l, "false", "Preserves false");
    assertEqual(res[4].l, "0", "Preserves 0n");
});

/** 14. NaN, Infinity, -Infinity */
test("14. NaN, Infinity, -Infinity", () => {
    const df = $df.dataFrame({ a: [[1, NaN], [1, Infinity], [1, -Infinity]] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertEqual(Number.isNaN(res[0].l), true, "Preserves NaN");
    assertEqual(res[1].l, Infinity, "Preserves Infinity");
    assertEqual(res[2].l, -Infinity, "Preserves -Infinity");
});

/** 15. Date elements */
test("15. Date elements", () => {
    const d1 = new Date("2025-01-01T00:00:00Z");
    const d2 = new Date("2026-06-15T12:30:00Z");
    const df = $df.dataFrame({ a: [[d1, d2]] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l instanceof Date, true, "Preserves Date instance");
    assertEqual(res[0].l.getTime(), d2.getTime(), "Preserves Date timestamp");
});

/** 16. Emoji, unicode, and null bytes */
test("16. Emoji, unicode, and null bytes", () => {
    const df = $df.dataFrame({ a: [["a", "🚀"], ["b", "日本語"], ["c", "x\0y"]] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), ["🚀", "日本語", "x\0y"], "Preserves emoji, unicode, and null bytes");
});

/** 17. Nested 2D arrays and structs/objects */
test("17. Nested 2D arrays and structs/objects", () => {
    const df = $df.dataFrame({
        nested: [[[1, 2], [3, 4]], [[5]]],
        objs: [[{ id: 1 }, { id: 2 }], [{ id: 3 }]]
    });
    const res = df.select([
        $df.col("nested").arr.last().alias("lastNested"),
        $df.col("objs").arr.last().alias("lastObj")
    ]).toDicts() as any[];
    assertDeepEqual(res[0].lastNested, [3, 4], "Returns last inner array");
    assertDeepEqual(res[1].lastNested, [5], "Returns single inner array");
    assertDeepEqual(res[0].lastObj, { id: 2 }, "Returns last struct/object");
    assertDeepEqual(res[1].lastObj, { id: 3 }, "Returns single struct/object");
});

/** 18. TypedArrays (Int32Array, Float64Array, BigInt64Array, BigUint64Array, subarray with byteOffset, empty) */
test("18. TypedArrays (Int32Array, Float64Array, BigInt64Array, BigUint64Array, subarray with byteOffset, empty)", () => {
    const base = new Int32Array([10, 20, 30, 40, 50]);
    const sub = base.subarray(1, 4); // [20, 30, 40], non-zero byteOffset
    const df = $df.dataFrame({
        i32: [new Int32Array([1, 2, 3]), new Int32Array([])],
        f64: [new Float64Array([1.5, 2.5]), new Float64Array([])],
        bi64: [new BigInt64Array([-10n, 20n]), new BigInt64Array([])],
        bu64: [new BigUint64Array([10n, 30n]), new BigUint64Array([])],
        sub: [sub, base.subarray(2, 2)]
    });
    const res = df.select([
        $df.col("i32").arr.last().alias("i32"),
        $df.col("f64").arr.last().alias("f64"),
        $df.col("bi64").arr.last().alias("bi64"),
        $df.col("bu64").arr.last().alias("bu64"),
        $df.col("sub").arr.last().alias("sub")
    ]).toDicts() as any[];
    assertDeepEqual(res[0], { i32: 3, f64: 2.5, bi64: 20n, bu64: 30n, sub: 40 }, "TypedArray last elements");
    assertDeepEqual(res[1], { i32: null, f64: null, bi64: null, bu64: null, sub: null }, "Empty TypedArrays return null");
});

/** 19. 0-row DataFrame */
test("19. 0-row DataFrame", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts();
    assertDeepEqual(res, [], "0-row DataFrame returns empty result");
});

/** 20. All-null and all-empty columns */
test("20. All-null and all-empty columns", () => {
    const df = $df.dataFrame({
        allNull: [null, null, null],
        allEmpty: [[], [], []]
    });
    const res = df.select([
        $df.col("allNull").arr.last().alias("n"),
        $df.col("allEmpty").arr.last().alias("e")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.n), [null, null, null], "All-null column returns all nulls");
    assertDeepEqual(res.map(r => r.e), [null, null, null], "All-empty column returns all nulls");
});

/** 21. df.slice() */
test("21. df.slice()", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4], [5, 6], [7, 8]] });
    const res = df.slice(1, 3).select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.l), [4, 6], "Works correctly after df.slice()");
});

/** 22. Default column name without alias */
test("22. Default column name without alias", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4]] });
    const res = df.select([$df.col("a").arr.last()]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.a), [2, 4], "Retains original column name without alias");
});

/** 23. Chaining and double .last() */
test("23. Chaining and double .last()", () => {
    const df = $df.dataFrame({
        a: [[[1, 2], [3, 4]], [[5, 6], [7, 8, 9]]]
    });
    const res = df.select([
        $df.col("a").arr.last().arr.last().alias("ll")
    ]).toDicts() as any[];
    assertDeepEqual(res.map(r => r.ll), [4, 9], "Double .arr.last() extracts last element of last sub-array");
});

/** 24. withColumns() with arr.last() */
test("24. withColumns() with arr.last()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 10], [2, 20], [3, 10]]
    });
    const withCol = df.withColumns($df.col("a").arr.last().alias("lastVal")).toDicts() as any[];
    assertDeepEqual(withCol.map(r => r.lastVal), [10, 20, 10], "withColumns adds last column");
});

/** 24b. filter() with arr.last() */
test("24b. filter() with arr.last()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 10], [2, 20], [3, 10]]
    });
    const filtered = df.filter($df.col("a").arr.last().eq(10)).toDicts() as any[];
    assertEqual(filtered.length, 2, "filter using arr.last() keeps matching rows");
});

/** 24c. groupBy().agg() with arr.last() */
test("24c. groupBy().agg() with arr.last()", () => {
    const df = $df.dataFrame({
        g: ["x", "x", "y"],
        a: [[1, 10], [2, 20], [3, 10]]
    });
    const grouped = df
        .withColumns($df.col("a").arr.last().alias("lastVal"))
        .groupBy("g")
        .agg($df.col("lastVal").sum().alias("sumLast"))
        .sort({ by: "g" })
        .toDicts() as any[];
    assertDeepEqual(grouped, [{ g: "x", sumLast: 30 }, { g: "y", sumLast: 10 }], "groupBy aggregation on arr.last()");
});

/** 25. Large 100k+ element array */
test("25. Large 100k+ element array", () => {
    const big = Array.from({ length: 100_005 }, (_, i) => i);
    const df = $df.dataFrame({ a: [big] });
    const res = df.select([$df.col("a").arr.last().alias("l")]).toDicts() as any[];
    assertEqual(res[0].l, 100_004, "Handles 100k+ element array");
});

/** 26. last(undefined) falls back to default nullOnOob: true */
test("26. last(undefined) falls back to default nullOnOob: true", () => {
    const df = $df.dataFrame({ a: [[1, 2], [], null] });
    const res = df.select($df.col("a").arr.last(undefined).alias("l")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.l), [2, null, null], "last(undefined) defaults to nullOnOob: true");
});

/** 27. BigUint64Array above MAX_SAFE_INTEGER */
test("27. BigUint64Array above MAX_SAFE_INTEGER", () => {
    const maxU64 = 18446744073709551615n;
    const df = $df.dataFrame({ a: [new BigUint64Array([0n, maxU64])] });
    const res = df.select($df.col("a").arr.last().alias("l")).toDicts() as any[];
    if (res[0].l !== maxU64) throw new Error("Expected max uint64 bigint");
});

/** 28. nullOnOob: false on 0-row DataFrame returns [] */
test("28. nullOnOob: false on 0-row DataFrame returns []", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.last(false).alias("l")).toDicts() as any[];
    assertDeepEqual(res, [], "0-row DataFrame with nullOnOob: false");
});

/** 29. Direct groupBy().agg() and chaining before/after .arr.last() */
test("29. Direct groupBy().agg() and chaining before/after .arr.last()", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], a: [[1, 10, -2], [2, 20], [3, 5]] });
    const grouped = df.groupBy("g").agg(
        $df.col("a").arr.last().sum().alias("sum_last")
    ).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grouped, [{ g: "x", sum_last: 18 }, { g: "y", sum_last: 5 }], "direct groupBy agg");

    const chained = df.select(
        $df.col("a").arr.filter($df.element().gt(0)).arr.last().mul(2).alias("c")
    ).toDicts() as any[];
    assertDeepEqual(chained.map((r) => r.c), [20, 40, 10], "filter + last + mul");
});

/** 30. Immutability of source array */
test("30. Immutability of source array", () => {
    const orig = [1, 2, 3];
    const df = $df.dataFrame({ a: [orig] });
    const res = df.select($df.col("a").arr.last().alias("l")).toDicts() as any[];
    orig.push(99);
    assertEqual(res[0].l, 3, "mutating source after select does not affect result");
});
