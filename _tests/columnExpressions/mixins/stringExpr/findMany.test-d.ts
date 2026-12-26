import { $df, ColumnExpr } from "../../../../src/index";

/** 1. Basic findMany returns ColumnExpr<number[]> */
{
    const e: ColumnExpr<number[]> = $df.col("s").str.findMany(["a", "b"]);
    void e;
}

/** 2. Negative: single string pattern is rejected */
{
    // @ts-expect-error - findMany requires an array of patterns
    $df.col("s").str.findMany("a");
}

/** 3. Negative: single RegExp pattern is rejected */
{
    // @ts-expect-error - findMany requires an array of patterns
    $df.col("s").str.findMany(/a/);
}

/** 4. Mixed string and RegExp array returns ColumnExpr<number[]> */
{
    const e: ColumnExpr<number[]> = $df.col("s").str.findMany(["a", /b/]);
    void e;
}

/** 5. Options object accepted */
{
    const e: ColumnExpr<number[]> = $df.col("s").str.findMany(["a", "b"], {
        overlapping: false,
        leftmost: true,
        literal: true,
        asciiCaseInsensitive: true,
    });
    void e;
}

/** 6. Chained alias preserves ColumnExpr<number[]> */
{
    const e: ColumnExpr<number[]> = $df.col("s").str.findMany(["a", "b"]).alias("pos");
    void e;
}
