import { $df } from "df-script";
import type { ColumnExpr, DataFrame } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

interface StructVal {
    id: number;
    name: string;
}

const df = $df.dataFrame({
    g: ["x", "x", "y"],
    g1: ["x", "x", "y"],
    g2: [1, 1, 2],
    a: [1, 2, 3],
    arr: [[1, 2], [3], [4, 5]],
});

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");
const dateCol = $df.col<Date>("d");
const bigintCol = $df.col<bigint>("bi");
const nullableNumCol = $df.col<number | null>("nn");
const unknownCol = $df.col<unknown>("u");
const arrCol = $df.col<Array<number>>("arr");
const structCol = $df.col<StructVal>("st");

/** 1. Exact implode() signature on ColumnExpr<number> */
{
    const fn = numCol.implode;
    type _Test1 = Expect<Equal<typeof fn, () => ColumnExpr<number[]>>>;
}

/** 2. Return type for number */
{
    const res = numCol.implode();
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
}

/** 3. Return type for string */
{
    const res = strCol.implode();
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<string[]>>>;
}

/** 4. Return type for boolean */
{
    const res = boolCol.implode();
    type _Test4 = Expect<Equal<typeof res, ColumnExpr<boolean[]>>>;
}

/** 5. Return type for Date */
{
    const res = dateCol.implode();
    type _Test5 = Expect<Equal<typeof res, ColumnExpr<Date[]>>>;
}

/** 6. Return type for bigint */
{
    const res = bigintCol.implode();
    type _Test6 = Expect<Equal<typeof res, ColumnExpr<bigint[]>>>;
}

/** 7. Return type for number | null */
{
    const res = nullableNumCol.implode();
    type _Test7 = Expect<Equal<typeof res, ColumnExpr<(number | null)[]>>>;
}

/** 8. Return type for unknown */
{
    const res = unknownCol.implode();
    type _Test8 = Expect<Equal<typeof res, ColumnExpr<unknown[]>>>;
}

/** 9. Return type for Array<number> */
{
    const res = arrCol.implode();
    type _Test9 = Expect<Equal<typeof res, ColumnExpr<number[][]>>>;
}

/** 10. Return type for Struct */
{
    const res = structCol.implode();
    type _Test10 = Expect<Equal<typeof res, ColumnExpr<StructVal[]>>>;
}

/** 11. Literal expression $df.lit(1).implode() */
{
    const res = $df.lit(1).implode();
    type _Test11 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
}

/** 12. Double implode: .implode().implode() */
{
    const res = numCol.implode().implode();
    type _Test12 = Expect<Equal<typeof res, ColumnExpr<number[][]>>>;
}

/** 13. Chaining .alias() */
{
    const res = numCol.implode().alias("vals");
    type _Test13 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
}

/** 14. Chaining .over("g") */
{
    const res = numCol.implode().over("g");
    type _Test14 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
}

/** 15. Chaining .over(["g1", "g2"]) */
{
    const res = numCol.implode().over(["g1", "g2"]);
    type _Test15 = Expect<Equal<typeof res, ColumnExpr<number[]>>>;
}

/** 16. Chaining .arr.len() */
{
    const res = numCol.implode().arr.len();
    type _Test16 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 17. Chaining .arr.explode() */
{
    const res = numCol.implode().arr.explode();
    type _Test17 = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 18. DataFrame context: df.select(...) */
{
    const res = df.select(numCol.implode());
    type _Test18 = Expect<typeof res extends DataFrame<any> ? true : false>;
}

/** 19. DataFrame context: df.withColumns(...) */
{
    const res = df.withColumns(numCol.implode().alias("list"));
    type _Test19 = Expect<typeof res extends DataFrame<any> ? true : false>;
}

/** 20. DataFrame context: df.groupBy("g").agg(...) */
{
    const res = df.groupBy("g").agg(numCol.implode().alias("list"));
    type _Test20 = Expect<typeof res extends DataFrame<any> ? true : false>;
}

/** 21. DataFrame context: arr.eval($df.element().implode()) */
{
    const res = arrCol.arr.eval($df.element().implode());
    type _Test21 = Expect<typeof res extends ColumnExpr<any> ? true : false>;
}

/** 22. Negative check: unexpected string argument */
{
    // @ts-expect-error implode does not accept a string argument
    numCol.implode("a");
}

/** 23. Negative check: unexpected number argument */
{
    // @ts-expect-error implode does not accept a number argument
    numCol.implode(1);
}

/** 24. Negative check: unexpected boolean argument */
{
    // @ts-expect-error implode does not accept a boolean argument
    numCol.implode(true);
}

/** 25. Negative check: unexpected object argument */
{
    // @ts-expect-error implode does not accept an object argument
    numCol.implode({});
}
