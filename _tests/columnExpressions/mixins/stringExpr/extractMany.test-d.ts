import { $df, ColumnExpr } from "df-script";

/** 1. extractMany returns ColumnExpr<string[]> */
{
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", "b"]);
    void expr;
}

/** 2. extractMany with RegExp array returns ColumnExpr<string[]> */
{
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany([/a/, /b/]);
    void expr;
}

/** 3. extractMany with options returns ColumnExpr<string[]> */
{
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", "b"], {
        overlapping: true,
        asciiCaseInsensitive: true,
        groupIndex: 0
    });
    void expr;
}

/** 4. extractMany with leftmost option returns ColumnExpr<string[]> */
{
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", "b"], {
        leftmost: true
    });
    void expr;
}

/** 5. extractMany chains into .arr namespace */
{
    const lenExpr: ColumnExpr<number> = $df.col("s").str.extractMany(["a", "b"]).arr.len();
    void lenExpr;
}

/** 6. extractMany supports .alias() */
{
    const aliased: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a"]).alias("ext");
    void aliased;
}

/** 7. extractMany with mixed (string | RegExp)[] input */
{
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", /b/]);
    void expr;
}

/** 8. extractMany with { overlapping: true, leftmost: false } */
{
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", "b"], {
        overlapping: true,
        leftmost: false
    });
    void expr;
}

/** 9. extractMany rejects invalid groupIndex type */
{
    // @ts-expect-error groupIndex must be a number or string
    const expr = $df.col("s").str.extractMany(["a"], { groupIndex: true });
    void expr;
}
