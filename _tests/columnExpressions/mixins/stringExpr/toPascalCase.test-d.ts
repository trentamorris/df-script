import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello_world"] });
const colExpr = $df.col<string>("s");

/** 1. toPascalCase returns ColumnExpr<string> */
{
    const res = colExpr.str.toPascalCase();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 2. Chaining with alias preserves expression */
{
    const res = colExpr.str.toPascalCase().alias("pascal");
    type _Test2_Alias = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 3. DataFrame select accepts toPascalCase expression */
{
    const selected = df.select(colExpr.str.toPascalCase().alias("pascal"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: toPascalCase takes no arguments */
{
    // @ts-expect-error - toPascalCase() takes 0 arguments
    colExpr.str.toPascalCase("extra");
}
