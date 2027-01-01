import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.nullCount();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.nullCount().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.nullCount().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.nullCount().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.groupBy().agg()", () => {
    const grouped = df.groupBy("g").agg(numCol.nullCount().alias("out"));
    type _Test5_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Works with window .over()", () => {
    const windowed = numCol.nullCount().over("g").alias("out");
    type _Test6_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - nullCount() takes 0 arguments
    numCol.nullCount("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - nullCount() takes 0 arguments
    numCol.nullCount(123);
});

testType("Negative: unexpected options object argument", () => {
    // @ts-expect-error - nullCount() takes 0 arguments
    numCol.nullCount({ skipNaN: true });
});

testType("Non-numeric string | null column returns ColumnExpr<number>", () => {
    const strNullCol = $df.col<string | null>("s");
    const res = strNullCol.nullCount();
    type _Test10_StrNull = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Non-numeric boolean column returns ColumnExpr<number>", () => {
    const boolCol = $df.col<boolean>("b");
    const res = boolCol.nullCount();
    type _Test11_Bool = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Non-numeric Date column returns ColumnExpr<number>", () => {
    const dateCol = $df.col<Date>("d");
    const res = dateCol.nullCount();
    type _Test12_Date = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Nullable number | null column returns ColumnExpr<number>", () => {
    const numNullCol = $df.col<number | null>("n");
    const res = numNullCol.nullCount();
    type _Test13_NumNull = Expect<Equal<typeof res, ColumnExpr<number>>>;
});
