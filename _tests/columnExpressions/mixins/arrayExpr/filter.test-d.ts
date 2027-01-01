import { $df } from "df-script";
import type { ColumnExpr, DataFrame, IExpr, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3]], mask: [[true, false, true]] });
const colExpr = $df.col<number[]>("a");

testType("Exact method signature on arr", () => {
    type _T = Expect<Equal<typeof colExpr.arr.filter, (expr: IExpr) => ColumnExpr<unknown>>>;
});

testType("Valid call with $df.element() predicate", () => {
    const r = colExpr.arr.filter($df.element().gt(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Valid call with outer column mask", () => {
    const r = colExpr.arr.filter($df.col("mask"));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.filter($df.element().gt(2)).alias("filtered"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns()", () => {
    const r = df.withColumns(colExpr.arr.filter($df.element().gt(2)).alias("filtered"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: missing argument", () => {
    // @ts-expect-error - filter() requires an expression argument
    colExpr.arr.filter();
});

testType("Negative: number argument", () => {
    // @ts-expect-error - filter() requires an IExpr, not number
    colExpr.arr.filter(123);
});

testType("Negative: string argument", () => {
    // @ts-expect-error - filter() requires an IExpr, not string
    colExpr.arr.filter("a > 2");
});

testType("Negative: boolean argument", () => {
    // @ts-expect-error - filter() requires an IExpr, not boolean
    colExpr.arr.filter(true);
});

testType("Negative: null argument", () => {
    // @ts-expect-error - filter() requires an IExpr, not null
    colExpr.arr.filter(null);
});

testType("Negative: undefined argument", () => {
    // @ts-expect-error - filter() requires an IExpr, not undefined
    colExpr.arr.filter(undefined);
});

testType("Negative: callback function instead of IExpr", () => {
    // @ts-expect-error - filter() requires an IExpr, not callback
    colExpr.arr.filter((x: number) => x > 2);
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - filter() accepts only one argument
    colExpr.arr.filter($df.element().gt(2), true);
});
