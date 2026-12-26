import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1.5, -2.5], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Exact signature: () => ColumnExpr<number> */
{
    type _Test1_Sig = Expect<Equal<typeof numCol.floor, () => ColumnExpr<number>>>;
}

/** 2. Strict return type is ColumnExpr<number> */
{
    const res = numCol.floor();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Chaining with alias() */
{
    const aliased = numCol.floor().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 4. Chaining with add() */
{
    const added = numCol.floor().add(1);
    type _Test4_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
}

/** 5. Works inside df.select() */
{
    const selected = df.select(numCol.floor().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.floor().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 7. Works inside df.filter() via .gt(0) */
{
    const filtered = df.filter(numCol.floor().gt(0));
    type _Test7_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 8. Negative: unexpected string argument */
{
    // @ts-expect-error - floor() takes 0 arguments
    numCol.floor("invalid");
}

/** 9. Negative: unexpected number argument */
{
    // @ts-expect-error - floor() takes 0 arguments
    numCol.floor(123);
}

/** 10. Negative: unexpected object argument */
{
    // @ts-expect-error - floor() takes 0 arguments
    numCol.floor({});
}
