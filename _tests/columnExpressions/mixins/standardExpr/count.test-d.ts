import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Returns ColumnExpr<number> with no arguments */
{
    const res = numCol.count();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Accepts empty options object */
{
    const res = numCol.count({});
    type _Test2_EmptyOpts = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Accepts includeNulls boolean option */
{
    const resTrue = numCol.count({ includeNulls: true });
    const resFalse = numCol.count({ includeNulls: false });
    type _Test3_True = Expect<Equal<typeof resTrue, ColumnExpr<number>>>;
    type _Test3_False = Expect<Equal<typeof resFalse, ColumnExpr<number>>>;
}

/** 4. Supports chaining with alias() */
{
    const aliased = numCol.count().alias("out");
    type _Test4_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 5. Works inside df.select() */
{
    const selected = df.select(numCol.count().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Negative: unexpected string argument */
{
    // @ts-expect-error - count() expects CountOptions object, not string
    numCol.count("invalid");
}

/** 7. Negative: unexpected number argument */
{
    // @ts-expect-error - count() expects CountOptions object, not number
    numCol.count(123);
}

/** 8. Negative: invalid includeNulls option type */
{
    // @ts-expect-error - includeNulls must be boolean
    numCol.count({ includeNulls: "yes" });
}
