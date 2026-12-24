import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3]] });
const colExpr = $df.col<number[]>("a");

/** 1. sum() returns ColumnExpr<number> */
{
    const expr = colExpr.arr.sum();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 2. select() accepts sum() expression */
{
    const selected = df.select(colExpr.arr.sum().alias("s"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 3. withColumns() accepts sum() expression */
{
    const withCol = df.withColumns(colExpr.arr.sum().alias("s"));
    type _Test3_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 4. Numeric chaining works on ColumnExpr<number> */
{
    const chained = colExpr.arr.sum().mul(2).add(1).alias("chained");
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 5. Negative: sum() accepts no arguments */
{
    // @ts-expect-error - sum accepts 0 arguments
    colExpr.arr.sum(true);
}
