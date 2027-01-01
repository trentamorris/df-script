import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ g: ["a", "b"], a: [1, 2], b: [true, false], s: ["x", "y"] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");
const strCol = $df.col<string>("s");

testType("Returns ColumnExpr", () => {
    const res = numCol.max();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Returns ColumnExpr on string and boolean expressions", () => {
    const sMax = strCol.max();
    const bMax = boolCol.max();
    type _Test2a_Str = Expect<Equal<typeof sMax, ColumnExpr<any>>>;
    type _Test2b_Bool = Expect<Equal<typeof bMax, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.max().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.max().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.select() with array syntax", () => {
    const selected = df.select([numCol.max().alias("out")]);
    type _Test5_SelectArray = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns([numCol.max().alias("out")]);
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside groupBy().agg()", () => {
    const agged = df.groupBy("g").agg(numCol.max().alias("out"));
    type _Test7_GroupByAgg = Expect<Equal<typeof agged, DataFrame<RowRecord>>>;
});

testType("Supports windowing with .over()", () => {
    const winSingle = numCol.max().over("g");
    const winMulti = numCol.max().over(["g", "a"]);
    type _Test8a_OverSingle = Expect<Equal<typeof winSingle, ColumnExpr<any>>>;
    type _Test8b_OverMulti = Expect<Equal<typeof winMulti, ColumnExpr<any>>>;
});

testType("Supports .over() chained with alias() inside withColumns()", () => {
    const withWin = df.withColumns([numCol.max().over("g").alias("out")]);
    type _Test9_WithOver = Expect<Equal<typeof withWin, DataFrame<RowRecord>>>;
});

testType("Supports arithmetic and comparison chaining", () => {
    const added = numCol.max().add(1);
    const gt = numCol.max().gt(0);
    const chained = numCol.mul(2).max().alias("out");
    type _Test10a_Add = Expect<Equal<typeof added, ColumnExpr<any>>>;
    type _Test10b_Gt = Expect<Equal<typeof gt, ColumnExpr<any>>>;
    type _Test10c_Chained = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - max() takes 0 arguments
    numCol.max("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(123);
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(true);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - max() takes 0 arguments
    numCol.max({ skipNulls: true });
});

testType("Negative: unexpected multiple arguments", () => {
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(1, 2);
});

testType("Negative: unexpected null argument", () => {
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(null);
});

testType("Negative: unexpected undefined argument", () => {
    // @ts-expect-error - max() takes 0 arguments
    numCol.max(undefined);
});
