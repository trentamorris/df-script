import { $df } from "df-script";
import type { HorizontalExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";

/** 1. Variadic column names return HorizontalExpr */
{
    const h1 = $df.horizontal("a", "b");
    type _Test = Expect<Equal<typeof h1, HorizontalExpr>>;
}

/** 2. Array of column names returns HorizontalExpr */
{
    const h2 = $df.horizontal(["a", "b"]);
    type _Test = Expect<Equal<typeof h2, HorizontalExpr>>;
}

/** 3. Selector ($df.all()) returns HorizontalExpr */
{
    const h3 = $df.horizontal($df.all());
    type _Test = Expect<Equal<typeof h3, HorizontalExpr>>;
}

/** 4. Negative: boolean is not valid IntoExprArg */
{
    // @ts-expect-error - boolean is not valid IntoExprArg
    $df.horizontal(true);
}

/** 5. Negative: number is not valid IntoExprArg */
{
    // @ts-expect-error - number is not valid IntoExprArg
    $df.horizontal(123);
}
