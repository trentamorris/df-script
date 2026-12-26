import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. startsWith returns ColumnExpr<boolean> */
{
    const expr = colExpr.str.startsWith("he");
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
}

/** 2. startsWith parameter signature */
{
    const fn = colExpr.str.startsWith;
    type _Test2_Signature = Expect<Equal<typeof fn, (prefix: string) => ColumnExpr<boolean>>>;
}

/** 3. DataFrame select accepts startsWith expression */
{
    const selected = df.select(colExpr.str.startsWith("he").alias("sw"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: missing prefix argument */
{
    // @ts-expect-error - startsWith() requires a string prefix
    colExpr.str.startsWith();
}

/** 5. Negative: non-string prefix argument */
{
    // @ts-expect-error - startsWith() requires a string prefix
    colExpr.str.startsWith(123);
}
