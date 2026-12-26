import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");
const dateCol = $df.col<Date>("d");
const bigintCol = $df.col<bigint>("bi");

/** 1. Method exists on ColumnExpr */
{
    const fn = numCol.filter;
    type _Test1 = Expect<Equal<typeof fn, typeof numCol.filter>>;
}

/** 2. Return type preserves ColumnExpr<number> */
{
    const res = numCol.filter(numCol.gt(0));
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Return type preserves ColumnExpr<string> */
{
    const res = strCol.filter(numCol.gt(0));
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 4. Return type preserves ColumnExpr<boolean> */
{
    const res = boolCol.filter(boolCol.eq(true));
    type _Test4 = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 5. Return type preserves ColumnExpr<Date> */
{
    const res = dateCol.filter(numCol.gt(0));
    type _Test5 = Expect<Equal<typeof res, ColumnExpr<Date>>>;
}

/** 6. Return type preserves ColumnExpr<bigint> */
{
    const res = bigintCol.filter(bigintCol.gt(0n));
    type _Test6 = Expect<Equal<typeof res, ColumnExpr<bigint>>>;
}

/** 7. Chained filter().filter() preserves ColumnExpr<T> */
{
    const res = numCol.filter(numCol.gt(0)).filter(numCol.lt(10));
    type _Test7 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 8. Literal boolean expression predicate is accepted */
{
    const res = numCol.filter($df.lit(true));
    type _Test8 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 9. Negative: filter requires a predicate argument */
{
    // @ts-expect-error missing required predicate argument
    numCol.filter();
}

/** 10. Negative: non-expression predicate is rejected */
{
    // @ts-expect-error predicate must be an IExpr
    numCol.filter(true);
}
