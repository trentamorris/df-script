import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Exact method signature () => ColumnExpr<number> */
{
    type _Test1_Sig = Expect<Equal<typeof numCol.ceil, () => ColumnExpr<number>>>;
}

/** 2. Strict ColumnExpr<number> return type */
{
    const res = numCol.ceil();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Chaining with alias() */
{
    const aliased = numCol.ceil().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 4. Chaining with add() */
{
    const added = numCol.ceil().add(1);
    type _Test4_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
}

/** 5. Works inside df.select() */
{
    const selected = df.select(numCol.ceil().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Works inside df.withColumns() */
{
    const updated = df.withColumns(numCol.ceil().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
}

/** 7. Works inside df.filter() via .gt(0) */
{
    const filtered = df.filter(numCol.ceil().gt(0));
    type _Test7_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 8. Negative: unexpected string argument */
{
    // @ts-expect-error - ceil() takes 0 arguments
    numCol.ceil("invalid");
}

/** 9. Negative: unexpected number argument */
{
    // @ts-expect-error - ceil() takes 0 arguments
    numCol.ceil(123);
}
