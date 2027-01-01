import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.sin();
    type _Test1_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.sin().alias("out");
    type _Test2_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Works inside df.select() and df.withColumns()", () => {
    const selected = df.select(numCol.sin().alias("out"));
    type _Test3_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
    const withCol = df.withColumns({ out: numCol.sin() });
    type _Test3_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Supports numeric chaining after sin()", () => {
    const chained = numCol.sin().add(1).alias("shifted");
    type _Test4_Chained = Expect<Equal<typeof chained, ColumnExpr<number>>>;
});

testType("Works inside .over() window context", () => {
    const windowed = numCol.sin().over("b").alias("w");
    type _Test5_Over = Expect<Equal<typeof windowed, ColumnExpr<number>>>;
});

testType("Chaining before/after sin()", () => {
    const nested = numCol.sin().sin().abs().round(2).mul(2).alias("c");
    type _Test6_Chained = Expect<Equal<typeof nested, ColumnExpr<number>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - sin() takes 0 arguments
    numCol.sin("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - sin() takes 0 arguments
    numCol.sin(123);
});

testType("Negative: unexpected null argument", () => {
    // @ts-expect-error - sin() takes 0 arguments
    numCol.sin(null);
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - sin() takes 0 arguments
    boolCol.sin(true);
});
