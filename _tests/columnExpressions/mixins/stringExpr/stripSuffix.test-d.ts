import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello.txt"] });
const colExpr = $df.col<string>("s");

/** 1. stripSuffix returns ColumnExpr<string> */
{
    const out = colExpr.str.stripSuffix(".txt");
    type _Test1_Return = Expect<Equal<typeof out, ColumnExpr<string>>>;
}

/** 2. DataFrame select accepts stripSuffix expression */
{
    const selected = df.select(colExpr.str.stripSuffix(".txt").alias("out"));
    type _Test2_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 3. Negative: stripSuffix requires a string argument */
{
    // @ts-expect-error - stripSuffix() requires a string suffix
    colExpr.str.stripSuffix(123);
}

/** 4. Negative: stripSuffix requires an argument */
{
    // @ts-expect-error - stripSuffix() requires 1 argument
    colExpr.str.stripSuffix();
}
