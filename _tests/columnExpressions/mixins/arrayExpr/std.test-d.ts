import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3]] });
const colExpr = $df.col<number[]>("a");

testType("std() returns ColumnExpr<number | null>", () => {
    const expr = colExpr.arr.std();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<number | null>>>;
});

testType("select() accepts std() expression", () => {
    const selected = df.select(colExpr.arr.std().alias("s"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("withColumns() accepts std() expression", () => {
    const withCol = df.withColumns(colExpr.arr.std().alias("s"));
    type _Test3_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Chaining alias() preserves return type", () => {
    const aliased = colExpr.arr.std().alias("stdVal");
    type _Test4_Alias = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
});

testType("Negative: std() accepts no arguments", () => {
    // @ts-expect-error - std accepts 0 arguments
    colExpr.arr.std(1);
});

testType("Negative: std() rejects options object", () => {
    // @ts-expect-error - std accepts 0 arguments
    colExpr.arr.std({ ddof: 0 });
});
