import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

const res1 = numCol.mod(2);

/** 1. Accepts number literal */
{
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<any>>>;
}

/** 2. Accepts ColumnExpr */
{
    const res2 = numCol.mod($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.mod(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Negative: missing required argument */
{
    // @ts-expect-error - mod() requires an argument
    numCol.mod();
}

/** 5. Negative: invalid boolean argument */
{
    // @ts-expect-error - mod() does not accept boolean
    numCol.mod(true);
}

/** 6. Accepts bigint */
{
    const resBi = numCol.mod(10n);
    type _Test6_Bi = Expect<Equal<typeof resBi, ColumnExpr<any>>>;
}

/** 7. Accepts null */
{
    const resNull = numCol.mod(null);
    type _Test7_Null = Expect<Equal<typeof resNull, ColumnExpr<any>>>;
}

/** 8. Accepts lit */
{
    const resLit = numCol.mod($df.lit(5));
    type _Test8_Lit = Expect<Equal<typeof resLit, ColumnExpr<any>>>;
}

/** 9. Negative: invalid string argument */
{
    // @ts-expect-error - mod() does not accept string
    numCol.mod("2");
}

/** 10. Negative: invalid undefined argument */
{
    // @ts-expect-error - mod() does not accept undefined
    numCol.mod(undefined);
}

/** 11. Negative: invalid Date argument */
{
    // @ts-expect-error - mod() does not accept Date
    numCol.mod(new Date());
}

/** 12. Negative: invalid plain object argument */
{
    // @ts-expect-error - mod() does not accept plain object
    numCol.mod({});
}

/** 13. Negative: invalid raw array argument */
{
    // @ts-expect-error - mod() does not accept raw array
    numCol.mod([1, 2]);
}

/** 14. Works in select() */
{
    const selected = df.select([numCol.mod(2).alias("m")]);
    type _Test14_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 15. Works in withColumns() */
{
    const withCol = df.withColumns([numCol.mod(2).alias("m")]);
    type _Test15_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 16. Works in filter() */
{
    const filtered = df.filter(numCol.mod(2).eq(0));
    type _Test16_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 17. Supports .over() */
{
    const windowed = numCol.mod(2).over("b").alias("m");
    type _Test17_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
}

/** 18. Supports chaining with arithmetic and comparison expressions */
{
    const chained = numCol.mod(3).add(1).eq(2);
    type _Test18_Chaining = Expect<Equal<typeof chained, ColumnExpr<any>>>;
}

/** 19. Boolean column passed as mod() argument (allowed by runtime coercion) */
{
    const res = numCol.mod(boolCol);
    type _Test19_BoolCol = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 20. Negative: symbol argument */
{
    // @ts-expect-error - mod() does not accept symbol
    numCol.mod(Symbol("x"));
}
