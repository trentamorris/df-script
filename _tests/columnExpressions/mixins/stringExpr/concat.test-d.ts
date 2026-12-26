import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"], other: ["world"] });
const colExpr = $df.col<string>("s");
const otherExpr = $df.col<string>("other");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.concat;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.concat>>;
}

/** 2. Calling concat with string literal returns ColumnExpr<string> */
{
    const out = colExpr.str.concat("!");
    type _Test2_Literal = Expect<Equal<typeof out, ColumnExpr<string>>>;
}

/** 3. Calling concat with ColumnExpr returns ColumnExpr<string> */
{
    const out = colExpr.str.concat(otherExpr);
    type _Test3_Expr = Expect<Equal<typeof out, ColumnExpr<string>>>;
}

/** 4. Calling concat can be chained */
{
    const out = colExpr.str.concat("!").str.concat("?");
    type _Test4_Chain = Expect<Equal<typeof out, ColumnExpr<string>>>;
}

/** 5. DataFrame select accepts concat ColumnExpr */
{
    const selected = df.select(colExpr.str.concat("!").alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Negative: invalid alias argument */
{
    // @ts-expect-error - alias() requires a string
    colExpr.str.concat("!").alias(123);
}
