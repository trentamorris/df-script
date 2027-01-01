import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr", () => {
    const res = numCol.std();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<any>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.std().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<any>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.std().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works with .over() windowing", () => {
    const windowed = numCol.std().over("b").alias("out");
    type _Test4_Over = Expect<Equal<typeof windowed, ColumnExpr<any>>>;
});

testType("Works inside df.groupBy().agg()", () => {
    const grouped = df.groupBy("b").agg(numCol.std().alias("out"));
    type _Test5_GroupBy = Expect<Equal<typeof grouped, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns({ s: numCol.std().over("b") });
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Supports chaining before and after std()", () => {
    const chained = numCol.mul(2).std().add(1).round(2).alias("s");
    type _Test7_Chained = Expect<Equal<typeof chained, ColumnExpr<any>>>;
});

testType("Supports multi-key .over() and empty partition list", () => {
    const multiOver = numCol.std().over(["b"]);
    const emptyOver = numCol.std().over([]);
    type _Test8_MultiOver = Expect<Equal<typeof multiOver, ColumnExpr<any>>>;
    type _Test8_EmptyOver = Expect<Equal<typeof emptyOver, ColumnExpr<any>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - std() takes 0 arguments
    numCol.std("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - std() takes 0 arguments
    numCol.std(123);
});
