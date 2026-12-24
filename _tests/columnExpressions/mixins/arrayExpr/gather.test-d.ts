import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[10, 20, 30]], idx: [[0, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. Return type with number array */
{
    const r = colExpr.arr.gather([0, 2]);
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 2. Return type with scalar number */
{
    const r = colExpr.arr.gather(0);
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 3. Return type with ColumnExpr indices */
{
    const r = colExpr.arr.gather($df.col("idx"));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 4. Return type with nullOnOob: false */
{
    const r = colExpr.arr.gather([0, 2], false);
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 5. Return type with nullOnOob: true */
{
    const r = colExpr.arr.gather([0, 2], true);
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 6. DataFrame.select() */
{
    const r = df.select(colExpr.arr.gather([0, 2]).alias("g"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 7. DataFrame.withColumns() */
{
    const r = df.withColumns(colExpr.arr.gather([0, 2]).alias("g"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 8. Negative: missing required indices argument */
{
    // @ts-expect-error - gather() requires indices
    colExpr.arr.gather();
}

/** 9. Negative: invalid indices type */
{
    // @ts-expect-error - string is not a NumericSeriesArg
    colExpr.arr.gather("0");
    // @ts-expect-error - object is not a NumericSeriesArg
    colExpr.arr.gather({});
}

/** 10. Negative: invalid nullOnOob type */
{
    // @ts-expect-error - nullOnOob must be boolean
    colExpr.arr.gather([0], "true");
    // @ts-expect-error - nullOnOob must be boolean
    colExpr.arr.gather([0], 1);
}
