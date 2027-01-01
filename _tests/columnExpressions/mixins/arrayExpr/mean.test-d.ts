import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("arr.mean() returns ColumnExpr<number | null>", () => {
    const expr = colExpr.arr.mean();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<number | null>>>;
});

testType("DataFrame.select accepts arr.mean()", () => {
    const selected = df.select(colExpr.arr.mean().alias("m"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns accepts arr.mean()", () => {
    const updated = df.withColumns(colExpr.arr.mean().alias("m"));
    type _Test3_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Chaining numeric/alias methods on arr.mean() result", () => {
    const chained = colExpr.arr.mean().mul(2).alias("doubled");
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Negative: arr.mean() does not accept arguments", () => {
    // @ts-expect-error - mean() expects 0 arguments
    colExpr.arr.mean(123);
});

testType("Negative: invalid alias argument on arr.mean()", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.arr.mean().alias(123);
});
