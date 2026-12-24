import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3, 4]] });
const colExpr = $df.col<number[]>("a");

/** 1. Return type with default options */
{
    const r = colExpr.arr.gatherEvery();
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 2. Return type with empty options object */
{
    const r = colExpr.arr.gatherEvery({});
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 3. Return type with step option */
{
    const r = colExpr.arr.gatherEvery({ step: 2 });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 4. Return type with offsetStart and maxItemsGathered */
{
    const r = colExpr.arr.gatherEvery({ step: 2, offsetStart: 1, maxItemsGathered: 2 });
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 5. DataFrame.select() */
{
    const r = df.select(colExpr.arr.gatherEvery({ step: 2 }).alias("ge"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 6. DataFrame.withColumns() */
{
    const r = df.withColumns(colExpr.arr.gatherEvery({ step: 2 }).alias("ge"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 7. Negative: extra argument */
{
    // @ts-expect-error - gatherEvery() accepts at most one options argument
    colExpr.arr.gatherEvery({}, true);
}
