import { $df } from "df-script";
import type { HorizontalExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

testType("Variadic column names return HorizontalExpr", () => {
    const h1 = $df.horizontal("a", "b");
    type _Test = Expect<Equal<typeof h1, HorizontalExpr>>;
});

testType("Array of column names returns HorizontalExpr", () => {
    const h2 = $df.horizontal(["a", "b"]);
    type _Test = Expect<Equal<typeof h2, HorizontalExpr>>;
});

testType("Selector ($df.all()) returns HorizontalExpr", () => {
    const h3 = $df.horizontal($df.all());
    type _Test = Expect<Equal<typeof h3, HorizontalExpr>>;
});

testType("Negative: boolean is not valid IntoExprArg", () => {
    // @ts-expect-error - boolean is not valid IntoExprArg
    $df.horizontal(true);
});

testType("Negative: number is not valid IntoExprArg", () => {
    // @ts-expect-error - number is not valid IntoExprArg
    $df.horizontal(123);
});
