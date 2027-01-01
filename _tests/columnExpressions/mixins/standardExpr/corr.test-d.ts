import { $df, ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

testType("Accepts numeric scalar and returns ColumnExpr<number | null>", () => {
    const res = numCol.corr(2);
    type _Check = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Accepts ColumnExpr<number> and returns ColumnExpr<number | null>", () => {
    const res = numCol.corr($df.col<number>("b"));
    type _Check = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Accepts numeric array literal", () => {
    const res = numCol.corr([1, 2, 3]);
    type _Check = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.corr($df.col<number>("b")).alias("out");
    type _Check = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
});

testType("Supports chaining with over()", () => {
    const windowed = numCol.corr($df.col<number>("b")).over("g");
    type _Check = Expect<Equal<typeof windowed, ColumnExpr<number | null>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - corr() requires an argument
    numCol.corr();
});

testType("Negative: string is not a valid NumericSeriesArg", () => {
    // @ts-expect-error - string is not accepted by corr()
    numCol.corr("b");
});

testType("Negative: extra unexpected options argument", () => {
    // @ts-expect-error - corr() takes only 1 argument
    numCol.corr($df.col<number>("b"), { method: "pearson" });
});
