import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. Exact method signature on arr */
{
    type _T = Expect<Equal<typeof colExpr.arr.argMax, () => ColumnExpr<number | null>>>;
}

/** 2. Return type on number[] */
{
    const r = colExpr.arr.argMax();
    type _T = Expect<Equal<typeof r, ColumnExpr<number | null>>>;
}

/** 3. Return type on nullable array column */
{
    const r = $df.col<(number | null)[] | null>("a").arr.argMax();
    type _T = Expect<Equal<typeof r, ColumnExpr<number | null>>>;
}

/** 4. DataFrame.select() */
{
    const r = df.select(colExpr.arr.argMax().alias("max_idx"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 5. DataFrame.withColumns() */
{
    const r = df.withColumns(colExpr.arr.argMax().alias("max_idx"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 6. Chaining .isNull() */
{
    const r = colExpr.arr.argMax().isNull();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 7. Chaining .add() */
{
    const r = colExpr.arr.argMax().add(1);
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
}

/** 8. Negative: unexpected argument */
{
    // @ts-expect-error - argMax() accepts no arguments
    colExpr.arr.argMax(123);
}

/** 9. Negative: invalid alias argument on result */
{
    // @ts-expect-error - alias() requires a string
    colExpr.arr.argMax().alias(123);
}
