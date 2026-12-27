import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

/** 1. Returns ColumnExpr<number | null> */
{
    const res = numCol.nanMin();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.nanMin().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(numCol.nanMin().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Works inside df.withColumns() */
{
    const withCol = df.withColumns(numCol.nanMin().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 5. Works inside df.groupBy().agg() */
{
    const grouped = df.groupBy("g").agg(numCol.nanMin().alias("out"));
    type _Test5_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
}

/** 6. Supports window .over() */
{
    const windowed = numCol.nanMin().over("g");
    type _Test6_Over = Expect<Equal<typeof windowed, ColumnExpr<number | null>>>;
}

/** 7. Negative: unexpected string argument */
{
    // @ts-expect-error - nanMin() takes 0 arguments
    numCol.nanMin("invalid");
}

/** 8. Negative: unexpected number argument */
{
    // @ts-expect-error - nanMin() takes 0 arguments
    numCol.nanMin(123);
}

/** 9. Negative: unexpected options object argument */
{
    // @ts-expect-error - nanMin() takes 0 arguments
    numCol.nanMin({ skipNulls: true });
}

/** 10. Nullable column: ColumnExpr<number | null> */
{
    const nullableCol = $df.col<number | null>("a");
    const res = nullableCol.nanMin();
    type _Test10_Nullable = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 11. Nullable column: ColumnExpr<number | undefined> */
{
    const undefCol = $df.col<number | undefined>("a");
    const res = undefCol.nanMin();
    type _Test11_Undefined = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 12. Computed expression: numCol.mul(2).nanMin() */
{
    const res = numCol.mul(2).nanMin();
    type _Test12_Computed = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 13. Window .over() with multi-column partition */
{
    const res = numCol.nanMin().over(["g", "a"]);
    type _Test13_MultiOver = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 14. Non-numeric column: string */
{
    const strCol = $df.col<string>("g");
    const res = strCol.nanMin();
    type _Test14_String = Expect<Equal<typeof res, ColumnExpr<string | null>>>;
}
