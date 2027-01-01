import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("Return type of arr.max() is ColumnExpr<unknown>", () => {
    const expr = colExpr.arr.max();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("DataFrame select accepts arr.max() expression", () => {
    const selected = df.select(colExpr.arr.max().alias("max_a"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame withColumns accepts arr.max() expression", () => {
    const added = df.withColumns(colExpr.arr.max().alias("max_a"));
    type _Test3_WithColumns = Expect<Equal<typeof added, DataFrame<RowRecord>>>;
});

testType("Chaining after arr.max() returns ColumnExpr", () => {
    const chained = colExpr.arr.max().mul(2).alias("doubled_max");
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Negative: arr.max() takes no arguments", () => {
    // @ts-expect-error - max() expects 0 arguments
    colExpr.arr.max(123);
});

testType("Negative: alias() after arr.max() requires a string", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.arr.max().alias(123);
});
