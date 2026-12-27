import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false], c: ["x", "y"] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");
const strCol = $df.col<string>("c");

/** 1. Returns ColumnExpr */
{
    const res = numCol.sum();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.sum().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 3. Supports chaining with over() single column */
{
    const windowed = numCol.sum().over("b").alias("out");
    type _Test3_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 4. Supports chaining with over() multiple columns */
{
    const windowed = numCol.sum().over(["b", "c"]).alias("out");
    type _Test4_OverMulti = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 5. Supports chaining with over([]) empty partition list */
{
    const windowed = numCol.sum().over([]).alias("out");
    type _Test5_OverEmpty = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
}

/** 6. Works inside df.select() and groupBy().agg() */
{
    const selected = df.select(numCol.sum().alias("out"));
    type _Test6_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    const grouped = df.groupBy("b").agg(numCol.sum().alias("out"));
    type _Test6_GroupBy = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
}

/** 7. Works inside df.withColumns() */
{
    const added = df.withColumns([numCol.sum().over("b").alias("out")]);
    type _Test7_WithColumns = Expect<Equal<typeof added, DataFrame<RowRecord>>>;
}

/** 8. Chaining before and after sum() */
{
    const chainedBefore = numCol.mul(2).add(1).sum();
    type _Test8_Before = Expect<Equal<typeof chainedBefore, ColumnExpr<any>>>;

    const chainedAfter = numCol.sum().round(2).add(1).alias("out");
    type _Test8_After = Expect<Equal<typeof chainedAfter, ColumnExpr<any>>>;
}

/** 9. Callable on typed boolean and string ColumnExpr */
{
    const bRes = boolCol.sum();
    type _Test9_Bool = Expect<Equal<typeof bRes, ColumnExpr<any>>>;
    const sRes = strCol.sum();
    type _Test9_Str = Expect<Equal<typeof sRes, ColumnExpr<any>>>;
}

/** 10. Negative: unexpected string argument */
{
    // @ts-expect-error - sum() takes 0 arguments
    numCol.sum("invalid");
}

/** 11. Negative: unexpected number argument */
{
    // @ts-expect-error - sum() takes 0 arguments
    numCol.sum(123);
}

/** 12. Negative: unexpected boolean argument */
{
    // @ts-expect-error - sum() takes 0 arguments
    numCol.sum(true);
}

/** 13. Negative: unexpected null argument */
{
    // @ts-expect-error - sum() takes 0 arguments
    numCol.sum(null);
}

/** 14. Negative: unexpected object argument */
{
    // @ts-expect-error - sum() takes 0 arguments
    numCol.sum({});
}
