import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");
const boolCol = $df.col<boolean>("b");

testType("Exact method signature", () => {
    type _Test1_Sig = Expect<Equal<typeof numCol.arcsinh, () => ColumnExpr<number>>>;
});

testType("Returns ColumnExpr<number>", () => {
    const res = numCol.arcsinh();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.arcsinh().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Supports chaining with add()", () => {
    const added = numCol.arcsinh().add(1);
    type _Test4_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.arcsinh().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.arcsinh().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - arcsinh() takes 0 arguments
    numCol.arcsinh("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - arcsinh() takes 0 arguments
    numCol.arcsinh(123);
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - arcsinh() takes 0 arguments
    numCol.arcsinh(true);
});

testType("Negative: multiple unexpected arguments", () => {
    // @ts-expect-error - arcsinh() takes 0 arguments
    numCol.arcsinh(1, 2);
});
