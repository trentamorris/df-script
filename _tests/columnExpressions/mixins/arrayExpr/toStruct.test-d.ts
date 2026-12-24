import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [[1, 2]] });
const colExpr = $df.col<number[]>("a");

/** 1. toStruct() returns ColumnExpr<unknown> */
{
    const expr = colExpr.arr.toStruct();
    type _Test1_Return = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 2. toStruct() accepts fields string[] option */
{
    const expr = colExpr.arr.toStruct({ fields: ["x", "y"] });
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 3. toStruct() accepts upperBound option */
{
    const expr = colExpr.arr.toStruct({ upperBound: 3 });
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 4. toStruct() accepts fields generator function option */
{
    const expr = colExpr.arr.toStruct({ fields: (i: number) => `f_${i}`, upperBound: 2 });
    type _Test4 = Expect<Equal<typeof expr, ColumnExpr<unknown>>>;
}

/** 5. select() and withColumns() accept toStruct() expression */
{
    const selected = df.select(colExpr.arr.toStruct({ fields: ["x", "y"] }).alias("s"));
    const withCol = df.withColumns(colExpr.arr.toStruct({ fields: ["x", "y"] }).alias("s"));
    type _Test5a = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test5b = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 6. Chaining with .struct.field() */
{
    const chained = colExpr.arr.toStruct({ fields: ["x", "y"] }).struct.field("x").alias("x");
    type _Test6_Chain = Expect<Equal<typeof chained, ColumnExpr<unknown>>>;
}

/** 7. Negative: invalid upperBound type */
{
    // @ts-expect-error - upperBound must be number
    colExpr.arr.toStruct({ upperBound: "two" });
}

/** 8. Negative: unexpected extra argument */
{
    // @ts-expect-error - toStruct accepts at most 1 options argument
    colExpr.arr.toStruct({}, true);
}
