import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

/** 1. Method exists on ColumnExpr */
{
    const fn = numCol.over;
    type _Test1_Exists = Expect<Equal<typeof fn, typeof numCol.over>>;
}

/** 2. Positive: .over("group") */
{
    const expr = numCol.mean().over("group");
    type _Test2_SingleString = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 3. Positive: .over(["a", "b"]) */
{
    const expr = numCol.sum().over(["a", "b"]);
    type _Test3_StringArray = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 4. Positive: .over($df.col("a")) */
{
    const expr = numCol.sum().over($df.col("a"));
    type _Test4_Expr = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 5. Positive: .over([$df.col("a"), "b"]) */
{
    const expr = numCol.sum().over([$df.col("a"), "b"]);
    type _Test5_MixedArray = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 6. Positive: .over(...).alias("out") and df.select(...) */
{
    const expr = numCol.sum().over("b").alias("out");
    type _Test6_Alias = Expect<Equal<typeof expr, ColumnExpr<number>>>;
    const res = df.select([expr]);
    type _Test6_Select = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
}

/** 7. Negative: .over() missing argument */
{
    // @ts-expect-error - missing partitionBy argument
    numCol.sum().over();
}

/** 8. Negative: .over(123) */
{
    // @ts-expect-error - number is not a valid partitionBy argument
    numCol.sum().over(123);
}

/** 9. Negative: .over(true) */
{
    // @ts-expect-error - boolean is not a valid partitionBy argument
    numCol.sum().over(true);
}
