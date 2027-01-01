import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"] });
const numCol = $df.col<number>("a");

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.product();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.product().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.product().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.product().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.groupBy().agg()", () => {
    const grouped = df.groupBy("g").agg(numCol.product().alias("out"));
    type _Test5_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Works with .over() windowing", () => {
    const windowed = numCol.product().over("g").alias("out");
    type _Test6_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Supports downstream numeric chaining", () => {
    const chained = numCol.product().add(1).alias("out");
    type _Test7_Chain = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - product() takes 0 arguments
    numCol.product("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - product() takes 0 arguments
    numCol.product(123);
});

testType("Negative: unexpected options object argument", () => {
    // @ts-expect-error - product() takes 0 arguments
    numCol.product({ skipNulls: true });
});
