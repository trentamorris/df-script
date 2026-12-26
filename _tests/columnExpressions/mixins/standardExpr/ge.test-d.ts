import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const dateCol = $df.col<Date>("d");
const bigCol = $df.col<bigint>("n");
const boolCol = $df.col<boolean>("b");

/** 1. Accepts numeric scalar literal */
{
    const res = numCol.ge(10);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 2. Accepts ColumnExpr */
{
    const res = numCol.ge($df.col<number>("b"));
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 3. Accepts string scalar literal */
{
    const res = strCol.ge("banana");
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 4. Accepts Date scalar literal */
{
    const res = dateCol.ge(new Date());
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 5. Accepts bigint scalar literal */
{
    const res = bigCol.ge(10n);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 6. Accepts boolean scalar literal */
{
    const res = boolCol.ge(true);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 7. Accepts null literal */
{
    const res = numCol.ge(null);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 8. Accepts array literal */
{
    const res = numCol.ge([1, 2, 3]);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 9. Supports chaining with alias() */
{
    const aliased = numCol.ge(10).alias("out");
    type _Test = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
}

/** 10. Supports chaining with not() */
{
    const negated = numCol.ge(10).not();
    type _Test = Expect<Equal<typeof negated, ColumnExpr<boolean>>>;
}

/** 11. Negative: missing required argument */
{
    // @ts-expect-error - ge() requires an argument
    numCol.ge();
}

/** 12. Negative: too many arguments */
{
    // @ts-expect-error - ge() accepts only one argument
    numCol.ge(10, 20);
}
