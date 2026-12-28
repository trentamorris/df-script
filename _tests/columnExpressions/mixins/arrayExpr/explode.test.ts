import { $df } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/explode.test.ts...");

/** 1. Basic explode with empty array and null */
test("1. Basic explode with empty array and null", () => {
    const df = $df.dataFrame([
        { id: 1, tags: ["apple", "banana"] },
        { id: 2, tags: [] },
        { id: 3, tags: null }
    ]);
    const res = df.select([$df.col("id"), $df.col("tags").arr.explode()]).toDicts() as any[];
    assertDeepEqual(res.length, 4, "row count");
    assertDeepEqual(res.map((r) => r.tags), ["apple", "banana", null, null], "exploded tags");
});

/** 2. emptyAsNull: false drops empty arrays */
test("2. emptyAsNull: false drops empty arrays", () => {
    const df = $df.dataFrame([
        { id: 1, tags: ["a", "b"] },
        { id: 2, tags: [] },
        { id: 3, tags: null }
    ]);
    const res = df.select([$df.col("id"), $df.col("tags").arr.explode({ emptyAsNull: false })]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.tags), ["a", "b", null], "emptyAsNull false");
});

/** 3. keepNulls: false drops null rows */
test("3. keepNulls: false drops null rows", () => {
    const df = $df.dataFrame([
        { id: 1, tags: ["a", "b"] },
        { id: 2, tags: [] },
        { id: 3, tags: null }
    ]);
    const res = df.select([$df.col("id"), $df.col("tags").arr.explode({ keepNulls: false })]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.tags), ["a", "b", null], "keepNulls false");
});

/** 4. Both emptyAsNull: false and keepNulls: false */
test("4. Both emptyAsNull: false and keepNulls: false", () => {
    const df = $df.dataFrame([
        { id: 1, tags: ["a", "b"] },
        { id: 2, tags: [] },
        { id: 3, tags: null }
    ]);
    const res = df.select([
        $df.col("id"),
        $df.col("tags").arr.explode({ emptyAsNull: false, keepNulls: false })
    ]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.tags), ["a", "b"], "both false");
});

/** 5. All empty arrays with emptyAsNull: false yields 0 rows */
test("5. All empty arrays with emptyAsNull: false yields 0 rows", () => {
    const df = $df.dataFrame({ a: [[], []] as number[][] });
    const res = df.select($df.col("a").arr.explode({ emptyAsNull: false })).toDicts() as any[];
    assertDeepEqual(res, [], "all empty dropped");
});

/** 6. All null rows with keepNulls: false yields 0 rows */
test("6. All null rows with keepNulls: false yields 0 rows", () => {
    const df = $df.dataFrame({ a: [null, null] });
    const res = df.select($df.col("a").arr.explode({ keepNulls: false })).toDicts() as any[];
    assertDeepEqual(res, [], "all null dropped");
});

/** 7. Empty DataFrame (0 rows) */
test("7. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.explode()).toDicts() as any[];
    assertDeepEqual(res, [], "empty df");
});

/** 8. Inner arrays containing null values */
test("8. Inner arrays containing null values", () => {
    const df = $df.dataFrame({ a: [[1, null, 2]] });
    const res = df.select($df.col("a").arr.explode()).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [1, null, 2], "inner nulls preserved");
});

/** 9. Single-element arrays */
test("9. Single-element arrays", () => {
    const df = $df.dataFrame({ a: [[10], [20]] });
    const res = df.select($df.col("a").arr.explode()).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [10, 20], "single element arrays");
});

/** 10. Non-array scalar cells kept as single rows */
test("10. Non-array scalar cells kept as single rows", () => {
    const df = $df.dataFrame({ num: [42], str: ["hi"] });
    const res = df.select($df.col("num").arr.explode().alias("n")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.n), [42], "scalar cell kept");
});

/** 11. TypedArrays (Int32Array, empty Int32Array) */
test("11. TypedArrays (Int32Array, empty Int32Array)", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, 2, 3]), new Int32Array([])] });
    const res = df.select($df.col("a").arr.explode()).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [1, 2, 3, null], "int32 explode");
});

/** 12. Nested 2D arrays explode only one level */
test("12. Nested 2D arrays explode only one level", () => {
    const df = $df.dataFrame({ m: [[[1, 2], [3]], [[4]]] });
    const res = df.select($df.col("m").arr.explode()).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.m), [[1, 2], [3], [4]], "nested 2D one level");
});

/** 13. Alias on exploded column */
test("13. Alias on exploded column", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3]] });
    const res = df.select($df.col("a").arr.explode().alias("val")).toDicts() as any[];
    assertDeepEqual(res, [{ val: 1 }, { val: 2 }, { val: 3 }], "aliased explode");
});

/** 14. Default options match { emptyAsNull: true, keepNulls: true } */
test("14. Default options match { emptyAsNull: true, keepNulls: true }", () => {
    const df = $df.dataFrame({ a: [[1], [], null] });
    const r1 = df.select($df.col("a").arr.explode()).toDicts() as any[];
    const r2 = df.select($df.col("a").arr.explode({ emptyAsNull: true, keepNulls: true })).toDicts() as any[];
    assertDeepEqual(r1, r2, "default matches explicit true");
});

/** 15. Row alignment (rowMap) with sibling columns */
test("15. Row alignment (rowMap) with sibling columns", () => {
    const df = $df.dataFrame([
        { id: 1, tags: ["a", "b"] },
        { id: 2, tags: [] },
        { id: 3, tags: null },
        { id: 4, tags: ["c"] }
    ]);
    const resDefault = df.select([$df.col("id"), $df.col("tags").arr.explode()]).toDicts() as any[];
    assertDeepEqual(resDefault.map((r) => r.id), [1, 1, 2, 3, 4], "default id alignment");

    const resDrop = df.select([
        $df.col("id"),
        $df.col("tags").arr.explode({ emptyAsNull: false, keepNulls: false })
    ]).toDicts() as any[];
    assertDeepEqual(resDrop.map((r) => r.id), [1, 1, 4], "dropped id alignment");
});

/** 16. Falsy non-null scalars (0, "", false, NaN) and string cells kept as single rows */
test("16. Falsy non-null scalars (0, \"\", false, NaN) and string cells kept as single rows", () => {
    const df = $df.dataFrame({ z: [0], e: [""], f: [false], s: ["hi"] });
    const res = df.select(
        $df.col("z").arr.explode().alias("z"),
        $df.col("e").arr.explode().alias("e"),
        $df.col("f").arr.explode().alias("f"),
        $df.col("s").arr.explode().alias("s")
    ).toDicts() as any[];
    assertDeepEqual(res, [{ z: 0, e: "", f: false, s: "hi" }], "falsy scalars and string");
});

/** 17. undefined row cells with keepNulls true vs false */
test("17. undefined row cells with keepNulls true vs false", () => {
    const df = $df.dataFrame({ a: [[1], undefined] as any[] });
    const kept = df.select($df.col("a").arr.explode({ keepNulls: true })).toDicts() as any[];
    assertDeepEqual(kept.map((r) => r.a), [1, null], "undefined kept as null");

    const dropped = df.select($df.col("a").arr.explode({ keepNulls: false })).toDicts() as any[];
    assertDeepEqual(dropped.map((r) => r.a), [1], "undefined dropped");
});

/** 18. Inner array containing undefined */
test("18. Inner array containing undefined", () => {
    const df = $df.dataFrame({ a: [[1, undefined, 2]] });
    const res = df.select($df.col("a").arr.explode()).toDicts() as any[];
    assertDeepEqual(res.length, 3, "inner undefined count");
    assertDeepEqual(res[0].a, 1, "index 0");
    assertDeepEqual(res[1].a, null, "index 1 normalized to null");
    assertDeepEqual(res[2].a, 2, "index 2");
});

/** 19. Empty TypedArray with emptyAsNull: false */
test("19. Empty TypedArray with emptyAsNull: false", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, 2]), new Int32Array([])] });
    const res = df.select($df.col("a").arr.explode({ emptyAsNull: false })).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [1, 2], "empty typed array dropped");
});

/** 20. Plain object cell stays as a single unexploded row */
test("20. Plain object cell stays as a single unexploded row", () => {
    const df = $df.dataFrame({ o: [{ k: 1, v: 2 }] });
    const res = df.select($df.col("o").arr.explode()).toDicts() as any[];
    assertDeepEqual(res, [{ o: { k: 1, v: 2 } }], "plain object unexploded");
});

/** 21. keepNulls: false drops row-level nulls but preserves inner nulls */
test("21. keepNulls: false drops row-level nulls but preserves inner nulls", () => {
    const df = $df.dataFrame({ a: [[1, null, 2], null] });
    const res = df.select($df.col("a").arr.explode({ keepNulls: false })).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [1, null, 2], "inner nulls preserved when keepNulls false");
});

/** 22. Multi-column explode with matching lengths */
test("22. Multi-column explode with matching lengths", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3]], b: [["x", "y"], ["z"]] });
    const res = df.select([$df.col("a").arr.explode(), $df.col("b").arr.explode()]).toDicts() as any[];
    assertDeepEqual(res, [{ a: 1, b: "x" }, { a: 2, b: "y" }, { a: 3, b: "z" }], "multi-column explode");
});

/** 23. Explode first, computed sibling second */
test("23. Explode first, computed sibling second", () => {
    const df = $df.dataFrame({ id: [1, 2], tags: [["a", "b"], ["c"]] });
    const res = df.select([$df.col("tags").arr.explode(), $df.col("id").mul(10).alias("id10")]).toDicts() as any[];
    assertDeepEqual(res, [{ tags: "a", id10: 10 }, { tags: "b", id10: 10 }, { tags: "c", id10: 20 }], "sibling order");
});

/** 24. Chaining after explode: .mul(2) and double explode on 2D arrays */
test("24. Chaining after explode: .mul(2) and double explode on 2D arrays", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3]] });
    const mulRes = df.select($df.col("a").arr.explode()).select($df.col("a").mul(2).alias("d")).toDicts() as any[];
    assertDeepEqual(mulRes.map((r) => r.d), [2, 4, 6], "explode + mul");

    const df2d = $df.dataFrame({ m: [[[1, 2], [3]], [[4]]] });
    const dblRes = df2d.select($df.col("m").arr.explode()).select($df.col("m").arr.explode().alias("flat")).toDicts() as any[];
    assertDeepEqual(dblRes.map((r) => r.flat), [1, 2, 3, 4], "double explode");
});

/** 25. TypedArray subarray, BigInt64Array, and Float64Array special numbers */
test("25. TypedArray subarray, BigInt64Array, and Float64Array special numbers", () => {
    const view = new Int32Array([99, 1, 2, 88]).subarray(1, 3); // [1, 2]
    const dfSub = $df.dataFrame({ a: [view] });
    assertDeepEqual((dfSub.select($df.col("a").arr.explode()).toDicts() as any[]).map((r) => r.a), [1, 2], "subarray explode");

    const dfBig = $df.dataFrame({ a: [new BigInt64Array([1n, 2n])] });
    const bigRes = (dfBig.select($df.col("a").arr.explode()).toDicts() as any[]).map((r) => r.a);
    if (bigRes.length !== 2 || bigRes[0] !== 1n || bigRes[1] !== 2n) throw new Error("bigint64 explode failed");

    const dfF64 = $df.dataFrame({ a: [new Float64Array([NaN, -0, Infinity])] });
    const f64Res = dfF64.select($df.col("a").arr.explode()).toDicts() as any[];
    if (!Number.isNaN(f64Res[0].a)) throw new Error("Expected NaN preserved");
    if (!Object.is(f64Res[1].a, -0)) throw new Error("Expected -0 preserved");
    assertDeepEqual(f64Res[2].a, Infinity, "Infinity preserved");
});

/** 26. Sparse array holes explode to null */
test("26. Sparse array holes explode to null", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [1, , 3];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.explode()).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.a), [1, null, 3], "sparse holes");
});

/** 27. df.slice() before .arr.explode() */
test("27. df.slice() before .arr.explode()", () => {
    const df = $df.dataFrame({
        id: [1, 2, 3, 4],
        tags: [["a"], ["b", "c"], ["d"], ["e"]]
    }).slice(1, 3);
    const res = df.select([$df.col("id"), $df.col("tags").arr.explode()]).toDicts() as any[];
    assertDeepEqual(res, [{ id: 2, tags: "b" }, { id: 2, tags: "c" }, { id: 3, tags: "d" }], "slice before explode");
});
