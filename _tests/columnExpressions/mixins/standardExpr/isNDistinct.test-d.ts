import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], s: ["x", "y"] });
const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");

/** 1. Method exists on ColumnExpr */
{
    const fn = numCol.isNDistinct;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.isNDistinct>>;
}

/** 2. Returns ColumnExpr<boolean> with index only */
{
    const res = numCol.isNDistinct(0);
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 3. Accepts options object with nullOnOob */
{
    const res = strCol.isNDistinct(-1, { nullOnOob: false });
    type _Test3_Opts = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 4. Supports chaining with alias() */
{
    const aliased = numCol.isNDistinct(0).alias("first");
    type _Test4_Alias = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
}

/** 5. Works inside df.select() */
{
    const selected = df.select(numCol.isNDistinct(0).alias("first"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 6. Negative: missing index argument */
{
    // @ts-expect-error - isNDistinct() requires index argument
    numCol.isNDistinct();
}

/** 7. Negative: string index argument */
{
    // @ts-expect-error - index must be a number
    numCol.isNDistinct("0");
}

/** 8. Negative: invalid nullOnOob option type */
{
    // @ts-expect-error - nullOnOob must be boolean
    numCol.isNDistinct(0, { nullOnOob: "yes" });
}
