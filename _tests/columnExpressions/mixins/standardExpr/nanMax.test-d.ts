import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["a", "b"], a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Returns ColumnExpr<number | null> */
{
    const res = numCol.nanMax();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.nanMax().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(numCol.nanMax().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Works inside df.withColumns() */
{
    const added = df.withColumns(numCol.nanMax().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof added, DataFrame<RowRecord>>>;
}

/** 5. Works inside df.groupBy().agg() */
{
    const grouped = df.groupBy("g").agg(numCol.nanMax().alias("out"));
    type _Test5_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
}

/** 6. Works with .over() windowing */
{
    const windowed = df.withColumns(numCol.nanMax().over("g").alias("out"));
    type _Test6_Over = Expect<Equal<typeof windowed, DataFrame<RowRecord>>>;
}

/** 7. Negative: unexpected string argument */
{
    // @ts-expect-error - nanMax() takes 0 arguments
    numCol.nanMax("invalid");
}

/** 8. Negative: unexpected number argument */
{
    // @ts-expect-error - nanMax() takes 0 arguments
    numCol.nanMax(123);
}

/** 9. Negative: unexpected object argument */
{
    // @ts-expect-error - nanMax() takes 0 arguments
    numCol.nanMax({ skipNaN: true });
}

/** 10. Non-numeric column: string */
{
    const strCol = $df.col<string>("g");
    const res = strCol.nanMax();
    type _Test10_String = Expect<Equal<typeof res, ColumnExpr<string | null>>>;
}

/** 11. Non-numeric column: boolean */
{
    const boolCol = $df.col<boolean>("b");
    const res = boolCol.nanMax();
    type _Test11_Boolean = Expect<Equal<typeof res, ColumnExpr<boolean | null>>>;
}

/** 12. Non-numeric column: Date */
{
    const dateCol = $df.col<Date>("d");
    const res = dateCol.nanMax();
    type _Test12_Date = Expect<Equal<typeof res, ColumnExpr<Date | null>>>;
}

/** 13. Downstream chaining: .isNan(), .isNull(), .add() */
{
    const isNanExpr = numCol.nanMax().isNan();
    const isNullExpr = numCol.nanMax().isNull();
    const addExpr = numCol.nanMax().add(1);
    type _Test13_IsNaN = Expect<Equal<typeof isNanExpr, ColumnExpr<boolean | null>>>;
    type _Test13_IsNull = Expect<Equal<typeof isNullExpr, ColumnExpr<boolean>>>;
    type _Test13_Add = Expect<Equal<typeof addExpr, ColumnExpr<number | null>>>;
}
