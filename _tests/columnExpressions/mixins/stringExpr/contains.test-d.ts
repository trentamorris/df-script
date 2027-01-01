
import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("contains with string pattern returns ColumnExpr<boolean>", () => {
    const expr = colExpr.str.contains("he");
    type _Test1 = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
});

testType("contains with RegExp pattern returns ColumnExpr<boolean>", () => {
    const expr = colExpr.str.contains(/he/gi);
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
});

testType("DataFrame select accepts contains expression", () => {
    const selected = df.select(colExpr.str.contains("he").alias("out"));
    type _Test3 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("DataFrame filter accepts contains expression", () => {
    const filtered = df.filter(colExpr.str.contains("he"));
    type _Test4 = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Chained after str.toLowerCase() preserves ColumnExpr<boolean>", () => {
    const expr = colExpr.str.toLowerCase().str.contains("he");
    type _Test5 = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
});

testType("Negative: number argument is rejected", () => {
    // @ts-expect-error - contains() expects a string or RegExp pattern
    colExpr.str.contains(123);
});

testType("Negative: extra options argument is rejected", () => {
    // @ts-expect-error - contains() only accepts 1 argument
    colExpr.str.contains("he", { literal: true });
});
