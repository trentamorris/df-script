import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 1]], b: [1] });
const colExpr = $df.col<number[]>("a");

testType("Return type with number scalar", () => {
    const r = colExpr.arr.countMatches(2);
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("Return type with string scalar", () => {
    const r = colExpr.arr.countMatches("a");
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("Return type with boolean scalar", () => {
    const r = colExpr.arr.countMatches(true);
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("Return type with IExpr column reference", () => {
    const r = colExpr.arr.countMatches($df.col("b"));
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("Return type with empty options", () => {
    const r = colExpr.arr.countMatches(2, {});
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("Return type with keySelector option", () => {
    const r = colExpr.arr.countMatches(2, { keySelector: (val: unknown) => String(val) });
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.countMatches(1).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns()", () => {
    const r = df.withColumns(colExpr.arr.countMatches(1).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: missing argument", () => {
    // @ts-expect-error - countMatches() requires an item argument
    colExpr.arr.countMatches();
});

testType("Negative: plain object argument", () => {
    // @ts-expect-error - plain object is not a ScalarArg
    colExpr.arr.countMatches({});
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - countMatches() accepts at most two arguments
    colExpr.arr.countMatches(2, {}, "extra");
});
