import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello world"] });
const colExpr = $df.col<string>("s");

testType("toTitleCase() returns ColumnExpr<string>", () => {
    const res = colExpr.str.toTitleCase();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Chaining toTitleCase().alias() stays ColumnExpr<string>", () => {
    const aliased = colExpr.str.toTitleCase().alias("title");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<string>>>;
});

testType("DataFrame select accepts toTitleCase() expression", () => {
    const selected = df.select(colExpr.str.toTitleCase().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: toTitleCase() takes no arguments", () => {
    // @ts-expect-error - toTitleCase() expects 0 arguments
    colExpr.str.toTitleCase("en");
});
