import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

const res1 = numCol.div(2);

/** 1. Accepts number literal */
{
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<number>>>;
}

/** 2. Accepts ColumnExpr */
{
    const res2 = numCol.div($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.div(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 4. Works inside df.select() */
{
    const selected = df.select(numCol.div(2).alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Accepts bigint */
{
    const resBi = numCol.div(10n);
    type _Test5_Bi = Expect<Equal<typeof resBi, ColumnExpr<number>>>;
}

/** 6. Accepts null */
{
    const resNull = numCol.div(null);
    type _Test6_Null = Expect<Equal<typeof resNull, ColumnExpr<number>>>;
}

/** 7. Accepts $df.lit() */
{
    const resLit = numCol.div($df.lit(5));
    type _Test7_Lit = Expect<Equal<typeof resLit, ColumnExpr<number>>>;
}

/** 8. Negative: missing required argument */
{
    // @ts-expect-error - div() requires an argument
    numCol.div();
}

/** 9. Negative: invalid boolean argument */
{
    // @ts-expect-error - div() does not accept boolean
    numCol.div(true);
}

/** 10. Negative: invalid string argument */
{
    // @ts-expect-error - div() does not accept string
    numCol.div("2");
}

/** 11. Negative: invalid undefined argument */
{
    // @ts-expect-error - div() does not accept undefined
    numCol.div(undefined);
}

/** 12. Negative: invalid Date argument */
{
    // @ts-expect-error - div() does not accept Date
    numCol.div(new Date());
}

/** 13. Negative: invalid plain object argument */
{
    // @ts-expect-error - div() does not accept plain object
    numCol.div({});
}

/** 14. Negative: invalid raw array argument */
{
    // @ts-expect-error - div() does not accept raw array
    numCol.div([1, 2]);
}

/** 15. Works inside withColumns() */
{
    const wc = df.withColumns({ q: numCol.div(2) });
    type _Test15_WithColumns = Expect<Equal<typeof wc, DataFrame<RowRecord>>>;
}

/** 16. Works inside groupBy().agg() */
{
    const agged = df.groupBy("b").agg(numCol.div(2).sum().alias("q_sum"));
    type _Test16_GroupByAgg = Expect<Equal<typeof agged, DataFrame<RowRecord>>>;
}

/** 17. Works inside arr.eval() */
{
    const arrEval = $df.col<number[]>("a").arr.eval($df.element<number>().div(2));
    type _Test17_ArrEval = Expect<Equal<typeof arrEval, ColumnExpr<number[]>>>;
}

/** 18. Works with .over() */
{
    const windowed = numCol.div(2).sum().over("b");
    type _Test18_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 19. Current typing: div() is available on ColumnExpr<string> */
{
    const strCol = $df.col<string>("s");
    strCol.div(2);
}
