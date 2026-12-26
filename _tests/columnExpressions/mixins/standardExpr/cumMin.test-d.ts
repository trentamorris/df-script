import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const dateCol = $df.col<Date>("d");
const bigIntCol = $df.col<bigint>("b");

/** 1. Method exists on ColumnExpr */
{
    const fn = numCol.cumMin;
    type _Test = Expect<Equal<typeof fn, (reverse?: boolean) => ColumnExpr<number>>>;
}

/** 2. Default call returns ColumnExpr<number> for number column */
{
    const res = numCol.cumMin();
    type _Test = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Explicit reverse boolean argument returns ColumnExpr<number> */
{
    const res = numCol.cumMin(true);
    type _Test = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 4. Explicit reverse false argument returns ColumnExpr<number> */
{
    const res = numCol.cumMin(false);
    type _Test = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 5. Preserves generic type T for string column */
{
    const res = strCol.cumMin();
    type _Test = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 6. Preserves generic type T for Date column */
{
    const res = dateCol.cumMin();
    type _Test = Expect<Equal<typeof res, ColumnExpr<Date>>>;
}

/** 7. Preserves generic type T for bigint column */
{
    const res = bigIntCol.cumMin();
    type _Test = Expect<Equal<typeof res, ColumnExpr<bigint>>>;
}

/** 8. Works chained with alias and over */
{
    const res = numCol.cumMin().over("g").alias("c");
    type _Test = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 9. Rejects non-boolean argument */
{
    // @ts-expect-error reverse must be boolean
    numCol.cumMin("true");
}

/** 10. Rejects extra arguments */
{
    // @ts-expect-error cumMin accepts at most 1 argument
    numCol.cumMin(true, false);
}

/** 11. Preserves generic type T for boolean column */
{
    const boolCol = $df.col<boolean>("flag");
    const res = boolCol.cumMin();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 12. Preserves nullable union type T for number | null column */
{
    const nullNumCol = $df.col<number | null>("nn");
    const res = nullNumCol.cumMin();
    type _Test = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 13. Preserves unknown type */
{
    const unknownCol = $df.col<unknown>("u");
    const res = unknownCol.cumMin();
    type _Test = Expect<Equal<typeof res, ColumnExpr<unknown>>>;
}

/** 14. Usable inside df.select(...) */
{
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select([numCol.cumMin().alias("c")]);
    type _Check = typeof res;
}

/** 15. Works chained with cumMax and add */
{
    const res1 = numCol.cumMin().cumMax();
    type _Test1 = Expect<Equal<typeof res1, ColumnExpr<number>>>;

    const res2 = numCol.cumMin().add(1);
    type _Test2 = Expect<Equal<typeof res2, ColumnExpr<number>>>;
}
