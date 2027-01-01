import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ['{"a":1}'] });
const colExpr = $df.col<string>("s");

testType("Signature matches (jsonPath: string) => ColumnExpr<unknown>", () => {
    const fn = colExpr.str.jsonPathMatch;
    type _Test1 = Expect<Equal<typeof fn, (jsonPath: string) => ColumnExpr<unknown>>>;
});

testType("Return type of jsonPathMatch(\"$.a\") is ColumnExpr<unknown>", () => {
    const expr = colExpr.str.jsonPathMatch("$.a");
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
});

testType("Chaining with alias() preserves ColumnExpr<unknown>", () => {
    const aliased = colExpr.str.jsonPathMatch("$.a").alias("out");
    type _Test3 = Expect<Equal<typeof aliased, ColumnExpr<unknown>>>;
});

testType("DataFrame select() accepts chained jsonPathMatch expression", () => {
    const selected = df.select(colExpr.str.jsonPathMatch("$.a").alias("out"));
    type _Test4 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: numeric argument rejected", () => {
    // @ts-expect-error - jsonPathMatch() requires a string path
    colExpr.str.jsonPathMatch(123);
});

testType("Negative: missing required argument rejected", () => {
    // @ts-expect-error - jsonPathMatch() requires 1 argument
    colExpr.str.jsonPathMatch();
});
