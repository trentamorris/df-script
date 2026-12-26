import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1.0, 2.0], b: [1.0, 3.0] });
const numCol = $df.col<number>("a");

/** 1. Method exists on ColumnExpr */
{
    const fn = numCol.isClose;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.isClose>>;
}

/** 2. Returns ColumnExpr<boolean> with scalar argument */
{
    const res = numCol.isClose(1.0);
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 3. Accepts ColumnExpr argument */
{
    const res = numCol.isClose($df.col("b"));
    type _Test3_ColArg = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 4. Accepts array literal argument */
{
    const res = numCol.isClose([1.0, 2.0]);
    type _Test4_ArrayArg = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 5. Accepts full IsCloseOptions object */
{
    const res = numCol.isClose(1.0, { absTol: 1e-6, relTol: 1e-5, nansEqual: true });
    type _Test5_Options = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 6. Accepts empty options object */
{
    const res = numCol.isClose(1.0, {});
    type _Test6_EmptyOptions = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 7. Supports chaining with alias() */
{
    const aliased = numCol.isClose(1.0).alias("out");
    type _Test7_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
}

/** 8. Works inside df.select() */
{
    const selected = df.select(numCol.isClose($df.col("b")).alias("out"));
    type _Test8_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 9. Negative: missing required first argument */
{
    // @ts-expect-error - isClose() requires at least 1 argument
    numCol.isClose();
}

/** 10. Negative: unknown option property */
{
    // @ts-expect-error - invalid option key
    numCol.isClose(1.0, { unknownTol: 0.1 });
}

/** 11. Negative: wrong option value type */
{
    // @ts-expect-error - absTol must be a number
    numCol.isClose(1.0, { absTol: "1e-6" });
}
