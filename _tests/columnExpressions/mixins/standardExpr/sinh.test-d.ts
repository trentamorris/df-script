import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

/** 1. Returns ColumnExpr<number> */
{
    const res = numCol.sinh();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.sinh().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
}

/** 3. Works inside df.select() and df.withColumns() */
{
    const selected = df.select(numCol.sinh().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    const withCol = df.withColumns({ out: numCol.sinh() });
    type _Test3_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 4. Supports numeric chaining after sinh() */
{
    const chained = numCol.sinh().add(1).alias("shifted");
    type _Test4_Chained = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 5. Works inside .over(), groupBy().agg(), and filter() */
{
    const windowed = numCol.sinh().over("b").alias("w");
    type _Test5_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
    const agg = df.groupBy("b").agg(numCol.sinh().sum().alias("s"));
    type _Test5_Agg = Expect<Equal<typeof agg, DataFrame<RowRecord>>>;
    const filtered = df.filter(numCol.sinh().gt(0));
    type _Test5_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 6. Negative: unexpected string argument */
{
    // @ts-expect-error - sinh() takes 0 arguments
    numCol.sinh("invalid");
}

/** 7. Negative: unexpected number argument */
{
    // @ts-expect-error - sinh() takes 0 arguments
    numCol.sinh(123);
}

/** 8. Negative: unexpected null argument */
{
    // @ts-expect-error - sinh() takes 0 arguments
    numCol.sinh(null);
}

/** 9. Negative: unexpected boolean argument */
{
    // @ts-expect-error - sinh() takes 0 arguments
    boolCol.sinh(true);
}
