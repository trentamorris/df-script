import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], g: ["x", "y"], g2: [1, 2] });
const numCol = $df.col<number>("a");
const nullableNumCol = $df.col<number | null>("a");
const untypedCol = $df.col("a");

testType("Returns ColumnExpr<number | null>", () => {
    const res = numCol.mean();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Nullable numeric column returns ColumnExpr<number | null>", () => {
    const res = nullableNumCol.mean();
    type _Test2_Nullable = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Untyped column returns ColumnExpr<number | null>", () => {
    const res = untypedCol.mean();
    type _Test3_Untyped = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Computed expression chained into mean()", () => {
    const res = numCol.mul(2).mean();
    type _Test4_Computed = Expect<Equal<typeof res, ColumnExpr<number | null>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.mean().alias("out");
    type _Test5_Alias = Expect<Equal<typeof aliased, ColumnExpr<number | null>>>;
});

testType("Supports chaining with arithmetic", () => {
    const added = numCol.mean().add(1);
    type _Test6_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Works inside df.select() (single and array)", () => {
    const selectedSingle = df.select(numCol.mean().alias("out"));
    type _Test7_SelectSingle = Expect<Equal<typeof selectedSingle, DataFrame<RowRecord>>>;
    const selectedArray = df.select([numCol.mean().alias("out")]);
    type _Test7_SelectArray = Expect<Equal<typeof selectedArray, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns() (single and array)", () => {
    const withSingle = df.withColumns(numCol.mean().alias("out"));
    type _Test8_WithSingle = Expect<Equal<typeof withSingle, DataFrame<RowRecord>>>;
    const withArray = df.withColumns([numCol.mean().alias("out")]);
    type _Test8_WithArray = Expect<Equal<typeof withArray, DataFrame<RowRecord>>>;
});

testType("Works inside groupBy().agg() (single and array)", () => {
    const groupedSingle = df.groupBy("g").agg(numCol.mean().alias("out"));
    type _Test9_GroupBySingle = Expect<Equal<typeof groupedSingle, DataFrame<RowRecord>>>;
    const groupedArray = df.groupBy(["g", "g2"]).agg([numCol.mean().alias("out")]);
    type _Test9_GroupByArray = Expect<Equal<typeof groupedArray, DataFrame<RowRecord>>>;
});

testType("Works with window .over() (single column, array, and alias chaining)", () => {
    const windowedSingle = numCol.mean().over("g");
    type _Test10_OverSingle = Expect<Equal<typeof windowedSingle, ColumnExpr<number | null>>>;
    const windowedMulti = numCol.mean().over(["g", "g2"]);
    type _Test10_OverMulti = Expect<Equal<typeof windowedMulti, ColumnExpr<number | null>>>;
    const windowedAliased = numCol.mean().over("g").alias("out");
    type _Test10_OverAlias = Expect<Equal<typeof windowedAliased, ColumnExpr<number | null>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - mean() takes 0 arguments
    numCol.mean("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - mean() takes 0 arguments
    numCol.mean(123);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - mean() takes 0 arguments
    numCol.mean({});
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - mean() takes 0 arguments
    numCol.mean(true);
});
