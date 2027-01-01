import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = boolCol.any();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = boolCol.any().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(boolCol.any().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - any() takes 0 arguments
    boolCol.any("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - any() takes 0 arguments
    boolCol.any(123);
});

testType("Works on numeric ColumnExpr (truthiness) and $df.lit()", () => {
    const numAny = numCol.any();
    type _Test6_Num = Expect<Equal<typeof numAny, ColumnExpr<any>>>;
    const litAny = $df.lit(true).any();
    type _Test6_Lit = Expect<Equal<typeof litAny, ColumnExpr<any>>>;
});

testType("Works with groupBy().agg() and over()", () => {
    const grouped = df.groupBy("a").agg(boolCol.any().alias("any_b"));
    type _Test7_Group = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
    const windowed = boolCol.any().over("a");
    type _Test7_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
});

testType("Negative: unexpected boolean / object arguments", () => {
    // @ts-expect-error - any() takes 0 arguments
    boolCol.any(true);
    // @ts-expect-error - any() takes 0 arguments
    boolCol.any({});
});
