import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";
import { $df } from "df-script";

testType("$df.col(\"a\") infers ColumnExpr<{ a: any }>", () => {
    const colA = $df.col("a");
    type _Test = Expect<Equal<typeof colA, ColumnExpr<{ a: any }>>>;
});

testType("$df.col([\"a\", \"b\"]) infers ColumnExpr<{ a: any; b: any }>", () => {
    const colMulti = $df.col(["a", "b"]);
    type _Test = Expect<Equal<typeof colMulti, ColumnExpr<{ a: any; b: any }>>>;
});

testType("Explicit generic $df.col<{ id: number }>(\"id\")", () => {
    const colTyped = $df.col<{ id: number }>("id");
    type _Test = Expect<Equal<typeof colTyped, ColumnExpr<{ id: number }>>>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - col() requires an argument
    $df.col();
});
