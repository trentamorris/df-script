import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello,world"] });
const colExpr = $df.col<string>("s");

testType("split returns ColumnExpr<string[]>", () => {
    const expr = colExpr.str.split(",");
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<string[]>>>;
});

testType("split accepts all SplitOptions", () => {
    const expr = colExpr.str.split(",", {
        literal: false,
        inclusive: true,
        limit: 2,
        exact: true,
        strict: false,
        asciiCaseInsensitive: true
    });
    type _Test2_Options = Expect<Equal<typeof expr, ColumnExpr<string[]>>>;
});

testType("DataFrame select accepts split expression", () => {
    const selected = df.select(colExpr.str.split(",").alias("parts"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: delimiter must be a string", () => {
    // @ts-expect-error - split() delimiter must be a string
    colExpr.str.split(123);
});
