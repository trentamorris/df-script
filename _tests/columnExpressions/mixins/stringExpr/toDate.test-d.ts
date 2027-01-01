import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["2026-05-25"] });
const colExpr = $df.col<string>("s");

testType("Return type of toDate() is ColumnExpr<Date | null>", () => {
    const expr = colExpr.str.toDate();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<Date | null>>>;
});

testType("DataFrame select accepts toDate() expression", () => {
    const selected = df.select(colExpr.str.toDate().alias("out"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: toDate() takes no arguments", () => {
    // @ts-expect-error - toDate() accepts 0 arguments
    colExpr.str.toDate("extra");
});
