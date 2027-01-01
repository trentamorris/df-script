import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3]] });
const colExpr = $df.col<number[]>("a");

testType("Default shift() returns ColumnExpr<unknown>", () => {
    const expr = colExpr.arr.shift();
    type _Test1_Default = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("shift(n) with positive, negative, and zero number", () => {
    const e1 = colExpr.arr.shift(2);
    const e2 = colExpr.arr.shift(-1);
    const e3 = colExpr.arr.shift(0);
    type _Test2a = Expect<Equal<typeof e1, ColumnExpr<unknown>>>;
    type _Test2b = Expect<Equal<typeof e2, ColumnExpr<unknown>>>;
    type _Test2c = Expect<Equal<typeof e3, ColumnExpr<unknown>>>;
});

testType("shift(n, { fillValue }) with options object", () => {
    const e1 = colExpr.arr.shift(1, { fillValue: 0 });
    const e2 = colExpr.arr.shift(1, { fillValue: "N/A" });
    const e3 = colExpr.arr.shift(1, {});
    type _Test3a = Expect<Equal<typeof e1, ColumnExpr<unknown>>>;
    type _Test3b = Expect<Equal<typeof e2, ColumnExpr<unknown>>>;
    type _Test3c = Expect<Equal<typeof e3, ColumnExpr<unknown>>>;
});

testType("DataFrame select and withColumns accept shift()", () => {
    const selected = df.select(colExpr.arr.shift(1).alias("out"));
    const withCol = df.withColumns(colExpr.arr.shift(-1, { fillValue: 0 }).alias("out"));
    type _Test4a = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test4b = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Chaining after arr.shift()", () => {
    const chained = colExpr.arr.shift(1).arr.reverse().alias("rev");
    type _Test5_Chain = Expect<Equal<typeof chained, ColumnExpr<unknown>>>;
});

testType("Negative: non-number shift amount", () => {
    // @ts-expect-error - n must be a number
    colExpr.arr.shift("1");
});

testType("Negative: non-object options argument", () => {
    // @ts-expect-error - options must be a ShiftOptions object
    colExpr.arr.shift(1, 0);
});

testType("Negative: too many arguments", () => {
    // @ts-expect-error - shift accepts at most 2 arguments
    colExpr.arr.shift(1, { fillValue: 0 }, true);
});
