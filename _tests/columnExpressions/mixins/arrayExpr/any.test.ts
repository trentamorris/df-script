import { $df } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/any.test.ts...");

/** 1. Basic boolean arrays */
test("1. Basic boolean arrays", () => {
    const df = $df.dataFrame({ b: [[false, false, true], [false, false], [true, true]] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false, true], "basic any");
});

/** 2. Empty array returns false */
test("2. Empty array returns false", () => {
    const df = $df.dataFrame({ b: [[]] as boolean[][] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "empty array any");
});

/** 3. Null row cell returns null */
test("3. Null row cell returns null", () => {
    const df = $df.dataFrame({ b: [null] as any[] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, null, "null row");
});

/** 4. Undefined row cell returns null */
test("4. Undefined row cell returns null", () => {
    const df = $df.dataFrame({ b: [undefined] as any[] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, null, "undefined row");
});

/** 5. All-null inner array returns false */
test("5. All-null inner array returns false", () => {
    const df = $df.dataFrame({ b: [[null, null]] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-null inner");
});

/** 6. All-undefined inner array returns false */
test("6. All-undefined inner array returns false", () => {
    const df = $df.dataFrame({ b: [[undefined, undefined]] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-undefined inner");
});

/** 7. Mixed true/false/null inner arrays (JS truthiness) */
test("7. Mixed true/false/null inner arrays (JS truthiness)", () => {
    const df = $df.dataFrame({ b: [[true, null], [false, null], [null, true], [null, false]] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false, true, false], "mixed null any");
});

/** 8. Non-array cell values return null */
test("8. Non-array cell values return null", () => {
    const df = $df.dataFrame({ num0: [0], num1: [1], str: ["true"], emptyStr: [""], bool: [true], obj: [{}], nan: [NaN] });
    const res = df.select(
        $df.col("num0").arr.any().alias("num0"),
        $df.col("num1").arr.any().alias("num1"),
        $df.col("str").arr.any().alias("str"),
        $df.col("emptyStr").arr.any().alias("emptyStr"),
        $df.col("bool").arr.any().alias("bool"),
        $df.col("obj").arr.any().alias("obj"),
        $df.col("nan").arr.any().alias("nan")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { num0: null, num1: null, str: null, emptyStr: null, bool: null, obj: null, nan: null }, "non-array cells");
});

/** 9. JS falsy elements return false */
test("9. JS falsy elements return false", () => {
    const df = $df.dataFrame({ zero: [[0]], emptyStr: [[""]], nan: [[NaN]], negZero: [[-0]], bigZero: [[0n]], nul: [[null]], undef: [[undefined]] });
    const res = df.select(
        $df.col("zero").arr.any().alias("zero"),
        $df.col("emptyStr").arr.any().alias("emptyStr"),
        $df.col("nan").arr.any().alias("nan"),
        $df.col("negZero").arr.any().alias("negZero"),
        $df.col("bigZero").arr.any().alias("bigZero"),
        $df.col("nul").arr.any().alias("nul"),
        $df.col("undef").arr.any().alias("undef")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { zero: false, emptyStr: false, nan: false, negZero: false, bigZero: false, nul: false, undef: false }, "falsy any");
});

/** 10. JS truthy elements return true */
test("10. JS truthy elements return true", () => {
    const df = $df.dataFrame({ one: [[1]], str: [["x"]], space: [[" "]], falseStr: [["false"]], obj: [[{}]], arr: [[[]]], inf: [[Infinity]] });
    const res = df.select(
        $df.col("one").arr.any().alias("one"),
        $df.col("str").arr.any().alias("str"),
        $df.col("space").arr.any().alias("space"),
        $df.col("falseStr").arr.any().alias("falseStr"),
        $df.col("obj").arr.any().alias("obj"),
        $df.col("arr").arr.any().alias("arr"),
        $df.col("inf").arr.any().alias("inf")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { one: true, str: true, space: true, falseStr: true, obj: true, arr: true, inf: true }, "truthy any");
});

/** 11. Single-element arrays */
test("11. Single-element arrays", () => {
    const df = $df.dataFrame({ t: [[true]], f: [[false]], nl: [[null]], z: [[0]], o: [[1]] });
    const res = df.select(
        $df.col("t").arr.any().alias("t"),
        $df.col("f").arr.any().alias("f"),
        $df.col("nl").arr.any().alias("nl"),
        $df.col("z").arr.any().alias("z"),
        $df.col("o").arr.any().alias("o")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { t: true, f: false, nl: false, z: false, o: true }, "single element any");
});

/** 12. Sparse array with hole returns true if another element is truthy */
test("12. Sparse array with hole returns true if another element is truthy", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [true, , true];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, true, "sparse with hole");
});

/** 13. All-hole sparse array returns false */
test("13. All-hole sparse array returns false", () => {
    const df = $df.dataFrame({ a: [new Array(3)] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-hole array");
});

/** 14. Int32Array and empty Int32Array */
test("14. Int32Array and empty Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([0, 0, 0]), new Int32Array([0, 1, 0]), new Int32Array([])] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true, false], "int32 any");
});

/** 15. Float64Array with NaN */
test("15. Float64Array with NaN", () => {
    const df = $df.dataFrame({ a: [new Float64Array([0, NaN]), new Float64Array([0, 1.5])] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true], "float64 any");
});

/** 16. Chaining with .not() */
test("16. Chaining with .not()", () => {
    const df = $df.dataFrame({ a: [[true, false], [false, false]] });
    const res = df.select($df.col("a").arr.any().not().alias("neg")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.neg), [false, true], "negated any");
});

/** 17. Chaining after .arr.slice() */
test("17. Chaining after .arr.slice()", () => {
    const df = $df.dataFrame({ a: [[true, false], [false, false]] });
    const res = df.select($df.col("a").arr.slice(1, 1).arr.any().alias("second_any")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.second_any), [false, false], "sliced any");
});

/** 18. df.filter() context */
test("18. df.filter() context", () => {
    const df = $df.dataFrame({ b: [[false, true], [false, false], [false, false]] });
    const filtered = df.filter($df.col("b").arr.any()).toDicts() as any[];
    assertDeepEqual(filtered.length, 1, "filter count");
    assertDeepEqual(filtered[0].b, [false, true], "filter row");
});

/** 19. df.groupBy().agg() context */
test("19. df.groupBy().agg() context", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], b: [[false, true], [false, false], [false, false]] });
    const grouped = df.groupBy("g").agg($df.col("b").arr.any().any().alias("any_any")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grouped, [{ g: "x", any_any: true }, { g: "y", any_any: false }], "groupBy agg");
});

/** 20. Large array (100,000 elements) */
test("20. Large array (100,000 elements)", () => {
    const N = 100_000;
    const allFalse = new Array<boolean>(N).fill(false);
    const firstTrue = new Array<boolean>(N).fill(false);
    firstTrue[0] = true;
    const df = $df.dataFrame({ b: [allFalse, firstTrue] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true], "large array any");
});

/** 21. Empty DataFrame (0 rows) */
test("21. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ b: [] as boolean[][] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res, [], "empty df");
});

/** 22. Off-by-one: deciding true at last index (N - 1) */
test("22. Off-by-one: deciding true at last index (N - 1)", () => {
    const N = 1000;
    const lastTrue = new Array<boolean>(N).fill(false);
    lastTrue[N - 1] = true;
    const df = $df.dataFrame({ b: [lastTrue] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, true, "last index true");
});

/** 23. Mixed-shape single column */
test("23. Mixed-shape single column", () => {
    const df = $df.dataFrame({ b: [[false, false], [], null, undefined, [false, true]] as any[] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, false, null, null, true], "mixed-shape any");
});

/** 24. Sparse array traversing holes before finding result */
test("24. Sparse array traversing holes before finding result", () => {
    // eslint-disable-next-line no-sparse-arrays
    const falseHole = [false, , false];
    // eslint-disable-next-line no-sparse-arrays
    const holeThenTrue = [, , true];
    const df = $df.dataFrame({ a: [falseHole, holeThenTrue] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true], "sparse hole traversal");
});

/** 25. df.filter() with null and empty array rows */
test("25. df.filter() with null and empty array rows", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4], b: [[false, true], [], null, [false, false]] });
    const filtered = df.filter($df.col("b").arr.any()).toDicts() as any[];
    assertDeepEqual(filtered.map((r) => r.id), [1], "filter keeps only any-true");
});

/** 26. Composition: .arr.eval(gt(0)).arr.any() */
test("26. Composition: .arr.eval(gt(0)).arr.any()", () => {
    const df = $df.dataFrame({ nums: [[-1, -2], [-1, 2], []] });
    const res = df.select(
        $df.col("nums").arr.eval($df.element().gt(0)).arr.any().alias("any_pos")
    ).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.any_pos), [false, true, false], "eval + any");
});

/** 27. Nested 2D .arr.eval(element().arr.any()) */
test("27. Nested 2D .arr.eval(element().arr.any())", () => {
    const df = $df.dataFrame({ m: [[[false, true], [false, false], []], null] });
    const res = df.select(
        $df.col("m").arr.eval($df.element().arr.any()).alias("inner_any")
    ).toDicts() as any[];
    assertDeepEqual(res[0].inner_any, [true, false, false], "nested 2D any");
    assertDeepEqual(res[1].inner_any, null, "nested null row");
});

/** 28. BigInt64Array (0n vs 1n) */
test("28. BigInt64Array (0n vs 1n)", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([0n, 0n]), new BigInt64Array([0n, 1n]), new BigInt64Array([])] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true, false], "bigint64 any");
});

/** 29. Null inner array inside 2D array */
test("29. Null inner array inside 2D array", () => {
    const df = $df.dataFrame({ m: [[[false, true], null, []]] });
    const res = df.select($df.col("m").arr.eval($df.element().arr.any()).alias("inner_any")).toDicts() as any[];
    assertDeepEqual(res[0].inner_any, [true, null, false], "null inner 2D any");
});

/** 30. Default column naming without .alias() */
test("30. Default column naming without .alias()", () => {
    const df = $df.dataFrame({ b: [[false, true], [false, false]] });
    const res = df.select($df.col("b").arr.any()).toDicts() as any[];
    assertDeepEqual(res, [{ b: true }, { b: false }], "default col name");
});
