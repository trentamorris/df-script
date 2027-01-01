import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

testType("slice signature accepts offset and optional length and returns ColumnExpr<string>", () => {
    const r1 = colExpr.str.slice(0);
    const r2 = colExpr.str.slice(0, 3);
    const r3 = colExpr.str.slice(-2, 2);
    type _Test1_NoLen = Expect<Equal<typeof r1, ColumnExpr<string>>>;
    type _Test2_WithLen = Expect<Equal<typeof r2, ColumnExpr<string>>>;
    type _Test3_Neg = Expect<Equal<typeof r3, ColumnExpr<string>>>;
});

testType("Chained slice stays ColumnExpr<string>", () => {
    const chained = colExpr.str.slice(1, 4).str.slice(0, 2);
    type _Test4_Chained = Expect<Equal<typeof chained, ColumnExpr<string>>>;
});

testType("DataFrame select accepts str.slice result", () => {
    const selected = df.select(colExpr.str.slice(0, 3).alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid offset type", () => {
    // @ts-expect-error - offset must be a number
    colExpr.str.slice("0");
});

testType("Negative: invalid length type", () => {
    // @ts-expect-error - length must be a number
    colExpr.str.slice(0, "3");
});
