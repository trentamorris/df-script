import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("Exact signature of arr.last", () => {
    const fn = colExpr.arr.last;
    type _Test1_Sig = Expect<Equal<typeof fn, (nullOnOob?: boolean) => ColumnExpr<unknown>>>;
});

testType("Return types for no-arg, true, and false", () => {
    const r0 = colExpr.arr.last();
    const r1 = colExpr.arr.last(true);
    const r2 = colExpr.arr.last(false);
    type _Test2_NoArg = Expect<Equal<typeof r0, ColumnExpr<unknown>>>;
    type _Test2_True = Expect<Equal<typeof r1, ColumnExpr<unknown>>>;
    type _Test2_False = Expect<Equal<typeof r2, ColumnExpr<unknown>>>;
});

testType("DataFrame select and withColumns accept arr.last()", () => {
    const selected = df.select(colExpr.arr.last().alias("out"));
    const updated = df.withColumns(colExpr.arr.last(false).alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test3_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Negative: non-boolean argument", () => {
    // @ts-expect-error - last() accepts an optional boolean
    colExpr.arr.last("yes");
    // @ts-expect-error - last() accepts an optional boolean
    colExpr.arr.last(1);
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - last() accepts at most 1 argument
    colExpr.arr.last(true, false);
});
