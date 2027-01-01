import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("arr.min() returns ColumnExpr<unknown>", () => {
    const expr = colExpr.arr.min();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("DataFrame.select accepts arr.min()", () => {
    const selected = df.select($df.col("a").arr.min().alias("min_a"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns accepts arr.min()", () => {
    const updated = df.withColumns($df.col("a").arr.min().alias("min_a"));
    type _Test3_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Chaining alias and arithmetic after arr.min()", () => {
    const aliased = colExpr.arr.min().alias("m");
    type _Test4_Alias = Expect<Equal<typeof aliased, ColumnExpr<unknown>>>;
    const added = colExpr.arr.min().add(1);
    type _Test4_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Negative: arr.min() takes no arguments", () => {
    // @ts-expect-error - min() expects 0 arguments
    colExpr.arr.min(123);
    // @ts-expect-error - min() expects 0 arguments
    colExpr.arr.min(true);
});
