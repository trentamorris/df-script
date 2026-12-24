import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2, 3]] });
const colExpr = $df.col<number[]>("a");

/** 1. variance() returns ColumnExpr<number | null> */
{
    const expr = colExpr.arr.variance();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<number | null>>>;
}

/** 2. select() accepts variance() expression */
{
    const selected = df.select(colExpr.arr.variance().alias("v"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 3. withColumns() accepts variance() expression */
{
    const withCol = df.withColumns(colExpr.arr.variance().alias("v"));
    type _Test3_WithCol = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 4. Numeric chaining works on variance() expression */
{
    const chained = colExpr.arr.variance().add(1).alias("vPlus1");
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 5. Negative: variance() does not accept arguments */
{
    // @ts-expect-error - variance takes 0 arguments
    colExpr.arr.variance({ ddof: 0 });
}

/** 6. Negative: variance() does not accept extra positional argument */
{
    // @ts-expect-error - variance takes 0 arguments
    colExpr.arr.variance(1);
}
