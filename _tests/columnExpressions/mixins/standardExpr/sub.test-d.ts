import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

const res1 = numCol.sub(2);

/** 1. Accepts number literal */
{
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<any>>>;
}

/** 2. Accepts ColumnExpr */
{
    const res2 = numCol.sub($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.sub(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Supports chaining multiple sub() calls */
{
    const chained = numCol.sub(2).sub(1).alias("out");
    type _Test4_Chained = Expect<Equal<typeof chained, ColumnExpr<any>>>;
}

/** 5. Works inside df.select() and df.withColumns() */
{
    const selected = df.select([numCol.sub(2).alias("out")]);
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    const withCols = df.withColumns({ out: numCol.sub(2) });
    type _Test5_WithColumns = Expect<Equal<typeof withCols, DataFrame<RowRecord>>>;
}

/** 6. Accepts bigint */
{
    const resBi = numCol.sub(10n);
    type _Test6_Bi = Expect<Equal<typeof resBi, ColumnExpr<any>>>;
}

/** 7. Accepts null */
{
    const resNull = numCol.sub(null);
    type _Test7_Null = Expect<Equal<typeof resNull, ColumnExpr<any>>>;
}

/** 8. Accepts lit */
{
    const resLit = numCol.sub($df.lit(5));
    type _Test8_Lit = Expect<Equal<typeof resLit, ColumnExpr<any>>>;
}

/** 9. Accepts lit(null) */
{
    const resLitNull = numCol.sub($df.lit(null));
    type _Test9_LitNull = Expect<Equal<typeof resLitNull, ColumnExpr<any>>>;
}

/** 10. Supports chaining with abs(), round(), mul(), add() */
{
    const chainedMath = numCol.sub(2).abs().round(1).mul(3).add(1);
    type _Test10_ChainedMath = Expect<Equal<typeof chainedMath, ColumnExpr<any>>>;
}

/** 11. Supports windowing .over() */
{
    const windowed = numCol.sub(numCol.mean().over("g")).alias("demeaned");
    type _Test11_Windowed = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
}

/** 12. Supports df.filter() condition via comparison */
{
    const filtered = df.filter(numCol.sub(1).gt(0));
    type _Test12_Filtered = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 13. Negative: missing required argument */
{
    // @ts-expect-error - sub() requires an argument
    numCol.sub();
}

/** 14. Negative: invalid boolean argument */
{
    // @ts-expect-error - sub() does not accept boolean
    numCol.sub(true);
}

/** 15. Negative: invalid string argument */
{
    // @ts-expect-error - sub() does not accept string
    numCol.sub("2");
}

/** 16. Negative: invalid undefined argument */
{
    // @ts-expect-error - sub() does not accept undefined
    numCol.sub(undefined);
}

/** 17. Negative: invalid Date argument */
{
    // @ts-expect-error - sub() does not accept Date
    numCol.sub(new Date());
}

/** 18. Negative: invalid plain object argument */
{
    // @ts-expect-error - sub() does not accept plain object
    numCol.sub({});
}

/** 19. Negative: invalid raw array argument */
{
    // @ts-expect-error - sub() does not accept raw array
    numCol.sub([1, 2]);
}

/** 20. Negative: invalid symbol argument */
{
    // @ts-expect-error - sub() does not accept symbol
    numCol.sub(Symbol("s"));
}
