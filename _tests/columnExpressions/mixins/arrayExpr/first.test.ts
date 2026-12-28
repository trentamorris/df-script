import { $df } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/first.test.ts...");

/** 1. Get first element of string array, empty array, and null row */
test("1. Get first element of string array, empty array, and null row", () => {
    const df = $df.dataFrame([
        { tags: ["apple", "banana", "cherry"] },
        { tags: [] },
        { tags: null }
    ]);
    const res = df.select([$df.col("tags").arr.first().alias("f")]).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), ["apple", null, null], "basic first");
});

/** 2. nullOnOob: false throws on empty array */
test("2. nullOnOob: false throws on empty array", () => {
    const df = $df.dataFrame({ a: [[]] as number[][] });
    let threw = false;
    try {
        df.select($df.col("a").arr.first(false).alias("f")).toDicts();
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected out-of-bounds error for empty array with nullOnOob: false");
});

/** 3. Single-element array */
test("3. Single-element array", () => {
    const df = $df.dataFrame({ a: [["only"]] });
    const res = df.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    assertDeepEqual(res[0].f, "only", "single element");
});

/** 4. Falsy first elements (0, false, "") preserved */
test("4. Falsy first elements (0, false, \"\") preserved", () => {
    const df = $df.dataFrame({
        z: [[0, 1]],
        b: [[false, true]],
        s: [["", "a"]]
    });
    const res = df.select(
        $df.col("z").arr.first().alias("z"),
        $df.col("b").arr.first().alias("b"),
        $df.col("s").arr.first().alias("s")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { z: 0, b: false, s: "" }, "falsy first elements");
});

/** 5. Null and undefined first elements */
test("5. Null and undefined first elements", () => {
    const df = $df.dataFrame({ n: [[null, "a"]], u: [[undefined, "a"]] });
    const res = df.select(
        $df.col("n").arr.first().alias("n"),
        $df.col("u").arr.first().alias("u")
    ).toDicts() as any[];
    assertDeepEqual(res[0].n, null, "null first element");
    assertDeepEqual(res[0].u, null, "undefined first element");
});

/** 6. Object and nested array first elements */
test("6. Object and nested array first elements", () => {
    const df = $df.dataFrame({
        objs: [[{ id: 1 }, { id: 2 }]],
        nested: [[[10, 20], [30]]]
    });
    const res = df.select(
        $df.col("objs").arr.first().alias("o"),
        $df.col("nested").arr.first().alias("n")
    ).toDicts() as any[];
    assertDeepEqual(res[0].o, { id: 1 }, "object first");
    assertDeepEqual(res[0].n, [10, 20], "nested array first");
});

/** 7. TypedArray (Int32Array and subarray with non-zero byteOffset) */
test("7. TypedArray (Int32Array and subarray with non-zero byteOffset)", () => {
    const view = new Int32Array([99, 10, 20, 88]).subarray(1, 3); // [10, 20]
    const df = $df.dataFrame({ a: [new Int32Array([1, 2]), view, new Int32Array([])] });
    const res = df.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [1, 10, null], "typed array first");
});

/** 8. Special numbers: NaN, -0, Infinity */
test("8. Special numbers: NaN, -0, Infinity", () => {
    const df = $df.dataFrame({ a: [[NaN, 1]], b: [[-0, 1]], c: [[-Infinity, 0]] });
    const res = df.select(
        $df.col("a").arr.first().alias("a"),
        $df.col("b").arr.first().alias("b"),
        $df.col("c").arr.first().alias("c")
    ).toDicts() as any[];
    if (!Number.isNaN(res[0].a)) throw new Error("Expected NaN preserved");
    if (res[0].b !== 0) throw new Error("Expected 0 for -0");
    assertDeepEqual(res[0].c, -Infinity, "-Infinity preserved");
});

/** 9. Non-array and undefined row cells return null */
test("9. Non-array and undefined row cells return null", () => {
    const df = $df.dataFrame({ num: [42], str: ["hi"], obj: [{}], undef: [undefined] as any[] });
    const res = df.select(
        $df.col("num").arr.first().alias("num"),
        $df.col("str").arr.first().alias("str"),
        $df.col("obj").arr.first().alias("obj"),
        $df.col("undef").arr.first().alias("undef")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { num: null, str: null, obj: null, undef: null }, "non-array cells");
});

/** 10. BigInt64Array */
test("10. BigInt64Array", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([42n, 99n])] });
    const res = df.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    if (res[0].f !== 42n) throw new Error("Expected 42n");
});

/** 11. Sparse array leading hole */
test("11. Sparse array leading hole", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [, 1, 2];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    assertDeepEqual(res[0].f, null, "leading hole");
});

/** 12. Empty DataFrame (0 rows) */
test("12. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    assertDeepEqual(res, [], "empty df");
});

/** 13. Explicit first(true) matches default first() */
test("13. Explicit first(true) matches default first()", () => {
    const df = $df.dataFrame({ a: [[1, 2], [], null] });
    const r1 = df.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    const r2 = df.select($df.col("a").arr.first(true).alias("f")).toDicts() as any[];
    assertDeepEqual(r1, r2, "explicit true matches default");
});

/** 14. first(false) on null/undefined rows and scalar cells returns null without throwing */
test("14. first(false) on null/undefined rows and scalar cells returns null without throwing", () => {
    const df = $df.dataFrame({ a: [null, undefined] as any[], num: [42, 7] });
    const res = df.select(
        $df.col("a").arr.first(false).alias("a"),
        $df.col("num").arr.first(false).alias("num")
    ).toDicts() as any[];
    assertDeepEqual(res, [{ a: null, num: null }, { a: null, num: null }], "first(false) non-arrays");
});

/** 15. first(false) throws on empty TypedArray and empty subarray */
test("15. first(false) throws on empty TypedArray and empty subarray", () => {
    const emptyTa = new Int32Array([]);
    const emptyView = new Int32Array([1, 2, 3]).subarray(2, 2);
    for (const arr of [emptyTa, emptyView]) {
        const df = $df.dataFrame({ a: [arr] });
        let threw = false;
        try {
            df.select($df.col("a").arr.first(false).alias("f")).toDicts();
        } catch {
            threw = true;
        }
        if (!threw) throw new Error("Expected throw on empty TypedArray/subarray with first(false)");
    }
});

/** 16. first(false) on [[null, 1]], [[undefined, 1]], and sparse [, 1] returns null */
test("16. first(false) on [[null, 1]], [[undefined, 1]], and sparse [, 1] returns null", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [, 1];
    const df = $df.dataFrame({ a: [[null, 1], [undefined, 1], sparse] });
    const res = df.select($df.col("a").arr.first(false).alias("f")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.f), [null, null, null], "first(false) existing null/hole");
});

/** 17. first(false) on mixed rows throws on later empty row */
test("17. first(false) on mixed rows throws on later empty row", () => {
    const df = $df.dataFrame({ a: [[1, 2], []] });
    let threw = false;
    try {
        df.select($df.col("a").arr.first(false).alias("f")).toDicts();
    } catch {
        threw = true;
    }
    if (!threw) throw new Error("Expected throw on row 1 empty array");
});

/** 18. first(false) on 0-row DataFrame returns [] */
test("18. first(false) on 0-row DataFrame returns []", () => {
    const df = $df.dataFrame({ a: [] as number[][] });
    const res = df.select($df.col("a").arr.first(false).alias("f")).toDicts() as any[];
    assertDeepEqual(res, [], "first(false) empty df");
});

/** 19. BigUint64Array above MAX_SAFE_INTEGER */
test("19. BigUint64Array above MAX_SAFE_INTEGER", () => {
    const df = $df.dataFrame({ a: [new BigUint64Array([18446744073709551615n, 0n])] });
    const res = df.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    if (res[0].f !== 18446744073709551615n) throw new Error("Expected max uint64 bigint");
});

/** 20. Float64Array / Float32Array subarray with non-zero byteOffset */
test("20. Float64Array / Float32Array subarray with non-zero byteOffset", () => {
    const f64View = new Float64Array([99, 1.5, NaN]).subarray(1, 3);
    const f32View = new Float32Array([99, -2.5, 3.5]).subarray(1, 3);
    const df = $df.dataFrame({ f64: [f64View], f32: [f32View] });
    const res = df.select(
        $df.col("f64").arr.first().alias("f64"),
        $df.col("f32").arr.first().alias("f32")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { f64: 1.5, f32: -2.5 }, "float subarray first");
});

/** 21. Array-like plain object returns null */
test("21. Array-like plain object returns null", () => {
    const df = $df.dataFrame({ a: [{ 0: "trap", length: 1 }] });
    const res = df.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    assertDeepEqual(res[0].f, null, "array-like plain object");
});

/** 22. Date, emoji, null byte, and frozen array first elements */
test("22. Date, emoji, null byte, and frozen array first elements", () => {
    const dt = new Date(0);
    const frozen = Object.freeze([7, 8, 9]);
    const df = $df.dataFrame({
        d: [[dt, new Date(1000)]],
        e: [["🚀", "a"]],
        nb: [["\0", "x"]],
        fr: [frozen]
    });
    const res = df.select(
        $df.col("d").arr.first().alias("d"),
        $df.col("e").arr.first().alias("e"),
        $df.col("nb").arr.first().alias("nb"),
        $df.col("fr").arr.first().alias("fr")
    ).toDicts() as any[];
    if (!(res[0].d instanceof Date) || res[0].d.getTime() !== 0) throw new Error("Expected Date(0)");
    assertDeepEqual(res[0].e, "🚀", "emoji first");
    assertDeepEqual(res[0].nb, "\0", "null byte first");
    assertDeepEqual(res[0].fr, 7, "frozen first");
});

/** 23. All-null and all-empty columns */
test("23. All-null and all-empty columns", () => {
    const df = $df.dataFrame({ nul: [null, null], emp: [[], []] as number[][] });
    const res = df.select(
        $df.col("nul").arr.first().alias("nul"),
        $df.col("emp").arr.first().alias("emp")
    ).toDicts() as any[];
    assertDeepEqual(res, [{ nul: null, emp: null }, { nul: null, emp: null }], "all-null and all-empty");
});

/** 24. Default column name without .alias() */
test("24. Default column name without .alias()", () => {
    const df = $df.dataFrame({ a: [[1, 2], [3, 4]] });
    const res = df.select($df.col("a").arr.first()).toDicts() as any[];
    assertDeepEqual(res, [{ a: 1 }, { a: 3 }], "default col name");
});

/** 25. Chaining before and after .arr.first() & 2D double .first() */
test("25. Chaining before and after .arr.first() & 2D double .first()", () => {
    const df = $df.dataFrame({ a: [[3, -1, 2], [-5, 4]] });
    const res = df.select(
        $df.col("a").arr.filter($df.element().gt(0)).arr.sort().arr.first().mul(10).alias("chain")
    ).toDicts() as any[];
    assertDeepEqual(res[0].chain, 20, "row 0 chain");
    assertDeepEqual(res[1].chain, 40, "row 1 chain");

    const dfM = $df.dataFrame({ m: [[[10, 20]], [[]], [null]] });
    const mRes = dfM.select($df.col("m").arr.first().arr.first().alias("dbl_first")).toDicts() as any[];
    assertDeepEqual(mRes.map((r) => r.dbl_first), [10, null, null], "double first");
});

/** 26. Sliced DataFrame and large array (100,000 elements) */
test("26. Sliced DataFrame and large array (100,000 elements)", () => {
    const dfSlice = $df.dataFrame({ a: [[1], [2], [3], [4]] }).slice(1, 3);
    const sRes = dfSlice.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    assertDeepEqual(sRes.map((r) => r.f), [2, 3], "sliced first");

    const big = new Array<number>(100_000).fill(0);
    big[0] = 77;
    const dfBig = $df.dataFrame({ a: [big] });
    const bRes = dfBig.select($df.col("a").arr.first().alias("f")).toDicts() as any[];
    assertDeepEqual(bRes[0].f, 77, "large array first");
});
