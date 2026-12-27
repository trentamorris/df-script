import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

/** 1. Unseeded returns ColumnExpr<number> */
{
    const res = numCol.rand();
    type _Test1_Unseeded = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 2. Seeded returns ColumnExpr<number> */
{
    const res = numCol.rand(42);
    type _Test2_Seeded = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Seeded with options returns ColumnExpr<number> */
{
    const res = numCol.rand(42, { min: 1, max: 10, integer: true });
    type _Test3_Options = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 4. Supports chaining with alias() and add() */
{
    const res = numCol.rand(42).add(1).alias("out");
    type _Test4_Chain = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 5. Works inside df.select() and df.withColumns() */
{
    const selected = df.select(numCol.rand().alias("out"));
    const updated = df.withColumns(numCol.rand().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    type _Test5_WithColumns = Expect<Equal<typeof updated, DataFrame<RowRecord>>>;
}

/** 6. Negative: string seed is rejected */
{
    // @ts-expect-error - seed must be number | undefined
    numCol.rand("42");
}

/** 7. Negative: non-boolean integer option is rejected */
{
    // @ts-expect-error - integer must be boolean
    numCol.rand(42, { integer: "yes" });
}

/** 8. Negative: non-numeric min option is rejected */
{
    // @ts-expect-error - min must be number
    numCol.rand(42, { min: "0" });
}

/** 9. Negative: non-numeric max option is rejected */
{
    // @ts-expect-error - max must be number
    numCol.rand(42, { max: "10" });
}
