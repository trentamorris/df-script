import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const boolCol = $df.col<boolean>("b");

const res1 = boolCol.and(true);

/** 1. Accepts boolean literal and returns ColumnExpr<boolean> */
{
    type _Test1_Bool = Expect<Equal<typeof res1, ColumnExpr<boolean>>>;
}

/** 2. Accepts null literal */
{
    const resNull = boolCol.and(null);
    type _Test2_Null = Expect<Equal<typeof resNull, ColumnExpr<boolean>>>;
}

/** 3. Accepts ColumnExpr */
{
    const resExpr = boolCol.and($df.col<boolean>("c"));
    type _Test3_Expr = Expect<Equal<typeof resExpr, ColumnExpr<boolean>>>;
}

/** 4. Accepts $df.lit() */
{
    const resLit = boolCol.and($df.lit(false));
    type _Test4_Lit = Expect<Equal<typeof resLit, ColumnExpr<boolean>>>;
}

/** 5. Supports chaining with alias() */
{
    const aliased = boolCol.and(true).alias("out");
    type _Test5_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
}

/** 6. Supports chaining another .and() */
{
    const chained = boolCol.and(true).and(false);
    type _Test6_Chain = Expect<Equal<typeof chained, ColumnExpr<boolean>>>;
}

/** 7. Negative: missing required argument */
{
    // @ts-expect-error - and() requires an argument
    boolCol.and();
}
