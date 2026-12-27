import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

/** 1. Method exists on ColumnExpr */
{
    const fn = numCol.rollingSum;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.rollingSum>>;
}

/** 2. Returns ColumnExpr<number> */
{
    const res = numCol.rollingSum(2);
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.rollingSum(3).alias("r_sum");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Works inside df.select() */
{
    const selected = df.select(numCol.rollingSum(2).alias("r_sum"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Negative: invalid windowSize string argument */
{
    // @ts-expect-error - windowSize must be number
    numCol.rollingSum("2");
}

/** 6. Negative: missing required windowSize argument */
{
    // @ts-expect-error - windowSize is required
    numCol.rollingSum();
}
