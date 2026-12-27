import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

/** 1. Returns ColumnExpr */
{
    const res = numCol.sqrt();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.sqrt().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(numCol.sqrt().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Works inside df.withColumns() */
{
    const withCol = df.withColumns({ out: numCol.sqrt() });
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
}

/** 5. Supports chaining sqrt().sqrt(), abs().sqrt(), sqrt().mul(), sqrt().round() */
{
    const c1 = numCol.sqrt().sqrt().alias("fourth");
    const c2 = numCol.abs().sqrt().alias("abs_sqrt");
    const c3 = numCol.sqrt().mul(2).alias("doubled");
    const c4 = numCol.sqrt().round(2).alias("rounded");
    type _Test5a = Expect<Equal<typeof c1, ColumnExpr<any>>>;
    type _Test5b = Expect<Equal<typeof c2, ColumnExpr<any>>>;
    type _Test5c = Expect<Equal<typeof c3, ColumnExpr<any>>>;
    type _Test5d = Expect<Equal<typeof c4, ColumnExpr<any>>>;
}

/** 6. Works inside .over(), groupBy().agg(), filter(), and arr.eval() */
{
    const overExpr = numCol.sum().sqrt().over("g");
    const aggDf = df.groupBy("g").agg([numCol.sum().sqrt().alias("s")]);
    const filteredDf = df.filter(numCol.sqrt().gt(1));
    const arrEvalExpr = $df.col<number[]>("a").arr.eval($df.element().sqrt());
    type _Test6a = Expect<Equal<typeof overExpr, ColumnExpr<any>>>;
    type _Test6b = Expect<Equal<typeof aggDf, DataFrame<RowRecord>>>;
    type _Test6c = Expect<Equal<typeof filteredDf, DataFrame<RowRecord>>>;
    type _Test6d = Expect<Equal<typeof arrEvalExpr, ColumnExpr<any>>>;
}

/** 7. Negative: unexpected string argument */
{
    // @ts-expect-error - sqrt() takes 0 arguments
    numCol.sqrt("invalid");
}

/** 8. Negative: unexpected number argument */
{
    // @ts-expect-error - sqrt() takes 0 arguments
    numCol.sqrt(123);
}
