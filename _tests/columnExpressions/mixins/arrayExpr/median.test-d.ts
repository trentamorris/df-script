import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3]] });
const colExpr = $df.col<number[]>("a");

testType("Return type of arr.median() is ColumnExpr<number | null>", () => {
    const medExpr = colExpr.arr.median();
    type _Test1_Return = Expect<Equal<typeof medExpr, ColumnExpr<number | null>>>;
});

testType("DataFrame.select() accepts arr.median()", () => {
    const selected = df.select(colExpr.arr.median().alias("med"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns() accepts arr.median()", () => {
    const updated = df.withColumns(colExpr.arr.median().alias("med"));
    type _Test3_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Chaining after arr.median()", () => {
    const chained = colExpr.arr.median().alias("med");
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<number | null>>>;
});

testType("Negative: arr.median() takes no arguments", () => {
    // @ts-expect-error - median() takes 0 arguments
    colExpr.arr.median(0.5);
});

testType("Negative: arr.median() rejects invalid argument types", () => {
    // @ts-expect-error - median() takes 0 arguments
    colExpr.arr.median("invalid");
});
