import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

/** 1. Method exists on ColumnExpr */
{
    const expr = numCol.over("group");
    type _Test1_Exists = Expect<Equal<typeof expr, ColumnExpr<number>>>;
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

/** 6. Positive: .over(...).alias("out"), df.select(...), df.withColumns(...) */
{
    const expr = numCol.sum().over("b").alias("out");
    type _Test6_Alias = Expect<Equal<typeof expr, ColumnExpr<number>>>;
    const res = df.select([expr]);
    type _Test6_Select = Expect<Equal<typeof res, DataFrame<RowRecord>>>;
    const withRes = df.withColumns({ out: expr });
    type _Test6_WithColumns = Expect<Equal<typeof withRes, DataFrame<RowRecord>>>;
}

/** 7. Positive: chaining after .over(...) */
{
    const chained = numCol.mean().over("b").add(1).alias("plus_one");
    type _Test7_Chained = Expect<Equal<typeof chained, ColumnExpr<number>>>;
}

/** 8. Negative: .over() missing argument */
{
    // @ts-expect-error - missing partitionBy argument
    numCol.sum().over();
}

/** 9. Negative: .over(123) */
{
    // @ts-expect-error - number is not a valid partitionBy argument
    numCol.sum().over(123);
}

/** 10. Negative: .over(true) */
{
    // @ts-expect-error - boolean is not a valid partitionBy argument
    numCol.sum().over(true);
}

/** 11. Negative: .over([123]) */
{
    // @ts-expect-error - numeric array is not a valid partitionBy argument
    numCol.sum().over([123]);
}

/** 12. Positive: .over([]) empty partition list */
{
    const expr = numCol.sum().over([]);
    type _Test12_EmptyList = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 13. Positive: chained lag().lag().over("group") */
{
    const expr = numCol.lag(1).lag(1).over("group");
    type _Test13_ChainedLag = Expect<Equal<typeof expr, ColumnExpr<number>>>;
}

/** 14. Negative: .over(null) */
{
    // @ts-expect-error - null is not a valid partitionBy argument
    numCol.sum().over(null);
}
