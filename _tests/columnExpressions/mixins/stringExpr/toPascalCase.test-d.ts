import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello_world"] });
const colExpr = $df.col<string>("s");

testType("toPascalCase returns ColumnExpr<string>", () => {
    const res = colExpr.str.toPascalCase();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Chaining with alias preserves expression", () => {
    const res = colExpr.str.toPascalCase().alias("pascal");
    type _Test2_Alias = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("DataFrame select accepts toPascalCase expression", () => {
    const selected = df.select(colExpr.str.toPascalCase().alias("pascal"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: toPascalCase takes no arguments", () => {
    // @ts-expect-error - toPascalCase() takes 0 arguments
    colExpr.str.toPascalCase("extra");
});
