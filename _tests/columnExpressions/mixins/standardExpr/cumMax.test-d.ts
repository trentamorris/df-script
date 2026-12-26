import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const dateCol = $df.col<Date>("d");
const bigIntCol = $df.col<bigint>("b");

/** 1. Method exists on ColumnExpr */
{
    const fn = numCol.cumMax;
    type _Test = Expect<Equal<typeof fn, (reverse?: boolean) => ColumnExpr<number>>>;
}

/** 2. Default call returns ColumnExpr<number> for number column */
{
    const res = numCol.cumMax();
    type _Test = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 3. Explicit reverse boolean argument returns ColumnExpr<number> */
{
    const res = numCol.cumMax(true);
    type _Test = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 4. Explicit reverse false argument returns ColumnExpr<number> */
{
    const res = numCol.cumMax(false);
    type _Test = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 5. Preserves generic type T for string column */
{
    const res = strCol.cumMax();
    type _Test = Expect<Equal<typeof res, ColumnExpr<string>>>;
}

/** 6. Preserves generic type T for Date column */
{
    const res = dateCol.cumMax();
    type _Test = Expect<Equal<typeof res, ColumnExpr<Date>>>;
}

/** 7. Preserves generic type T for bigint column */
{
    const res = bigIntCol.cumMax();
    type _Test = Expect<Equal<typeof res, ColumnExpr<bigint>>>;
}

/** 8. Works chained with alias and over */
{
    const res = numCol.cumMax().over("g").alias("c");
    type _Test = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 9. Rejects non-boolean argument */
{
    // @ts-expect-error reverse must be boolean
    numCol.cumMax("true");
}

/** 10. Rejects extra arguments */
{
    // @ts-expect-error cumMax accepts at most 1 argument
    numCol.cumMax(true, false);
}

/** 11. Preserves generic type T for boolean column */
{
    const boolCol = $df.col<boolean>("flag");
    const res = boolCol.cumMax();
    type _Test = Expect<Equal<typeof res, ColumnExpr<boolean>>>;
}

/** 12. Preserves nullable union type T for number | null column */
{
    const nullNumCol = $df.col<number | null>("nn");
    const res = nullNumCol.cumMax();
    type _Test = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
}

/** 13. Preserves unknown type */
{
    const unknownCol = $df.col<unknown>("u");
    const res = unknownCol.cumMax();
    type _Test = Expect<Equal<typeof res, ColumnExpr<unknown>>>;
}

/** 14. Usable inside df.select(...) */
{
    const df = $df.dataFrame({ a: [1, 2, 3] });
    const res = df.select([numCol.cumMax().alias("c")]);
    type _Check = typeof res;
}

/** 15. Works chained with cumMin and add */
{
    const res1 = numCol.cumMax().cumMin();
    type _Test1 = Expect<Equal<typeof res1, ColumnExpr<number>>>;

    const res2 = numCol.cumMax().add(1);
    type _Test2 = Expect<Equal<typeof res2, ColumnExpr<number>>>;
}
