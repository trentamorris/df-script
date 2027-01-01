import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]], b: [[1]] });
const colExpr = $df.col<number[]>("a");

testType("Return type with number[]", () => {
    const r = colExpr.arr.containsAll([1, 2]);
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with string[]", () => {
    const r = colExpr.arr.containsAll(["a", "b"]);
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with TypedArray", () => {
    const r = colExpr.arr.containsAll(new Int32Array([1, 2]));
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Return type with IExpr column reference", () => {
    const r = colExpr.arr.containsAll($df.col("b"));
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.containsAll([1, 2]).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns()", () => {
    const r = df.withColumns(colExpr.arr.containsAll([1, 2]).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: missing argument", () => {
    // @ts-expect-error - containsAll() requires an items argument
    colExpr.arr.containsAll();
});

testType("Negative: number scalar instead of array", () => {
    // @ts-expect-error - number is not an ArrayArg
    colExpr.arr.containsAll(1);
});

testType("Negative: string scalar instead of array", () => {
    // @ts-expect-error - string is not an ArrayArg
    colExpr.arr.containsAll("a");
});

testType("Negative: plain object instead of array", () => {
    // @ts-expect-error - plain object is not an ArrayArg
    colExpr.arr.containsAll({});
});

testType("Negative: array containing plain object", () => {
    // @ts-expect-error - object[] is not an ArrayArg
    colExpr.arr.containsAll([{}]);
});

testType("Negative: array containing symbol", () => {
    // @ts-expect-error - symbol[] is not an ArrayArg
    colExpr.arr.containsAll([Symbol("x")]);
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - containsAll() accepts only one argument
    colExpr.arr.containsAll([1], [2]);
});
