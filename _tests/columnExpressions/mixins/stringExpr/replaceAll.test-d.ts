import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("Return type with string pattern and string replacement is ColumnExpr<string>", () => {
    const res = colExpr.str.replaceAll("a", "b");
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Return type with RegExp pattern and callback replacement is ColumnExpr<string>", () => {
    const res = colExpr.str.replaceAll(/a/g, (m) => m.toUpperCase());
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("Accepts ReplaceAllOptions such as literal", () => {
    const res = colExpr.str.replaceAll(".", "-", { literal: true });
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<string>>>;
});

testType("DataFrame select accepts replaceAll expression", () => {
    const selected = df.select(colExpr.str.replaceAll("l", "L").alias("out"));
    type _Test4 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: missing replacement argument", () => {
    // @ts-expect-error - replaceAll() requires a replacement argument
    colExpr.str.replaceAll("a");
});

testType("Negative: n option is omitted from ReplaceAllOptions", () => {
    // @ts-expect-error - n is not allowed on replaceAll options
    colExpr.str.replaceAll("a", "b", { n: 1 });
});
