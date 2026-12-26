import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Returns ColumnExpr<number> */
{
    const res = numCol.bitwiseOr();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.bitwiseOr().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(numCol.bitwiseOr().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Works inside df.groupBy().agg() */
{
    const agg = df.groupBy("b").agg(numCol.bitwiseOr().alias("out"));
    type _Test4_Agg = Expect<Equal<typeof agg, DataFrame<RowRecord>>>;
}

/** 5. Supports .over() windowing */
{
    const windowed = numCol.bitwiseOr().over("b").alias("out");
    type _Test5_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 6. Negative: unexpected string argument */
{
    // @ts-expect-error - bitwiseOr() takes 0 arguments
    numCol.bitwiseOr("invalid");
}

/** 7. Negative: unexpected numeric argument */
{
    // @ts-expect-error - bitwiseOr() takes 0 arguments
    numCol.bitwiseOr(123);
}
