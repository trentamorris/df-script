import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("Return type without options", () => {
    const r = colExpr.arr.explode();
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Return type with emptyAsNull option", () => {
    const r = colExpr.arr.explode({ emptyAsNull: false });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Return type with keepNulls option", () => {
    const r = colExpr.arr.explode({ keepNulls: false });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Return type with both options", () => {
    const r = colExpr.arr.explode({ emptyAsNull: true, keepNulls: false });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.explode().alias("val"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: non-boolean option", () => {
    // @ts-expect-error - emptyAsNull must be boolean
    colExpr.arr.explode({ emptyAsNull: "no" });
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - explode() accepts at most one options argument
    colExpr.arr.explode({}, true);
});