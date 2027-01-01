import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = numCol.tanh();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.tanh().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.tanh().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns({ out: numCol.tanh() });
    type _Test4_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.filter() and .over()", () => {
    const filtered = df.filter(numCol.tanh().gt(0));
    type _Test5_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
    const windowed = numCol.tanh().sum().over("b");
    type _Test5_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Chaining arithmetic after tanh()", () => {
    const chained = numCol.tanh().add(1).mul(2).alias("calc");
    type _Test6_Chained = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Works with $df.element().tanh() inside arr.eval()", () => {
    const elemExpr = $df.element().tanh();
    type _Test7_Elem = Expect<Equal<typeof elemExpr, ColumnExpr<any>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - tanh() takes 0 arguments
    numCol.tanh("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - tanh() takes 0 arguments
    numCol.tanh(123);
});

testType("Negative: unexpected options object", () => {
    // @ts-expect-error - tanh() takes 0 arguments
    numCol.tanh({});
});
