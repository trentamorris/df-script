import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

const res1 = numCol.arctan2(2);

/** 1. Accepts number literal */
{
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<any>>>;
}

/** 2. Accepts ColumnExpr */
{
    const res2 = numCol.arctan2($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.arctan2(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Negative: missing required argument */
{
    // @ts-expect-error - arctan2() requires an argument
    numCol.arctan2();
}

/** 5. Negative: invalid boolean argument */
{
    // @ts-expect-error - arctan2() does not accept boolean
    numCol.arctan2(true);
}

/** 6. Accepts bigint */
{
    const resBi = numCol.arctan2(10n);
    type _Test6_Bi = Expect<Equal<typeof resBi, ColumnExpr<any>>>;
}

/** 7. Accepts null */
{
    const resNull = numCol.arctan2(null);
    type _Test7_Null = Expect<Equal<typeof resNull, ColumnExpr<any>>>;
}

/** 8. Accepts lit */
{
    const resLit = numCol.arctan2($df.lit(5));
    type _Test8_Lit = Expect<Equal<typeof resLit, ColumnExpr<any>>>;
}

/** 9. Negative: invalid string argument */
{
    // @ts-expect-error - arctan2() does not accept string
    numCol.arctan2("2");
}

/** 10. Negative: invalid undefined argument */
{
    // @ts-expect-error - arctan2() does not accept undefined
    numCol.arctan2(undefined);
}

/** 11. Negative: invalid Date argument */
{
    // @ts-expect-error - arctan2() does not accept Date
    numCol.arctan2(new Date());
}

/** 12. Negative: invalid plain object argument */
{
    // @ts-expect-error - arctan2() does not accept plain object
    numCol.arctan2({});
}

/** 13. Negative: invalid raw array argument */
{
    // @ts-expect-error - arctan2() does not accept raw array
    numCol.arctan2([1, 2]);
}
