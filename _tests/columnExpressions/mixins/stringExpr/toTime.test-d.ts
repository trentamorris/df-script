import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["08:30:00"] });
const colExpr = $df.col<string>("s");

/** 1. Return type of toTime() is ColumnExpr<string | null> */
{
    const expr = colExpr.str.toTime();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<string | null>>>;
}

/** 2. DataFrame select accepts toTime() expression */
{
    const selected = df.select(colExpr.str.toTime().alias("out"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 3. Negative: toTime() takes no arguments */
{
    // @ts-expect-error - toTime() accepts 0 arguments
    colExpr.str.toTime("extra");
}
