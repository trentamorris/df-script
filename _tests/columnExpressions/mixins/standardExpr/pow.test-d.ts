import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [3, 4], g: ["x", "y"] });
const numCol = $df.col<number>("a");

const res1 = numCol.pow(2);

/** 1. Accepts number literal and returns ColumnExpr<number> */
{
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<number>>>;
}

/** 2. Accepts ColumnExpr exponent */
{
    const res2 = numCol.pow($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res2, ColumnExpr<number>>>;
}

/** 3. Accepts bigint exponent */
{
    const resBi = numCol.pow(10n);
    type _Test3_Bi = Expect<Equal<typeof resBi, ColumnExpr<number>>>;
}

/** 4. Accepts null exponent */
{
    const resNull = numCol.pow(null);
    type _Test4_Null = Expect<Equal<typeof resNull, ColumnExpr<number>>>;
}

/** 5. Accepts lit() exponent */
{
    const resLit = numCol.pow($df.lit(5));
    type _Test5_Lit = Expect<Equal<typeof resLit, ColumnExpr<number>>>;
}

/** 6. Supports alias() chaining */
{
    const aliased = numCol.pow(2).alias("out");
    type _Test6_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 7. Works inside select() */
{
    const selected = df.select([numCol.pow(2).alias("p")]);
    type _Test7_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 8. Works inside withColumns() */
{
    const updated = df.withColumns([numCol.pow(2).alias("p")]);
    type _Test8_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
}

/** 9. Works inside filter() */
{
    const filtered = df.filter(numCol.pow(2).gt(1));
    type _Test9_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 10. Supports .over() windowing */
{
    const windowed = numCol.pow(2).over("g");
    type _Test10_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 11. Supports arithmetic chaining */
{
    const chained = numCol.pow(2).add(1).round(2);
    type _Test11_Chain = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 12. Negative: missing required argument */
{
    // @ts-expect-error - pow() requires an argument
    numCol.pow();
}

/** 13. Negative: invalid boolean argument */
{
    // @ts-expect-error - pow() does not accept boolean
    numCol.pow(true);
}

/** 14. Negative: invalid string argument */
{
    // @ts-expect-error - pow() does not accept string
    numCol.pow("2");
}

/** 15. Negative: invalid undefined argument */
{
    // @ts-expect-error - pow() does not accept undefined
    numCol.pow(undefined);
}

/** 16. Negative: invalid Date argument */
{
    // @ts-expect-error - pow() does not accept Date
    numCol.pow(new Date());
}

/** 17. Negative: invalid plain object argument */
{
    // @ts-expect-error - pow() does not accept plain object
    numCol.pow({});
}

/** 18. Negative: invalid raw array argument */
{
    // @ts-expect-error - pow() does not accept raw array
    numCol.pow([1, 2]);
}
