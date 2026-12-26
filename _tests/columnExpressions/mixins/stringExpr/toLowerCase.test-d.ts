import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. toLowerCase() returns ColumnExpr<string> */
{
    const res = colExpr.str.toLowerCase();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 2. Chaining toLowerCase().alias() stays ColumnExpr<string> */
{
    const aliased = colExpr.str.toLowerCase().alias("lower");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<string>>>;
}

/** 3. DataFrame select accepts toLowerCase() expression */
{
    const selected = df.select(colExpr.str.toLowerCase().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: toLowerCase() takes no arguments */
{
    // @ts-expect-error - toLowerCase() expects 0 arguments
    colExpr.str.toLowerCase("en");
}
