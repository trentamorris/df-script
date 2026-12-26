import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. toUpperCase() returns ColumnExpr<string> */
{
    const res = colExpr.str.toUpperCase();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 2. Chaining toUpperCase().alias() stays ColumnExpr<string> */
{
    const aliased = colExpr.str.toUpperCase().alias("upper");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<string>>>;
}

/** 3. DataFrame select accepts toUpperCase() expression */
{
    const selected = df.select(colExpr.str.toUpperCase().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: toUpperCase() takes no arguments */
{
    // @ts-expect-error - toUpperCase() expects 0 arguments
    colExpr.str.toUpperCase("en");
}
