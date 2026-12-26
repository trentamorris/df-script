import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.lenBytes;
    type _Test1_Exists = Expect<Equal<typeof fn, () => ColumnExpr<number>>>;
}

/** 2. Return type of lenBytes() is ColumnExpr<number> */
{
    const expr = colExpr.str.lenBytes();
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 3. Namespace property is accessible on ColumnExpr */
{
    const ns = colExpr.str;
    type _Test3_Namespace = Expect<Equal<typeof ns, typeof colExpr.str>>;
}

/** 4. DataFrame select accepts lenBytes() expression */
{
    const selected = df.select(colExpr.str.lenBytes().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Chaining arithmetic on lenBytes() preserves ColumnExpr<number> */
{
    const chained = colExpr.str.lenBytes().add(1);
    type _Test5_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 6. Negative: lenBytes() takes no arguments */
{
    // @ts-expect-error - lenBytes() accepts 0 arguments
    colExpr.str.lenBytes("invalid");
}

/** 7. Negative: invalid alias argument */
{
    // @ts-expect-error - alias() requires a string
    colExpr.str.lenBytes().alias(123);
}
