import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

testType("Single column name returns ColumnExpr<unknown>", () => {
    const ex1 = $df.exclude("a");
    type _Test = Expect<Equal<typeof ex1, ColumnExpr<unknown>>>;
});

testType("Array of column names returns ColumnExpr<unknown>", () => {
    const ex2 = $df.exclude(["a", "b"]);
    type _Test = Expect<Equal<typeof ex2, ColumnExpr<unknown>>>;
});

testType("Negative: missing argument", () => {
    // @ts-expect-error - missing argument
    $df.exclude();
});

testType("Negative: invalid argument type", () => {
    // @ts-expect-error - invalid argument type
    $df.exclude(123);
});

testType("Negative: array with non-string", () => {
    // @ts-expect-error - array with non-string
    $df.exclude(["a", 123]);
});
