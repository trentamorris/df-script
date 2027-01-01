import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello_world"] });
const colExpr = $df.col<string>("s");

testType("toCamelCase returns ColumnExpr<string>", () => {
    const res = colExpr.str.toCamelCase();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Chaining with alias preserves expression", () => {
    const res = colExpr.str.toCamelCase().alias("camel");
    type _Test2_Alias = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("DataFrame select accepts toCamelCase expression", () => {
    const selected = df.select(colExpr.str.toCamelCase().alias("camel"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: toCamelCase takes no arguments", () => {
    // @ts-expect-error - toCamelCase() takes 0 arguments
    colExpr.str.toCamelCase("extra");
});
