import { $df } from "df-script";
import type { ColumnExpr, DataFrame, NumericArg, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [3, 4] });
const numCol = $df.col<number>("a");
const otherCol = $df.col<number>("b");

/** 1. Exact method signature */
{
    type _Test1_Sig = Expect<Equal<typeof numCol.arctan2, (val: NumericArg) => ColumnExpr<number>>>;
}

/** 2. Accepts number scalar and returns ColumnExpr<number> */
{
    const res = numCol.arctan2(2);
    type _Test2_Number = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Accepts ColumnExpr<number> RHS */
{
    const res = numCol.arctan2(otherCol);
    type _Test3_Expr = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 4. Accepts bigint scalar */
{
    const res = numCol.arctan2(10n);
    type _Test4_Bi = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 5. Accepts null scalar */
{
    const res = numCol.arctan2(null);
    type _Test5_Null = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 6. Accepts lit() expression */
{
    const res = numCol.arctan2($df.lit(5));
    type _Test6_Lit = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 7. Supports chaining with alias() */
{
    const aliased = numCol.arctan2(2).alias("out");
    type _Test7_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 8. Supports chaining with add() */
{
    const added = numCol.arctan2(2).add(1);
    type _Test8_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
}

/** 9. Works inside df.select() */
{
    const selected = df.select(numCol.arctan2(otherCol).alias("out"));
    type _Test9_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 10. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.arctan2(2).alias("out"));
    type _Test10_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 11. Works inside df.filter() via comparison */
{
    const filtered = df.filter(numCol.arctan2(otherCol).gt(0));
    type _Test11_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 12. Negative: missing required argument */
{
    // @ts-expect-error - arctan2() requires an argument
    numCol.arctan2();
}

/** 13. Negative: extra unexpected argument */
{
    // @ts-expect-error - arctan2() takes 1 argument
    numCol.arctan2(1, 2);
}

/** 14. Negative: invalid boolean argument */
{
    // @ts-expect-error - arctan2() does not accept boolean
    numCol.arctan2(true);
}

/** 15. Negative: invalid string argument */
{
    // @ts-expect-error - arctan2() does not accept string
    numCol.arctan2("2");
}

/** 16. Negative: invalid undefined argument */
{
    // @ts-expect-error - arctan2() does not accept undefined
    numCol.arctan2(undefined);
}

/** 17. Negative: invalid Date argument */
{
    // @ts-expect-error - arctan2() does not accept Date
    numCol.arctan2(new Date());
}

/** 18. Negative: invalid plain object argument */
{
    // @ts-expect-error - arctan2() does not accept plain object
    numCol.arctan2({});
}

/** 19. Negative: invalid raw array argument */
{
    // @ts-expect-error - arctan2() does not accept raw array
    numCol.arctan2([1, 2]);
}
