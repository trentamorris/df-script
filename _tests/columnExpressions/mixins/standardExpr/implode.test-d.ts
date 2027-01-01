import { $df } from "df-script";
import type { ColumnExpr, DataFrame } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

interface StructVal {
    id: number;
    name: string;
}

const df = $df.dataFrame({
    g: ["x", "x", "y"],
    g1: ["x", "x", "y"],
    g2: [1, 1, 2],
    a: [1, 2, 3],
    arr: [[1, 2], [3], [4, 5]],
});

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");
const dateCol = $df.col<Date>("d");
const bigintCol = $df.col<bigint>("bi");
const nullableNumCol = $df.col<number | null>("nn");
const unknownCol = $df.col<unknown>("u");
const arrCol = $df.col<Array<number>>("arr");
const structCol = $df.col<StructVal>("st");

testType("Exact implode() signature on ColumnExpr<number>", () => {
    const fn = numCol.implode;
    type _Test1 = Expect<Equal<typeof fn, () => ColumnExpr<number[]>>>;
});

testType("Return type for number", () => {
    const res = numCol.implode();
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
});

testType("Return type for string", () => {
    const res = strCol.implode();
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<string[]>>>;
});

testType("Return type for boolean", () => {
    const res = boolCol.implode();
    type _Test4 = Expect<Equal<typeof res, ColumnExpr<boolean[]>>>;
});

testType("Return type for Date", () => {
    const res = dateCol.implode();
    type _Test5 = Expect<Equal<typeof res, ColumnExpr<Date[]>>>;
});

testType("Return type for bigint", () => {
    const res = bigintCol.implode();
    type _Test6 = Expect<Equal<typeof res, ColumnExpr<bigint[]>>>;
});

testType("Return type for number | null", () => {
    const res = nullableNumCol.implode();
    type _Test7 = Expect<Equal<typeof res, ColumnExpr<(number | null)[]>>>;
});

testType("Return type for unknown", () => {
    const res = unknownCol.implode();
    type _Test8 = Expect<Equal<typeof res, ColumnExpr<unknown[]>>>;
});

testType("Return type for Array<number>", () => {
    const res = arrCol.implode();
    type _Test9 = Expect<Equal<typeof res, ColumnExpr<number[][]>>>;
});

testType("Return type for Struct", () => {
    const res = structCol.implode();
    type _Test10 = Expect<Equal<typeof res, ColumnExpr<StructVal[]>>>;
});

testType("Literal expression $df.lit(1).implode()", () => {
    const res = $df.lit(1).implode();
    type _Test11 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
});

testType("Double implode: .implode().implode()", () => {
    const res = numCol.implode().implode();
    type _Test12 = Expect<Equal<typeof res, ColumnExpr<number[][]>>>;
});

testType("Chaining .alias()", () => {
    const res = numCol.implode().alias("vals");
    type _Test13 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
});

testType("Chaining .over(\"g\")", () => {
    const res = numCol.implode().over("g");
    type _Test14 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
});

testType("Chaining .over([\"g1\", \"g2\"])", () => {
    const res = numCol.implode().over(["g1", "g2"]);
    type _Test15 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
});

testType("Chaining .arr.len()", () => {
    const res = numCol.implode().arr.len();
    type _Test16 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Chaining .arr.explode()", () => {
    const res = numCol.implode().arr.explode();
    type _Test17 = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("DataFrame context: df.select(...)", () => {
    const res = df.select(numCol.implode());
    type _Test18 = Expect<typeof res extends DataFrame<any> ? true : false>;
});

testType("DataFrame context: df.withColumns(...)", () => {
    const res = df.withColumns(numCol.implode().alias("list"));
    type _Test19 = Expect<typeof res extends DataFrame<any> ? true : false>;
});

testType("DataFrame context: df.groupBy(\"g\").agg(...)", () => {
    const res = df.groupBy("g").agg(numCol.implode().alias("list"));
    type _Test20 = Expect<typeof res extends DataFrame<any> ? true : false>;
});

testType("DataFrame context: arr.eval($df.element().implode())", () => {
    const res = arrCol.arr.eval($df.element().implode());
    type _Test21 = Expect<typeof res extends ColumnExpr<any> ? true : false>;
});

testType("Negative check: unexpected string argument", () => {
    // @ts-expect-error implode does not accept a string argument
    numCol.implode("a");
});

testType("Negative check: unexpected number argument", () => {
    // @ts-expect-error implode does not accept a number argument
    numCol.implode(1);
});

testType("Negative check: unexpected boolean argument", () => {
    // @ts-expect-error implode does not accept a boolean argument
    numCol.implode(true);
});

testType("Negative check: unexpected object argument", () => {
    // @ts-expect-error implode does not accept an object argument
    numCol.implode({});
});
