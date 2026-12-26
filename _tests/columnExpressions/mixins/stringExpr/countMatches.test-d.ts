import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ s: ["hello"] });
const colExpr = $df.col<string>("s");

/** 1. Namespace method exists on str */
{
    const fn = colExpr.str.countMatches;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof colExpr.str.countMatches>>;
}

/** 2. Namespace property is accessible on ColumnExpr */
{
    const ns = colExpr.str;
    type _Test2_Namespace = Expect<Equal<typeof ns, typeof colExpr.str>>;
}

/** 3. countMatches with string pattern returns ColumnExpr<number> */
{
    const res = colExpr.str.countMatches("a");
    type _Test3_String = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 4. countMatches with RegExp pattern returns ColumnExpr<number> */
{
    const res = colExpr.str.countMatches(/a/g);
    type _Test4_RegExp = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 5. countMatches with literal option returns ColumnExpr<number> */
{
    const res = colExpr.str.countMatches(".", { literal: true });
    type _Test5_Literal = Expect<Equal<typeof res, ColumnExpr<number>>>;
}

/** 6. DataFrame select accepts countMatches expression */
{
    const selected = df.select(colExpr.str.countMatches("l").alias("out"));
    type _Test6_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
}

/** 7. Negative: invalid alias argument */
{
    // @ts-expect-error - alias() requires a string
    colExpr.str.countMatches("a").alias(123);
}
