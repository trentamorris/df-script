import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. Exact method signature on arr */
{
    type _T = Expect<Equal<typeof colExpr.arr.argMin, () => ColumnExpr<number | null>>>;
}

/** 2. Return type on number[] */
{
    const r = colExpr.arr.argMin();
    type _T = Expect<Equal<typeof r, ColumnExpr<number | null>>>;
}

/** 3. Return type on nullable array column */
{
    const r = $df.col<(number | null)[] | null>("a").arr.argMin();
    type _T = Expect<Equal<typeof r, ColumnExpr<number | null>>>;
}

/** 4. DataFrame.select() */
{
    const r = df.select(colExpr.arr.argMin().alias("min_idx"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 5. DataFrame.withColumns() */
{
    const r = df.withColumns(colExpr.arr.argMin().alias("min_idx"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 6. Chaining .isNull() */
{
    const r = colExpr.arr.argMin().isNull();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 7. Chaining .add() */
{
    const r = colExpr.arr.argMin().add(1);
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
}

/** 8. Negative: unexpected argument */
{
    // @ts-expect-error - argMin() accepts no arguments
    colExpr.arr.argMin("foo");
}

/** 9. Negative: invalid alias argument on result */
{
    // @ts-expect-error - alias() requires a string
    colExpr.arr.argMin().alias(123);
}
