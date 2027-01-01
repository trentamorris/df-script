import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
const colExpr = $df.col<number[]>("a");

testType("Return type with default options", () => {
    const r = colExpr.arr.gatherEvery();
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Return type with empty options object", () => {
    const r = colExpr.arr.gatherEvery({});
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Return type with step option", () => {
    const r = colExpr.arr.gatherEvery({ step: 2 });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("Return type with offsetStart and maxItemsGathered", () => {
    const r = colExpr.arr.gatherEvery({ step: 2, offsetStart: 1, maxItemsGathered: 2 });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.gatherEvery({ step: 2 }).alias("ge"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns()", () => {
    const r = df.withColumns(colExpr.arr.gatherEvery({ step: 2 }).alias("ge"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Negative: extra argument", () => {
    // @ts-expect-error - gatherEvery() accepts at most one options argument
    colExpr.arr.gatherEvery({}, true);
});
