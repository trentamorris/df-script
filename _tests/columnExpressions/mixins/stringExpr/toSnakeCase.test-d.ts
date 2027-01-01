import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello_world"] });
const colExpr = $df.col<string>("s");

testType("toSnakeCase returns ColumnExpr<string>", () => {
    const res = colExpr.str.toSnakeCase();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Chaining with alias preserves expression", () => {
    const res = colExpr.str.toSnakeCase().alias("snake");
    type _Test2_Alias = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("DataFrame select accepts toSnakeCase expression", () => {
    const selected = df.select(colExpr.str.toSnakeCase().alias("snake"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: toSnakeCase takes no arguments", () => {
    // @ts-expect-error - toSnakeCase() takes 0 arguments
    colExpr.str.toSnakeCase("extra");
});
