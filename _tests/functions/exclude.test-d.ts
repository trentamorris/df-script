import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";

/** 1. Single column name returns ColumnExpr<unknown> */
{
    const ex1 = $df.exclude("a");
    type _Test = Expect<Equal<typeof ex1, ColumnExpr<unknown>>>;
}

/** 2. Array of column names returns ColumnExpr<unknown> */
{
    const ex2 = $df.exclude(["a", "b"]);
    type _Test = Expect<Equal<typeof ex2, ColumnExpr<unknown>>>;
}

/** 3. Negative: missing argument */
{
    // @ts-expect-error - missing argument
    $df.exclude();
}

/** 4. Negative: invalid argument type */
{
    // @ts-expect-error - invalid argument type
    $df.exclude(123);
}

/** 5. Negative: array with non-string */
{
    // @ts-expect-error - array with non-string
    $df.exclude(["a", 123]);
}
