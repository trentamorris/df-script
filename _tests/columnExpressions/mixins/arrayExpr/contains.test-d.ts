import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]], b: [1] });
const colExpr = $df.col<number[]>("a");

/** 1. Return type with number scalar */
{
    const r = colExpr.arr.contains(1);
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 2. Return type with string scalar */
{
    const r = colExpr.arr.contains("a");
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 3. Return type with boolean scalar */
{
    const r = colExpr.arr.contains(true);
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 4. Return type with null scalar */
{
    const r = colExpr.arr.contains(null);
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 5. Return type with Date scalar */
{
    const r = colExpr.arr.contains(new Date());
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 6. Return type with TypedArray */
{
    const r = colExpr.arr.contains(new Int32Array([1]));
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 7. Return type with IExpr column reference */
{
    const r = colExpr.arr.contains($df.col("b"));
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 8. DataFrame.select() */
{
    const r = df.select(colExpr.arr.contains(1).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 9. DataFrame.withColumns() */
{
    const r = df.withColumns(colExpr.arr.contains(1).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 10. Negative: missing argument */
{
    // @ts-expect-error - contains() requires an item argument
    colExpr.arr.contains();
}

/** 11. Negative: plain object argument */
{
    // @ts-expect-error - plain object is not a ScalarArg
    colExpr.arr.contains({});
}

/** 12. Negative: array argument */
{
    // @ts-expect-error - plain array is not a ScalarArg
    colExpr.arr.contains([1, 2]);
}

/** 13. Negative: symbol argument */
{
    // @ts-expect-error - symbol is not a ScalarArg
    colExpr.arr.contains(Symbol("x"));
}

/** 14. Negative: extra argument */
{
    // @ts-expect-error - contains() accepts only one argument
    colExpr.arr.contains(1, 2);
}