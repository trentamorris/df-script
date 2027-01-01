import { $df } from "df-script";
import type { ColumnExpr, DataFrame, IExpr, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["x"], a: [[1, 2]], b: [10], s: [["hi"]] });
const colExpr = $df.col<number[]>("a");

testType("Exact method signature on arr", () => {
    type _T = Expect<Equal<typeof colExpr.arr.eval, (expr: IExpr) => ColumnExpr<unknown>>>;
});

testType("Element expression", () => {
    const r = colExpr.arr.eval($df.element().mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Chained element expression", () => {
    const r = colExpr.arr.eval($df.element().add(1).mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Outer column reference", () => {
    const r = colExpr.arr.eval($df.col("b"));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Literal expression", () => {
    const r = colExpr.arr.eval($df.lit(1));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Nullable array column", () => {
    const r = $df.col<number[] | null>("a").arr.eval($df.element().mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Array with nullable elements", () => {
    const r = $df.col<(number | null)[]>("a").arr.eval($df.element().mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Union element array column", () => {
    const r = $df.col<Array<number | string>>("a").arr.eval($df.element());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Nested 2D array column", () => {
    const r = $df.col<number[][]>("a").arr.eval($df.element().arr.len());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Float64Array column", () => {
    const r = $df.col<Float64Array>("a").arr.eval($df.element().mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Int32Array column", () => {
    const r = $df.col<Int32Array>("a").arr.eval($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("String array column with .str namespace", () => {
    const r = $df.col<string[]>("s").arr.eval($df.element().str.toUpperCase());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Untyped column", () => {
    const r = $df.col("a").arr.eval($df.element());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Chaining .arr.sum()", () => {
    const r = colExpr.arr.eval($df.element().mul(2)).arr.sum();
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("Chaining .arr.len()", () => {
    const r = colExpr.arr.eval($df.element().mul(2)).arr.len();
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("Chaining .alias()", () => {
    const r = colExpr.arr.eval($df.element().mul(2)).alias("out");
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Chaining .isNull()", () => {
    const r = colExpr.arr.eval($df.element().mul(2)).isNull();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Chaining .isNull().not()", () => {
    const r = colExpr.arr.eval($df.element().mul(2)).isNull().not();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Back-to-back .arr.eval()", () => {
    const r = colExpr.arr.eval($df.element().add(1)).arr.eval($df.element().mul(10));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("DataFrame.select() with alias", () => {
    const r = df.select(colExpr.arr.eval($df.element().mul(2)).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.select() without alias", () => {
    const r = df.select(colExpr.arr.eval($df.element().mul(2)));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns()", () => {
    const r = df.withColumns(colExpr.arr.eval($df.element().sum()).alias("sum_arr"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.filter()", () => {
    const r = df.filter(colExpr.arr.eval($df.element().any()));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.groupBy().agg()", () => {
    const r = df.groupBy("g").agg(colExpr.arr.eval($df.element().sum()).alias("s"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: missing argument", () => {
    // @ts-expect-error - eval() requires an expression argument
    colExpr.arr.eval();
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - eval() accepts only one argument
    colExpr.arr.eval($df.element(), $df.element());
});

testType("Negative: number argument", () => {
    // @ts-expect-error - eval() requires an IExpr, not number
    colExpr.arr.eval(123);
});

testType("Negative: string argument", () => {
    // @ts-expect-error - eval() requires an IExpr, not string
    colExpr.arr.eval("a");
});

testType("Negative: null argument", () => {
    // @ts-expect-error - eval() requires an IExpr, not null
    colExpr.arr.eval(null);
});

testType("Negative: undefined argument", () => {
    // @ts-expect-error - eval() requires an IExpr, not undefined
    colExpr.arr.eval(undefined);
});

testType("Negative: plain object argument", () => {
    // @ts-expect-error - eval() requires an IExpr, not plain object
    colExpr.arr.eval({});
});
