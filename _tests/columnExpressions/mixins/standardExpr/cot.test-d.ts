import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

/** 1. Signature returns ColumnExpr<number> */
{
    const res = numCol.cot();
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.cot().alias("out");
    type _Test2 = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 3. Supports chaining arithmetic methods */
{
    const chained = numCol.cot().add(1);
    type _Test3 = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 4. Works inside df.select() */
{
    const selected = df.select(numCol.cot().alias("out"));
    type _Test4 = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.cot().alias("out"));
    type _Test5 = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 6. Works inside .over() */
{
    const windowed = numCol.cot().over("g").alias("out");
    type _Test6 = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 7. Works with $df.lit() */
{
    const litCot = $df.lit(1).cot();
    type _Test7 = Expect<Equal<typeof litCot, ColumnExpr<number>>>;
}

/** 8. Negative: unexpected string argument */
{
    // @ts-expect-error - cot() takes 0 arguments
    numCol.cot("invalid");
}

/** 9. Negative: unexpected number argument */
{
    // @ts-expect-error - cot() takes 0 arguments
    numCol.cot(123);
}

/** 10. Negative: unexpected options object argument */
{
    // @ts-expect-error - cot() takes 0 arguments
    numCol.cot({});
}
