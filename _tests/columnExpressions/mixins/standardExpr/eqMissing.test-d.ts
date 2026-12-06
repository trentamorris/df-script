import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

const res1 = numCol.eqMissing(10);

/** 1. Accepts scalar literal */
{
    type _Test1_Scalar = Expect<Equal<typeof res1, ColumnExpr<any>>>;
}

/** 2. Accepts ColumnExpr */
{
    const res2 = numCol.eqMissing($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
}

/** 3. Supports chaining with alias() */
{
    const aliased = numCol.eqMissing(10).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 4. Negative: missing required argument */
{
    // @ts-expect-error - eqMissing() requires an argument
    numCol.eqMissing();
}
