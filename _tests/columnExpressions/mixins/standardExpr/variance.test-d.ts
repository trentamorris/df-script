import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Exact signature is () => ColumnExpr<any>", () => {
    const res = numCol.variance();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.variance().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Supports chaining with add()", () => {
    const added = numCol.variance().add(1);
    type _Test3_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.variance().alias("out"));
    type _Test4_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns({ out: numCol.variance() });
    type _Test5_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside groupBy().agg()", () => {
    const grouped = df.groupBy("b").agg([numCol.variance().alias("v")]);
    type _Test6_GroupBy = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Works with .over() windowing", () => {
    const windowed = numCol.variance().over("b").alias("w");
    type _Test7_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance(123);
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance(true);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance({ ddof: 1 });
});

testType("Negative: unexpected null argument", () => {
    // @ts-expect-error - variance() takes 0 arguments
    numCol.variance(null);
});
