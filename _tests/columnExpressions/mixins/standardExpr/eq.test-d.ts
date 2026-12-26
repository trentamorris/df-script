import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");

/** 1. Accepts scalar number literal and returns ColumnExpr<boolean> */
{
    const res = numCol.eq(10);
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 2. Accepts scalar null literal */
{
    const res = numCol.eq(null);
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 3. Accepts scalar string literal */
{
    const res = strCol.eq("hello");
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 4. Accepts ColumnExpr operand */
{
    const res = numCol.eq($df.col<number>("b"));
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 5. Accepts $df.lit() operand */
{
    const res = numCol.eq($df.lit(10));
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 6. Accepts array literal operand */
{
    const res = numCol.eq([1, 2, 3]);
    type _Check = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 7. Supports chaining with alias() */
{
    const aliased = numCol.eq(10).alias("out");
    type _Check = Expect<Equal<typeof aliased, ColumnExpr<boolean>>>;
}

/** 8. Negative: missing required argument */
{
    // @ts-expect-error - eq() requires an argument
    numCol.eq();
}
