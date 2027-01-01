import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["a", "b"], a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Return type is ColumnExpr<number | null>", () => {
    const expr = numCol.quantile(0.5);
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<number | null>>>;
});

testType("alias() preserves ColumnExpr<number | null>", () => {
    const expr = numCol.quantile(0.75).alias("q75");
    type _Test2_Alias = Expect<Equal<typeof expr, ColumnExpr<number | null>>>;
});

testType("select() returns a DataFrame", () => {
    const out = df.select([numCol.quantile(0.5).alias("q50")]);
    type _Test3_Select = Expect<Equal<typeof out, DataFrame<RowRecord>>>;
});

testType("withColumns() returns a DataFrame", () => {
    const out = df.withColumns([numCol.quantile(0.5).alias("q50")]);
    type _Test4_WithColumns = Expect<Equal<typeof out, DataFrame<RowRecord>>>;
});

testType("groupBy().agg() accepts quantile expression", () => {
    const out = df.groupBy("g").agg([numCol.quantile(0.5).alias("q50")]);
    type _Test5_GroupBy = Expect<Equal<typeof out, DataFrame<RowRecord>>>;
});

testType(".over() preserves ColumnExpr<number | null>", () => {
    const expr = numCol.quantile(0.5).over("g");
    type _Test6_Over = Expect<Equal<typeof expr, ColumnExpr<number | null>>>;
});

testType("Negative: missing argument q", () => {
    // @ts-expect-error quantile requires q: number
    numCol.quantile();
});

testType("Negative: string argument q", () => {
    // @ts-expect-error quantile q must be a number
    numCol.quantile("0.5");
});

testType("Negative: extra unexpected argument", () => {
    // @ts-expect-error quantile only accepts 1 argument
    numCol.quantile(0.5, { interpolation: "linear" });
});
