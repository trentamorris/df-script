import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[3, 1, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. Default sort() returns ColumnExpr<unknown> */
{
    const expr = colExpr.arr.sort();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 2. sort() accepts descending option */
{
    const expr = colExpr.arr.sort({ descending: true });
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 3. sort() accepts descending and nullsLast options */
{
    const expr = colExpr.arr.sort({ descending: false, nullsLast: false });
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 4. sort() accepts customComp option */
{
    const expr = colExpr.arr.sort({ customComp: (a: unknown, b: unknown) => Number(a) - Number(b) });
    type _Test4 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 5. DataFrame.select() accepts arr.sort() */
{
    const selected = df.select($df.col("a").arr.sort().alias("out"));
    type _Test5 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. DataFrame.withColumns() accepts arr.sort() */
{
    const withCol = df.withColumns($df.col("a").arr.sort({ descending: true }).alias("out"));
    type _Test6 = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 7. Chaining arr.sort() with .arr.reverse() */
{
    const chained = colExpr.arr.sort().arr.reverse();
    type _Test7 = Expect<Equal<typeof chained, ColumnExpr<unknown>>>;
}

/** 8. Negative: invalid option type */
{
    // @ts-expect-error - nullsLast must be a boolean
    colExpr.arr.sort({ nullsLast: "yes" });
}

/** 9. Negative: unexpected extra positional argument */
{
    // @ts-expect-error - sort() accepts at most 1 options argument
    colExpr.arr.sort({}, true);
}
