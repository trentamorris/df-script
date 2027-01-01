import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["42"] });
const colExpr = $df.col<string>("s");

testType("Return type of toInteger() is ColumnExpr<number>", () => {
    const expr = colExpr.str.toInteger();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("DataFrame select accepts toInteger() expression", () => {
    const selected = df.select(colExpr.str.toInteger().alias("out"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: toInteger() takes no arguments", () => {
    // @ts-expect-error - toInteger() accepts 0 arguments
    colExpr.str.toInteger(10);
});
