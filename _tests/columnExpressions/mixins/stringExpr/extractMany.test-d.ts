import { testType } from "../../../testTypeHelper";
import { $df, ColumnExpr } from "df-script";

testType("extractMany returns ColumnExpr<string[]>", () => {
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", "b"]);
    void expr;
});

testType("extractMany with RegExp array returns ColumnExpr<string[]>", () => {
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany([/a/, /b/]);
    void expr;
});

testType("extractMany with options returns ColumnExpr<string[]>", () => {
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", "b"], {
        overlapping: true,
        asciiCaseInsensitive: true,
        groupIndex: 0
    });
    void expr;
});

testType("extractMany with leftmost option returns ColumnExpr<string[]>", () => {
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", "b"], {
        leftmost: true
    });
    void expr;
});

testType("extractMany chains into .arr namespace", () => {
    const lenExpr: ColumnExpr<number> = $df.col("s").str.extractMany(["a", "b"]).arr.len();
    void lenExpr;
});

testType("extractMany supports .alias()", () => {
    const aliased: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a"]).alias("ext");
    void aliased;
});

testType("extractMany with mixed (string | RegExp)[] input", () => {
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", /b/]);
    void expr;
});

testType("extractMany with { overlapping: true, leftmost: false }", () => {
    const expr: ColumnExpr<string[]> = $df.col("s").str.extractMany(["a", "b"], {
        overlapping: true,
        leftmost: false
    });
    void expr;
});

testType("extractMany rejects invalid groupIndex type", () => {
    // @ts-expect-error groupIndex must be a number or string
    const expr = $df.col("s").str.extractMany(["a"], { groupIndex: true });
    void expr;
});
