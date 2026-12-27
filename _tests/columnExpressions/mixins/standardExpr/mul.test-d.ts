import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

const res1 = numCol.mul(2);

/** 1. Accepts number literal */
{
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<any>>>;
}

/** 2. Accepts ColumnExpr */
{
    const res2 = numCol.mul($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.mul(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Negative: missing required argument */
{
    // @ts-expect-error - mul() requires an argument
    numCol.mul();
}

/** 5. Negative: invalid boolean argument */
{
    // @ts-expect-error - mul() does not accept boolean
    numCol.mul(true);
}

/** 6. Accepts bigint */
{
    const resBi = numCol.mul(10n);
    type _Test6_Bi = Expect<Equal<typeof resBi, ColumnExpr<any>>>;
}

/** 7. Accepts null */
{
    const resNull = numCol.mul(null);
    type _Test7_Null = Expect<Equal<typeof resNull, ColumnExpr<any>>>;
}

/** 8. Accepts lit */
{
    const resLit = numCol.mul($df.lit(5));
    type _Test8_Lit = Expect<Equal<typeof resLit, ColumnExpr<any>>>;
}

/** 9. Negative: invalid string argument */
{
    // @ts-expect-error - mul() does not accept string
    numCol.mul("2");
}

/** 10. Negative: invalid undefined argument */
{
    // @ts-expect-error - mul() does not accept undefined
    numCol.mul(undefined);
}

/** 11. Negative: invalid Date argument */
{
    // @ts-expect-error - mul() does not accept Date
    numCol.mul(new Date());
}

/** 12. Negative: invalid plain object argument */
{
    // @ts-expect-error - mul() does not accept plain object
    numCol.mul({});
}

/** 13. Negative: invalid raw array argument */
{
    // @ts-expect-error - mul() does not accept raw array
    numCol.mul([1, 2]);
}

/** 14. Usable inside df.select() */
{
    const selected = df.select([numCol.mul(2).alias("doubled")]);
    type _Test14_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 15. Usable inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.mul(2).alias("doubled"));
    type _Test15_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 16. Usable inside df.filter() when chained with comparison */
{
    const filtered = df.filter(numCol.mul(2).gt(2));
    type _Test16_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 17. Supports .over() window context */
{
    const windowed = numCol.mul(2).over("b");
    type _Test17_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
}

/** 18. Supports chaining multiple arithmetic operations */
{
    const chained = numCol.mul(2).add(1).sub(3).mul($df.lit(4)).alias("calc");
    type _Test18_Chained = Expect<Equal<typeof chained, ColumnExpr<any>>>;
}

/** 19. Supports bigint column with bigint literal */
{
    const biCol = $df.col<bigint>("a");
    const biRes = biCol.mul(3n);
    type _Test19_BigIntCol = Expect<Equal<typeof biRes, ColumnExpr<any>>>;
}

/** 20. Supports lit(null) RHS */
{
    const litNullRes = numCol.mul($df.lit(null));
    type _Test20_LitNull = Expect<Equal<typeof litNullRes, ColumnExpr<any>>>;
}

/** 21. Negative: too many arguments */
{
    // @ts-expect-error - mul() accepts only one argument
    numCol.mul(2, 3);
}

/** 22. Negative: invalid symbol argument */
{
    // @ts-expect-error - mul() does not accept symbol
    numCol.mul(Symbol("x"));
}

/** 23. Negative: invalid function argument */
{
    // @ts-expect-error - mul() does not accept function
    numCol.mul(() => 2);
}

/** 24. Boolean column still returns ColumnExpr<any> if called with number */
{
    const boolMul = boolCol.mul(2);
    type _Test24_BoolMul = Expect<Equal<typeof boolMul, ColumnExpr<any>>>;
}
