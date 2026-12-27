import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

/** 1. Returns ColumnExpr */
{
    const res = numCol.log(10);
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 2. Supports chaining with alias() */
{
    const aliased = numCol.log().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
}

/** 3. Works inside df.select() */
{
    const selected = df.select(numCol.log(2).alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 4. Negative: invalid base string argument */
{
    // @ts-expect-error - base must be number
    numCol.log("10");
}

/** 5. Negative: invalid base boolean argument */
{
    // @ts-expect-error - base must be number
    numCol.log(true);
}

/** 6. Default base via undefined */
{
    const res = numCol.log(undefined);
    type _Test6_Default = Expect<Equal<typeof res, ColumnExpr<any>>>;
}

/** 7. Works inside df.withColumns() */
{
    const out = df.withColumns(numCol.log().alias("out"));
    type _Test7_WithColumns = Expect<Equal<typeof out, DataFrame<RowRecord>>>;
}

/** 8. Negative: too many arguments */
{
    // @ts-expect-error - log accepts at most 1 argument
    numCol.log(10, 2);
}

/** 9. Negative: invalid base null argument */
{
    // @ts-expect-error - base must be number
    numCol.log(null);
}

/** 10. Negative: invalid base object argument */
{
    // @ts-expect-error - base must be number
    numCol.log({});
}
