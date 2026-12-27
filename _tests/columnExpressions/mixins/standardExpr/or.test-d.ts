import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [true, false], b: [false, true], g: ["x", "y"] });
const boolCol = $df.col<boolean>("b");

// 1. Returns ColumnExpr<boolean> with boolean literal
{
    const res = boolCol.or(true);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

// 2. Accepts ColumnExpr argument
{
    const res = boolCol.or($df.col<boolean>("a"));
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

// 3. Accepts null literal
{
    const res = boolCol.or(null);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

// 4. Accepts boolean array
{
    const res = boolCol.or([true, false]);
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

// 5. Supports alias()
{
    const aliased = boolCol.or(true).alias("out");
    type _Test = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
}

// 6. Works in select()
{
    const selected = df.select([boolCol.or($df.col<boolean>("a")).alias("out")]);
    type _Test = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

// 7. Works in withColumns()
{
    const updated = df.withColumns(boolCol.or(false).alias("out"));
    type _Test = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
}

// 8. Works in filter()
{
    const filtered = df.filter(boolCol.or($df.col<boolean>("a")));
    type _Test = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

// 9. Works with over()
{
    const windowed = boolCol.or($df.col<boolean>("a")).over("g");
    type _Test = Expect<Equal<typeof windowed, ColumnExpr<boolean>>>;
}

// 10. Supports chaining with not() and and()
{
    const chained = boolCol.or(false).not().and(true);
    type _Test = Expect<Equal<typeof chained, ColumnExpr<boolean>>>;
}

// 11. Negative: missing required argument
{
    // @ts-expect-error - or() requires an argument
    boolCol.or();
}

// 12. Negative: invalid numeric argument
{
    // @ts-expect-error - or() does not accept a number
    boolCol.or(123);
}

// 13. Negative: invalid string argument
{
    // @ts-expect-error - or() does not accept a string
    boolCol.or("true");
}

// 14. Chained with comparison expressions (isNull / gt)
{
    const numCol = $df.col<number | null>("x");
    const expr = numCol.isNull().or(numCol.gt(8));
    type _Test = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
}
