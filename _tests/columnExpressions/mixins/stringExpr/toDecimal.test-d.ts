import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["123.45"] });
const colExpr = $df.col<string>("s");

testType("toDecimal() with no args returns ColumnExpr<number>", () => {
    const res = colExpr.str.toDecimal();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("toDecimal(precision, scale) returns ColumnExpr<number>", () => {
    const res = colExpr.str.toDecimal(10, 2);
    type _Test2_PrecisionScale = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("DataFrame select accepts toDecimal() expression", () => {
    const selected = df.select(colExpr.str.toDecimal(10, 2).alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: invalid precision argument", () => {
    // @ts-expect-error - precision must be a number
    colExpr.str.toDecimal("10", 2);
});
