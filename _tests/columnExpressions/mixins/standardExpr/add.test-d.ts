import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

const res1 = numCol.add(2);

/** 1. Accepts number literal */
{
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<any>>>;
}

/** 2. Accepts ColumnExpr */
{
    const res2 = numCol.add($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.add(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Negative: missing required argument */
{
    // @ts-expect-error - add() requires an argument
    numCol.add();
}

/** 5. Negative: invalid boolean argument */
{
    // @ts-expect-error - add() does not accept boolean
    numCol.add(true);
}

/** 6. Accepts bigint */
{
    const resBi = numCol.add(1n);
    type _Test6_Bi = Expect<Equal<typeof resBi, ColumnExpr<any>>>;
}

/** 7. Accepts null */
{
    const resNull = numCol.add(null);
    type _Test7_Null = Expect<Equal<typeof resNull, ColumnExpr<any>>>;
}

/** 8. Accepts lit */
{
    const resLit = numCol.add($df.lit(5));
    type _Test8_Lit = Expect<Equal<typeof resLit, ColumnExpr<any>>>;
}

/** 9. Negative: invalid string argument */
{
    // @ts-expect-error - add() does not accept string
    numCol.add("5");
}

/** 10. Negative: invalid undefined argument */
{
    // @ts-expect-error - add() does not accept undefined
    numCol.add(undefined);
}

/** 11. Negative: invalid Date argument */
{
    // @ts-expect-error - add() does not accept Date
    numCol.add(new Date());
}

/** 12. Negative: invalid plain object argument */
{
    // @ts-expect-error - add() does not accept plain object
    numCol.add({});
}

/** 13. Negative: invalid raw array argument */
{
    // @ts-expect-error - add() does not accept raw array
    numCol.add([1, 2]);
}
