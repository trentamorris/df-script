import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

/** 1. Signature returns ColumnExpr<number> for number literal */
{
    const res = numCol.hypot(2);
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Accepts ColumnExpr<number> */
{
    const res = numCol.hypot($df.col<number>("b"));
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Accepts bigint */
{
    const res = numCol.hypot(10n);
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 4. Accepts null */
{
    const res = numCol.hypot(null);
    type _Test4 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 5. Accepts $df.lit() */
{
    const res = numCol.hypot($df.lit(5));
    type _Test5 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 6. Supports chaining with alias() */
{
    const aliased = numCol.hypot(2).alias("out");
    type _Test6 = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 7. Supports chaining with over() */
{
    const windowed = numCol.hypot(2).max().over("g");
    type _Test7 = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 8. Supports chaining with another hypot() */
{
    const chained = numCol.hypot(3).hypot(4);
    type _Test8 = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 9. Negative: missing required argument */
{
    // @ts-expect-error - hypot() requires an argument
    numCol.hypot();
}

/** 10. Negative: invalid boolean argument */
{
    // @ts-expect-error - hypot() does not accept boolean
    numCol.hypot(true);
}

/** 11. Negative: invalid string argument */
{
    // @ts-expect-error - hypot() does not accept string
    numCol.hypot("2");
}

/** 12. Negative: invalid undefined argument */
{
    // @ts-expect-error - hypot() does not accept undefined
    numCol.hypot(undefined);
}

/** 13. Negative: invalid Date argument */
{
    // @ts-expect-error - hypot() does not accept Date
    numCol.hypot(new Date());
}

/** 14. Negative: invalid plain object argument */
{
    // @ts-expect-error - hypot() does not accept plain object
    numCol.hypot({});
}

/** 15. Negative: invalid raw array argument */
{
    // @ts-expect-error - hypot() does not accept raw array
    numCol.hypot([1, 2]);
}

/** 16. Negative: too many arguments */
{
    // @ts-expect-error - hypot() accepts exactly one argument
    numCol.hypot(1, 2);
}

/** 17. Current typing: hypot() accepts ColumnExpr<string> (widened IExpr) */
{
    numCol.hypot($df.col<string>("s"));
}

/** 18. Current typing: hypot() accepts ColumnExpr<boolean> (widened IExpr) */
{
    numCol.hypot($df.col<boolean>("flag"));
}
