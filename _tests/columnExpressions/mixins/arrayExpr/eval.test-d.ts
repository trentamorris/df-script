import { $df } from "df-script";
import type { ColumnExpr, DataFrame, IExpr, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["x"], a: [[1, 2]], b: [10], s: [["hi"]] });
const colExpr = $df.col<number[]>("a");

/** 1. Exact method signature on arr */
{
    type _T = Expect<Equal<typeof colExpr.arr.eval, (expr: IExpr) => ColumnExpr<unknown>>>;
}

/** 2. Element expression */
{
    const r = colExpr.arr.eval($df.element().mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 3. Chained element expression */
{
    const r = colExpr.arr.eval($df.element().add(1).mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 4. Outer column reference */
{
    const r = colExpr.arr.eval($df.col("b"));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 5. Literal expression */
{
    const r = colExpr.arr.eval($df.lit(1));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 6. Nullable array column */
{
    const r = $df.col<number[] | null>("a").arr.eval($df.element().mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 7. Array with nullable elements */
{
    const r = $df.col<(number | null)[]>("a").arr.eval($df.element().mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 8. Union element array column */
{
    const r = $df.col<Array<number | string>>("a").arr.eval($df.element());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 9. Nested 2D array column */
{
    const r = $df.col<number[][]>("a").arr.eval($df.element().arr.len());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 10. Float64Array column */
{
    const r = $df.col<Float64Array>("a").arr.eval($df.element().mul(2));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 11. Int32Array column */
{
    const r = $df.col<Int32Array>("a").arr.eval($df.element().sum());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 12. String array column with .str namespace */
{
    const r = $df.col<string[]>("s").arr.eval($df.element().str.toUpperCase());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 13. Untyped column */
{
    const r = $df.col("a").arr.eval($df.element());
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 14. Chaining .arr.sum() */
{
    const r = colExpr.arr.eval($df.element().mul(2)).arr.sum();
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
}

/** 15. Chaining .arr.len() */
{
    const r = colExpr.arr.eval($df.element().mul(2)).arr.len();
    type _T = Expect<Equal<typeof r, ColumnExpr<number>>>;
}

/** 16. Chaining .alias() */
{
    const r = colExpr.arr.eval($df.element().mul(2)).alias("out");
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 17. Chaining .isNull() */
{
    const r = colExpr.arr.eval($df.element().mul(2)).isNull();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 18. Chaining .isNull().not() */
{
    const r = colExpr.arr.eval($df.element().mul(2)).isNull().not();
    type _T = Expect<Equal<typeof r, ColumnExpr<boolean>>>;
}

/** 19. Back-to-back .arr.eval() */
{
    const r = colExpr.arr.eval($df.element().add(1)).arr.eval($df.element().mul(10));
    type _T = Expect<Equal<typeof r, ColumnExpr<unknown>>>;
}

/** 20. DataFrame.select() with alias */
{
    const r = df.select(colExpr.arr.eval($df.element().mul(2)).alias("out"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 21. DataFrame.select() without alias */
{
    const r = df.select(colExpr.arr.eval($df.element().mul(2)));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 22. DataFrame.withColumns() */
{
    const r = df.withColumns(colExpr.arr.eval($df.element().sum()).alias("sum_arr"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 23. DataFrame.filter() */
{
    const r = df.filter(colExpr.arr.eval($df.element().any()));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 24. DataFrame.groupBy().agg() */
{
    const r = df.groupBy("g").agg(colExpr.arr.eval($df.element().sum()).alias("s"));
    type _T = Expect<Equal<typeof r, DataFrame<RowRecord>>>;
}

/** 25. Negative: missing argument */
{
    // @ts-expect-error - eval() requires an expression argument
    colExpr.arr.eval();
}

/** 26. Negative: extra argument */
{
    // @ts-expect-error - eval() accepts only one argument
    colExpr.arr.eval($df.element(), $df.element());
}

/** 27. Negative: number argument */
{
    // @ts-expect-error - eval() requires an IExpr, not number
    colExpr.arr.eval(123);
}

/** 28. Negative: string argument */
{
    // @ts-expect-error - eval() requires an IExpr, not string
    colExpr.arr.eval("a");
}

/** 29. Negative: null argument */
{
    // @ts-expect-error - eval() requires an IExpr, not null
    colExpr.arr.eval(null);
}

/** 30. Negative: undefined argument */
{
    // @ts-expect-error - eval() requires an IExpr, not undefined
    colExpr.arr.eval(undefined);
}

/** 31. Negative: plain object argument */
{
    // @ts-expect-error - eval() requires an IExpr, not plain object
    colExpr.arr.eval({});
}
