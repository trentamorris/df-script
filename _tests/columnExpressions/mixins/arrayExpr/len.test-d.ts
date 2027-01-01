import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("Exact method signature on arr namespace", () => {
    const fn = colExpr.arr.len;
    type _Test1_Sig = Expect<Equal<typeof fn, () => ColumnExpr<number>>>;
});

testType("Return type of arr.len()", () => {
    const expr = colExpr.arr.len();
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("DataFrame select and withColumns accept arr.len()", () => {
    const selected = df.select(colExpr.arr.len().alias("len"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;

    const updated = df.withColumns(colExpr.arr.len().alias("len"));
    type _Test4_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
});

testType("Chaining numeric operations on arr.len()", () => {
    const added = colExpr.arr.len().add(1);
    type _Test5_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Negative: arr.len() takes no arguments", () => {
    // @ts-expect-error - len() accepts 0 arguments
    colExpr.arr.len(123);
});
