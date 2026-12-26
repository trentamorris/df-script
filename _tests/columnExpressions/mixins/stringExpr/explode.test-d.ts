import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.explode;
    type _Test1_Exists = Expect<Equal<typeof fn, () => ColumnExpr<string[]>>>;
}

/** 2. Return type of explode() is ColumnExpr<string[]> */
{
    const res = colExpr.str.explode();
    type _Test2_ReturnType = Expect<Equal<typeof res, ColumnExpr<string[]>>>;
}

/** 3. explode() chains with .arr namespace */
{
    const len = colExpr.str.explode().arr.len();
    type _Test3_ChainArrLen = Expect<Equal<typeof len, ColumnExpr<number>>>;
}

/** 4. DataFrame select accepts explode() ColumnExpr */
{
    const selected = df.select(colExpr.str.explode().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Negative: explode() takes no arguments */
{
    // @ts-expect-error - explode() takes no arguments
    colExpr.str.explode(",");
}

/** 6. Negative: invalid alias argument on explode() */
{
    // @ts-expect-error - alias() requires a string
    colExpr.str.explode().alias(123);
}
