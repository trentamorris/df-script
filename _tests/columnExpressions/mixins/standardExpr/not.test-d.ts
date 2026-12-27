import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false], g: ["x", "y"] });
const boolCol = $df.col<boolean>("b");

/** 1. Returns ColumnExpr */
{
    const res = boolCol.not();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = boolCol.not().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(boolCol.not().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Works inside df.withColumns() */
{
    const withCol = df.withColumns(boolCol.not().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 5. Works inside df.filter() */
{
    const filtered = df.filter(boolCol.not());
    type _Test5_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
}

/** 6. Supports chaining with over() */
{
    const windowed = boolCol.not().over("g");
    type _Test6_Over = Expect<Equal<typeof windowed, ColumnExpr<boolean>>>;
}

/** 7. Supports chaining with not(), and(), or() */
{
    const chained = boolCol.not().not().and(boolCol).or(boolCol.not());
    type _Test7_Chain = Expect<Equal<typeof chained, ColumnExpr<boolean>>>;
}

/** 8. Negative: unexpected string argument */
{
    // @ts-expect-error - not() takes 0 arguments
    boolCol.not("invalid");
}

/** 9. Negative: unexpected number argument */
{
    // @ts-expect-error - not() takes 0 arguments
    boolCol.not(123);
}

/** 10. Negative: unexpected boolean argument */
{
    // @ts-expect-error - not() takes 0 arguments
    boolCol.not(true);
}

/** 11. Non-boolean column returns ColumnExpr<boolean> */
{
    const res = $df.col<number>("a").not();
    type _Test11_NumCol = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 12. $df.lit(true).not() returns ColumnExpr<boolean> */
{
    const res = $df.lit(true).not();
    type _Test12_Lit = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 13. Untyped $df.col("val").not() returns ColumnExpr<boolean> */
{
    const res = $df.col("val").not();
    type _Test13_Untyped = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}
