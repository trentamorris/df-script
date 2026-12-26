import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

const res1 = numCol.floorDiv(2);

/** 1. Signature returns ColumnExpr<number> for number literal */
{
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<number>>>;
}

/** 2. Accepts ColumnExpr<number> */
{
    const res2 = numCol.floorDiv($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res2, ColumnExpr<number>>>;
}

/** 3. Accepts bigint literal */
{
    const res3 = numCol.floorDiv(10n);
    type _Test3_BigInt = Expect<Equal<typeof res3, ColumnExpr<number>>>;
}

/** 4. Accepts null literal */
{
    const res4 = numCol.floorDiv(null);
    type _Test4_Null = Expect<Equal<typeof res4, ColumnExpr<number>>>;
}

/** 5. Accepts $df.lit() */
{
    const res5 = numCol.floorDiv($df.lit(5));
    type _Test5_Lit = Expect<Equal<typeof res5, ColumnExpr<number>>>;
}

/** 6. Supports chaining with alias() */
{
    const aliased = numCol.floorDiv(2).alias("out");
    type _Test6_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 7. Supports chaining with sum() and over() */
{
    const windowed = numCol.floorDiv(2).sum().over("g");
    type _Test7_Window = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 8. Negative: missing required argument */
{
    // @ts-expect-error - floorDiv() requires an argument
    numCol.floorDiv();
}

/** 9. Negative: invalid boolean argument */
{
    // @ts-expect-error - floorDiv() does not accept boolean
    numCol.floorDiv(true);
}

/** 10. Negative: invalid string argument */
{
    // @ts-expect-error - floorDiv() does not accept string
    numCol.floorDiv("2");
}

/** 11. Negative: invalid undefined argument */
{
    // @ts-expect-error - floorDiv() does not accept undefined
    numCol.floorDiv(undefined);
}

/** 12. Negative: invalid Date argument */
{
    // @ts-expect-error - floorDiv() does not accept Date
    numCol.floorDiv(new Date());
}

/** 13. Negative: invalid plain object argument */
{
    // @ts-expect-error - floorDiv() does not accept plain object
    numCol.floorDiv({});
}

/** 14. Negative: invalid raw array argument */
{
    // @ts-expect-error - floorDiv() does not accept raw array
    numCol.floorDiv([1, 2]);
}

/** 15. Nullable ColumnExpr<number | null> returns ColumnExpr<number | null> or ColumnExpr<number> */
{
    const nullableCol = $df.col<number | null>("a");
    const res15 = nullableCol.floorDiv(2);
    type _Test15_Nullable = Expect<Equal<typeof res15, ColumnExpr<number | null>>>;
}

/** 16. Chaining with comparison predicate gt() returns ColumnExpr<boolean> */
{
    const pred = numCol.floorDiv(2).gt(1);
    type _Test16_Gt = Expect<Equal<typeof pred, ColumnExpr<boolean>>>;
}

/** 17. Accepts literal 0 */
{
    const res17 = numCol.floorDiv(0);
    type _Test17_Zero = Expect<Equal<typeof res17, ColumnExpr<number>>>;
}

/** 18. Chaining with negative scalar literal */
{
    const res18 = numCol.floorDiv(-2);
    type _Test18_Neg = Expect<Equal<typeof res18, ColumnExpr<number>>>;
}
