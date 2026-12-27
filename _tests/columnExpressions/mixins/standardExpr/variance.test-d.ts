import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Exact signature is () => ColumnExpr<any> */
{
    const res = numCol.variance();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.variance().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 3. Supports chaining with add() */
{
    const added = numCol.variance().add(1);
    type _Test3_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
}

/** 4. Works inside df.select() */
{
    const selected = df.select(numCol.variance().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Works inside df.withColumns() */
{
    const withCol = df.withColumns({ out: numCol.variance() });
    type _Test5_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 6. Works inside groupBy().agg() */
{
    const grouped = df.groupBy("b").agg([numCol.variance().alias("v")]);
    type _Test6_GroupBy = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
}

/** 7. Works with .over() windowing */
{
    const windowed = numCol.variance().over("b").alias("w");
    type _Test7_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
}

/** 8. Negative: unexpected string argument */
{
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance("invalid");
}

/** 9. Negative: unexpected number argument */
{
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance(123);
}

/** 10. Negative: unexpected boolean argument */
{
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance(true);
}

/** 11. Negative: unexpected object argument */
{
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance({ ddof: 1 });
}

/** 12. Negative: unexpected null argument */
{
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance(null);
}
