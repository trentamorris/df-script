import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.lenChars;
    type _Test1_Exists = Expect<Equal<typeof fn, () => ColumnExpr<number>>>;
}

/** 2. Return type of lenChars() is ColumnExpr<number> */
{
    const out = colExpr.str.lenChars();
    type _Test2_Return = Expect<Equal<typeof out, ColumnExpr<number>>>;
}

/** 3. DataFrame select accepts lenChars expression */
{
    const selected = df.select(colExpr.str.lenChars().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: lenChars() takes no arguments */
{
    // @ts-expect-error - lenChars() does not accept arguments
    colExpr.str.lenChars(1);
}
