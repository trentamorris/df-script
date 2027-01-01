import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

testType("Object mapping returns ColumnExpr<Record<string, unknown>>", () => {
    const st1 = $df.struct({ x: "a", y: "b" });
    type _Test = Expect<Equal<typeof st1, ColumnExpr<Record<string, unknown>>>>;
});

testType("Positional expressions return ColumnExpr<Record<string, unknown>>", () => {
    const st2 = $df.struct($df.col("a"), $df.col("b"));
    type _Test = Expect<Equal<typeof st2, ColumnExpr<Record<string, unknown>>>>;
});

testType("Array of expressions returns ColumnExpr<Record<string, unknown>>", () => {
    const st3 = $df.struct(["a", "b"]);
    type _Test = Expect<Equal<typeof st3, ColumnExpr<Record<string, unknown>>>>;
});

testType("Negative: missing fields argument", () => {
    // @ts-expect-error - missing fields argument
    $df.struct();
});

testType("Negative: number is not valid StructArg", () => {
    // @ts-expect-error - number is not valid StructArg
    $df.struct(123);
});
