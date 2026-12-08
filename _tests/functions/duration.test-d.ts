import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";

/** 1. String shorthand returns ColumnExpr<number> */
{
    const d1 = $df.duration("1d 12h");
    type _Test = Expect<Equal<typeof d1, ColumnExpr<number>>>;
}

/** 2. Options object returns ColumnExpr<number> */
{
    const d2 = $df.duration({ days: 1, hours: 2 });
    type _Test = Expect<Equal<typeof d2, ColumnExpr<number>>>;
}

/** 3. Dynamic expression component returns ColumnExpr<number> */
{
    const d3 = $df.duration({ seconds: $df.col("n") });
    type _Test = Expect<Equal<typeof d3, ColumnExpr<number>>>;
}

/** 4. Default call returns ColumnExpr<number> */
{
    const d4 = $df.duration();
    type _Test = Expect<Equal<typeof d4, ColumnExpr<number>>>;
}

/** 5. Negative: number is not valid DurationArg */
{
    // @ts-expect-error - number is not valid DurationArg
    $df.duration(123);
}

/** 6. Negative: boolean is not valid DurationArg */
{
    // @ts-expect-error - boolean is not valid DurationArg
    $df.duration(true);
}

/** 7. Negative: invalid component value */
{
    // @ts-expect-error - invalid component value
    $df.duration({ days: true });
}
