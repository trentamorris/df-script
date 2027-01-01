import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3]] });
const colExpr = $df.col<number[]>("a");

testType("Return type of arr.splice() is ColumnExpr<unknown>", () => {
    const expr = colExpr.arr.splice(1, 1, 99);
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("Valid args: start only", () => {
    const expr = colExpr.arr.splice(1);
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("Valid args: start + deleteCount", () => {
    const expr = colExpr.arr.splice(1, 2);
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("Valid args: start + deleteCount + mixed items", () => {
    const expr = colExpr.arr.splice(0, 1, 10, "x", true, null, 1n);
    type _Test4 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("DataFrame.select() accepts arr.splice()", () => {
    const selected = df.select(colExpr.arr.splice(1, 1).alias("out"));
    type _Test5 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns() accepts arr.splice()", () => {
    const withCol = df.withColumns(colExpr.arr.splice(1, 0, 99).alias("out"));
    type _Test6 = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Chaining arr.splice() with .arr.len().alias()", () => {
    const chained = colExpr.arr.splice(0, 1).arr.len().alias("len");
    type _Test7 = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Negative: start is required", () => {
    // @ts-expect-error - start is required
    colExpr.arr.splice();
});

testType("Negative: start must be a number", () => {
    // @ts-expect-error - start must be a number
    colExpr.arr.splice("1");
});

testType("Negative: deleteCount must be a number or undefined", () => {
    // @ts-expect-error - deleteCount must be a number or undefined
    colExpr.arr.splice(1, "2");
});
