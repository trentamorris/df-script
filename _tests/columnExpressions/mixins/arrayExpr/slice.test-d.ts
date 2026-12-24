import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3]] });
const colExpr = $df.col<number[]>("a");

/** 1. Return type with no arguments */
{
    const expr = colExpr.arr.slice();
    type _Test1 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 2. Return type with start only */
{
    const expr = colExpr.arr.slice(1);
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 3. Return type with start and end */
{
    const expr = colExpr.arr.slice(-2, -1);
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 4. Usable in select and withColumns */
{
    const s = df.select(colExpr.arr.slice(0, 2).alias("out"));
    const w = df.withColumns(colExpr.arr.slice(1).alias("tail"));
    type _Test4a = Expect<Equal<typeof s, DataFrame<RowRecord>>>;
    type _Test4b = Expect<Equal<typeof w, DataFrame<RowRecord>>>;
}

/** 5. Chaining */
{
    const chained = colExpr.arr.slice(0, 3).arr.slice(1, 2).alias("mid");
    type _Test5 = Expect<Equal<typeof chained, ColumnExpr<unknown>>>;
}

/** 6. Negative: non-number start argument */
{
    // @ts-expect-error - start must be a number
    colExpr.arr.slice("1");
}

/** 7. Negative: non-number end argument */
{
    // @ts-expect-error - end must be a number
    colExpr.arr.slice(0, "2");
}

/** 8. Negative: extra argument */
{
    // @ts-expect-error - slice accepts at most 2 arguments
    colExpr.arr.slice(0, 2, 1);
}
