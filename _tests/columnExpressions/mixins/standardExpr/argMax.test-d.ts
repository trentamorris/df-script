import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false], g: ["x", "y"] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

/** 1. Returns ColumnExpr */
{
    const res = numCol.argMax();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.argMax().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(numCol.argMax().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Works on boolean ColumnExpr */
{
    const res = boolCol.argMax();
    type _Test4_Bool = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 5. Works with over() single and multi-column */
{
    const overOne = numCol.argMax().over("g");
    const overMany = numCol.argMax().over(["g", "a"]);
    type _Test5_OverOne = Expect<Equal<typeof overOne, ColumnExpr<any>>>;
    type _Test5_OverMany = Expect<Equal<typeof overMany, ColumnExpr<any>>>;
}

/** 6. Negative: unexpected string argument */
{
    // @ts-expect-error - argMax() takes 0 arguments
    numCol.argMax("invalid");
}

/** 7. Negative: unexpected number argument */
{
    // @ts-expect-error - argMax() takes 0 arguments
    numCol.argMax(123);
}

/** 8. Negative: unexpected boolean argument */
{
    // @ts-expect-error - argMax() takes 0 arguments
    numCol.argMax(true);
}
