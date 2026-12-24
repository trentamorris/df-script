import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[true, false]] });
const colExpr = $df.col<boolean[]>("a");

/** 1. Exact method signature on arr */
{
    type _T = Expect<Equal<typeof colExpr.arr.all, () => ColumnExpr<boolean>>>;
}

/** 2. Return type on boolean[] */
{
    const r = colExpr.arr.all();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 3. Return type on (number | null)[] */
{
    const r = $df.col<(number | null)[]>("a").arr.all();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 4. DataFrame.select() */
{
    const r = df.select(colExpr.arr.all().alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 5. DataFrame.withColumns() */
{
    const r = df.withColumns(colExpr.arr.all().alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 6. Chaining .not() and .alias() */
{
    const r = colExpr.arr.all().not().alias("neg");
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 7. Negative: unexpected argument */
{
    // @ts-expect-error - all() accepts no arguments
    colExpr.arr.all(true);
}
