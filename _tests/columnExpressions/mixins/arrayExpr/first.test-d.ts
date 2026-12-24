import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. Exact method signature on arr */
{
    type _T = Expect<Equal<typeof colExpr.arr.first, (nullOnOob?: boolean) => ColumnExpr<unknown>>>;
}

/** 2. Return type with no argument */
{
    const r = colExpr.arr.first();
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 3. Return type with nullOnOob: true */
{
    const r = colExpr.arr.first(true);
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 4. Return type with nullOnOob: false */
{
    const r = colExpr.arr.first(false);
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 5. DataFrame.select() */
{
    const r = df.select(colExpr.arr.first().alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 6. Negative: non-boolean nullOnOob argument */
{
    // @ts-expect-error - nullOnOob must be boolean
    colExpr.arr.first("invalid");
}

/** 7. Negative: extra argument */
{
    // @ts-expect-error - first() accepts at most one argument
    colExpr.arr.first(true, false);
}
