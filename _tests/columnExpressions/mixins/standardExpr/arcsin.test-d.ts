import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [0, 0.5, 1], b: [true, false, true] });
const numCol = $df.col<number>("a");

/** 1. Exact method signature */
{
    type _Test1_Sig = Expect<Equal<typeof numCol.arcsin, () => ColumnExpr<number>>>;
}

/** 2. Returns ColumnExpr<number> */
{
    const res = numCol.arcsin();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.arcsin().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 4. Supports chaining with add() */
{
    const added = numCol.arcsin().add(1);
    type _Test4_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
}

/** 5. Works inside df.select() */
{
    const selected = df.select(numCol.arcsin().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.arcsin().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 7. Works inside df.filter() via comparison */
{
    const filtered = df.filter(numCol.arcsin().gt(0));
    type _Test7_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 8. Negative: unexpected string argument */
{
    // @ts-expect-error - arcsin() takes 0 arguments
    numCol.arcsin("invalid");
}

/** 9. Negative: unexpected number argument */
{
    // @ts-expect-error - arcsin() takes 0 arguments
    numCol.arcsin(123);
}

/** 10. Negative: unexpected boolean argument */
{
    // @ts-expect-error - arcsin() takes 0 arguments
    numCol.arcsin(true);
}

/** 11. Negative: unexpected null argument */
{
    // @ts-expect-error - arcsin() takes 0 arguments
    numCol.arcsin(null);
}

/** 12. Negative: unexpected object argument */
{
    // @ts-expect-error - arcsin() takes 0 arguments
    numCol.arcsin({});
}
