import { $df } from "df-script";
import type { ColumnExpr, DataFrame, RowRecord } from "df-script";
import type { Expect, Equal } from "../../../testTypeHelper";
import { testType } from "../../../testTypeHelper";

const df = $df.dataFrame({ a: [1, 2], b: [true, false] });
const numCol = $df.col<number>("a");

testType("Exact signature is () => ColumnExpr<number>", () => {
    type _Test1_Sig = Expect<Equal<typeof numCol.trunc, () => ColumnExpr<number>>>;
});

testType("Returns strictly ColumnExpr<number>", () => {
    const res = numCol.trunc();
    type _Test2_Return = Expect<Equal<typeof res, ColumnExpr<number>>>;
});

testType("Supports chaining with alias()", () => {
    const aliased = numCol.trunc().alias("out");
    type _Test3_Alias = Expect<Equal<typeof aliased, ColumnExpr<number>>>;
});

testType("Supports chaining with add()", () => {
    const added = numCol.trunc().add(1);
    type _Test4_Add = Expect<Equal<typeof added, ColumnExpr<number>>>;
});

testType("Works inside df.select()", () => {
    const selected = df.select(numCol.trunc().alias("out"));
    type _Test5_Select = Expect<Equal<typeof selected, DataFrame<RowRecord>>>;
});

testType("Works inside df.withColumns()", () => {
    const withCol = df.withColumns(numCol.trunc().alias("out"));
    type _Test6_WithColumns = Expect<Equal<typeof withCol, DataFrame<RowRecord>>>;
});

testType("Works inside df.filter() via gt(0)", () => {
    const filtered = df.filter(numCol.trunc().gt(0));
    type _Test7_Filter = Expect<Equal<typeof filtered, DataFrame<RowRecord>>>;
});

testType("Negative: unexpected string argument", () => {
    // @ts-expect-error - trunc() takes 0 arguments
    numCol.trunc("invalid");
});

testType("Negative: unexpected number argument", () => {
    // @ts-expect-error - trunc() takes 0 arguments
    numCol.trunc(123);
});

testType("Negative: unexpected boolean argument", () => {
    // @ts-expect-error - trunc() takes 0 arguments
    numCol.trunc(true);
});

testType("Negative: unexpected object argument", () => {
    // @ts-expect-error - trunc() takes 0 arguments
    numCol.trunc({ decimals: 0 });
});

testType("Negative: unexpected null argument", () => {
    // @ts-expect-error - trunc() takes 0 arguments
    numCol.trunc(null);
});
