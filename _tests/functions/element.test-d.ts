import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

testType("Default generic is ColumnExpr<unknown> (no any)", () => {
    const e1 = $df.element();
    type _Test = Expect<Equal<typeof e1, ColumnExpr<unknown>>>;
});

testType("Explicit generic T = number", () => {
    const e2 = $df.element<number>();
    type _Test = Expect<Equal<typeof e2, ColumnExpr<number>>>;
});

testType("Explicit generic T = string", () => {
    const e3 = $df.element<string>();
    type _Test = Expect<Equal<typeof e3, ColumnExpr<string>>>;
});

testType("Negative type tests", () => {
    // @ts-expect-error - element() takes no arguments
    $df.element("a");
});
