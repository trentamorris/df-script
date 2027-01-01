import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.bitwiseXor();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.bitwiseXor().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.bitwiseXor().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.groupBy().agg()", () => {
    const agg = df.groupBy("b").agg(numCol.bitwiseXor().alias("out"));
    type _Test4_Agg = Expect<Equal<typeof agg, DataFrame<RowRecord>>>;
});

testType("Supports .over() windowing", () => {
    const windowed = numCol.bitwiseXor().over("b").alias("out");
    type _Test5_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - bitwiseXor() takes 0 arguments
    numCol.bitwiseXor("invalid");
});

testType("Negative: unexpected numeric argument", () => {
    // @ts-expect-error - bitwiseXor() takes 0 arguments
    numCol.bitwiseXor(123);
});
