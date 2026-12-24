import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. Return type without options */
{
    const r = colExpr.arr.explode();
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 2. Return type with emptyAsNull option */
{
    const r = colExpr.arr.explode({ emptyAsNull: false });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 3. Return type with keepNulls option */
{
    const r = colExpr.arr.explode({ keepNulls: false });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 4. Return type with both options */
{
    const r = colExpr.arr.explode({ emptyAsNull: true, keepNulls: false });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 5. DataFrame.select() */
{
    const r = df.select(colExpr.arr.explode().alias("val"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 6. Negative: non-boolean option */
{
    // @ts-expect-error - emptyAsNull must be boolean
    colExpr.arr.explode({ emptyAsNull: "no" });
}

/** 7. Negative: extra argument */
{
    // @ts-expect-error - explode() accepts at most one options argument
    colExpr.arr.explode({}, true);
}