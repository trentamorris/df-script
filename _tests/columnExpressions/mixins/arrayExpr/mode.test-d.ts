import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 2]] });
const colExpr = $df.col<number[]>("a");

testType("Return type of arr.mode() is ColumnExpr<unknown>", () => {
    const res = colExpr.arr.mode();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<unknown>>>;
});

testType("DataFrame.select() accepts arr.mode()", () => {
    const selected = df.select(colExpr.arr.mode().alias("m"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns() accepts arr.mode()", () => {
    const updated = df.withColumns(colExpr.arr.mode().alias("m"));
    type _Test3_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Chaining arr.mode().arr.len() returns ColumnExpr<number>", () => {
    const chained = colExpr.arr.mode().arr.len();
    type _Test4_Chaining = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Negative: arr.mode() accepts no arguments", () => {
    // @ts-expect-error - mode() takes 0 arguments
    colExpr.arr.mode(123);
});

testType("Negative: arr.mode() rejects extra options object", () => {
    // @ts-expect-error - mode() takes 0 arguments
    colExpr.arr.mode({ descending: true });
});
