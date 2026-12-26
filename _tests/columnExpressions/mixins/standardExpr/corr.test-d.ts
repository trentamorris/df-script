import { $df, ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

/** 1. Accepts numeric scalar and returns ColumnExpr<number | null> */
{
    const res = numCol.corr(2);
    type _Check = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 2. Accepts ColumnExpr<number> and returns ColumnExpr<number | null> */
{
    const res = numCol.corr($df.col<number>("b"));
    type _Check = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 3. Accepts numeric array literal */
{
    const res = numCol.corr([1, 2, 3]);
    type _Check = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 4. Supports chaining with alias() */
{
    const aliased = numCol.corr($df.col<number>("b")).alias("out");
    type _Check = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
}

/** 5. Supports chaining with over() */
{
    const windowed = numCol.corr($df.col<number>("b")).over("g");
    type _Check = Expect<Equal<typeof windowed, ColumnExpr<number | null>>>;
}

/** 6. Negative: missing required argument */
{
    // @ts-expect-error - corr() requires an argument
    numCol.corr();
}

/** 7. Negative: string is not a valid NumericSeriesArg */
{
    // @ts-expect-error - string is not accepted by corr()
    numCol.corr("b");
}

/** 8. Negative: extra unexpected options argument */
{
    // @ts-expect-error - corr() takes only 1 argument
    numCol.corr($df.col<number>("b"), { method: "pearson" });
}
