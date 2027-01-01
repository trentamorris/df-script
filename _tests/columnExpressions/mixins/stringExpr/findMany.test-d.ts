import { testType } from "../../../testTypeHelper";
import { $df, ColumnExpr } from "../../../../src/index";

testType("Basic findMany returns ColumnExpr<number[]>", () => {
    const e: ColumnExpr<number[]> = $df.col("s").str.findMany(["a", "b"]);
    void e;
});

testType("Negative: single string pattern is rejected", () => {
    // @ts-expect-error - findMany requires an array of patterns
    $df.col("s").str.findMany("a");
});

testType("Negative: single RegExp pattern is rejected", () => {
    // @ts-expect-error - findMany requires an array of patterns
    $df.col("s").str.findMany(/a/);
});

testType("Mixed string and RegExp array returns ColumnExpr<number[]>", () => {
    const e: ColumnExpr<number[]> = $df.col("s").str.findMany(["a", /b/]);
    void e;
});

testType("Options object accepted", () => {
    const e: ColumnExpr<number[]> = $df.col("s").str.findMany(["a", "b"], {
        overlapping: false,
        leftmost: true,
        literal: true,
        asciiCaseInsensitive: true,
    });
    void e;
});

testType("Chained alias preserves ColumnExpr<number[]>", () => {
    const e: ColumnExpr<number[]> = $df.col("s").str.findMany(["a", "b"]).alias("pos");
    void e;
});
