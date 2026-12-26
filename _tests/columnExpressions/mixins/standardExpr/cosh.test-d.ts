import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Method signature accepts zero arguments and returns ColumnExpr<number> */
{
    type _Sig = Expect<Equal<typeof numCol.cosh, () => ColumnExpr<number>>>;
}

/** 2. Return type is ColumnExpr<number> */
{
    const res = numCol.cosh();
    type _Ret = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.cosh().alias("out");
    type _Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Works inside df.select() */
{
    const selected = df.select(numCol.cosh().alias("out"));
    type _Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.cosh().alias("out"));
    type _With = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 6. Negative: unexpected string argument */
{
    // @ts-expect-error - cosh() takes 0 arguments
    numCol.cosh("invalid");
}

/** 7. Negative: unexpected number argument */
{
    // @ts-expect-error - cosh() takes 0 arguments
    numCol.cosh(123);
}

/** 8. Negative: unexpected options object argument */
{
    // @ts-expect-error - cosh() takes 0 arguments
    numCol.cosh({});
}
