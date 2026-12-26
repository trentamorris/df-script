import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

/** 1. dot(number) returns ColumnExpr<number | null> */
{
    const res = numCol.dot(2);
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 2. dot(ColumnExpr<number>) returns ColumnExpr<number | null> */
{
    const res = numCol.dot($df.col<number>("b"));
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 3. dot(number[]) returns ColumnExpr<number | null> */
{
    const res = numCol.dot([1, 2, 3]);
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 4. Supports chaining with alias() */
{
    const aliased = numCol.dot(2).alias("out");
    type _Test4 = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
}

/** 5. Negative: missing required argument */
{
    // @ts-expect-error - dot() requires an argument
    numCol.dot();
}

/** 6. Negative: invalid argument type */
{
    // @ts-expect-error - dot() does not accept a plain object
    numCol.dot({});
}
