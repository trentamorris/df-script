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
