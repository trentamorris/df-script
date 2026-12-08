import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";

/** 1. Literal number infers ColumnExpr<number> */
{
    const l1 = $df.lit(42);
    type _Test = Expect<Equal<typeof l1, ColumnExpr<number>>>;
}

/** 2. Literal string infers ColumnExpr<string> */
{
    const l2 = $df.lit("hello");
    type _Test = Expect<Equal<typeof l2, ColumnExpr<string>>>;
}

/** 3. Literal boolean infers ColumnExpr<boolean> */
{
    const l3 = $df.lit(true);
    type _Test = Expect<Equal<typeof l3, ColumnExpr<boolean>>>;
}

/** 4. Literal null infers ColumnExpr<null> */
{
    const l4 = $df.lit(null);
    type _Test = Expect<Equal<typeof l4, ColumnExpr<null>>>;
}

/** 5. Explicit generic overrides inferred type */
{
    const l5 = $df.lit<number | null>(null);
    type _Test = Expect<Equal<typeof l5, ColumnExpr<number | null>>>;
}

/** 6. Negative: missing value argument */
{
    // @ts-expect-error - missing value argument
    $df.lit();
}

/** 7. Negative: invalid options object */
{
    // @ts-expect-error - invalid options object
    $df.lit(1, { strict: "yes" });
}
