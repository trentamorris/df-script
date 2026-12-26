import { $df } from "df-script";
import type { ColumnExpr, DataFrame, IExpr, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["x"], a: [[1, 2]], s: [["hi"]] });
const colExpr = $df.col<number[]>("a");

/** 1. Exact method signature on arr */
{
    type _T = Expect<Equal<typeof colExpr.arr.agg, (expr: IExpr) => ColumnExpr<unknown>>>;
}

/** 2. sum() aggregation return type */
{
    const r = colExpr.arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 3. mean() aggregation return type */
{
    const r = colExpr.arr.agg($df.element().mean());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 4. min() / max() aggregation return type */
{
    const r = colExpr.arr.agg($df.element().max());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 5. count() aggregation return type */
{
    const r = colExpr.arr.agg($df.element().count());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 6. first() aggregation return type */
{
    const r = colExpr.arr.agg($df.element().first());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 7. Nullable array column */
{
    const r = $df.col<number[] | null>("a").arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 8. Array with nullable elements */
{
    const r = $df.col<Array<number | null>>("a").arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 9. String array column */
{
    const r = $df.col<string[]>("s").arr.agg($df.element().first());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 10. Nested 2D array column */
{
    const r = $df.col<number[][]>("a").arr.agg($df.element().count());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 11. Int32Array column */
{
    const r = $df.col<Int32Array>("a").arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 12. Float64Array column */
{
    const r = $df.col<Float64Array>("a").arr.agg($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 13. Chaining .alias() */
{
    const r = colExpr.arr.agg($df.element().sum()).alias("sum_a");
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 14. Chaining .isNull() / .isNull().not() */
{
    const r = colExpr.arr.agg($df.element().sum()).isNull().not();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 15. Chaining after arr.unique() */
{
    const r = colExpr.arr.unique().arr.agg($df.element().count());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 16. DataFrame.select() */
{
    const r = df.select(colExpr.arr.agg($df.element().sum()).alias("sum_a"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 17. DataFrame.withColumns() */
{
    const r = df.withColumns(colExpr.arr.agg($df.element().sum()).alias("sum_a"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 18. DataFrame.filter() */
{
    const r = df.filter(colExpr.arr.agg($df.element().sum()).isNull().not());
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 19. DataFrame.groupBy().agg() */
{
    const r = df.groupBy("g").agg(colExpr.arr.agg($df.element().sum()).sum().alias("s"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 20. Negative: missing argument */
{
    // @ts-expect-error - agg() requires an expression argument
    colExpr.arr.agg();
}

/** 21. Negative: non-IExpr argument */
{
    // @ts-expect-error - agg() requires an IExpr, not number
    colExpr.arr.agg(123);
    // @ts-expect-error - agg() requires an IExpr, not string
    colExpr.arr.agg("sum");
    // @ts-expect-error - agg() requires an IExpr, not null
    colExpr.arr.agg(null);
    // @ts-expect-error - agg() requires an IExpr, not undefined
    colExpr.arr.agg(undefined);
    // @ts-expect-error - agg() requires an IExpr, not function
    colExpr.arr.agg(() => 1);
}

/** 22. Negative: extra argument */
{
    // @ts-expect-error - agg() accepts only one argument
    colExpr.arr.agg($df.element().sum(), 2);
}
