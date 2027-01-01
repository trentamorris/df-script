import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1.5, -2.5], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Exact signature: () => ColumnExpr<number>", () => {
    type _Test1_Sig = Expect<Equal<typeof numCol.floor, () => ColumnExpr<number>>>;
});

testType("Strict return type is ColumnExpr<number>", () => {
    const res = numCol.floor();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Chaining with alias()", () => {
    const aliased = numCol.floor().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Chaining with add()", () => {
    const added = numCol.floor().add(1);
    type _Test4_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.floor().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.floor().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.filter() via .gt(0)", () => {
    const filtered = df.filter(numCol.floor().gt(0));
    type _Test7_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - floor() takes 0 arguments
    numCol.floor("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - floor() takes 0 arguments
    numCol.floor(123);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - floor() takes 0 arguments
    numCol.floor({});
});
