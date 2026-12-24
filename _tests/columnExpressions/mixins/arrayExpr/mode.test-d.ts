import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. Return type of arr.mode() is ColumnExpr<unknown> */
{
    const res = colExpr.arr.mode();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<unknown>>>;
}

/** 2. DataFrame.select() accepts arr.mode() */
{
    const selected = df.select(colExpr.arr.mode().alias("m"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 3. DataFrame.withColumns() accepts arr.mode() */
{
    const updated = df.withColumns(colExpr.arr.mode().alias("m"));
    type _Test3_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
}

/** 4. Chaining arr.mode().arr.len() returns ColumnExpr<number> */
{
    const chained = colExpr.arr.mode().arr.len();
    type _Test4_Chaining = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 5. Negative: arr.mode() accepts no arguments */
{
    // @ts-expect-error - mode() takes 0 arguments
    colExpr.arr.mode(123);
}

/** 6. Negative: arr.mode() rejects extra options object */
{
    // @ts-expect-error - mode() takes 0 arguments
    colExpr.arr.mode({ descending: true });
}
