import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");

testType("dot(number) returns ColumnExpr<number | null>", () => {
    const res = numCol.dot(2);
    type _Test1 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("dot(ColumnExpr<number>) returns ColumnExpr<number | null>", () => {
    const res = numCol.dot($df.col<number>("b"));
    type _Test2 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("dot(number[]) returns ColumnExpr<number | null>", () => {
    const res = numCol.dot([1, 2, 3]);
    type _Test3 = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.dot(2).alias("out");
    type _Test4 = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - dot() requires an argument
    numCol.dot();
});

testType("Negative: invalid argument type", () => {
    // @ts-expect-error - dot() does not accept a plain object
    numCol.dot({});
});
