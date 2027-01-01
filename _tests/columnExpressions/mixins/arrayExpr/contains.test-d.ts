import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]], b: [1] });
const colExpr = $df.col<number[]>("a");

testType("Return type with number scalar", () => {
    const r = colExpr.arr.contains(1);
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with string scalar", () => {
    const r = colExpr.arr.contains("a");
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with boolean scalar", () => {
    const r = colExpr.arr.contains(true);
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with null scalar", () => {
    const r = colExpr.arr.contains(null);
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with Date scalar", () => {
    const r = colExpr.arr.contains(new Date());
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with TypedArray", () => {
    const r = colExpr.arr.contains(new Int32Array([1]));
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with IExpr column reference", () => {
    const r = colExpr.arr.contains($df.col("b"));
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.contains(1).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns()", () => {
    const r = df.withColumns(colExpr.arr.contains(1).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: missing argument", () => {
    // @ts-expect-error - contains() requires an item argument
    colExpr.arr.contains();
});

testType("Negative: plain object argument", () => {
    // @ts-expect-error - plain object is not a ScalarArg
    colExpr.arr.contains({});
});

testType("Negative: array argument", () => {
    // @ts-expect-error - plain array is not a ScalarArg
    colExpr.arr.contains([1, 2]);
});

testType("Negative: symbol argument", () => {
    // @ts-expect-error - symbol is not a ScalarArg
    colExpr.arr.contains(Symbol("x"));
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - contains() accepts only one argument
    colExpr.arr.contains(1, 2);
});