import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

/** 1. Returns ColumnExpr */
{
    const res = boolCol.any();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = boolCol.any().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(boolCol.any().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: unexpected string argument */
{
    // @ts-expect-error - any() takes 0 arguments
    boolCol.any("invalid");
}

/** 5. Negative: unexpected number argument */
{
    // @ts-expect-error - any() takes 0 arguments
    boolCol.any(123);
}

/** 6. Works on numeric ColumnExpr (truthiness) and $df.lit() */
{
    const numAny = numCol.any();
    type _Test6_Num = Expect<Equal<typeof numAny, ColumnExpr<any>>>;
    const litAny = $df.lit(true).any();
    type _Test6_Lit = Expect<Equal<typeof litAny, ColumnExpr<any>>>;
}

/** 7. Works with groupBy().agg() and over() */
{
    const grouped = df.groupBy("a").agg(boolCol.any().alias("any_b"));
    type _Test7_Group = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
    const windowed = boolCol.any().over("a");
    type _Test7_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
}

/** 8. Negative: unexpected boolean / object arguments */
{
    // @ts-expect-error - any() takes 0 arguments
    boolCol.any(true);
    // @ts-expect-error - any() takes 0 arguments
    boolCol.any({});
}
