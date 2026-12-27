import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

// 1. Returns ColumnExpr<number>
{
    const res = numCol.nullCount();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

// 2. Supports chaining with alias()
{
    const aliased = numCol.nullCount().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

// 3. Works inside df.select()
{
    const selected = df.select(numCol.nullCount().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

// 4. Works inside df.withColumns()
{
    const withCol = df.withColumns(numCol.nullCount().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

// 5. Works inside df.groupBy().agg()
{
    const grouped = df.groupBy("g").agg(numCol.nullCount().alias("out"));
    type _Test5_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
}

// 6. Works with window .over()
{
    const windowed = numCol.nullCount().over("g").alias("out");
    type _Test6_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

// 7. Negative: unexpected string argument
{
    // @ts-expect-error - nullCount() takes 0 arguments
    numCol.nullCount("invalid");
}

// 8. Negative: unexpected number argument
{
    // @ts-expect-error - nullCount() takes 0 arguments
    numCol.nullCount(123);
}

// 9. Negative: unexpected options object argument
{
    // @ts-expect-error - nullCount() takes 0 arguments
    numCol.nullCount({ skipNaN: true });
}

// 10. Non-numeric string | null column returns ColumnExpr<number>
{
    const strNullCol = $df.col<string | null>("s");
    const res = strNullCol.nullCount();
    type _Test10_StrNull = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

// 11. Non-numeric boolean column returns ColumnExpr<number>
{
    const boolCol = $df.col<boolean>("b");
    const res = boolCol.nullCount();
    type _Test11_Bool = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

// 12. Non-numeric Date column returns ColumnExpr<number>
{
    const dateCol = $df.col<Date>("d");
    const res = dateCol.nullCount();
    type _Test12_Date = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

// 13. Nullable number | null column returns ColumnExpr<number>
{
    const numNullCol = $df.col<number | null>("n");
    const res = numNullCol.nullCount();
    type _Test13_NumNull = Expect<Equal<typeof res, ColumnExpr<number>>>;
}
