import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

testType("Exact method signature on arr", () => {
    type _T = Expect<Equal<typeof colExpr.arr.argMax, () => ColumnExpr<number | null>>>;
});

testType("Return type on number[]", () => {
    const r = colExpr.arr.argMax();
    type _T = Expect<Equal<typeof r, ColumnExpr<number | null>>>;
});

testType("Return type on nullable array column", () => {
    const r = $df.col<(number | null)[] | null>("a").arr.argMax();
    type _T = Expect<Equal<typeof r, ColumnExpr<number | null>>>;
});

testType("DataFrame.select()", () => {
    const r = df.select(colExpr.arr.argMax().alias("max_idx"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("DataFrame.withColumns()", () => {
    const r = df.withColumns(colExpr.arr.argMax().alias("max_idx"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
});

testType("Chaining .isNull()", () => {
    const r = colExpr.arr.argMax().isNull();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
});

testType("Chaining .add()", () => {
    const r = colExpr.arr.argMax().add(1);
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
});

testType("Negative: unexpected argument", () => {
    // @ts-expect-error - argMax() accepts no arguments
    colExpr.arr.argMax(123);
});

testType("Negative: invalid alias argument on result", () => {
    // @ts-expect-error - alias() requires a string
    colExpr.arr.argMax().alias(123);
});
