import { $df } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";

console.log("Running columnExpressions/mixins/arrayExpr/all.test.ts...");

/** 1. Basic boolean arrays */
test("1. Basic boolean arrays", () => {
    const df = $df.dataFrame({ b: [[true, true, true], [true, false, true], [false, false]] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false, false], "basic all");
});

/** 2. Empty array returns true (vacuous truth) */
test("2. Empty array returns true (vacuous truth)", () => {
    const df = $df.dataFrame({ b: [[]] as boolean[][] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, true, "empty array all");
});

/** 3. Null row cell returns null */
test("3. Null row cell returns null", () => {
    const df = $df.dataFrame({ b: [null] as any[] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, null, "null row");
});

/** 4. Undefined row cell returns null */
test("4. Undefined row cell returns null", () => {
    const df = $df.dataFrame({ b: [undefined] as any[] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, null, "undefined row");
});

/** 5. All-null inner array returns false */
test("5. All-null inner array returns false", () => {
    const df = $df.dataFrame({ b: [[null, null]] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-null inner");
});

/** 6. All-undefined inner array returns false */
test("6. All-undefined inner array returns false", () => {
    const df = $df.dataFrame({ b: [[undefined, undefined]] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-undefined inner");
});

/** 7. Mixed true/false/null inner arrays (JS truthiness) */
test("7. Mixed true/false/null inner arrays (JS truthiness)", () => {
    const df = $df.dataFrame({ b: [[true, null], [false, null], [null, true], [null, false]] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, false, false, false], "mixed null all");
});

/** 8. Non-array cell values return null */
test("8. Non-array cell values return null", () => {
    const df = $df.dataFrame({ num0: [0], num1: [1], str: ["true"], emptyStr: [""], bool: [true], obj: [{}], nan: [NaN] });
    const res = df.select(
        $df.col("num0").arr.all().alias("num0"),
        $df.col("num1").arr.all().alias("num1"),
        $df.col("str").arr.all().alias("str"),
        $df.col("emptyStr").arr.all().alias("emptyStr"),
        $df.col("bool").arr.all().alias("bool"),
        $df.col("obj").arr.all().alias("obj"),
        $df.col("nan").arr.all().alias("nan")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { num0: null, num1: null, str: null, emptyStr: null, bool: null, obj: null, nan: null }, "non-array cells");
});

/** 9. JS falsy elements return false */
test("9. JS falsy elements return false", () => {
    const df = $df.dataFrame({ zero: [[0]], emptyStr: [[""]], nan: [[NaN]], negZero: [[-0]], bigZero: [[0n]], nul: [[null]], undef: [[undefined]] });
    const res = df.select(
        $df.col("zero").arr.all().alias("zero"),
        $df.col("emptyStr").arr.all().alias("emptyStr"),
        $df.col("nan").arr.all().alias("nan"),
        $df.col("negZero").arr.all().alias("negZero"),
        $df.col("bigZero").arr.all().alias("bigZero"),
        $df.col("nul").arr.all().alias("nul"),
        $df.col("undef").arr.all().alias("undef")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { zero: false, emptyStr: false, nan: false, negZero: false, bigZero: false, nul: false, undef: false }, "falsy all");
});

/** 10. JS truthy elements return true */
test("10. JS truthy elements return true", () => {
    const df = $df.dataFrame({ one: [[1]], str: [["x"]], space: [[" "]], falseStr: [["false"]], obj: [[{}]], arr: [[[]]], inf: [[Infinity]] });
    const res = df.select(
        $df.col("one").arr.all().alias("one"),
        $df.col("str").arr.all().alias("str"),
        $df.col("space").arr.all().alias("space"),
        $df.col("falseStr").arr.all().alias("falseStr"),
        $df.col("obj").arr.all().alias("obj"),
        $df.col("arr").arr.all().alias("arr"),
        $df.col("inf").arr.all().alias("inf")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { one: true, str: true, space: true, falseStr: true, obj: true, arr: true, inf: true }, "truthy all");
});

/** 11. Single-element arrays */
test("11. Single-element arrays", () => {
    const df = $df.dataFrame({ t: [[true]], f: [[false]], nl: [[null]], z: [[0]], o: [[1]] });
    const res = df.select(
        $df.col("t").arr.all().alias("t"),
        $df.col("f").arr.all().alias("f"),
        $df.col("nl").arr.all().alias("nl"),
        $df.col("z").arr.all().alias("z"),
        $df.col("o").arr.all().alias("o")
    ).toDicts() as any[];
    assertDeepEqual(res[0], { t: true, f: false, nl: false, z: false, o: true }, "single element all");
});

/** 12. Sparse array with hole returns false */
test("12. Sparse array with hole returns false", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [true, , true];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "sparse with hole");
});

/** 13. All-hole sparse array returns false */
test("13. All-hole sparse array returns false", () => {
    const df = $df.dataFrame({ a: [new Array(3)] });
    const res = df.select($df.col("a").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-hole array");
});

/** 14. Int32Array and empty Int32Array */
test("14. Int32Array and empty Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([1, 2, 3]), new Int32Array([1, 0, 3]), new Int32Array([])] });
    const res = df.select($df.col("a").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false, true], "int32 all");
});

/** 15. Float64Array with NaN */
test("15. Float64Array with NaN", () => {
    const df = $df.dataFrame({ a: [new Float64Array([1.0, 2.0]), new Float64Array([1.0, NaN])] });
    const res = df.select($df.col("a").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false], "float64 all");
});

/** 16. Chaining with .not() */
test("16. Chaining with .not()", () => {
    const df = $df.dataFrame({ a: [[true, true], [true, false]] });
    const res = df.select($df.col("a").arr.all().not().alias("neg")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.neg), [false, true], "negated all");
});

/** 17. Chaining after .arr.slice() */
test("17. Chaining after .arr.slice()", () => {
    const df = $df.dataFrame({ a: [[true, true], [true, false]] });
    const res = df.select($df.col("a").arr.slice(0, 1).arr.all().alias("first_all")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.first_all), [true, true], "sliced all");
});

/** 18. df.filter() context */
test("18. df.filter() context", () => {
    const df = $df.dataFrame({ b: [[true, true], [true, false], [false, false]] });
    const filtered = df.filter($df.col("b").arr.all()).toDicts() as any[];
    assertDeepEqual(filtered.length, 1, "filter count");
    assertDeepEqual(filtered[0].b, [true, true], "filter row");
});

/** 19. df.groupBy().agg() context */
test("19. df.groupBy().agg() context", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], b: [[true, true], [true, false], [false, false]] });
    const grouped = df.groupBy("g").agg($df.col("b").arr.all().any().alias("any_all")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grouped, [{ g: "x", any_all: true }, { g: "y", any_all: false }], "groupBy agg");
});

/** 20. Large array (100,000 elements) */
test("20. Large array (100,000 elements)", () => {
    const N = 100_000;
    const allTrue = new Array<boolean>(N).fill(true);
    const firstFalse = new Array<boolean>(N).fill(true);
    firstFalse[0] = false;
    const df = $df.dataFrame({ b: [allTrue, firstFalse] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false], "large array all");
});

/** 21. Empty DataFrame (0 rows) */
test("21. Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ b: [] as boolean[][] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res, [], "empty df");
});

/** 22. Off-by-one: deciding false at last index (N - 1) */
test("22. Off-by-one: deciding false at last index (N - 1)", () => {
    const N = 1000;
    const lastFalse = new Array<boolean>(N).fill(true);
    lastFalse[N - 1] = false;
    const df = $df.dataFrame({ b: [lastFalse] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "last index false");
});

/** 23. Mixed-shape single column */
test("23. Mixed-shape single column", () => {
    const df = $df.dataFrame({ b: [[true, true], [], null, undefined, [true, false]] as any[] });
    const res = df.select($df.col("b").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, true, null, null, false], "mixed-shape all");
});

/** 24. df.filter() with null and empty array rows */
test("24. df.filter() with null and empty array rows", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4], b: [[true, true], [], null, [true, false]] });
    const filtered = df.filter($df.col("b").arr.all()).toDicts() as any[];
    assertDeepEqual(filtered.map((r) => r.id), [1, 2], "filter keeps all-true and empty");
});

/** 25. Composition: .arr.eval(gt(0)).arr.all() */
test("25. Composition: .arr.eval(gt(0)).arr.all()", () => {
    const df = $df.dataFrame({ nums: [[1, 2, 3], [1, -2, 3], []] });
    const res = df.select(
        $df.col("nums").arr.eval($df.element().gt(0)).arr.all().alias("all_pos")
    ).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.all_pos), [true, false, true], "eval + all");
});

/** 26. Nested 2D .arr.eval(element().arr.all()) */
test("26. Nested 2D .arr.eval(element().arr.all())", () => {
    const df = $df.dataFrame({ m: [[[true, true], [true, false], []], null] });
    const res = df.select(
        $df.col("m").arr.eval($df.element().arr.all()).alias("inner_all")
    ).toDicts() as any[];
    assertDeepEqual(res[0].inner_all, [true, false, true], "nested 2D all");
    assertDeepEqual(res[1].inner_all, null, "nested null row");
});

/** 27. BigInt64Array (0n vs 1n) */
test("27. BigInt64Array (0n vs 1n)", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([1n, 2n]), new BigInt64Array([1n, 0n]), new BigInt64Array([])] });
    const res = df.select($df.col("a").arr.all().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false, true], "bigint64 all");
});

/** 28. Null inner array inside 2D array */
test("28. Null inner array inside 2D array", () => {
    const df = $df.dataFrame({ m: [[[true, true], null, []]] });
    const res = df.select($df.col("m").arr.eval($df.element().arr.all()).alias("inner_all")).toDicts() as any[];
    assertDeepEqual(res[0].inner_all, [true, null, true], "null inner 2D all");
});

/** 29. Default column naming without .alias() */
test("29. Default column naming without .alias()", () => {
    const df = $df.dataFrame({ b: [[true, true], [true, false]] });
    const res = df.select($df.col("b").arr.all()).toDicts() as any[];
    assertDeepEqual(res, [{ b: true }, { b: false }], "default col name");
});
