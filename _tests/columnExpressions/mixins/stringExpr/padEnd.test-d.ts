import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("padEnd returns ColumnExpr<string> with width and fill", () => {
    const expr = colExpr.str.padEnd(10, "-");
    type _Test1_ReturnType = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("padEnd returns ColumnExpr<string> with optional fill omitted", () => {
    const expr = colExpr.str.padEnd(10);
    type _Test2_OptionalFill = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("DataFrame select accepts str.padEnd expression", () => {
    const selected = df.select(colExpr.str.padEnd(10, " ").alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: width must be a number", () => {
    // @ts-expect-error - width must be a number
    colExpr.str.padEnd("10");
});

testType("Negative: fill must be a string", () => {
    // @ts-expect-error - fill must be a string
    colExpr.str.padEnd(10, 0);
});
