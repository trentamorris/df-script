import { $df } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

const res1 = numCol.cov(2);

/** 1. Accepts number or ColumnExpr */
{
    const res2 = numCol.cov($df.col<number>("b"));
    type _Test1_SameReturn = Expect<Equal<typeof res1, typeof res2>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.cov(2).alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, typeof res1>>;
}

/** 3. Negative: missing required argument */
{
    // @ts-expect-error - cov() requires an argument
    numCol.cov();
}
