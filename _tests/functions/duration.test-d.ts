import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../testTypeHelper";
import { testType } from "../testTypeHelper";

testType("String shorthand returns ColumnExpr<number>", () => {
    const d1 = $df.duration("1d 12h");
    type _Test = Expect<Equal<typeof d1, ColumnExpr<number>>>;
});

testType("Options object returns ColumnExpr<number>", () => {
    const d2 = $df.duration({ d: 1, h: 2 });
    type _Test = Expect<Equal<typeof d2, ColumnExpr<number>>>;
});

testType("Dynamic expression component returns ColumnExpr<number>", () => {
    const d3 = $df.duration({ s: $df.col("n") });
    type _Test = Expect<Equal<typeof d3, ColumnExpr<number>>>;
});

testType("Default call returns ColumnExpr<number>", () => {
    const d4 = $df.duration();
    type _Test = Expect<Equal<typeof d4, ColumnExpr<number>>>;
});

testType("Negative: number is not valid DurationArg", () => {
    // @ts-expect-error - number is not valid DurationArg
    $df.duration(123);
});

testType("Negative: boolean is not valid DurationArg", () => {
    // @ts-expect-error - boolean is not valid DurationArg
    $df.duration(true);
});

testType("Negative: invalid component value", () => {
    // @ts-expect-error - invalid component value
    $df.duration({ d: true });
});
