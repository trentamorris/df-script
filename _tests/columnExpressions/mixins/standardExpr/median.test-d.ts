import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = numCol.median();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.median().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select() (single expression and array)", () => {
    const selected = df.select(numCol.median().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    const selectedArr = df.select([numCol.median().alias("out")]);
    type _Test3_SelectArr = Expect<Equal<typeof selectedArr, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns() (single expression and array)", () => {
    const withCol = df.withColumns(numCol.median().alias("out"));
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
    const withColArr = df.withColumns([numCol.median().alias("out")]);
    type _Test4_WithColumnsArr = Expect<Equal<typeof withColArr, DataFrame<RowRecord>>>;
});

testType("Works inside df.groupBy().agg()", () => {
    const grouped = df.groupBy("b").agg([numCol.median().alias("out")]);
    type _Test5_GroupByAgg = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Supports .over() with single column and array of columns", () => {
    const overSingle = numCol.median().over("b").alias("out");
    type _Test6_OverSingle = Expect<Equal<typeof overSingle, ColumnExpr<any>>>;
    const overMulti = numCol.median().over(["a", "b"]).alias("out");
    type _Test6_OverMulti = Expect<Equal<typeof overMulti, ColumnExpr<any>>>;
    const withOver = df.withColumns([overSingle]);
    type _Test6_WithOver = Expect<Equal<typeof withOver, DataFrame<RowRecord>>>;
});

testType("Supports chaining before and after median()", () => {
    const chainedBefore = numCol.mul(2).median().alias("out");
    type _Test7_ChainedBefore = Expect<Equal<typeof chainedBefore, ColumnExpr<any>>>;
    const chainedAfter = numCol.median().add(1).alias("out");
    type _Test7_ChainedAfter = Expect<Equal<typeof chainedAfter, ColumnExpr<any>>>;
});

testType("Works on untyped and boolean ColumnExpr", () => {
    const untyped = $df.col("a").median();
    type _Test8_Untyped = Expect<Equal<typeof untyped, ColumnExpr<any>>>;
    const fromBool = boolCol.median();
    type _Test8_Bool = Expect<Equal<typeof fromBool, ColumnExpr<any>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - median() takes 0 arguments
    numCol.median("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - median() takes 0 arguments
    numCol.median(123);
});

testType("Negative: unexpected options object argument", () => {
    // @ts-expect-error - median() takes 0 arguments
    numCol.median({ ignoreNulls: true });
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - median() takes 0 arguments
    numCol.median(true);
});
