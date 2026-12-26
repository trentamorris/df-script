import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["123.45"] });
const colExpr = $df.col<string>("s");

/** 1. toDecimal() with no args returns ColumnExpr<number> */
{
    const res = colExpr.str.toDecimal();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. toDecimal(precision, scale) returns ColumnExpr<number> */
{
    const res = colExpr.str.toDecimal(10, 2);
    type _Test2_PrecisionScale = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. DataFrame select accepts toDecimal() expression */
{
    const selected = df.select(colExpr.str.toDecimal(10, 2).alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: invalid precision argument */
{
    // @ts-expect-error - precision must be a number
    colExpr.str.toDecimal("10", 2);
}
