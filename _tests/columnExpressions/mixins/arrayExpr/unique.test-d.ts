import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. unique() returns ColumnExpr<unknown> */
{
    const expr = colExpr.arr.unique();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 2. unique() accepts strict: true option */
{
    const expr = colExpr.arr.unique({ strict: true });
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 3. unique() accepts strict: false option */
{
    const expr = colExpr.arr.unique({ strict: false });
    type _Test3_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 4. unique() accepts keySelector option */
{
    const expr = colExpr.arr.unique({ strict: true, keySelector: (v) => String(v) });
    type _Test4_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 5. select() accepts unique() expression */
{
    const selected = df.select(colExpr.arr.unique().alias("u"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. withColumns() accepts unique() expression */
{
    const withCol = df.withColumns(colExpr.arr.unique().alias("u"));
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 7. Chaining .arr.len() works on unique() result */
{
    const chained = colExpr.arr.unique().arr.len().alias("uLen");
    type _Test7_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 8. Negative: invalid strict option type */
{
    // @ts-expect-error - strict must be boolean
    colExpr.arr.unique({ strict: "yes" });
}

/** 9. Negative: unexpected extra argument */
{
    // @ts-expect-error - unique accepts at most 1 options argument
    colExpr.arr.unique({}, true);
}
