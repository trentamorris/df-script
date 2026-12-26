import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["2026-05-25"] });
const colExpr = $df.col<string>("s");

/** 1. Return type of toDate() is ColumnExpr<Date | null> */
{
    const expr = colExpr.str.toDate();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<Date | null>>>;
}

/** 2. DataFrame select accepts toDate() expression */
{
    const selected = df.select(colExpr.str.toDate().alias("out"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 3. Negative: toDate() takes no arguments */
{
    // @ts-expect-error - toDate() accepts 0 arguments
    colExpr.str.toDate("extra");
}
