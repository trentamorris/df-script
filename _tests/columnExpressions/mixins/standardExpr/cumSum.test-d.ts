import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Method exists on ColumnExpr", () => {
    const fn = numCol.cumSum;
    type _Test1 = Expect<Equal<typeof fn, (reverse?: boolean) => ColumnExpr<number>>>;
});

testType("Default call returns ColumnExpr<number>", () => {
    const expr = numCol.cumSum();
    type _Test2 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Explicit reverse: true returns ColumnExpr<number>", () => {
    const expr = numCol.cumSum(true);
    type _Test3 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Explicit reverse: false returns ColumnExpr<number>", () => {
    const expr = numCol.cumSum(false);
    type _Test4 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Calling on boolean column returns ColumnExpr<number>", () => {
    const expr = boolCol.cumSum();
    type _Test5 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Chaining alias() and over() preserves type", () => {
    const expr = numCol.cumSum().over("g").alias("cs");
    type _Test6 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Negative: non-boolean reverse argument rejected", () => {
    // @ts-expect-error reverse must be boolean
    numCol.cumSum("true");
});

testType("Negative: too many arguments rejected", () => {
    // @ts-expect-error cumSum accepts at most 1 argument
    numCol.cumSum(true, false);
});

testType("Additional input types (number | null, bigint, string, unknown)", () => {
    const nullableCol = $df.col<number | null>("n");
    const bigintCol = $df.col<bigint>("bi");
    const strCol = $df.col<string>("s");
    const unknownCol = $df.col<unknown>("u");
    type _T1 = Expect<Equal<ReturnType<typeof nullableCol.cumSum>, ColumnExpr<number>>>;
    type _T2 = Expect<Equal<ReturnType<typeof bigintCol.cumSum>, ColumnExpr<number>>>;
    type _T3 = Expect<Equal<ReturnType<typeof strCol.cumSum>, ColumnExpr<number>>>;
    type _T4 = Expect<Equal<ReturnType<typeof unknownCol.cumSum>, ColumnExpr<number>>>;
});

testType("Literal expression $df.lit()", () => {
    const expr = $df.lit(5).cumSum();
    type _Test10 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("reverse: boolean | undefined", () => {
    const flag: boolean | undefined = Math.random() > 0.5 ? true : undefined;
    const expr = numCol.cumSum(flag);
    type _Test11 = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Arithmetic chaining", () => {
    const expr1 = numCol.add(1).cumSum();
    const expr2 = numCol.cumSum().add(1);
    type _Test12a = Expect<Equal<typeof expr1, ColumnExpr<number>>>;
    type _Test12b = Expect<Equal<typeof expr2, ColumnExpr<number>>>;
});
