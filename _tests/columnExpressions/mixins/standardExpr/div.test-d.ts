import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

const res1 = numCol.div(2);

testType("Accepts number literal", () => {
    type _Test1_Number = Expect<Equal<typeof res1, ColumnExpr<number>>>;
});

testType("Accepts ColumnExpr", () => {
    const res2 = numCol.div($df.col<number>("b"));
    type _Test2_Expr = Expect<Equal<typeof res1, typeof res2>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.div(2).alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.div(2).alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Accepts bigint", () => {
    const resBi = numCol.div(10n);
    type _Test5_Bi = Expect<Equal<typeof resBi, ColumnExpr<number>>>;
});

testType("Accepts null", () => {
    const resNull = numCol.div(null);
    type _Test6_Null = Expect<Equal<typeof resNull, ColumnExpr<number>>>;
});

testType("Accepts $df.lit()", () => {
    const resLit = numCol.div($df.lit(5));
    type _Test7_Lit = Expect<Equal<typeof resLit, ColumnExpr<number>>>;
});

testType("Negative: missing required argument", () => {
    // @ts-expect-error - div() requires an argument
    numCol.div();
});

testType("Negative: invalid boolean argument", () => {
    // @ts-expect-error - div() does not accept boolean
    numCol.div(true);
});

testType("Negative: invalid string argument", () => {
    // @ts-expect-error - div() does not accept string
    numCol.div("2");
});

testType("Negative: invalid undefined argument", () => {
    // @ts-expect-error - div() does not accept undefined
    numCol.div(undefined);
});

testType("Negative: invalid Date argument", () => {
    // @ts-expect-error - div() does not accept Date
    numCol.div(new Date());
});

testType("Negative: invalid plain object argument", () => {
    // @ts-expect-error - div() does not accept plain object
    numCol.div({});
});

testType("Negative: invalid raw array argument", () => {
    // @ts-expect-error - div() does not accept raw array
    numCol.div([1, 2]);
});

testType("Works inside withColumns()", () => {
    const wc = df.withColumns({ q: numCol.div(2) });
    type _Test15_WithColumns = Expect<Equal<typeof wc, DataFrame<RowRecord>>>;
});

testType("Works inside groupBy().agg()", () => {
    const agged = df.groupBy("b").agg(numCol.div(2).sum().alias("q_sum"));
    type _Test16_GroupByAgg = Expect<Equal<typeof agged, DataFrame<RowRecord>>>;
});

testType("Works inside arr.eval()", () => {
    const arrEval = $df.col<number[]>("a").arr.eval($df.element<number>().div(2));
    type _Test17_ArrEval = Expect<Equal<typeof arrEval, ColumnExpr<number[]>>>;
});

testType("Works with .over()", () => {
    const windowed = numCol.div(2).sum().over("b");
    type _Test18_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Current typing: div() is available on ColumnExpr<string>", () => {
    const strCol = $df.col<string>("s");
    strCol.div(2);
});
