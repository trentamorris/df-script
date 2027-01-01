import { $df } from "df-script";
import type { ColumnExpr } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");
const dateCol = $df.col<Date>("d");
const bigintCol = $df.col<bigint>("bi");

testType("Method signature on ColumnExpr<number>", () => {
    const fn = numCol.first;
    type _Test1_Sig = Expect<Equal<typeof fn, () => ColumnExpr<number>>>;
});

testType("Return type for numeric column", () => {
    const expr = numCol.first();
    type _Test2_Num = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Return type for string column", () => {
    const expr = strCol.first();
    type _Test3_Str = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("Return type for boolean column", () => {
    const expr = boolCol.first();
    type _Test4_Bool = Expect<Equal<typeof expr, ColumnExpr<boolean>>>;
});

testType("Return type for Date column", () => {
    const expr = dateCol.first();
    type _Test5_Date = Expect<Equal<typeof expr, ColumnExpr<Date>>>;
});

testType("Return type for bigint column", () => {
    const expr = bigintCol.first();
    type _Test6_BigInt = Expect<Equal<typeof expr, ColumnExpr<bigint>>>;
});

testType("Chaining alias() preserves ColumnExpr<T>", () => {
    const expr = numCol.first().alias("first_a");
    type _Test7_Alias = Expect<Equal<typeof expr, ColumnExpr<number>>>;
});

testType("Chaining over() preserves ColumnExpr<T>", () => {
    const expr = strCol.first().over("g");
    type _Test8_Over = Expect<Equal<typeof expr, ColumnExpr<string>>>;
});

testType("Negative: first() accepts no arguments", () => {
    // @ts-expect-error first() takes 0 arguments
    numCol.first(1);
});

testType("Negative: first() rejects options object", () => {
    // @ts-expect-error first() takes 0 arguments
    strCol.first({ ignoreNulls: true });
});
