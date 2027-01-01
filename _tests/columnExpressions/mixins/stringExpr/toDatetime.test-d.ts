import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["2026-05-25T14:30:00Z"] });
const colExpr = $df.col<string>("s");

testType("Return type of toDatetime() is ColumnExpr<Date | null>", () => {
    const expr = colExpr.str.toDatetime();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<Date | null>>>;
});

testType("DataFrame select accepts toDatetime() expression", () => {
    const selected = df.select(colExpr.str.toDatetime().alias("out"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: toDatetime() takes no arguments", () => {
    // @ts-expect-error - toDatetime() accepts 0 arguments
    colExpr.str.toDatetime("extra");
});
