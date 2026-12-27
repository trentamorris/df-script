import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const nullableNumCol = $df.col<number | null>("a");

/** 1. Returns ColumnExpr<number> */
{
    const res = numCol.radians();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.radians().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(numCol.radians().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Works inside df.withColumns() */
{
    const updated = df.withColumns(numCol.radians().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
}

/** 5. Works with nullable numeric column */
{
    const res = nullableNumCol.radians();
    type _Test5_Nullable = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 6. Negative: unexpected string argument */
{
    // @ts-expect-error - radians() takes 0 arguments
    numCol.radians("invalid");
}

/** 7. Negative: unexpected number argument */
{
    // @ts-expect-error - radians() takes 0 arguments
    numCol.radians(123);
}

/** 8. Negative: unexpected object argument */
{
    // @ts-expect-error - radians() takes 0 arguments
    numCol.radians({});
}
