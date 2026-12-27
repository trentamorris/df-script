import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["a", "b"], a: [1, 2], b: [true, false], s: ["x", "y"] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");
const strCol = $df.col<string>("s");

/** 1. Returns ColumnExpr */
{
    const res = numCol.max();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 2. Returns ColumnExpr on string and boolean expressions */
{
    const sMax = strCol.max();
    const bMax = boolCol.max();
    type _Test2a_Str = Expect<Equal<typeof sMax, ColumnExpr<any>>>;
    type _Test2b_Bool = Expect<Equal<typeof bMax, ColumnExpr<any>>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.max().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Works inside df.select() */
{
    const selected = df.select(numCol.max().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 5. Works inside df.select() with array syntax */
{
    const selected = df.select([numCol.max().alias("out")]);
    type _Test5_SelectArray = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Works inside df.withColumns() */
{
    const withCol = df.withColumns([numCol.max().alias("out")]);
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 7. Works inside groupBy().agg() */
{
    const agged = df.groupBy("g").agg(numCol.max().alias("out"));
    type _Test7_GroupByAgg = Expect<Equal<typeof agged, DataFrame<RowRecord>>>;
}

/** 8. Supports windowing with .over() */
{
    const winSingle = numCol.max().over("g");
    const winMulti = numCol.max().over(["g", "a"]);
    type _Test8a_OverSingle = Expect<Equal<typeof winSingle, ColumnExpr<any>>>;
    type _Test8b_OverMulti = Expect<Equal<typeof winMulti, ColumnExpr<any>>>;
}

/** 9. Supports .over() chained with alias() inside withColumns() */
{
    const withWin = df.withColumns([numCol.max().over("g").alias("out")]);
    type _Test9_WithOver = Expect<Equal<typeof withWin, DataFrame<RowRecord>>>;
}

/** 10. Supports arithmetic and comparison chaining */
{
    const added = numCol.max().add(1);
    const gt = numCol.max().gt(0);
    const chained = numCol.mul(2).max().alias("out");
    type _Test10a_Add = Expect<Equal<typeof added, ColumnExpr<any>>>;
    type _Test10b_Gt = Expect<Equal<typeof gt, ColumnExpr<any>>>;
    type _Test10c_Chained = Expect<Equal<typeof chained, ColumnExpr<any>>>;
}

/** 11. Negative: unexpected string argument */
{
    // @ts-expect-error - max() takes 0 arguments
    numCol.max("invalid");
}

/** 12. Negative: unexpected number argument */
{
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(123);
}

/** 13. Negative: unexpected boolean argument */
{
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(true);
}

/** 14. Negative: unexpected object argument */
{
    // @ts-expect-error - max() takes 0 arguments
    numCol.max({ skipNulls: true });
}

/** 15. Negative: unexpected multiple arguments */
{
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(1, 2);
}

/** 16. Negative: unexpected null argument */
{
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(null);
}

/** 17. Negative: unexpected undefined argument */
{
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(undefined);
}
