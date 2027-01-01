import { $df } from "df-script";
import { assertDeepEqual, test } from "../../../testHelper";


test("Basic boolean arrays", () => {
    const df = $df.dataFrame({ b: [[false, false, true], [false, false], [true, true]] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false, true], "basic any");
});

test("Empty array returns false", () => {
    const df = $df.dataFrame({ b: [[]] as boolean[][] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "empty array any");
});

test("Null row cell returns null", () => {
    const df = $df.dataFrame({ b: [null] as any[] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, null, "null row");
});

test("Undefined row cell returns null", () => {
    const df = $df.dataFrame({ b: [undefined] as any[] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, null, "undefined row");
});

test("All-null inner array returns false", () => {
    const df = $df.dataFrame({ b: [[null, null]] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-null inner");
});

test("All-undefined inner array returns false", () => {
    const df = $df.dataFrame({ b: [[undefined, undefined]] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-undefined inner");
});

test("Mixed true/false/null inner arrays (JS truthiness)", () => {
    const df = $df.dataFrame({ b: [[true, null], [false, null], [null, true], [null, false]] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [true, false, true, false], "mixed null any");
});

test("Non-array cell values return null", () => {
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

test("JS falsy elements return false", () => {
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

test("JS truthy elements return true", () => {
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

test("Single-element arrays", () => {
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

test("Sparse array with hole returns true if another element is truthy", () => {
    // eslint-disable-next-line no-sparse-arrays
    const sparse = [true, , true];
    const df = $df.dataFrame({ a: [sparse] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, true, "sparse with hole");
});

test("All-hole sparse array returns false", () => {
    const df = $df.dataFrame({ a: [new Array(3)] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, false, "all-hole array");
});

test("Int32Array and empty Int32Array", () => {
    const df = $df.dataFrame({ a: [new Int32Array([0, 0, 0]), new Int32Array([0, 1, 0]), new Int32Array([])] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true, false], "int32 any");
});

test("Float64Array with NaN", () => {
    const df = $df.dataFrame({ a: [new Float64Array([0, NaN]), new Float64Array([0, 1.5])] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true], "float64 any");
});

test("Chaining with .not()", () => {
    const df = $df.dataFrame({ a: [[true, false], [false, false]] });
    const res = df.select($df.col("a").arr.any().not().alias("neg")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.neg), [false, true], "negated any");
});

test("Chaining after .arr.slice()", () => {
    const df = $df.dataFrame({ a: [[true, false], [false, false]] });
    const res = df.select($df.col("a").arr.slice(1, 1).arr.any().alias("second_any")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.second_any), [false, false], "sliced any");
});

test("df.filter() context", () => {
    const df = $df.dataFrame({ b: [[false, true], [false, false], [false, false]] });
    const filtered = df.filter($df.col("b").arr.any()).toDicts() as any[];
    assertDeepEqual(filtered.length, 1, "filter count");
    assertDeepEqual(filtered[0].b, [false, true], "filter row");
});

test("df.groupBy().agg() context", () => {
    const df = $df.dataFrame({ g: ["x", "x", "y"], b: [[false, true], [false, false], [false, false]] });
    const grouped = df.groupBy("g").agg($df.col("b").arr.any().any().alias("any_any")).sort({ by: "g" }).toDicts() as any[];
    assertDeepEqual(grouped, [{ g: "x", any_any: true }, { g: "y", any_any: false }], "groupBy agg");
});

test("Large array (100,000 elements)", () => {
    const N = 100_000;
    const allFalse = new Array<boolean>(N).fill(false);
    const firstTrue = new Array<boolean>(N).fill(false);
    firstTrue[0] = true;
    const df = $df.dataFrame({ b: [allFalse, firstTrue] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true], "large array any");
});

test("Empty DataFrame (0 rows)", () => {
    const df = $df.dataFrame({ b: [] as boolean[][] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res, [], "empty df");
});

test("Off-by-one: deciding true at last index (N - 1)", () => {
    const N = 1000;
    const lastTrue = new Array<boolean>(N).fill(false);
    lastTrue[N - 1] = true;
    const df = $df.dataFrame({ b: [lastTrue] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res[0].out, true, "last index true");
});

test("Mixed-shape single column", () => {
    const df = $df.dataFrame({ b: [[false, false], [], null, undefined, [false, true]] as any[] });
    const res = df.select($df.col("b").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, false, null, null, true], "mixed-shape any");
});

test("Sparse array traversing holes before finding result", () => {
    // eslint-disable-next-line no-sparse-arrays
    const falseHole = [false, , false];
    // eslint-disable-next-line no-sparse-arrays
    const holeThenTrue = [, , true];
    const df = $df.dataFrame({ a: [falseHole, holeThenTrue] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true], "sparse hole traversal");
});

test("df.filter() with null and empty array rows", () => {
    const df = $df.dataFrame({ id: [1, 2, 3, 4], b: [[false, true], [], null, [false, false]] });
    const filtered = df.filter($df.col("b").arr.any()).toDicts() as any[];
    assertDeepEqual(filtered.map((r) => r.id), [1], "filter keeps only any-true");
});

test("Composition: .arr.eval(gt(0)).arr.any()", () => {
    const df = $df.dataFrame({ nums: [[-1, -2], [-1, 2], []] });
    const res = df.select(
        $df.col("nums").arr.eval($df.element().gt(0)).arr.any().alias("any_pos")
    ).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.any_pos), [false, true, false], "eval + any");
});

test("Nested 2D .arr.eval(element().arr.any())", () => {
    const df = $df.dataFrame({ m: [[[false, true], [false, false], []], null] });
    const res = df.select(
        $df.col("m").arr.eval($df.element().arr.any()).alias("inner_any")
    ).toDicts() as any[];
    assertDeepEqual(res[0].inner_any, [true, false, false], "nested 2D any");
    assertDeepEqual(res[1].inner_any, null, "nested null row");
});

test("BigInt64Array (0n vs 1n)", () => {
    const df = $df.dataFrame({ a: [new BigInt64Array([0n, 0n]), new BigInt64Array([0n, 1n]), new BigInt64Array([])] });
    const res = df.select($df.col("a").arr.any().alias("out")).toDicts() as any[];
    assertDeepEqual(res.map((r) => r.out), [false, true, false], "bigint64 any");
});

test("Null inner array inside 2D array", () => {
    const df = $df.dataFrame({ m: [[[false, true], null, []]] });
    const res = df.select($df.col("m").arr.eval($df.element().arr.any()).alias("inner_any")).toDicts() as any[];
    assertDeepEqual(res[0].inner_any, [true, null, false], "null inner 2D any");
});

test("Default column naming without .alias()", () => {
    const df = $df.dataFrame({ b: [[false, true], [false, false]] });
    const res = df.select($df.col("b").arr.any()).toDicts() as any[];
    assertDeepEqual(res, [{ b: true }, { b: false }], "default col name");
});
