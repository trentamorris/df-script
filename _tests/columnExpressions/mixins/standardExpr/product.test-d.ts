import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

// 1. Returns ColumnExpr<number>
{
    const res = numCol.product();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

// 2. Supports chaining with alias()
{
    const aliased = numCol.product().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

// 3. Works inside df.select()
{
    const selected = df.select(numCol.product().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

// 4. Works inside df.withColumns()
{
    const withCol = df.withColumns(numCol.product().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

// 5. Works inside df.groupBy().agg()
{
    const grouped = df.groupBy("g").agg(numCol.product().alias("out"));
    type _Test5_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
}

// 6. Works with .over() windowing
{
    const windowed = numCol.product().over("g").alias("out");
    type _Test6_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

// 7. Supports downstream numeric chaining
{
    const chained = numCol.product().add(1).alias("out");
    type _Test7_Chain = Expect<Equal<typeof chained, ColumnExpr<any>>>;
}

// 8. Negative: unexpected string argument
{
    // @ts-expect-error - product() takes 0 arguments
    numCol.product("invalid");
}

// 9. Negative: unexpected number argument
{
    // @ts-expect-error - product() takes 0 arguments
    numCol.product(123);
}

// 10. Negative: unexpected options object argument
{
    // @ts-expect-error - product() takes 0 arguments
    numCol.product({ skipNulls: true });
}
