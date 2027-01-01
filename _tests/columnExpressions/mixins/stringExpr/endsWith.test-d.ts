import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Namespace method exists on str", () => {
    const fn = colExpr.str.endsWith;
    type _Test1_Exists = Expect<Equal<typeof fn, (suffix: string) => ColumnExpr<boolean>>>;
});

testType("Return type of endsWith is ColumnExpr<boolean>", () => {
    const out = colExpr.str.endsWith("lo");
    type _Test2_Return = Expect<Equal<typeof out, ColumnExpr<boolean>>>;
});

testType("DataFrame select accepts endsWith expression", () => {
    const selected = df.select(colExpr.str.endsWith("lo").alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: numeric suffix argument is rejected", () => {
    // @ts-expect-error - endsWith() requires a string suffix
    colExpr.str.endsWith(123);
});

testType("Negative: RegExp suffix argument is rejected", () => {
    // @ts-expect-error - endsWith() does not accept a RegExp
    colExpr.str.endsWith(/lo$/);
});

testType("Negative: ColumnExpr suffix argument is rejected", () => {
    // @ts-expect-error - endsWith() does not accept a ColumnExpr
    colExpr.str.endsWith($df.col("other"));
});
