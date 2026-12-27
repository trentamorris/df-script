import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2, 3] });
const numCol = $df.col<number>("a");

/** 1. Method exists on ColumnExpr */
{
    const fn = numCol.rollingRank;
    type _Test1_Exists = Expect<Equal<typeof fn, (windowSize: number) => ColumnExpr<number>>>;
}

/** 2. Return type is ColumnExpr<number> */
{
    const expr = numCol.rollingRank(2);
    type _Test2_Return = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 3. Usable in select */
{
    const res = df.select([numCol.rollingRank(2).alias("r")]);
    type _Test3_Select = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
}

/** 4. Usable in withColumns */
{
    const res = df.withColumns(numCol.rollingRank(3).alias("r"));
    type _Test4_WithColumns = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
}

/** 5. Invalid windowSize type is rejected */
{
    // @ts-expect-error windowSize must be a number
    numCol.rollingRank("2");
}
