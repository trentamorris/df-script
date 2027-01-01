import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("reverse() returns ColumnExpr<unknown>", () => {
    const reversed = colExpr.arr.reverse();
    type _Test1_Return = Expect<Equal<typeof reversed, ColumnExpr<unknown>>>;
});

testType("select accepts arr.reverse()", () => {
    const selected = df.select(colExpr.arr.reverse().alias("out"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("withColumns accepts arr.reverse()", () => {
    const updated = df.withColumns(colExpr.arr.reverse().alias("out"));
    type _Test3_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Chaining arr.reverse().arr.first() and arr.reverse().arr.reverse()", () => {
    const chainedFirst = colExpr.arr.reverse().arr.first();
    type _Test4a_First = Expect<Equal<typeof chainedFirst, ColumnExpr<unknown>>>;

    const chainedReverse = colExpr.arr.reverse().arr.reverse();
    type _Test4b_DoubleReverse = Expect<Equal<typeof chainedReverse, ColumnExpr<unknown>>>;
});

testType("Negative: reverse() takes no arguments", () => {
    // @ts-expect-error - reverse() expects 0 arguments
    colExpr.arr.reverse(123);

    // @ts-expect-error - reverse() does not accept options object
    colExpr.arr.reverse({ inplace: true });
});
