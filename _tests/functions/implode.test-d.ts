import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";

/** 1. Default generic returns ColumnExpr<unknown[]> */
{
    const i1 = $df.implode("val");
    type _Test = Expect<Equal<typeof i1, ColumnExpr<unknown[]>>>;
}

/** 2. Explicit generic T = number returns ColumnExpr<number[]> */
{
    const i2 = $df.implode<number>("val");
    type _Test = Expect<Equal<typeof i2, ColumnExpr<number[]>>>;
}

/** 3. Expression argument returns ColumnExpr<string[]> */
{
    const i3 = $df.implode<string>($df.col("name"));
    type _Test = Expect<Equal<typeof i3, ColumnExpr<string[]>>>;
}

/** 4. Negative: missing argument */
{
    // @ts-expect-error - missing argument
    $df.implode();
}

/** 5. Negative: invalid argument type */
{
    // @ts-expect-error - invalid argument type
    $df.implode(123);
}
