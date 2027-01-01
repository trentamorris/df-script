import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("Exact method signature on arr", () => {
    type _T = Expect<Equal<typeof colExpr.arr.first, (nullOnOob?: boolean) => ColumnExpr<unknown>>>;
});

testType("Return type with no argument", () => {
    const r = colExpr.arr.first();
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Return type with nullOnOob: true", () => {
    const r = colExpr.arr.first(true);
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Return type with nullOnOob: false", () => {
    const r = colExpr.arr.first(false);
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.first().alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: non-boolean nullOnOob argument", () => {
    // @ts-expect-error - nullOnOob must be boolean
    colExpr.arr.first("invalid");
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - first() accepts at most one argument
    colExpr.arr.first(true, false);
});
