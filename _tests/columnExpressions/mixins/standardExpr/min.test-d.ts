import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["a", "b"], a: [1, 2], b: [true, false], s: ["x", "y"] });
const numCol = $df.col<number>("a");
const strCol = $df.col<string>("s");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = numCol.min();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Returns ColumnExpr for string and boolean columns", () => {
    const strMin = strCol.min();
    const boolMin = boolCol.min();
    type _Test2_Str = Expect<Equal<typeof strMin, ColumnExpr<any>>>;
    type _Test2_Bool = Expect<Equal<typeof boolMin, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.min().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.min().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.min().alias("out"));
    type _Test5_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.groupBy().agg()", () => {
    const grouped = df.groupBy("g").agg(numCol.min().alias("out"));
    type _Test6_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Supports .over() windowing", () => {
    const overSingle = numCol.min().over("g");
    const overMulti = numCol.min().over(["g", "b"]);
    const overSelect = df.select(numCol.min().over("g").alias("out"));
    type _Test7_OverSingle = Expect<Equal<typeof overSingle, ColumnExpr<any>>>;
    type _Test7_OverMulti = Expect<Equal<typeof overMulti, ColumnExpr<any>>>;
    type _Test7_OverSelect = Expect<Equal<typeof overSelect, DataFrame<RowRecord>>>;
});

testType("Supports chaining before and after min()", () => {
    const chainedBefore = numCol.mul(10).min().alias("out");
    const chainedAfter = numCol.min().over("g").alias("out");
    type _Test8_Before = Expect<Equal<typeof chainedBefore, ColumnExpr<any>>>;
    type _Test8_After = Expect<Equal<typeof chainedAfter, ColumnExpr<any>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - min() takes 0 arguments
    numCol.min("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - min() takes 0 arguments
    numCol.min(123);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - min() takes 0 arguments
    numCol.min({ ignoreNulls: true });
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - min() takes 0 arguments
    numCol.min(true);
});
