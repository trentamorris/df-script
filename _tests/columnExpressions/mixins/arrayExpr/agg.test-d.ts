import { $df } from "df-script";
import type { ColumnExpr, DataFrame, IExpr, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["x"], a: [[1, 2]], s: [["hi"]] });
const colExpr = $df.col<number[]>("a");

testType("Exact method signature on arr", () => {
    type _T = Expect<Equal<typeof colExpr.arr.agg, (expr: IExpr) => ColumnExpr<unknown>>>;
});

testType("sum() aggregation return type", () => {
    const r = colExpr.arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("mean() aggregation return type", () => {
    const r = colExpr.arr.agg($df.element().mean());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("min() / max() aggregation return type", () => {
    const r = colExpr.arr.agg($df.element().max());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("count() aggregation return type", () => {
    const r = colExpr.arr.agg($df.element().count());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("first() aggregation return type", () => {
    const r = colExpr.arr.agg($df.element().first());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Nullable array column", () => {
    const r = $df.col<number[] | null>("a").arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Array with nullable elements", () => {
    const r = $df.col<Array<number | null>>("a").arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("String array column", () => {
    const r = $df.col<string[]>("s").arr.agg($df.element().first());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Nested 2D array column", () => {
    const r = $df.col<number[][]>("a").arr.agg($df.element().count());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Int32Array column", () => {
    const r = $df.col<Int32Array>("a").arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Float64Array column", () => {
    const r = $df.col<Float64Array>("a").arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Chaining .alias()", () => {
    const r = colExpr.arr.agg($df.element().sum()).alias("sum_a");
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Chaining .isNull() / .isNull().not()", () => {
    const r = colExpr.arr.agg($df.element().sum()).isNull().not();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Chaining after arr.unique()", () => {
    const r = colExpr.arr.unique().arr.agg($df.element().count());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.agg($df.element().sum()).alias("sum_a"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns()", () => {
    const r = df.withColumns(colExpr.arr.agg($df.element().sum()).alias("sum_a"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.filter()", () => {
    const r = df.filter(colExpr.arr.agg($df.element().sum()).isNull().not());
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.groupBy().agg()", () => {
    const r = df.groupBy("g").agg(colExpr.arr.agg($df.element().sum()).sum().alias("s"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: missing argument", () => {
    // @ts-expect-error - agg() requires an expression argument
    colExpr.arr.agg();
});

testType("Negative: non-IExpr argument", () => {
    // @ts-expect-error - agg() requires an IExpr, not number
    colExpr.arr.agg(123);
    // @ts-expect-error - agg() requires an IExpr, not string
    colExpr.arr.agg("sum");
    // @ts-expect-error - agg() requires an IExpr, not null
    colExpr.arr.agg(null);
    // @ts-expect-error - agg() requires an IExpr, not undefined
    colExpr.arr.agg(undefined);
    // @ts-expect-error - agg() requires an IExpr, not function
    colExpr.arr.agg(() => 1);
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - agg() accepts only one argument
    colExpr.arr.agg($df.element().sum(), 2);
});
