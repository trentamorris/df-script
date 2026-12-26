import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello_world"] });
const colExpr = $df.col<string>("s");

/** 1. toSnakeCase returns ColumnExpr<string> */
{
    const res = colExpr.str.toSnakeCase();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 2. Chaining with alias preserves expression */
{
    const res = colExpr.str.toSnakeCase().alias("snake");
    type _Test2_Alias = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 3. DataFrame select accepts toSnakeCase expression */
{
    const selected = df.select(colExpr.str.toSnakeCase().alias("snake"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: toSnakeCase takes no arguments */
{
    // @ts-expect-error - toSnakeCase() takes 0 arguments
    colExpr.str.toSnakeCase("extra");
}
