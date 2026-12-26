import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], arr: [[8, -27]] });
const numCol = $df.col<number>("a");
const arrCol = $df.col<number[]>("arr");

/** 1. Real method signature takes 0 arguments and returns ColumnExpr */
{
    type CbrtSig = typeof numCol.cbrt;
    type _Test1_Sig = Expect<Equal<CbrtSig, () => ColumnExpr<any>>>;
}

/** 2. Returns ColumnExpr<any> */
{
    const res = numCol.cbrt();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.cbrt().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Supports chaining with abs() and round() */
{
    const chained = numCol.cbrt().abs().round(2);
    type _Test4_Chain = Expect<Equal<typeof chained, ColumnExpr<any>>>;
}

/** 5. Works inside df.select() */
{
    const selected = df.select(numCol.cbrt().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.cbrt().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 7. Works inside arr.eval() */
{
    const evaled = arrCol.arr.eval($df.element().cbrt());
    type _Test7_ArrEval = Expect<Equal<typeof evaled, ColumnExpr<any>>>;
}

/** 8. Works with $df.lit() */
{
    const litCbrt = $df.lit(27).cbrt();
    type _Test8_Lit = Expect<Equal<typeof litCbrt, ColumnExpr<any>>>;
}

/** 9. Negative: unexpected string argument */
{
    // @ts-expect-error - cbrt() takes 0 arguments
    numCol.cbrt("invalid");
}

/** 10. Negative: unexpected number argument */
{
    // @ts-expect-error - cbrt() takes 0 arguments
    numCol.cbrt(123);
}

/** 11. Negative: unexpected boolean argument */
{
    // @ts-expect-error - cbrt() takes 0 arguments
    numCol.cbrt(true);
}

/** 12. Negative: unexpected object argument */
{
    // @ts-expect-error - cbrt() takes 0 arguments
    numCol.cbrt({});
}
