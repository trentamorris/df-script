import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. reverse() returns ColumnExpr<string> */
{
    const rev = colExpr.str.reverse();
    type _Test1_Return = Expect<Equal<typeof rev, ColumnExpr<string>>>;
}

/** 2. Chaining reverse() preserves ColumnExpr<string> */
{
    const chained = colExpr.str.reverse().str.reverse();
    type _Test2_Chained = Expect<Equal<typeof chained, ColumnExpr<string>>>;
}

/** 3. DataFrame select accepts reverse() expression */
{
    const selected = df.select(colExpr.str.reverse().alias("rev"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: reverse() takes no arguments */
{
    // @ts-expect-error - reverse() accepts 0 arguments
    colExpr.str.reverse(1);
}

/** 5. Negative: reverse() does not accept a string argument */
{
    // @ts-expect-error - reverse() accepts 0 arguments
    colExpr.str.reverse("foo");
}
