import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 2]] });
const colExpr = $df.col<number[]>("a");

testType("nUnique() returns ColumnExpr<number>", () => {
    const expr = colExpr.arr.nUnique();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("nUnique() accepts valid options", () => {
    const expr1 = colExpr.arr.nUnique({ strict: true });
    const expr2 = colExpr.arr.nUnique({ strict: false });
    const expr3 = colExpr.arr.nUnique({ strict: true, keySelector: (v) => String(v) });
    type _Test2a = Expect<Equal<typeof expr1, ColumnExpr<number>>>;
    type _Test2b = Expect<Equal<typeof expr2, ColumnExpr<number>>>;
    type _Test2c = Expect<Equal<typeof expr3, ColumnExpr<number>>>;
});

testType("select() and withColumns() accept nUnique() expression", () => {
    const selected = df.select(colExpr.arr.nUnique().alias("nu"));
    const withCol = df.withColumns(colExpr.arr.nUnique().alias("nu"));
    type _Test3a = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test3b = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Numeric chaining works on ColumnExpr<number>", () => {
    const chained = colExpr.arr.nUnique().add(1).alias("nuPlus1");
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Negative: invalid option type", () => {
    // @ts-expect-error - strict must be boolean
    colExpr.arr.nUnique({ strict: "yes" });
});

testType("Negative: unexpected extra argument", () => {
    // @ts-expect-error - nUnique accepts at most 1 options argument
    colExpr.arr.nUnique({}, true);
});
